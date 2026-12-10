import {s,tr,ix,esc,btn,link,today,date,levels,amount,views,groupName,mine} from './views.mjs';
import {db,data,all,photoUrl,savePost,setPush} from './api.mjs';
import {firstDay,firstDayOfMonth,goal,exercises,illustration,localDay} from './program.mjs';
const $=selector=>document.querySelector(selector);
 const content=$('#content'), dialog=$('#dialog'), formbody=$('#dialog-body');
 let lastSnapshot='',activeChannel,request=0,groupRequest=0,tickNotice,refreshDelay,renderPending=false,authID;
 let timer={seconds:300,duration:5,end:0};
 try{Object.assign(timer,JSON.parse(sessionStorage.getItem('ff-timer')||'{}'))}catch{}
 const saveTimer=()=>sessionStorage.setItem('ff-timer',JSON.stringify(timer));
 const names=()=>({home:tr('Overzicht','Overview'),calendar:tr('Kalender','Calendar'),family:tr('Familie','Family'),feed:tr('Feed','Feed'),album:tr('Album','Album'),timer:tr('Timer','Timer'),library:tr('Oefeningen','Exercises'),settings:tr('Instellingen','Settings')});
 const initial=location.hash.match(/^#activate=([A-Za-z0-9_-]{40,100})$/);
 let activation=initial?.[1]||'',authMode='login',recovery=false;
 if(initial)history.replaceState(null,'',location.pathname);
 function activationFromHash(){const match=location.hash.match(/^#activate=([A-Za-z0-9_-]{43})$/);if(!match)return false;activation=match[1];history.replaceState(null,'',location.pathname);activationDialog();return true}
 function notice(message){clearTimeout(tickNotice);$('#status').textContent=message;tickNotice=setTimeout(()=>$('#status').textContent='',7000)}
 function message(e){const code=e?.code||'',msg=e?.message||String(e);
  if(msg==='NO_PUSH')return tr('Open de geïnstalleerde app op je telefoon en probeer het opnieuw.','Open the installed app on your phone and try again.');
  if(msg==='NO_PERMISSION')return tr('Meldingen staan uit. Je kunt dit wijzigen bij de toestelinstellingen.','Notifications are off. You can change this in device settings.');
  if(msg==='PHOTO_SIZE'||e?.name==='EncodingError')return tr('Kies een kleinere foto in JPEG-, PNG- of WebP-formaat.','Choose a smaller JPEG, PNG or WebP photo.');
  if(code==='23505')return tr('Dit is al opgeslagen. Vernieuw het overzicht.','Already saved. Refresh the overview.');
  if(/email rate|rate limit/i.test(msg))return tr('Te veel pogingen. Wacht even voordat je opnieuw probeert.','Too many attempts. Please wait before trying again.');
  if(/invalid login/i.test(msg))return tr('Controleer je inlognaam en wachtwoord.','Check your login name and password.');
  if(/not confirmed/i.test(msg))return tr('Bevestig eerst de link in je e-mail.','First follow the confirmation link in your email.');
  if(/email.*not authorized|sending confirmation|smtp/i.test(msg))return tr('De maildienst kon geen bevestiging sturen. Gebruik je persoonlijke activatielink of neem contact op met de beheerder.','The email service could not send confirmation. Use your activation link or contact the administrator.');
  if(!navigator.onLine||/fetch|network/i.test(msg))return tr('Geen verbinding. Controleer je internet en probeer opnieuw.','Connection failed. Check your internet and try again.');
  if(code==='P0002'||code==='22P02')return tr('De uitnodigingscode is ongeldig of verlopen.','The invitation is invalid or expired.');
  return tr('Dit is niet gelukt. Controleer je invoer en probeer opnieuw.','This did not work. Check your entry and try again.')+(code?' ('+code+')':'');
 }
 function modal(html){formbody.innerHTML=html+'<p id="form-error" role="alert"></p>';if(!dialog.open)dialog.showModal();const heading=formbody.querySelector('h2');if(heading){heading.id='dialog-title';dialog.setAttribute('aria-labelledby','dialog-title')}$('#close').textContent=tr('Sluiten','Close')}
 function route(){const hash=location.hash.slice(1);return Object.hasOwn(views,hash)?hash:'home'}
 function render(){
  s.view=route();document.documentElement.lang=s.lang;document.documentElement.classList.toggle('large',s.large);
  $('#account').textContent=s.user?tr('Mijn account','My account'):tr('Inloggen','Sign in');$('#language').textContent=tr('English','Nederlands');$('#language').lang=tr('en','nl');
  $('#skip').textContent=tr('Naar inhoud','Skip to content');$('#footer-settings').textContent=names().settings;
  $('#nav').setAttribute('aria-label',tr('Hoofdnavigatie','Main navigation'));
  $('#nav').innerHTML=Object.entries(names()).map(([k,n])=>`<a href="#${k}" ${s.view===k?'aria-current="page"':''}>${n}</a>`).join('');
  const warning=!navigator.onLine?tr('Offline · je kunt het programma bekijken. Opslaan kan zodra je weer online bent.','Offline · you can browse your programme. Reconnect to save.'):s.problem?tr('De groepsgegevens konden niet worden bijgewerkt.','Group data could not be refreshed.'):'';
  content.innerHTML=(warning?`<div class="notice">${warning} ${btn('refresh',tr('Opnieuw proberen','Retry'))}</div>`:'')+views[s.view]();
  if(s.view==='timer'){ $('#duration').value=Math.floor(timer.duration);$('#duration-sec').value=Math.round((timer.duration%1)*60);updateClock() }
  const targets=content.querySelectorAll('img[data-photo]');
  for(const img of targets)photoUrl(img.dataset.photo).then(url=>{if(img.isConnected)img.src=url}).catch(()=>{if(img.isConnected)img.alt=tr('Foto laden mislukt','Could not load photo')});
 }
 function safeRender(){if(!dialog.open&&content.contains(document.activeElement)&&document.activeElement.matches('select,input,textarea')){renderPending=true;return}renderPending=false;render()}
 content.addEventListener('focusout',()=>{if(renderPending)setTimeout(safeRender,40)});
 function clearRows(){lastSnapshot='';s.members=[];s.days=[];s.posts=[];s.replies=[]}
 async function refresh(){const id=++request,g=s.group,u=s.user?.id;if(!g||!u)return;
  try{const [members,days,posts,replies]=await Promise.all([all('ff_members',{group_id:g},'user_id'),all('ff_days',{group_id:g},'day,user_id'),all('ff_posts',{group_id:g}),all('ff_replies',{group_id:g})]);
   if(id!==request||s.group!==g||u!==s.user?.id)return;
   const snapshot=JSON.stringify([members,days,posts,replies]);if(snapshot===lastSnapshot&&!s.problem)return;lastSnapshot=snapshot;
   Object.assign(s,{members,days,posts,replies,problem:false});safeRender();
  }catch(e){if(id===request){s.problem=true;safeRender()}}
 }
 function queueRefresh(){clearTimeout(refreshDelay);refreshDelay=setTimeout(refresh,200)}
 async function selectGroup(id){request++;if(activeChannel){const old=activeChannel;activeChannel=null;void db.removeChannel(old)}
  s.group=id||'';clearRows();if(!id){render();return}localStorage.setItem('ff-group-'+s.user.id,id);render();
  let ch=db.channel('ff:'+id+':'+crypto.randomUUID());
  for(const table of ['ff_members','ff_days','ff_posts','ff_replies'])ch=ch.on('postgres_changes',{event:'*',schema:'public',table,filter:'group_id=eq.'+id},queueRefresh);
  activeChannel=ch;
  ch.on('system',{},event=>{if(activeChannel===ch&&event.extension==='postgres_changes'){s.sync=event.status==='ok'?'LIVE':'RETRY';queueRefresh()}});
  ch.subscribe(status=>{if(activeChannel===ch&&status!=='SUBSCRIBED')s.sync=status});
  await refresh();
 }
 async function loadGroups(prefer){const seq=++groupRequest,u=s.user?.id;if(!u)return;
  try{const groups=await all('ff_groups');if(seq!==groupRequest||u!==s.user?.id)return;s.groups=groups;s.problem=false;
   const wanted=prefer||s.group||localStorage.getItem('ff-group-'+u);await selectGroup(groups.some(g=>g.id===wanted)?wanted:groups[0]?.id);
  }catch{if(seq===groupRequest){s.problem=true;render()}}
 }
 db.auth.onAuthStateChange((event,session)=>{const u=session?.user||null;
  if(event==='PASSWORD_RECOVERY'){recovery=true;setTimeout(()=>passwordDialog(),0)}
  if(authID===u?.id&&event!=='INITIAL_SESSION')return;
  authID=u?.id;s.user=u;groupRequest++;request++;s.groups=[];s.group='';clearRows();
  if(activeChannel){const old=activeChannel;activeChannel=null;setTimeout(()=>db.removeChannel(old),0)}
  render();if(u)setTimeout(()=>loadGroups(),0)
 });
 function authDialog(mode='login'){
  authMode=mode;const reg=mode==='signup',reset=mode==='reset';
  modal(`<h2>${reg?tr('Account met e-mail maken','Create email account'):reset?tr('Herstelmail aanvragen','Request recovery email'):tr('Welkom terug','Welcome back')}</h2><form data-form="auth"><label>${reg||reset?tr('E-mailadres','Email address'):tr('Inlognaam of e-mailadres','Login name or email')}<input name="email" type="${reg||reset?'email':'text'}" required autocomplete="username" autocapitalize="none" spellcheck="false"></label>${reset?'':`<label>${tr('Wachtwoord','Password')}<input type="password" name="password" required ${reg?'minlength="10"':''} autocomplete="${reg?'new-password':'current-password'}"></label>`}<button class="primary">${reg?tr('Account maken','Create account'):reset?tr('Herstelmail sturen','Send recovery email'):tr('Inloggen','Sign in')}</button></form><hr class="rule">${reg||reset?btn('login',tr('Terug naar inloggen','Back to sign in')):`<p>${tr('Voor je eerste keer kun je de persoonlijke activatielink van je familie openen.','For your first visit, open your personal family activation link.')}</p><div class="row">${btn('signup',tr('Registreren met e-mail','Register with email'))}${btn('forgot',tr('Wachtwoord vergeten','Forgot password'))}</div>`}`);
 }
 function passwordDialog(){modal(`<h2>${tr('Nieuw wachtwoord','New password')}</h2><form data-form="password"><label>${tr('Minimaal 10 tekens','At least 10 characters')}<input type="password" name="password" minlength="10" required autocomplete="new-password"></label><button class="primary">${tr('Wachtwoord opslaan','Save password')}</button></form>`)}
 function activationDialog(){modal(`<h2>${tr('Activeer je familieaccount','Activate your family account')}</h2><p>${tr('Kies je naam voor het familiedashboard en een eigen wachtwoord. Na activatie krijg je je vaste inlognaam.','Choose a display name and your own password. You will receive a permanent login name after activation.')}</p><form data-form="activate"><label>${tr('Naam in je groep','Group display name')}<input name="name" maxlength="50" required autocomplete="given-name"></label><label>${tr('Wachtwoord (minimaal 12 tekens)','Password (at least 12 characters)')}<input name="password" type="password" minlength="12" required autocomplete="new-password"></label><button class="primary">${tr('Account activeren','Activate account')}</button></form>`)}
 function account(){if(activation&&!s.user)return activationDialog();if(!s.user)return authDialog();modal(`<h2>${tr('Mijn account','My account')}</h2><p>${esc(s.user.email)}</p><div class="row">${btn('password',tr('Wachtwoord wijzigen','Change password'))}${btn('logout',tr('Uitloggen op dit toestel','Sign out on this device'))}</div>`)}
 function groupForm(join){modal(`<h2>${join?tr('Aansluiten bij je familie','Join your family'):tr('Een groep maken','Create a group')}</h2><form data-form="${join?'join':'group'}"><label>${tr('Je naam in de groep','Your name in the group')}<input name="name" required maxlength="50" autocomplete="given-name"></label><label>${join?tr('Uitnodigingscode','Invitation code'):tr('Groepsnaam','Group name')}<input name="value" required maxlength="${join?36:60}"></label><button class="primary">${join?tr('Aansluiten','Join'):tr('Groep maken','Create group')}</button></form>`)}

 function logDialog(){
  if(!s.user)return authDialog();if(!s.group){location.hash='settings';return}
  const day=s.view==='home'?today():s.day,g=goal(day,s.level),kind=s.own?'own':g.rest?'rest':'training';
  const measure=g.unit==='reps'?tr('Uitgevoerde herhalingen','Repetitions completed'):tr('Actieve seconden, alle sets samen','Active seconds across all sets');
  const kinds=[['training',tr('Maandchallenge','Monthly challenge')],['own',tr('Eigen programma','My own programme')],['rest',tr('Hersteldag','Recovery day')]];
  modal(`<h2>${tr('Dagdoel afvinken','Log daily goal')}</h2><p>${date(day)} · ${groupName()}</p><form data-form="log" data-day="${day}" data-level="${s.level}"><label>${tr('Wat heb je gedaan?','What did you do?')}<select name="kind">${kinds.map(([v,n])=>`<option value="${v}" ${v===kind?'selected':''}>${n}</option>`).join('')}</select></label><div data-strength ${kind==='training'?'':'hidden'}><p><strong>${exercises[g.exercise].name[ix()]}</strong>${g.daily?' · '+tr('Dagrichtlijn','Daily guide')+' '+amount(g.daily,g.unit):''}</p><label>${measure}<input name="effort" type="number" min="1" max="86400" step="1" required ${kind==='training'?'':'disabled'}></label></div><label>${tr('Sessietijd in minuten (optioneel)','Session time in minutes (optional)')}<input name="minutes" type="number" min="0" max="180" step="1" ${kind==='rest'?'disabled':''}></label><button class="primary">${tr('Opslaan','Save')}</button></form>`);
 }
 function compose(post){modal(`<h2>${post?tr('Reageer op dit bericht','Reply to this post'):tr('Deel iets met je familie','Share with your family')}</h2><form data-form="${post?'reply':'post'}" data-id="${crypto.randomUUID()}" data-post="${esc(post||'')}"><label>${tr('Bericht','Message')}<textarea name="body" maxlength="${post?500:1500}" required rows="3"></textarea></label>${post?'':`<details><summary>${tr('Foto toevoegen','Add photo')}</summary><label>${tr('Kies een bestaande foto','Choose an existing photo')}<input type="file" name="file" accept="image/*"></label><label>${tr('Maak een foto','Take a photo')}<input type="file" name="camera" accept="image/*" capture="environment"></label></details>`}<button class="primary">${tr('Plaatsen','Post')}</button></form>`)}
 const redirect=location.origin+location.pathname.replace(/index\.html$/,'');
 async function submit(form){
  const f=new FormData(form),value=k=>String(f.get(k)||'').trim(),password=String(f.get('password')||'');
  switch(form.dataset.form){
   case 'activate':{
    if(new TextEncoder().encode(password).length>72){$('#form-error').textContent=tr('Kies een korter wachtwoord (maximaal 72 bytes).','Choose a shorter password (up to 72 bytes).');return}
    const r=await db.functions.invoke('family-activate',{body:{code:activation,name:value('name'),password}});
    if(r.error){$('#form-error').textContent=tr('Activatie mislukt. Controleer of je de juiste, ongebruikte link hebt. Probeer bij een verbindingsfout opnieuw met hetzelfde wachtwoord.','Activation failed. Check that you opened the correct unused link. After a connection failure, retry with the same password.');return}
    const login=r.data.login;data(await db.auth.signInWithPassword({email:login,password}));activation='';
    modal(`<h2>${tr('Je account is klaar','Your account is ready')}</h2><p>${tr('Bewaar je inlognaam voor je volgende bezoek.','Save your login name for your next visit.')}</p><p><strong>${esc(login)}</strong></p>`);return;
   }
   case 'auth':{
    let email=value('email');if(authMode==='login'&&!email.includes('@'))email+='@familyfitness.invalid';
    if(authMode==='reset'){data(await db.auth.resetPasswordForEmail(email,{redirectTo:redirect}));modal(`<h2>${tr('Controleer je e-mail','Check your email')}</h2><p>${tr('Als het adres een account heeft, ontvang je een herstellink. Voor een account met activatielink helpt de groepsbeheerder je verder.','If this email has an account, you will receive a recovery link. For an activation-link account, contact your administrator.')}</p>`);return}
    if(authMode==='signup'){const res=data(await db.auth.signUp({email,password,options:{emailRedirectTo:redirect}}));if(!res.session){modal(`<h2>${tr('Controleer je e-mail','Check your email')}</h2><p>${tr('Open de bevestigingslink en log daarna in.','Open your confirmation link, then sign in.')}</p>`);return}}
    else data(await db.auth.signInWithPassword({email,password}));break;
   }
   case 'password':data(await db.auth.updateUser({password}));recovery=false;break;
   case 'group':case 'join':{
    const join=form.dataset.form==='join',gid=data(await db.rpc(join?'ff_join':'ff_new_group',join?{invitation:value('value'),display_name:value('name')}:{group_name:value('value'),display_name:value('name')}));await loadGroups(gid);break;
   }
   case 'log':{
    const day=form.dataset.day,level=Number(form.dataset.level),kind=value('kind'),g=goal(day,level);
    const entry={group_id:s.group,day,level,kind,minutes:kind==='rest'?0:Number(f.get('minutes')),zone:s.zone};
    if(kind==='training')Object.assign(entry,{exercise_key:g.exercise,effort_unit:g.unit,effort:Number(f.get('effort'))});
    const r=await db.from('ff_days').insert(entry);if(r.error?.code!=='23505')data(r);await refresh();break}
   case 'reply':{const r=await db.from('ff_replies').insert({id:form.dataset.id,group_id:s.group,post_id:form.dataset.post,body:value('body')});if(r.error?.code!=='23505')data(r);await refresh();break}
   case 'post':await savePost(s.group,s.user.id,value('body'),f.get('camera')?.size?f.get('camera'):f.get('file'),form.dataset.id);await refresh();break;
  }
  dialog.close();notice(tr('Opgeslagen','Saved'));render();
 }
 document.addEventListener('submit',async e=>{const form=e.target;if(!form.dataset.form)return;e.preventDefault();const button=form.querySelector('button');if(button.disabled)return;button.disabled=true;const err=$('#form-error');err.textContent='';
  try{await submit(form)}catch(error){err.textContent=message(error)}finally{button.disabled=false}
 });
 function updateClock(){if(timer.end){timer.seconds=Math.max(0,Math.ceil((timer.end-Date.now())/1000));if(!timer.seconds){timer.end=0;saveTimer();notice(tr('Je timer is klaar.','Your timer has finished.'))}}
  const out=$('#clock');if(out){out.textContent=String(Math.floor(timer.seconds/60)).padStart(2,'0')+':'+String(timer.seconds%60).padStart(2,'0');$('#duration').disabled=!!timer.end;$('#duration-sec').disabled=!!timer.end;content.querySelector('[data-act="start"]').disabled=!!timer.end;content.querySelector('[data-act="pause"]').disabled=!timer.end}
 }
 function duration(){const minutes=Math.max(0,Math.floor(Number($('#duration')?.value)||0)),seconds=Math.min(59,Math.max(0,Math.floor(Number($('#duration-sec')?.value)||0)));return Math.max(1,Math.min(10800,minutes*60+seconds))/60}
 function changeMonth(n){const [y,m]=s.day.split('-').map(Number);s.day=firstDayOfMonth(new Date(Date.UTC(y,m-1+n,1,12)).toISOString().slice(0,7));render()}
 async function action(act,b){
  switch(act){
   case 'refresh':return loadGroups();
   case 'day':s.day=b.dataset.day;return render();case 'month':s.day=firstDayOfMonth(b.dataset.ym);location.hash='calendar';return render();
   case 'prev':return changeMonth(-1);case 'next':return changeMonth(1);
   case 'login':return authDialog();case 'signup':return authDialog('signup');case 'forgot':return authDialog('reset');case 'password':return passwordDialog();
   case 'logout':try{await setPush(false,s.lang)}finally{data(await db.auth.signOut({scope:'local'}));dialog.close();location.hash='home'}return;
   case 'large':s.large=!s.large;localStorage.setItem('ff-large',s.large?'1':'0');return render();
   case 'newgroup':return groupForm(false);case 'joingroup':return groupForm(true);
   case 'enrol':{
    const code=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code));
    const digest=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
    data(await db.rpc('ff_add_activation',{g:s.group,digest}));
    return modal('<h2>'+tr('Persoonlijke activatielink','Personal activation link')+'</h2><p>'+tr('Deel deze link privé met één nieuw groepslid. Hij is zeven dagen geldig.','Share this link privately with one new member. It expires in seven days.')+'</p><label>'+tr('Link om te kopiëren','Link to copy')+'<input readonly value="'+esc(redirect+'#activate='+code)+'"></label>');
   }
   case 'invite':{const code=data(await db.rpc('ff_invite',{g:s.group}));return modal(`<h2>${tr('Uitnodigingscode','Invitation code')}</h2><p>${tr('Deel deze code privé met de mensen die mogen aansluiten. Deze code is zeven dagen geldig en vervangt de vorige.','Share this code privately with people who may join. It lasts seven days and replaces the previous code.')}</p><label>${tr('Code om te kopiëren','Code to copy')}<input readonly value="${esc(code)}"></label>`)}
   case 'pushon':case 'pushoff':await setPush(act==='pushon',s.lang);return notice(act==='pushon'?tr('Meldingen staan aan op dit toestel.','Notifications enabled on this device.'):tr('Meldingen staan uit op dit toestel.','Notifications disabled on this device.'));
   case 'log':return logDialog();case 'compose':return compose();case 'reply':return compose(b.dataset.post);
   case 'exercise':{const k=b.dataset.ex,e=exercises[k];return modal(`<h2>${e.name[ix()]}</h2><div class="movement">${illustration(k)}</div><p>${e.guide[ix()]}</p><a href="${e.video}" target="_blank" rel="noopener noreferrer">${tr('Bekijk de video','Watch the video')} · ${e.link[ix()]}</a>`)}
   case 'start':if(!timer.end){if(!timer.seconds)timer.seconds=Math.round(duration()*60);timer.end=Date.now()+timer.seconds*1000}break;
   case 'pause':updateClock();timer.end=0;break;
   case 'reset':timer.end=0;timer.duration=duration();timer.seconds=Math.round(timer.duration*60);break;
   default:return;
  }saveTimer();updateClock();
 }
 document.addEventListener('click',async e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;b.disabled=true;try{await action(b.dataset.act,b)}catch(err){const el=dialog.open&&$('#form-error');if(el)el.textContent=message(err);else notice(message(err))}finally{b.disabled=false;if(s.view==='timer')updateClock()}});
 document.addEventListener('change',e=>{const el=e.target;
  if(el.name==='kind'){const training=el.value==='training';el.form.querySelector('[data-strength]').hidden=!training;el.form.elements.effort.disabled=!training;const minutes=el.form.elements.minutes;minutes.disabled=el.value==='rest';if(minutes.disabled)minutes.value=0;return}
  if(el.type==='file'&&el.files.length){const other=el.form.elements[el.name==='file'?'camera':'file'];if(other)other.value='';return}
  switch(el.id){
   case 'group':void selectGroup(el.value);return;
   case 'level':s.level=Number(el.value);break;case 'zone':s.zone=el.value;break;case 'own':s.own=el.value==='1';break;
   case 'stats-month':if(el.validity.valid&&el.value)s.day=firstDayOfMonth(el.value);render();return;
   case 'year':if(el.validity.valid&&el.value)s.day=el.value==='2026'?firstDay:el.value+'-01-01';render();return;
   case 'duration':case 'duration-sec':timer.duration=duration();timer.seconds=Math.round(timer.duration*60);saveTimer();updateClock();return;
   default:return;
  }localStorage.setItem('ff-'+el.id,el.value);render();
 });
 $('#skip').onclick=e=>{e.preventDefault();content.focus()};
 $('#close').onclick=()=>dialog.close();$('#account').onclick=account;$('#language').onclick=()=>{s.lang=tr('en','nl');localStorage.setItem('ff-lang',s.lang);render()};
 window.addEventListener('hashchange',()=>{if(activationFromHash())return;render();content.focus();window.scrollTo(0,0)});
 window.addEventListener('online',()=>{render();void loadGroups()});window.addEventListener('offline',render);
 let lastDay=today();setInterval(()=>{updateClock();const d=today();if(d!==lastDay){if(s.day===lastDay)s.day=d;lastDay=d;safeRender()}},500);
 setInterval(()=>{if(s.group&&!document.hidden)void refresh()},30000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){updateClock();if(s.group)queueRefresh()}});
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>notice(tr('Offline installeren is op dit toestel niet gelukt.','Offline installation failed on this device.')));
 render();if(activation)activationDialog();

import {firstDay,decemberKickoff,zones,exercises,illustration,months,monthlyEffort,goal,localDay,daysInMonth,streak,totals} from './program.mjs';
const get=k=>localStorage.getItem('ff-'+k);
 const detected=Intl.DateTimeFormat().resolvedOptions().timeZone;
 const zone=zones.includes(get('zone'))?get('zone'):zones.includes(detected)?detected:zones[0];
 const s={lang:get('lang')==='en'?'en':'nl',zone,level:[1,2,3].includes(+get('level'))?+get('level'):1,large:get('large')==='1',own:get('own')==='1',day:localDay(zone)<firstDay?firstDay:localDay(zone),user:null,groups:[],group:'',members:[],days:[],posts:[],replies:[],view:'home',sync:'',problem:false};
 const tr=(nl,en)=>s.lang==='en'?en:nl, ix=()=>s.lang==='en'?1:0;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const btn=(act,label,cls='',attrs='')=>`<button type="button" class="${cls}" data-act="${act}" ${attrs}>${label}</button>`;
 const link=(path,label,cls='')=>`<a class="${cls}" href="#${path}">${label}</a>`;
 const today=()=>localDay(s.zone);
 const mine=()=>s.days.filter(r=>r.user_id===s.user?.id);
 const dt=(day,options)=>new Intl.DateTimeFormat(s.lang,{timeZone:'UTC',...options}).format(new Date(day+'T12:00:00Z'));
 const date=d=>dt(d,{day:'numeric',month:'long',year:'numeric'});
 const month=d=>dt(d,{month:'long',year:'numeric'});
 const levels=()=>[tr('Beginner','Beginner'),tr('Gemiddeld','Intermediate'),tr('Gevorderd','Advanced')];
 const options=(items,selected)=>items.map(([v,n])=>`<option value="${esc(v)}" ${String(v)===String(selected)?'selected':''}>${esc(n)}</option>`).join('');
 const who=id=>esc(s.members.find(m=>m.user_id===id)?.name||tr('Deelnemer','Member'));
 const metric=(n,l)=>`<div><p class="figure">${n}</p><p>${l}</p></div>`;
 const intro=(h,p='')=>`<div class="intro"><h1>${h}</h1>${p?`<p class="lead">${p}</p>`:''}</div>`;
 const card=(h,body,cls='')=>`<section class="card ${cls}"><h2>${h}</h2>${body}</section>`;
 const groupName=()=>esc(s.groups.find(g=>g.id===s.group)?.name||tr('Mijn familie','My family'));
 function access(){return `<div class="panel"><h2>${s.user?tr('Kies je groep','Choose your group'):tr('Je familieplek','Your family space')}</h2><p>${s.user?tr('Maak een groep of gebruik de uitnodigingscode van je familie.','Create a group or enter your family’s invitation code.'):tr('Log in om je voortgang, berichten en foto’s met je groep te delen.','Sign in to share progress, messages and photos with your group.')}</p>${s.user?link('settings',tr('Groepen beheren','Manage groups'),'btn primary'):btn('login',tr('Inloggen','Sign in'),'primary')}</div>`}

 function amount(n,unit){
  if(unit==='reps')return n.toLocaleString(s.lang)+' '+tr('herh.','reps');
  const min=Math.floor(n/60),sec=n%60;
  return [min?min+' min':'',sec||!min?sec+' s':''].filter(Boolean).join(' ');
 }
 function levelPicker(){return `<label>${tr('Mijn niveau','My level')}<select id="level">${options(levels().map((n,i)=>[i+1,n]),s.level)}</select></label>`}
 function training(d){
  const done=mine().find(r=>r.day===d),level=done?.level??s.level,g=goal(d,level);
  const own=done?done.kind==='own':s.own,rest=done?done.kind==='rest':g.rest;
  const exercise=exercises[done?.exercise_key||g.exercise];
  const legacy=done?.kind==='training'&&!done.exercise_key;
  const title=legacy?tr('Eerder geregistreerde training','Previously recorded session'):own?tr('Mijn eigen programma','My own programme'):rest?tr('Hersteldag','Recovery day'):exercise.name[ix()];
  let cue;
  if(legacy)cue=tr('Deze registratie bevat alleen sessietijd.','This check-in contains session time only.');
  else if(own)cue=tr('Volg het programma van je fysiotherapeut. Rust telt ook mee.','Follow your physiotherapist’s plan. Rest counts too.');
  else if(rest)cue=tr('Vandaag staat herstel op de kalender.','Today is a scheduled recovery day.');
  else if(g.daily)cue=tr('Dagrichtlijn','Daily guide')+' · '+amount(g.daily,g.unit)+' · '+tr('Verdeel dit over korte sets met pauzes.','Split this across short sets with rests.');
  else cue=g.unit==='reps'?tr('Kies een haalbaar aantal herhalingen.','Choose a manageable number of repetitions.'):tr('Kies een haalbare tijd en verdeel die over korte sets.','Choose a manageable duration and use short sets.');
  const progress=monthlyEffort(mine(),d,level,g);
  const target=!own&&g.target!==null?`<div class="notice"><strong>${tr('Maanddoel','Monthly goal')} · ${amount(g.target,g.unit)}</strong>${s.group?`<div>${tr('Jouw voortgang','Your progress')} · ${amount(progress,g.unit)}</div><progress class="progress" value="${progress}" max="${g.target}" aria-label="${tr('Persoonlijke maandvoortgang','Personal monthly progress')}"></progress>`:''}</div>`:'';
  const recorded=done?`<strong>✓ ${tr('Afgerond','Completed')}${done.effort?' · '+amount(done.effort,done.effort_unit):''}${done.minutes?' · '+done.minutes+' min '+tr('sessietijd','session time'):''}</strong>`:'';
  return `<section class="card"><p class="kicker">${date(d)} · ${levels()[level-1]}</p><h2>${title}</h2><p>${cue}</p>${g.month===decemberKickoff?`<p>${decemberKickoff.description[ix()]}</p>`:''}${target}${!own&&!rest&&!legacy?`<p>${exercise.guide[ix()]}</p>`:''}<div class="row">${recorded||(d>today()?`<span class="chip">${tr('Gepland','Scheduled')}</span>`:btn('log',tr('Dagdoel afvinken','Log daily goal'),'primary'))}${!own&&!rest&&!legacy?btn('exercise',tr('Instructies','Instructions'),'','data-ex="'+(done?.exercise_key||g.exercise)+'"'):''}${link('timer',tr('Timer openen','Open timer'),'btn')}</div></section>`;
 }
 function home(){
  const d=today()<firstDay?firstDay:today(), y=d.slice(0,4);
  return `<section class="hero"><img alt="" src="./art/trail.svg"><div class="copy"><p class="kicker">Family Fitness Challenge · ${y}</p><h1>${tr('Samen in beweging','Moving together')}</h1><p>${tr('Twaalf maandchallenges. Een dagelijks doel op jouw niveau.','Twelve monthly challenges. A daily goal at your own pace.')}</p>${link('calendar',tr('Mijn kalender','My calendar')+' <span aria-hidden="true">→</span>','btn accent')}</div></section><div class="heading"><h2>${tr('Jouw overzicht','Your overview')}</h2><span class="chip">${month(d)}</span></div><div class="grid">${training(d)}${s.group?card(groupName(),`<div class="statgrid">${metric(streak(mine(),today()),tr('dagen op rij voor jou','days in your streak'))}${metric(streak(s.days,today()),tr('dagen op rij als groep','days in your group streak'))}</div><hr class="rule">${link('family',tr('Naar familiedashboard','Open family dashboard'))}`,'highlight'):access()}</div><div class="heading"><h2>${tr('Maandchallenges','Monthly challenges')}</h2>${link('year',tr('Bekijk het jaar →','See the year →'))}</div>${monthCards(y,3,Number(d.slice(5,7))-1)}`;
 }

 function monthCards(year,count=12,start=0){
  if(String(year)==='2026')return `<div class="timeline">${btn('month',`<small>${month(firstDay)}</small><strong>${decemberKickoff.name[ix()]}</strong><span>${decemberKickoff.description[ix()]}</span>`,'monthbtn','data-ym="2026-12"')}</div>`;
  return `<div class="timeline">${months.slice(start,start+count).map((m,i)=>{
   const ym=year+'-'+String(start+i+1).padStart(2,'0');
   const variants=m.variants.map((v,j)=>`<span><small>${levels()[j]}</small><br>${exercises[v.exercise].name[ix()]}${v.target?' · '+amount(v.target,v.unit):''}</span>`).join('');
   return btn('month',`<small>${month(ym+'-01')}</small><strong>${m.name[ix()]}</strong>${variants||`<span>${tr('1–24 december · eerdere oefeningen op je eigen niveau.','1–24 December · revisit exercises at your own level.')}</span>`}`,'monthbtn',`data-ym="${ym}"`);
  }).join('')}</div>`;
 }
 function calendar(){
  const ym=s.day.slice(0,7),start=ym+'-01',offset=(new Date(start+'T12:00Z').getUTCDay()+6)%7,done=new Set(mine().map(r=>r.day));
  const names=tr(['Ma','Di','Wo','Do','Vr','Za','Zo'],['Mo','Tu','We','Th','Fr','Sa','Su']);
  return intro(tr('Mijn kalender','My calendar'),goal(s.day,s.level).month.name[ix()])+levelPicker()+`<div class="grid"><section class="panel calpanel"><div class="heading"><h2>${month(s.day)}</h2><div class="row">${btn('prev','←','','aria-label="'+tr('Vorige maand','Previous month')+'" '+(ym===firstDay.slice(0,7)?'disabled':''))}${btn('next','→','','aria-label="'+tr('Volgende maand','Next month')+'"' )}</div></div><div class="cal">${names.map(n=>'<b>'+n+'</b>').join('')}${'<span></span>'.repeat(offset)}${Array.from({length:daysInMonth(ym)},(_,i)=>{const d=ym+'-'+String(i+1).padStart(2,'0');return btn('day',i+1,`${done.has(d)?'checked':''} ${today()===d?'today':''}`,`${d<firstDay?'disabled ':''}data-day="${d}" aria-label="${date(d)}${done.has(d)?' ✓':''}" aria-pressed="${s.day===d}"`)}).join('')}</div><p><small>✓ ${tr('Dagdoel afgerond','Goal completed')}</small></p>${link('year',tr('Alle maandchallenges','All monthly challenges'))}</section>${training(s.day)}</div>`;
 }
 function year(){return intro(tr('Het challengejaar','Challenge year'),tr('De aantallen en tijden zijn maandtotalen. Bij oefeningen zonder vast totaal kies je zelf de hoeveelheid.','Repetition and time targets are monthly totals. For exercises without a fixed target, choose your own amount.'))+`<label>${tr('Jaar','Year')}<input type="number" id="year" min="2026" max="9999" value="${s.day.slice(0,4)}"></label>${monthCards(s.day.slice(0,4))}`}
 function timer(){return intro(tr('Trainingstimer','Training timer'),tr('Je kunt op elk moment pauzeren.','Pause whenever you like.'))+`<section class="panel"><label>${tr('Duur in minuten','Duration in minutes')}<input id="duration" type="number" min="0" max="180" value="5"></label><label>${tr('Extra seconden','Additional seconds')}<input id="duration-sec" type="number" min="0" max="59" value="0"></label><p class="clock" id="clock" role="timer">05:00</p><div class="row">${btn('start',tr('Start / hervat','Start / resume'),'primary')}${btn('pause',tr('Pauze','Pause'))}${btn('reset',tr('Opnieuw','Reset'))}</div></section>`}
 function family(){
  if(!s.group)return intro(tr('Familiedashboard','Family dashboard'))+access();
  const year=s.day.slice(0,4),ym=s.day.slice(0,7);
  const currentGoal=goal(s.day,s.level);
  const personalTarget=!s.own&&currentGoal.target?`<p>${exercises[currentGoal.exercise].name[ix()]} · ${amount(monthlyEffort(mine(),s.day,s.level),currentGoal.unit)} / ${amount(currentGoal.target,currentGoal.unit)} (${levels()[s.level-1]})</p>`:'';
  const stats=(rows,prefix)=>{const t=totals(rows,prefix);return `<div class="statgrid">${metric(t.days,tr('actieve dagen','active days'))}${metric(t.sessions,tr('afvinkingen','check-ins'))}${metric(t.minutes,tr('minuten','minutes'))}</div>`};
  return intro(groupName(),tr('Een dag telt voor de groepsreeks zodra één deelnemer het dagdoel afvinkt. Een hersteldag telt ook.','Your group streak counts each day that at least one member logs their goal. Recovery days count too.'))+`<label>${tr('Statistieken voor','Statistics for')}<input id="stats-month" type="month" min="2026-12" value="${ym}"></label><div class="grid">${card(tr('Groep · ','Group · ')+month(s.day),stats(s.days,ym))}${card(tr('Groep · ','Group · ')+year,stats(s.days,year))}${card(tr('Mijn maand','My month'),stats(mine(),ym)+personalTarget)}${card(tr('Mijn jaar','My year'),stats(mine(),year))}</div><div class="heading"><h2>${tr('Reeksen','Streaks')}</h2></div><div class="panel"><p><strong>${groupName()} · ${streak(s.days,today())} ${tr('dagen','days')}</strong></p>${s.members.map(m=>`<p>${esc(m.name)} · ${streak(s.days.filter(r=>r.user_id===m.user_id),today())} ${tr('dagen','days')}</p>`).join('')}</div>`;
 }
 function feed(album=false){
  const h=intro(album?tr('Familiealbum','Family album'):tr('Familiefeed','Family feed'));
  if(!s.group)return h+access();
  const posts=[...s.posts].sort((a,b)=>b.created_at.localeCompare(a.created_at));
  const image=p=>p.photo?`<img class="postphoto" data-photo="${esc(p.photo)}" alt="${esc(p.body)}" loading="lazy">`:'';
  if(album)return h+`<div class="album">${posts.filter(p=>p.photo).map(p=>`<figure class="card">${image(p)}<figcaption>${who(p.user_id)} · ${esc(p.body)}</figcaption></figure>`).join('')||`<p>${tr('Foto’s bij berichten verschijnen hier.','Photos attached to posts will appear here.')}</p>`}</div>`;
  return h+`<div class="row">${btn('compose',tr('Bericht plaatsen','Write a post'),'primary')}${link('album',tr('Open fotoalbum','Open photo album'),'btn')}</div><div class="heading"><h2>${tr('Berichten','Posts')}</h2></div><div class="stack">${posts.map(p=>`<article class="card post"><small>${esc(new Intl.DateTimeFormat(s.lang,{timeZone:s.zone,dateStyle:'medium',timeStyle:'short'}).format(new Date(p.created_at)))}</small><h3>${who(p.user_id)}</h3><p>${esc(p.body)}</p>${image(p)}${s.replies.filter(r=>r.post_id===p.id).sort((a,b)=>a.created_at.localeCompare(b.created_at)).map(r=>`<p class="reply"><b>${who(r.user_id)}</b> ${esc(r.body)}</p>`).join('')}${btn('reply',tr('Reageer','Reply'),'',`data-post="${p.id}"`)}</article>`).join('')||`<p>${tr('Schrijf het eerste bericht voor je familie.','Write the first post for your family.')}</p>`}</div>`;
 }
 function settings(){
  const owner=s.groups.find(g=>g.id===s.group)?.owner_id===s.user?.id;
  return intro(tr('Instellingen','Settings'))+`<div class="grid">${card(tr('Mijn voorkeuren','My preferences'),`<label>${tr('Moeilijkheid','Difficulty')}<select id="level">${options(levels().map((n,i)=>[i+1,n]),s.level)}</select></label><label>${tr('Tijdzone','Time zone')}<select id="zone">${options(zones.map(z=>[z,z.replaceAll('_',' ')]),s.zone)}</select></label><label>${tr('Trainingsplan','Training plan')}<select id="own">${options([[0,tr('Maandchallenge','Monthly challenge')],[1,tr('Eigen programma van de fysiotherapeut','My physiotherapist’s programme')]],+s.own)}</select></label><p><small>${tr('Bij revalidatie neem je de bewegingen, pauzes en duur over die je fysiotherapeut met je heeft afgesproken.','During rehabilitation, follow the movements, breaks and duration agreed with your physiotherapist.')}</small></p>${btn('large',tr('Extra grote tekst','Larger text'),'','aria-pressed="'+s.large+'"')}`)}
 ${card(tr('Mijn groepen','My groups'),s.user?`${s.group?`<label>${tr('Actieve groep','Active group')}<select id="group">${options(s.groups.map(g=>[g.id,g.name]),s.group)}</select></label>`:''}<div class="row">${btn('newgroup',tr('Groep maken','Create group'))}${btn('joingroup',tr('Code invoeren','Enter code'))}${owner?btn('enrol',tr('Nieuw familielid uitnodigen','Invite a new participant'))+btn('invite',tr('Code voor bestaand account','Code for an existing account')):''}</div>`:btn('login',tr('Inloggen','Sign in'),'primary'))}
 ${card(tr('Pushmeldingen','Push notifications'),`<p>${tr('Ontvang op dit toestel een bericht wanneer een groepsgenoot het dagdoel van vandaag afvinkt.','Receive a notification on this device when a group member logs today’s goal.')}</p>${s.user?`<div class="row">${btn('pushon',tr('Meldingen aanzetten','Enable notifications'))}${btn('pushoff',tr('Uitzetten','Disable'))}</div>`:btn('login',tr('Inloggen','Sign in'))}`)}
 ${card(tr('App installeren','Install the app'),`<p><b>iPhone</b> · ${tr('Open deze pagina in Safari. Tik op Deel en vervolgens op Zet op beginscherm. Open daarna de app via het nieuwe icoon.','Open this page in Safari. Tap Share, then Add to Home Screen. Launch from the new icon.')}</p><p><b>Android</b> · ${tr('Open het Chrome-menu en kies App installeren of Toevoegen aan startscherm.','Open the Chrome menu and choose Install app or Add to Home screen.')}</p>`)}
 </div>`;
 }
 function library(){return intro(tr('Oefenbibliotheek','Exercise library'),tr('Werk in korte sets met pauzes. Bij kruisbandrevalidatie volg je de oefeningen en belasting die je fysiotherapeut heeft vrijgegeven.','Use short sets with breaks. During ACL rehabilitation, follow the exercises and loading cleared by your physiotherapist.'))+`<div class="grid">${Object.entries(exercises).map(([k,e])=>`<section class="card"><div class="movement">${illustration(k)}</div><h2>${e.name[ix()]}</h2><p>${e.guide[ix()]}</p><a href="${e.video}" target="_blank" rel="noopener noreferrer">${tr('Instructievideo','Video guide')} · ${e.link[ix()]} ↗</a></section>`).join('')}</div>`}
 const views={home,calendar,year,timer,family,feed,album:()=>feed(true),settings,library};
export {s,tr,ix,esc,btn,link,today,date,levels,amount,views,groupName,mine};

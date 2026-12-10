import assert from 'node:assert/strict';
import {randomBytes,randomUUID,createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const ref='brbfxreljirfovthxwqx',url=`https://${ref}.supabase.co`,key='sb_publishable_J4wW3W3yMAFK-xeUJsbP0Q_lL5iU8OS';
 const admin=process.env.SUPABASE_ACCESS_TOKEN;if(!admin)throw Error('Missing Actions secret');
 const {createClient}=vm.runInThisContext('(function(){'+await readFile(new URL('../web/vendor/supabase.js',import.meta.url),'utf8')+';return supabase})()');
 const codes=Array.from({length:2},()=>randomBytes(32).toString('base64url'));
 const hashes=codes.map(c=>createHash('sha256').update(c).digest('hex'));
 const clients=[],groupIds=[];let photo,photoClient,channel;
 async function sql(query,parameters=[]){const r=await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`,{method:'POST',headers:{Authorization:'Bearer '+admin,'Content-Type':'application/json'},body:JSON.stringify({query,parameters}),signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('Fixture management returned '+r.status);return r.json()}
 function ok(r,step){if(r.error)throw Error(step+' failed ('+(r.error.code||r.error.status||r.status)+')');return r.data}
 function client(){const c=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:randomUUID()}});clients.push(c);return c}
 async function activate(c,code){const password=randomBytes(24).toString('base64url'),body={code,password,name:'QA '+randomUUID().slice(0,8)};
  const {login}=ok(await c.functions.invoke('family-activate',{body}),'activate');
  assert.equal(ok(await c.functions.invoke('family-activate',{body}),'activation retry').login,login);
  assert.ok((await c.functions.invoke('family-activate',{body:{...body,password:randomUUID()}})).error,'consumed code');
  return ok(await c.auth.signInWithPassword({email:login,password}),'sign in').user.id;
 }
 async function suite(){
  try{
   await sql("insert into ff_private.activation_slots(code_hash,group_owner,valid_until) values ($1,false,now()+interval '15 minutes')",[hashes[0]]);
   const a=client(),b=client(),anon=client(),uid=await activate(a,codes[0]);
   await sql('delete from public.ff_members where user_id=$1 and group_id=$2',[uid,'ec697d58-b912-43b5-9a7f-d49a631fdc79']);
   const group=ok(await a.rpc('ff_new_group',{group_name:'QA '+randomUUID(),display_name:'QA A'}),'group');groupIds.push(group);
   ok(await a.rpc('ff_add_activation',{g:group,digest:hashes[1]}),'invite a new account');
   const uidB=await activate(b,codes[1]);assert.ok(uid!==uidB);
   assert.equal(ok(await b.from('ff_members').select('user_id').eq('group_id',group),'membership').length,2);
   console.log('Passed: two real Auth accounts, one-time activation, idempotent retry, password login and private group membership.');
   const isolated=ok(await a.rpc('ff_new_group',{group_name:'QA '+randomUUID(),display_name:'QA A'}),'second group');groupIds.push(isolated);
   const id=randomUUID();photo=`${isolated}/${uid}/${id}.jpg`;photoClient=a;
   const bytes=Buffer.from('/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAIAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDyqiiivyI/Cj//2Q==','base64');
   ok(await a.storage.from('ff-family').upload(photo,bytes,{contentType:'image/jpeg'}),'photo upload');
   ok(await a.from('ff_posts').insert({id,group_id:isolated,body:'QA photo',photo}),'photo post');
   assert.ok((await anon.from('ff_posts').select('id')).error);
   assert.equal(ok(await b.from('ff_posts').select('id').eq('group_id',isolated),'outsider read').length,0);
   assert.ok((await b.storage.from('ff-family').createSignedUrl(photo,60)).error);
   assert.ok((await b.from('ff_replies').insert({group_id:isolated,post_id:id,body:'QA'})).error);
   assert.ok(!(await fetch(a.storage.from('ff-family').getPublicUrl(photo).data.publicUrl)).ok);
   const invitation=ok(await a.rpc('ff_invite',{g:isolated}),'group invitation');
   ok(await b.rpc('ff_join',{invitation,display_name:'QA B'}),'join');
   const signed=ok(await b.storage.from('ff-family').createSignedUrl(photo,60),'signed photo');
   const img=await fetch(signed.signedUrl);assert.equal(img.status,200);assert.ok(bytes.equals(Buffer.from(await img.arrayBuffer())));
   console.log('Passed: JPEG upload and download, album post, anonymous and nonmember access denied, private invite and member access.');
   await b.realtime.setAuth((await b.auth.getSession()).data.session.access_token);
   channel=b.channel('qa-'+randomUUID());
   let received;
   const pending=new Promise(resolve=>{received=resolve});
   const postID=randomUUID();channel.on('postgres_changes',{event:'INSERT',schema:'public',table:'ff_posts',filter:'group_id=eq.'+isolated},e=>{if(e.new.id===postID)received()});
   await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error('PostgreSQL subscription not ready')),40000);
    channel.on('system',{},msg=>{
     console.log('Realtime system:',msg.extension,msg.status,String(msg.message||'').slice(0,180));
     if(msg.extension==='postgres_changes'&&msg.status==='ok'){clearTimeout(timeout);resolve()}
    }).subscribe(status=>console.log('Realtime channel:',status));
   });
   ok(await a.from('ff_posts').insert({id:postID,group_id:isolated,body:'QA Realtime'}),'live post');
   let timeout;try{await Promise.race([pending,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Realtime delivery timeout')),15000)})])}finally{clearTimeout(timeout)}
   ok(await b.from('ff_replies').insert({group_id:isolated,post_id:postID,body:'QA reply'}),'reply');
   assert.equal(ok(await a.from('ff_replies').select('id').eq('post_id',postID),'read reply').length,1);
   console.log('Passed: authenticated Realtime event arrived in second session; reply saved and read by first member.');
   assert.ok((await a.from('ff_days').insert({group_id:isolated,day:'9999-12-31',minutes:1,kind:'training',level:1,zone:'Europe/Amsterdam'})).error);
   const kickoff={group_id:isolated,day:'2026-12-10',minutes:1,kind:'training',level:1,zone:'Europe/Amsterdam',exercise_key:'lightWallSit',effort_unit:'seconds',effort:10};
   ok(await a.from('ff_days').insert(kickoff),'log December wall sit');
   const shared=ok(await b.from('ff_days').select('exercise_key,effort_unit,effort').eq('group_id',isolated).eq('day',kickoff.day).single(),'read December check-in as another family member');
   assert.deepEqual(shared,{exercise_key:'lightWallSit',effort_unit:'seconds',effort:10});
   console.log('Passed: December wall sit saved and visible to a second account.');
   assert.ok((await a.rpc('ff_claim')).error);
   console.log('Passed: future check-in blocked and privileged delivery RPC denied to member.');
  }finally{
   let cleanupError=false;
   if(photo&&photoClient){try{ok(await photoClient.storage.from('ff-family').remove([photo]),'remove QA image')}catch{cleanupError=true}}
   if(channel)await clients[1].removeChannel(channel);
   for(const c of clients){await c.removeAllChannels();c.realtime.disconnect();c.auth.stopAutoRefresh()}
   const fixtures=await sql('select login from ff_private.activation_slots where code_hash in ($1,$2) and group_owner=false',hashes);
   for(const gid of groupIds.reverse())await sql("delete from public.ff_groups where id=$1 and name like 'QA %'",[gid]);
   for(const {login} of fixtures)await sql("delete from auth.users where email=$1 and email like '%@familyfitness.invalid'",[login]);
   for(const hash of hashes)await sql('delete from ff_private.activation_slots where code_hash=$1 and group_owner=false',[hash]);
   if(cleanupError)throw Error('Temporary photo cleanup needs review');
   console.log('Cleaned temporary groups, accounts, posts, image and QA activations.');
  }
 }
 try{await suite();process.exit(0)}catch(e){console.error(e.message);process.exit(1)}

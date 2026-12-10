const project='https://brbfxreljirfovthxwqx.supabase.co';
const key='sb_publishable_J4wW3W3yMAFK-xeUJsbP0Q_lL5iU8OS';
export const db=window.supabase.createClient(project,key,{auth:{storageKey:'ff-2027-auth'}});
export function data(result){if(result.error)throw result.error;return result.data}
export async function all(table,filters={},order='id'){
 const rows=[];
 for(let start=0;;start+=500){
  let q=db.from(table).select('*').match(filters);
  for(const col of order.split(','))q=q.order(col);
  const page=data(await q.range(start,start+499));rows.push(...page);
  if(page.length<500)return rows;
 }
}
export async function photoUrl(path){return data(await db.storage.from('ff-family').createSignedUrl(path,600)).signedUrl}
export async function compressPhoto(file){
 if(!file?.size)return null;
 if(file.size>35*1024*1024)throw Error('PHOTO_SIZE');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  const scale=Math.min(1,1440/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.76));
  if(!blob||blob.size>2097152)throw Error('PHOTO_SIZE');return blob;
 }finally{URL.revokeObjectURL(url)}
}
export async function savePost(group,user,body,file,id){
 const image=await compressPhoto(file),photo=image?group+'/'+user+'/'+id+'.jpg':null;
 const existing=async()=>data(await db.from('ff_posts').select('id').eq('id',id).maybeSingle());
 if(await existing())return;
 if(image){const r=await db.storage.from('ff-family').upload(photo,image,{contentType:'image/jpeg',upsert:false,cacheControl:'0'});
 if(r.error&&Number(r.error.statusCode)!==409&&!/already exists/i.test(r.error.message))throw r.error;}
 const r=await db.from('ff_posts').insert({id,group_id:group,body,photo});
 if(r.error&&!(await existing())){
  if(photo&&r.status>=400&&r.status<500)await db.storage.from('ff-family').remove([photo]);
  throw r.error;
 }
}
export async function setPush(on,lang){
 if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){if(on)throw Error('NO_PUSH');return}
 if(on && await Notification.requestPermission()!=='granted')throw Error('NO_PERMISSION');
 const reg=await navigator.serviceWorker.getRegistration(new URL('.',location.href).href);
 if(!reg?.active){if(on)throw Error('NO_PUSH');return}
 let sub=await reg.pushManager.getSubscription();
 if(!on){if(sub){await sub.unsubscribe();data(await db.from('ff_devices').delete().eq('endpoint',sub.endpoint))}return}
 if(!sub){
  const res=await fetch(project+'/functions/v1/family-push',{headers:{apikey:key}});
  if(!res.ok)throw Error('PUSH_SETUP');const {publicKey}=await res.json();
  const padded=publicKey.replace(/-/g,'+').replace(/_/g,'/');const keyBytes=Uint8Array.from(atob(padded),c=>c.charCodeAt(0));
  sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes});
 }
 const {endpoint,keys}=sub.toJSON(), fields={...keys,lang};
 const current=data(await db.from('ff_devices').select('endpoint').eq('endpoint',endpoint).maybeSingle());
 const result=current?await db.from('ff_devices').update(fields).eq('endpoint',endpoint):await db.from('ff_devices').insert({endpoint,...fields});
 if(result.error){await sub.unsubscribe();throw result.error}
}


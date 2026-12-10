export const zones = ['Europe/Amsterdam', ...['Sydney','Melbourne','Brisbane','Adelaide','Darwin','Perth','Hobart','Lord_Howe','Broken_Hill','Eucla','Lindeman'].map(city=>'Australia/'+city)];
export const exercises = {
 walk: { name:['Wandelen','Walking'], guide:['Loop op een vlakke, vertrouwde route. Kies een tempo waarbij je kunt praten en pauzeer wanneer je wilt.','Choose a familiar, level route. Walk at a pace that lets you talk and pause whenever you like.'], video:'https://www.nhs.uk/live-well/exercise/strength-and-flex-exercise-plan-how-to-videos/', link:['NHS · wandeltechniek','NHS · walking technique'] },
 chest: {name:['Zittende borstopener','Seated chest opener'],guide:['Zit rechtop op een stabiele stoel. Open je armen iets naar opzij en beweeg je borst zachtjes naar voren. Adem rustig en ontspan weer.','Sit tall on a stable chair. Open your arms slightly to the sides and gently lift your chest. Breathe comfortably, then relax.'],video:'https://www.youtube.com/watch?v=bAsTJg24gck&t=213s',link:['BHF · zittend bewegen','BHF · seated mobility']},
 ankle:{name:['Enkels bewegen','Ankle mobility'],guide:['Zit gesteund. Til één voet een klein stukje op als dat comfortabel is. Wijs je tenen van je af en trek ze rustig terug. Wissel van kant.','Sit with support. Lift one foot a little if comfortable. Point your toes away and gently pull them back. Change sides.'],video:'https://www.youtube.com/watch?v=bAsTJg24gck',link:['BHF · zittend bewegen','BHF · seated mobility']},
 shoulders:{name:['Schouders rollen','Shoulder rolls'],guide:['Zit ontspannen. Beweeg je schouders langzaam omhoog, naar achteren en omlaag. Houd de cirkels klein en adem door.','Sit comfortably. Slowly roll your shoulders up, back and down. Keep the circles small and breathe freely.'],video:'https://www.youtube.com/watch?v=bAsTJg24gck',link:['BHF · zittend bewegen','BHF · seated mobility']}
};
export const months=[
 ['De eerste stappen','First steps','walk','ankle',5],['Soepele schouders','Supple shoulders','shoulders','chest',4],
 ['Een blokje om','Around the block','walk','shoulders',6],['Enkels in beweging','Active ankles','ankle','walk',4],
 ['Open houding','Open posture','chest','shoulders',5],['Samen op pad','Walk together','walk','ankle',7],
 ['Rustig losmaken','Loosen up','shoulders','ankle',4],['Een frisse wandeling','A fresh-air walk','walk','chest',6],
 ['Soepel aan tafel','Chair mobility','ankle','shoulders',5],['Ruimte voor beweging','Room to move','chest','walk',5],
 ['Je eigen ritme','Find your rhythm','shoulders','walk',6],['De laatste etappe','The final stretch','walk','chest',6]
];
export function localDay(zone,instant=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(instant);
 return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
}
export function shiftDay(day,offset){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10)}
export function daysInMonth(ym){const [y,m]=ym.split('-').map(Number);return new Date(Date.UTC(y,m,0)).getUTCDate()}
export function goal(day,level=1){
 const d=new Date(day+'T12:00:00Z'), month=months[d.getUTCMonth()], rest=d.getUTCDay()===0;
 return {month,rest,exercise:d.getUTCDate()%2?month[2]:month[3],minutes:rest?0:month[4]+(level-1)*3};
}
export function streak(records,today){
 const days=new Set(records.map(r=>r.day));let cursor=days.has(today)?today:shiftDay(today,-1),n=0;
 while(days.has(cursor)){n++;cursor=shiftDay(cursor,-1)}return n;
}
export function totals(records,prefix){const selected=records.filter(r=>r.day.startsWith(prefix));return {days:new Set(selected.map(r=>r.day)).size,sessions:selected.length,minutes:selected.reduce((sum,r)=>sum+r.minutes,0)}}


export const zones = ['Europe/Amsterdam', ...['Sydney','Melbourne','Brisbane','Adelaide','Darwin','Perth','Hobart','Lord_Howe','Broken_Hill','Eucla','Lindeman'].map(city=>'Australia/'+city)];
export { exercises, illustration } from './strength.mjs';

 function reps(exercise,target=null){return {exercise,unit:'reps',target}}
 function seconds(exercise,target=null){return {exercise,unit:'seconds',target}}
 function challenge(nl,en,...variants){return {name:[nl,en],variants}}
 export const months=[
  challenge('Planken','Planks',seconds('inclinePlank'),seconds('plank',40*60),seconds('plank',80*60)),
  challenge('Roeien','Rows',reps('bandRow'),reps('row',400),reps('row',800)),
  challenge('Stoelkracht en wall sits','Chair strength and wall sits',reps('sitStand'),seconds('lightWallSit'),seconds('wallSit')),
  challenge('Schouderdrukken','Shoulder presses',reps('lightPress'),reps('press',250),reps('press',500)),
  challenge('Bird dogs en dead bugs','Bird dogs and dead bugs',reps('birdDog'),reps('deadBug',500),reps('deadBug',1000)),
  challenge('Squats','Squats',reps('chairSquat'),reps('squat',500),reps('squat',1000)),
  challenge('Trekken en optrekken','Rows and pull-ups',reps('bandRow'),reps('assistedPullup'),reps('pullup')),
  challenge('Zijwaartse stabiliteit','Side stability',seconds('standingSide'),seconds('kneeSidePlank'),seconds('sidePlank')),
  challenge('Heupkracht','Hip strength',reps('bridge'),reps('deadlift'),reps('swing')),
  challenge('Lunges','Lunges',reps('supportedLunge'),reps('reverseLunge'),reps('weightedLunge')),
  challenge('Gewicht dragen','Loaded carries',seconds('farmerCarry'),seconds('suitcaseCarry'),seconds('heavyCarry')),
  challenge('Adventchallenge','Advent challenge')
 ];
export const firstDay = '2026-12-10';
export const decemberKickoff = {
 name: ['Wall sits en push-ups', 'Wall sits and push-ups'],
 description: ['10–31 december · Eén dag muurzit, één dag push-ups en één dag herstel. Daarna begint de ronde opnieuw.', '10–31 December · One day of wall sits, one day of push-ups and one recovery day. Then repeat.']
};
export function firstDayOfMonth(ym) {
 return ym === firstDay.slice(0,7) ? firstDay : ym + '-01';
}
export function localDay(zone,instant=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(instant);
 return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
}
export function shiftDay(day,offset){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10)}
export function daysInMonth(ym){const [y,m]=ym.split('-').map(Number);return new Date(Date.UTC(y,m,0)).getUTCDate()}

 export function goal(day,level=1){
  if(day >= firstDay && day <= '2026-12-31'){
   const phase = (Number(day.slice(8)) - 10) % 3;
   const push = phase === 1, rest = phase === 2;
   const exercise = push ? ['wallPushup','inclinePushup','floorPushup'][level-1] : level === 1 ? 'lightWallSit' : 'wallSit';
   const daily = rest ? null : (push ? [5,8,12] : [10,20,30])[level-1];
   return {month:decemberKickoff,exercise,unit:push?'reps':'seconds',daily,rest,target:null,advent:false};
  }
  const date=new Date(day+'T12:00:00Z');
  const index=date.getUTCMonth(), n=date.getUTCDate(),weekday=date.getUTCDay();
  const advent=index===11;
  // Sundays are recovery days. Advent repeats the eleven themes through 24 December.
  const rest=weekday===0||(advent&&n>24);
  const month=months[index];
  // Count actual training dates rather than advancing the Advent sequence on Sundays.
  let position=0,inMonth=0;
  for(let i=1;i<=daysInMonth(day.slice(0,7));i++){
   const w=(weekday+i-n+35)%7;
   if(w!==0&&(!advent||i<=24)){
    inMonth++;
    if(i<=n)position++;
   }
  }
  const theme=advent?months[Math.max(0,position-1)%11]:month;
  const variant=theme.variants[level-1];
  const target=advent?null:variant.target;
  const daily=!rest&&target!==null?Math.floor(position*target/inMonth)-Math.floor((position-1)*target/inMonth):null;
  return {month,exercise:variant.exercise,unit:variant.unit,target,daily,rest,advent};
 }
 export function monthlyEffort(rows,day,level,g=goal(day,level)){
  return rows.filter(r=>r.day.startsWith(day.slice(0,7))&&r.kind==='training'&&r.level===level&&r.exercise_key===g.exercise&&r.effort_unit===g.unit).reduce((sum,r)=>sum+(r.effort||0),0);
 }
export function streak(records,today){
 const days=new Set(records.map(r=>r.day));let cursor=days.has(today)?today:shiftDay(today,-1),n=0;
 while(days.has(cursor)){n++;cursor=shiftDay(cursor,-1)}return n;
}
export function totals(records,prefix){const selected=records.filter(r=>r.day.startsWith(prefix));return {days:new Set(selected.map(r=>r.day)).size,sessions:selected.length,minutes:selected.reduce((sum,r)=>sum+r.minutes,0)}}


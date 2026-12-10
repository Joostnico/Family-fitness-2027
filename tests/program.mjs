import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { exercises, illustration, months, monthlyEffort, goal, localDay, zones, daysInMonth, shiftDay, streak, totals } from '../web/program.mjs';

 test('Every variant has instructions; quantified months sum exactly across seasons',()=>{
  const targets={1:[null,2400,4800],2:[null,400,800],4:[null,250,500],5:[null,500,1000],6:[null,500,1000]};
  assert.equal(months.length,12);
  for(const year of ['2027','2028','2029'])for(let month=1;month<=12;month++){
   const ym=year+'-'+String(month).padStart(2,'0');
   for(let level=1;level<=3;level++){
    const target=targets[month]?.[level-1]??null;
    let total=0;
    for(let i=1;i<=daysInMonth(ym);i++){
     const day=ym+'-'+String(i).padStart(2,'0'),g=goal(day,level),e=exercises[g.exercise];
     assert.ok(e.name.every(Boolean)&&e.guide.every(Boolean)&&e.link.every(Boolean));
     assert.ok(illustration(g.exercise).includes('<svg'));assert.match(e.video,/^https:\/\//);
     assert.equal(g.target,target);
     assert.equal(g.rest,new Date(day+'T12:00Z').getUTCDay()===0||(month===12&&i>24));
     if(g.rest||target===null)assert.equal(g.daily,null);else {assert.ok(Number.isInteger(g.daily)&&g.daily>0);total+=g.daily}
    }
    assert.equal(total,target??0);
   }
  }
  assert.equal(goal('2027-01-01',2).unit,'seconds');assert.equal(goal('2027-02-01',2).unit,'reps');
  assert.equal(goal('2027-07-01',3).exercise,'pullup');assert.equal(goal('2027-09-01',3).exercise,'swing');
  assert.equal(goal('2027-12-01',1).exercise,'inclinePlank');assert.equal(goal('2027-12-02',1).exercise,'bandRow');
  assert.equal(daysInMonth('2028-02'),29);
 });
 test('December 2026 rotates wall sits, push-ups and recovery until New Year',()=>{
  const wall=['lightWallSit','wallSit','wallSit'],push=['wallPushup','inclinePushup','floorPushup'];
  for(let n=10;n<=31;n++)for(let level=1;level<=3;level++){
   const g=goal('2026-12-'+n,level),phase=(n-10)%3;
   assert.equal(g.rest,phase===2);
   if(!g.rest){
    assert.equal(g.exercise,(phase===0?wall:push)[level-1]);
    assert.equal(g.unit,phase===0?'seconds':'reps');
    assert.equal(g.daily,(phase===0?[10,20,30]:[5,8,12])[level-1]);
    assert.ok(illustration(g.exercise).includes('<svg'));
   }
  }
 });
 test('Monthly progress counts the selected level, unit and exercise only',()=>{
  const row={day:'2027-02-01',level:2,exercise_key:'row',kind:'training',effort_unit:'reps',effort:14};
  const rows=[row,{...row,effort:7},{...row,level:3},{...row,day:'2028-02-06'},{...row,exercise_key:'bandRow'},{...row,effort_unit:'seconds'},{...row,kind:'own'},{day:'2027-02-02',level:2,minutes:3}];
  assert.equal(monthlyEffort(rows,row.day,2),21);
 });
test('Training days follow the selected IANA timezone at midnight and DST',()=>{
 const t=new Date('2027-01-01T14:00:00Z');assert.equal(localDay('Europe/Amsterdam',t),'2027-01-01');assert.equal(localDay('Australia/Sydney',t),'2027-01-02');
 assert.equal(localDay('Australia/Perth',t),'2027-01-01');assert.equal(localDay('Europe/Amsterdam',new Date('2027-03-28T22:30Z')),'2027-03-29');
 for(const z of zones)assert.match(localDay(z,t),/^2027-01-0[12]$/);
});
test('Streaks span months, count each group day once and allow today to remain open',()=>{
 const rows=['2027-01-30','2027-01-31','2027-01-31','2027-02-01'].map(day=>({day,minutes:5}));
 assert.equal(streak(rows,'2027-02-02'),3);assert.equal(streak(rows,'2027-02-03'),0);assert.equal(streak([], '2027-02-01'),0);
 assert.deepEqual(totals(rows,'2027-01'),{days:2,sessions:3,minutes:15});assert.equal(totals(rows,'2027').minutes,20);
});
test('Offline shell and install icons exist at relative project paths',async()=>{
 const base=new URL('../web/',import.meta.url), sw=await readFile(new URL('sw.js',base),'utf8');
 for(const file of ['index.html','app.mjs','api.mjs','views.mjs','program.mjs','strength.mjs','style.css','vendor/supabase.js','manifest.webmanifest']){assert.ok(sw.includes("'./"+file+"'"));await access(new URL(file,base))}
 const manifest=JSON.parse(await readFile(new URL('manifest.webmanifest',base)));assert.equal(manifest.scope,'./');for(const icon of manifest.icons)await access(new URL(icon.src,base));
 await access(new URL('art/trail.svg',base));
});

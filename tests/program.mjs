import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { exercises, goal, localDay, zones, daysInMonth, shiftDay, streak, totals } from '../web/program.mjs';
test('Every day across two seasons has a bilingual goal at all three levels',()=>{
 let days=0;
 for(let d='2027-01-01';d<'2029-01-01';d=shiftDay(d,1)){
  days++;
  const goals=[1,2,3].map(l=>goal(d,l));
  for(const g of goals){assert.ok(exercises[g.exercise].guide.every(Boolean));assert.ok(g.month[0]&&g.month[1]);assert.equal(g.rest,g.minutes===0)}
  if(!goals[0].rest)assert.ok(goals[0].minutes<goals[1].minutes&&goals[1].minutes<goals[2].minutes);
 }
 assert.equal(days,731);assert.equal(daysInMonth('2028-02'),29);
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
 for(const file of ['index.html','app.mjs','api.mjs','views.mjs','program.mjs','style.css','vendor/supabase.js','manifest.webmanifest']){assert.ok(sw.includes("'./"+file+"'"));await access(new URL(file,base))}
 const manifest=JSON.parse(await readFile(new URL('manifest.webmanifest',base)));assert.equal(manifest.scope,'./');for(const icon of manifest.icons)await access(new URL(icon.src,base));
 for(const k of [...Object.keys(exercises),'trail'])await access(new URL('art/'+k+'.svg',base));
});

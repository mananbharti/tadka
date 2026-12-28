import { decide } from '../src/core/decide.mjs';
// dev: used while tuning the word lists. held: written at the same time, read only for the final score.
const dev = { up: [
['ek racing game bana do jisme auto rickshaw ho','game'],['make a solar system thing','simulation'],['build me a 3d jet engine that opens up','machine'],
['bhai ek website bana de mere dost ki gym ke liye','site'],['i want a cool animation for my startup intro','film'],['create a pomodoro app','app'],
['mujhe ek 3d holi festival scene chahiye','scene'],['a lighthouse in a storm at night, three.js, 20 seconds','scene'],['can you make a physics simulation of dominos','simulation'],
['tadka: chai stall at 5am',null],['pixel art knight idle animation banao','any'],['make something that shows how a transformer model works visually','explainer'],
['build a multi agent system that researches hackathons for me','agent'],['yaar kuch crazy bana three js me','scene'],['एक क्रिकेट गेम बनाओ','game'],
['new game banana hai cricket ka gully wala','game'],['Make a tool to split hostel bills','app'],['draw a peacock svg','art'],['make a lava lamp','scene'],['upgrade this prompt: make a city','scene'],
], skip: ['hi','thanks bro','button ka color change kar do','make it blue','why is my build failing','how do i make a game in unity','fix the login bug','error aa raha hai npm install me',
'write an email to my teacher','what is a shader','raw: make a game','/help','add a dark mode toggle to the app','isme sound bhi daal do','make the header smaller','commit and push','kya haal hai',
'make me a study timetable','explain gravity to me','the game is not working on mobile','continue','create a function that reverses a string','summarize this video','game kaise banate hai','i want to sleep'] };
const held = { up: [
['make a kite flying game for makar sankranti','game'],['ek portfolio site bana do mera','site'],['build a black hole simulation','simulation'],['mechanical watch 3d model banao with exploded view','machine'],
['can u make a 30 sec promo video for my chai brand','film'],['mujhe expense tracker app chahiye simple sa','app'],['a snowy mountain village with a train passing, webgl','scene'],['design a landing page for an ai tutor','site'],
['create an agent workflow that reviews my code and fixes it','agent'],['ek interactive explainer banao binary search ka','explainer'],['make a tiger mascot logo','art'],['generate a rainy mumbai street in 3d','scene'],
['let us build a zombie survival fps','game'],['banao ek fish aquarium jisme machli khana khaye','scene'],['make an app where i can track my gym','app'],['fluid simulation banana hai mouse se control ho','simulation'],
['enhance: snake game but underwater','game'],['build a chrome extension to block reels','app'],['make a wingsuit thing where u fly through a canyon','scene'],['ek video bana do black money pe 20 second ka','film'],
], skip: ['ok do it','isko thoda bada karo','is three.js better than babylon','what should i build for the hackathon','rename the file to index.html','app crash ho raha hai','make this faster',
'kaise ho','write a leave application for college','how to deploy a website for free','remove the footer','which game engine should i learn','my website got 200 visitors today','give me 5 names for my app',
'refactor the game loop','make a list of colleges in punjab','translate this page to hindi','can you explain this animation','run the tests','make the car red','good morning','send it','kal ka plan kya hai','make sure the api key is hidden','make a sql query for top users'] };
let failed = 0;
function run(name, s, show) {
  let ok = 0, n = 0, kindOk = 0, kn = 0; const bad = [];
  for (const [t, k] of s.up) { const d = decide(t); n++; if (d.action === 'upgrade') { ok++; if (k && k !== 'any') { kn++; d.kind === k ? kindOk++ : bad.push(`KIND ${t} -> ${d.kind}`); } } else bad.push(`MISSED ${t} (${d.reason})`); }
  for (const t of s.skip) { const d = decide(t); n++; d.action === 'skip' ? ok++ : bad.push(`FALSE UPGRADE ${t} (${d.reason}/${d.kind})`); }
  console.log(`${name}: ${ok}/${n} right, kind ${kindOk}/${kn}`); failed += bad.length; if (show) bad.forEach((b) => console.log('  ' + b));
}
run("dev", dev, true); run("held", held, true);
if (failed) process.exitCode = 1;
// Real short prompts from the collection. All asked for a build, so all should be upgraded.
import { readFileSync, existsSync } from 'node:fs';
if (existsSync('/tmp/corpus.json')) { const c = JSON.parse(readFileSync('/tmp/corpus.json')); const miss = c.filter((t) => decide(t).action !== 'upgrade'); console.log(`collection: ${c.length - miss.length}/${c.length} upgraded`); if (process.argv.includes('--miss')) miss.forEach((m) => console.log('  ' + m.slice(0, 110).replace(/\n/g, ' ') + ' [' + decide(m).reason + ']')); }

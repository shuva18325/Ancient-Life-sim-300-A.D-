/* 🖐 V91 — THE SLAP, THE MORNING ON ENTER, THE FIRST-PERSON LENGTH
   ---------------------------------------------------------------------
   SPACE in a woohoo is his hand: it winds up, lands, and leaves a handprint that stays. ENTER slips away to the
   morning. Presses during the prelude do nothing and are not kept. The print is a soft pink, not a red blot, and it
   shows in first person too, where his length is his own colour and goes into her rather than floating under her.
   Run against the build before with FILE=…: it fails there.                */
const {chromium}=require('playwright');
const FILE=process.env.FILE || ('file://'+require('path').resolve(__dirname,'..','index.html'));
let pass=0, fail=0;
const ok=(name,cond,note)=>{ if(cond){pass++; console.log('  PASS  '+name+(note?'   '+note:''));}
                             else {fail++; console.log('  FAIL  '+name+(note?'   '+note:''));} };
(async()=>{
  const br=await chromium.launch();
  const pg=await br.newPage({viewport:{width:1280,height:720}});
  const errs=[]; pg.on('pageerror',e=>errs.push(''+e));
  await pg.goto(FILE);
  const start=async(pov, vi)=>{
    await pg.evaluate((pov)=>{ localStorage.clear(); localStorage.setItem('SANDSTEEL_ADULT','1'); localStorage.setItem('ss_pov', JSON.stringify({on:pov})); }, pov);
    await pg.reload(); await pg.waitForTimeout(500);
    await pg.evaluate(()=>{ const S=window.__SS; S.newDemo('P','rome','roman'); const G=S.G; G.married=true; G.hasVilla=true; G.lastLoveDay=1; G.day=400;
      const w=S.makeBride('roman',true,9,{male:false}); w.male=false; w.eth='roman'; w.quirks=[]; w.flaws=[]; G.wife=w; S.enterMap(); S.startBedScene('fun','vigil','bed'); });
    for(let i=0;i<80;i++){ if(await pg.evaluate(()=>!!window.__SS.getBC())) break; await pg.waitForTimeout(100); }
    if(vi!==undefined) await pg.evaluate((vi)=>{ const B=window.__SS.getBC(); B.t=1500; B.forcePose=vi; B.dur=99999; }, vi);
  };
  const crisp=()=>pg.evaluate(()=>{ const tx=document.getElementById('gtext'); const c=document.createElement('canvas'); c.width=1920; c.height=1080; c.getContext('2d').drawImage(tx,0,0); return c.toDataURL(); });

  console.log('\n=== 🖐 THE SLAP ===');
  await start(false);
  for(let i=0;i<4;i++){ await pg.keyboard.press('Space'); await pg.waitForTimeout(50); }
  const pre=await pg.evaluate(()=>{ const B=window.__SS.getBC(); return {slaps:(B.slaps||[]).length, anim:!!B.slapAnim, q:B.slapQ}; });
  ok('SPACE during the prelude does nothing, and is not kept for later', pre.slaps===0 && !pre.anim && pre.q===undefined, JSON.stringify(pre));
  await pg.evaluate(()=>{ const B=window.__SS.getBC(); B.t=1500; B.forcePose=2; B.dur=99999; });
  await pg.waitForTimeout(400);
  const acts=await pg.evaluate(()=>document.getElementById('sceneacts').innerText.replace(/\n/g,' '));
  ok('the scene bar offers 🖐 SLAP and ⏎ TO THE MORNING', /SLAP/.test(acts) && /TO THE MORNING/.test(acts), acts);
  const t0=await pg.evaluate(()=>window.__SS.getBC().t);
  await pg.keyboard.press('Space'); await pg.waitForTimeout(80);
  const wind=await pg.evaluate(()=>{ const B=window.__SS.getBC(); return {anim:!!B.slapAnim, n:(B.slaps||[]).length}; });
  ok('SPACE in a position starts his swing', wind.anim, JSON.stringify(wind));
  await pg.waitForTimeout(500);
  const hit=await pg.evaluate(()=>{ const B=window.__SS.getBC(); const m=(B.slaps||[])[0]; return {n:(B.slaps||[]).length, side:m&&m.side, seed:m&&m.seed, face:B.slapFace&&B.slapFace.after, heat:B.slapHeat}; });
  ok('it lands: a mark is recorded, her face answers, and the heat goes up', hit.n===1 && hit.seed>0 && !!hit.face && hit.heat>0, JSON.stringify(hit));
  const t1=await pg.evaluate(()=>window.__SS.getBC().t);
  ok('…and the scene goes on (SPACE no longer skips to the morning)', t1>t0 && await pg.evaluate(()=>!!window.__SS.getBC()), 't '+(t0|0)+' → '+(t1|0));
  for(let i=0;i<5;i++){ await pg.keyboard.press('Space'); await pg.waitForTimeout(90); }
  await pg.waitForTimeout(700);
  const run=await pg.evaluate(()=>(window.__SS.getBC().slaps||[]).length);
  ok('a quick run of presses comes as a rhythm of slaps, not one, not five at once', run>=3 && run<=6, run+' marks');
  // the print on the crisp overlay: pink, not crimson
  const px=await pg.evaluate(()=>{ const tx=document.getElementById('gtext'), d=tx.getContext('2d').getImageData(0,0,tx.width,tx.height).data; let n=0, r=0, g=0, b=0, crimson=0;
    for(let i=0;i<d.length;i+=16){ if(d[i+3]>40 && d[i]>140 && d[i]>d[i+1]+30 && d[i]>d[i+2]+25){ n++; r+=d[i]; g+=d[i+1]; b+=d[i+2]; if(d[i+1]<60 && d[i+2]<60 && d[i+3]>200) crimson++; } }
    return {n, r:Math.round(r/Math.max(1,n)), g:Math.round(g/Math.max(1,n)), b:Math.round(b/Math.max(1,n)), crimson}; });
  ok('the handprints are painted on the crisp overlay', px.n>150, px.n+' reddish px');
  ok('…a soft pink-red flush, not a blot of blood', px.g>70 && px.crimson<px.n*0.08, 'mean rgb '+px.r+','+px.g+','+px.b+' · crimson '+px.crimson);
  // his arm is in front of the marks: drawn through the mask, not over him
  const masked=await pg.evaluate(()=>typeof window.__SLAPERR==='undefined' || window.__SLAPERR.length===0);
  ok('no errors painting the marks', masked);
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(1600);
  ok('ENTER slips away to the morning', !(await pg.evaluate(()=>!!window.__SS.getBC())));

  console.log('\n=== 👁 THE FIRST PERSON ===');
  await start(true, 2); await pg.waitForTimeout(500);
  for(let i=0;i<2;i++){ await pg.keyboard.press('Space'); await pg.waitForTimeout(420); }
  await pg.waitForTimeout(600);
  const pv=await pg.evaluate(()=>({n:window.__povN||0, err:(window.__POVERR||[]).slice(0,2), L:window.__lenD, slaps:(window.__SS.getBC().slaps||[]).length, wy:window.__POVST&&window.__POVST.wy.slice()}));
  ok('the first person draws, with no errors', pv.n>10 && !pv.err.length, JSON.stringify(pv.err));
  ok('the slaps land in first person too', pv.slaps>=2, pv.slaps+' marks');
  ok('his length runs from his root into her (it does not float under her)', pv.L && pv.L.E && pv.L.B && pv.L.B[1]>pv.L.E[1] && pv.L.Ls>8, pv.L? 'E '+pv.L.E.map(v=>v|0)+' · B '+pv.L.B.map(v=>v|0)+' · '+(pv.L.Ls|0) : 'none');
  ok('her cheeks bounce within reason (no gap opening under her back)', pv.wy && Math.abs(pv.wy[0])<=6 && Math.abs(pv.wy[1])<=6, JSON.stringify(pv.wy));
  const fps=await pg.evaluate(async()=>{ let n=0; const t0=performance.now(); while(performance.now()-t0<2000){ await new Promise(r=>requestAnimationFrame(()=>r())); n++; } return n/2; });
  ok('it keeps a playable frame rate here (headless, software drawing; loose, as the suite runs in parallel)', fps>=8, fps.toFixed(1)+' fps');

  console.log('\n--- PAGE ERRORS ---'); ok('none', errs.length===0, errs.slice(0,3).join(' | '));
  console.log(fail? ('\n✗ '+fail+' FAILED   ('+(pass+fail)+' checks)') : ('\nALL GREEN   ('+pass+' checks)'));
  await br.close(); process.exit(fail? 1 : 0);
})();

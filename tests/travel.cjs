/* 🐎 V92 — TRAVEL WORKS IN EVERY WORLD, THE OLD TOWN BAR IS BACK, AND THE ROAD PLAYS OUT ON THE MAP
   ---------------------------------------------------------------------
   A player starting in Asia or Wa found every province locked (their tiers start at 3, and the Roman ladder needed
   45–70 popularity for them), and the travel window crashed outside Rome. The town bar had been folded into five
   doors. Now: a world's lowest tier is open on day one, the window works in every atlas, the old buttons are all on
   the bar, and pressing GO shows your rider (or chariot, or ship) crossing the map before you arrive.
   Run against the build before with FILE=…: it fails there.                */
const {chromium}=require('playwright');
const FILE=process.env.FILE || ('file://'+require('path').resolve(__dirname,'..','index.html'));
let pass=0, fail=0;
const ok=(name,cond,note)=>{ if(cond){pass++; console.log('  PASS  '+name+(note?'   '+note:''));}
                             else {fail++; console.log('  FAIL  '+name+(note?'   '+note:''));} };
(async()=>{
  const br=await chromium.launch();
  const pg=await br.newPage({viewport:{width:1280,height:800}});
  const errs=[]; pg.on('pageerror',e=>errs.push(''+e));
  await pg.goto(FILE);
  await pg.evaluate(()=>{ localStorage.clear(); localStorage.setItem('ss_bar_hubs','1'); }); await pg.reload(); await pg.waitForTimeout(500);
  const start=async(home,arch,world,extra)=>{ await pg.evaluate((x)=>{ const S=window.__SS; S.newDemo('P',x[0]||undefined,x[1]); S.G.world=x[2]; S.G.food=60; Object.assign(S.G, x[3]||{}); S.enterMap(); }, [home,arch,world,extra]);
    for(let i=0;i<6;i++){ await pg.waitForTimeout(500); const onMap=await pg.evaluate(()=>[...document.querySelectorAll('.screen.on')].some(s=>s.id==='scr-map') && document.querySelectorAll('#region-layer .region').length>0);   // (a street event or a family moment can come first: that is the game, not a bug)
      if(onMap) break; await pg.evaluate(()=>{ document.querySelectorAll('div[id$="-ov"]').forEach(d=>d.style.display='none'); window.__SS.enterMap(); }); }
    await pg.waitForTimeout(2300); };
  const pins=()=>pg.evaluate(()=>{ const P=[...document.querySelectorAll('#region-layer .region')]; return {n:P.length, open:P.filter(p=>!p.classList.contains('locked')).length, cur:P.filter(p=>p.classList.contains('cur')).map(p=>p.dataset.rid)}; });

  console.log('\n=== 🗺 EVERY WORLD CAN TRAVEL ON THE FIRST DAY ===');
  for(const [h,a,w,min] of [['Luoyang','Han','east',10],['Rome','Roman','west',3],['Kyoto','Wa','wa',5]]){
    await start(h,a,w,{pop:5}); const P=await pins();
    ok(w+': at 5 popularity there are provinces to go to, and where you stand is a pin on the map', P.open>=min && P.cur.length===1, P.open+' of '+P.n+' open · you are at '+P.cur.join(','));
  }
  await start('Luoyang','Han','east',{pop:5});
  const far=await pg.evaluate(()=>{ const P=[...document.querySelectorAll('#region-layer .region.locked')][0]; if(!P) return null; P.click(); return [...document.querySelectorAll('.toast,#toast,[class*=toast]')].map(e=>e.textContent).join(' ').trim(); });
  ok('a province still out of reach says how much popularity it needs', far===null || /Popularity/.test(far), far||'(none locked)');

  console.log('\n=== 🐎 THE ROAD, ON THE MAP ===');
  await start('Luoyang','Han','east',{pop:30, mount:2});
  const clicked=await pg.evaluate(()=>{ const p=[...document.querySelectorAll('#region-layer .region')].find(x=>!x.classList.contains('locked') && !x.classList.contains('cur')); if(!p) return null; p.click(); return p.dataset.rid; });
  await pg.waitForTimeout(400);
  const win=await pg.evaluate(()=>({scr:[...document.querySelectorAll('.screen.on')].map(s=>s.id).join(','), dis:document.getElementById('btn-travel-go').disabled, body:document.getElementById('travel-body').innerText.replace(/\s+/g,' ').slice(0,80)}));
  ok('clicking a province opens the journey window (days, rations, mount) in Asia', win.scr.includes('scr-travel') && !win.dis, clicked+' · '+win.body);
  const food0=await pg.evaluate(()=>window.__SS.G.food);
  await pg.click('#btn-travel-go'); await pg.waitForTimeout(700);
  const mid=await pg.evaluate(()=>({ride:!!document.getElementById('travel-ride'), mode:window.__rideP&&window.__rideP[2], scr:[...document.querySelectorAll('.screen.on')].map(s=>s.id).join(','), cur:window.__SS.G.current}));
  ok('GO shows the journey on the map: your rider on the road (a Han rider on a Ferghana “heavenly horse”)', mid.ride && mid.scr.includes('scr-map') && mid.mode==='heavenly', JSON.stringify(mid));
  await pg.waitForTimeout(3800);
  const end=await pg.evaluate(()=>({ride:!!document.getElementById('travel-ride'), cur:window.__SS.G.current, food:window.__SS.G.food, scr:[...document.querySelectorAll('.screen.on')].map(s=>s.id).join(',')}));
  ok('…then you arrive, rations spent, and the bout is offered as before', !end.ride && end.cur===clicked && end.food<food0+3 && end.scr.includes('scr-brief'), JSON.stringify(end));   // (a merchant on the road may gift three rations: that is the game)
  // a click skips it
  await start('Luoyang','Han','east',{pop:30, mount:3});
  await pg.evaluate(()=>{ const p=[...document.querySelectorAll('#region-layer .region')].find(x=>!x.classList.contains('locked') && !x.classList.contains('cur')); p.click(); });
  await pg.waitForTimeout(300); await pg.click('#btn-travel-go'); await pg.waitForTimeout(250);
  const m2=await pg.evaluate(()=>window.__rideP&&window.__rideP[2]);
  await pg.mouse.click(640,300); await pg.waitForTimeout(300);
  const sk=await pg.evaluate(()=>({ride:!!document.getElementById('travel-ride'), scr:[...document.querySelectorAll('.screen.on')].map(s=>s.id).join(',')}));
  ok('a parasol chariot for the Han man who owns one, and a click skips the road', m2==='han_chariot' && !sk.ride && sk.scr.includes('scr-brief'), m2+' · '+JSON.stringify(sk));
  for(const mode of ['foot','mule','horse','chariot','ship','sled']){ const r=await pg.evaluate((m)=>{ const E=window.__SS.travelSprite(m,1,null); return E && E.h; }, mode); ok('the '+mode+' traveller draws', r>8, 'h '+r); }

  console.log('\n=== 🏠 THE OLD TOWN BAR ===');
  await start('Rome','Roman','west',{});
  const bar=await pg.evaluate(()=>[...document.querySelectorAll('#scr-map > .panel button')].filter(b=>b.offsetParent).map(b=>b.id));
  const need=['btn-fightcur','btn-shop','btn-stable','btn-longroad','btn-home','btn-temple','btn-mirror','btn-provinces','btn-herbs','btn-titles','btn-standards','btn-trophies','btn-regalia','btn-circus','btn-intrigue','btn-heroes','btn-train'];
  const missing=need.filter(id=>!bar.includes(id));
  ok('every button the old bar had is on it again', !missing.length, missing.length? 'missing '+missing.join(',') : bar.length+' buttons');
  ok('no folded doors (MARKET, WAR & GLORY…)', !bar.some(id=>/^btn-hub-/.test(id)), bar.filter(id=>/hub/.test(id)).join(','));
  ok('🚶 WALK THE VILLA sits with HOME — beside it, or just past 🏡 VILLA & FARM', bar.indexOf('btn-walk')===bar.indexOf('btn-home')+1 || (bar.indexOf('btn-villapage')===bar.indexOf('btn-home')+1 && bar.indexOf('btn-walk')===bar.indexOf('btn-home')+2), bar.slice(bar.indexOf('btn-home'), bar.indexOf('btn-home')+3).join(' → '));
  await start('Kyoto','Wa','wa',{});
  const wa=await pg.evaluate(()=>({cur:window.__SS.G.current, fight:document.getElementById('btn-fightcur').textContent, wars:!!(document.getElementById('btn-wars')&&document.getElementById('btn-wars').offsetParent)}));
  ok('a stale province name is mended to a real one, and FIGHT HERE is labelled for it', wa.cur!=='Kyoto' && !/AMPHITHEATRE/.test(wa.fight) && wa.wars, JSON.stringify(wa));
  await pg.evaluate(()=>document.getElementById('btn-fightcur').click()); await pg.waitForTimeout(400);
  ok('…and FIGHT HERE finds ground to fight on', await pg.evaluate(()=>[...document.querySelectorAll('.screen.on')].some(s=>s.id==='scr-brief')));

  console.log('\n--- PAGE ERRORS ---'); ok('none', errs.length===0, errs.slice(0,3).join(' | '));
  console.log(fail? ('\n✗ '+fail+' FAILED   ('+(pass+fail)+' checks)') : ('\nALL GREEN   ('+pass+' checks)'));
  await br.close(); process.exit(fail? 1 : 0);
})();

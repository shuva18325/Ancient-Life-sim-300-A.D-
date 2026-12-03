/* 🐫 V94 — THE ROADS: IMPORTS AND CARAVANS, A HERBARIUS FOR EVERY LAND, THE ART, THE ROMAN EAST, AND TIME
   ---------------------------------------------------------------------
   The armoury has an import hall with a real name in every country (the Square of the Guilds at Ostia, the mart of
   Vologesias, the Hu market...). You choose a land and a thing; the caravan of that road brings it — Palmyrene
   dromedaries, a Sogdian camel string, a Han ox-cart convoy, the monsoon ships — and you watch it cross the map.
   The herbarius is the herbarius of the province you stand in, every plant a painted plate; herbs carried far sell
   dear; the Art (Alexandrian or waidan) can pay or poison you; Antioch, Alexandria, Petra and Cappadocia are on the
   Asia sheet; and PASS THE TIME is on the town bar, with the road home.
   Run against the build before with FILE=…: it fails there.                */
const {chromium}=require('playwright');
const FILE=process.env.FILE || ('file://'+require('path').resolve(__dirname,'..','index.html'));
let pass=0, fail=0;
const ok=(name,cond,note)=>{ if(cond){pass++; console.log('  PASS  '+name+(note?'   '+note:''));}
                             else {fail++; console.log('  FAIL  '+name+(note?'   '+note:''));} };
(async()=>{
  const br=await chromium.launch();
  const pg=await br.newPage({viewport:{width:1280,height:900}});
  const errs=[]; pg.on('pageerror',e=>errs.push(''+e));
  await pg.goto(FILE); await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await pg.waitForTimeout(600);
  const into=async(home,arch,world,extra)=>{ await pg.evaluate((x)=>{ const S=window.__SS; S.newDemo('P',x[0],x[1]); S.G.world=x[2]; S.G.origin=x[0]; S.G.current=x[0]; S.G.coin=30000; S.G.day=60; S.G.food=30; Object.assign(S.G, x[3]||{}); S.enterMap(); }, [home,arch,world,extra]);
    for(let i=0;i<6;i++){ await pg.waitForTimeout(400); if(await pg.evaluate(()=>[...document.querySelectorAll('.screen.on')].some(s=>s.id==='scr-map'))) break; await pg.evaluate(()=>{ document.querySelectorAll('div[id$="-ov"]').forEach(d=>d.style.display='none'); window.__SS.enterMap(); }); }
    await pg.evaluate(()=>document.querySelectorAll('div[id$="-ov"]').forEach(d=>d.style.display='none')); };

  console.log('\n=== 🌿 A HERBARIUS FOR EVERY LAND ===');
  const plates=await pg.evaluate(()=>{ const S=window.__SS, regs=['rome','han','india','persia','tarim','steppe','arabia'], slots=['garlic','willow','wormwood','betony','poppy','mandrake','theriac','rue','pennyroyal','silphium']; let n=0, ink=0;
    for(const r of regs) for(const s of slots){ const c=document.createElement('canvas'); c.width=240; c.height=280; if(S.drawHerbPlate(c,r,s,'x')) n++; const d=c.getContext('2d').getImageData(60,60,120,150).data; let k=0; for(let i=0;i<d.length;i+=16) if(d[i]+d[i+1]+d[i+2]<300) k++; if(k>40) ink++; }
    return {n, ink, err:(window.__HPERR||[]).slice(0,2)}; });
  ok('seventy plants are painted as herbal plates, each with a plant actually on it', plates.n===70 && plates.ink>=68 && !plates.err.length, JSON.stringify(plates));
  await into('Ctesiphon','PersAzat','east');
  await pg.evaluate(()=>document.getElementById('btn-herbs').click()); await pg.waitForTimeout(700);
  const ph=await pg.evaluate(()=>({names:[...document.querySelectorAll('#herb-body .hname')].map(e=>e.textContent.trim()), plates:document.querySelectorAll('#herb-body canvas.hplate').length, chips:document.querySelectorAll('#herb-body .hchip').length, lab:!!document.querySelector('#herb-body canvas[width="1200"]')}));
  ok('in Ctesiphon the shelf is Persian: haoma, galbanum, saffron of Media, Median silphium', ph.names.includes('Haoma') && ph.names.includes('Galbanum Plaster') && ph.names.includes('Saffron of Media') && ph.names.includes('Median Silphium') && !ph.names.includes('Ginger & Jujube'), ph.names.slice(0,10).join(' | '));
  ok('…every card a painted plate with plain chips for what it does and cures', ph.plates>=10 && ph.chips>=12, ph.plates+' plates · '+ph.chips+' chips');
  ok('…and behind the shop, the Art: an Alexandrian furnace, painted and working', ph.lab);
  const sale=await pg.evaluate(()=>{ const S=window.__SS, G=S.G; G.herbs={silphium:1}; G.herbOrig={silphium:{rome:1}}; return {far:S.herbSaleValue('silphium','rome'), local:S.herbSaleValue('silphium','persia')}; });
  ok('a stalk of Roman silphium carried to Persia sells for more than it cost; a local herb for half', sale.far>950 && sale.local<=475, JSON.stringify(sale));
  const alch=await pg.evaluate(()=>{ const S=window.__SS, c0=S.G.coin; const b=[...document.querySelectorAll('#herb-body button')].find(x=>/WORK IT/.test(x.textContent)); b.click(); return {c0, c1:S.G.coin}; });
  ok('working the furnace costs coin, and pays or fails', alch.c1!==alch.c0, JSON.stringify(alch));
  const ad=await pg.evaluate(()=>{ const S=window.__SS, G=S.G; G.coin=30000; G.fatigue=0; G.ill=null; S.hireAdept(); const hired=!!G.alchemist; const c0=G.coin; for(let i=0;i<20;i++) S.adeptDay(); const card=[...document.querySelectorAll('#herb-body .shopcard')].some(c=>/LET HIM GO/.test(c.innerText));
    let poisoned=0; for(let i=0;i<12;i++){ G.coin=30000; G.ill=null; const b=[...document.querySelectorAll('#herb-body button')].find(x=>/WORK IT/.test(x.textContent) && /Asem|divine|Quick|Elixir|Five/i.test(x.closest('.shopcard').innerText)); if(b){ b.click(); if(G.ill) poisoned++; } } return {hired, days:G.alchemist && G.alchemist.earned, card, poisoned, wageTaken:c0!==G.coin}; });
  ok('a rich house can hire its own adept: he works the furnace, takes the poisonings, and earns or costs while you are away', ad.hired && ad.card && ad.poisoned===0 && ad.days!==0, JSON.stringify(ad));

  console.log('\n=== ⚓ THE IMPORT HALL ===');
  const halls={};
  for(const [h,a,w] of [['Italia','Roman','west'],['Ctesiphon','PersAzat','east'],['Luoyang','HanGuard','east'],['Malwa','IndSamanta','east']]){ await into(h,a,w);
    await pg.evaluate(()=>document.getElementById('btn-shop').click()); await pg.waitForTimeout(500);
    halls[h]=await pg.evaluate(()=>{ const b=document.getElementById('btn-shop-imports'); if(!b) return null; b.click(); return null; }); await pg.waitForTimeout(700);
    halls[h]=await pg.evaluate(()=>({tab:(document.getElementById('btn-shop-imports')||{}).textContent||'', head:(document.querySelector('#shop-grid .shopcard')||{}).innerText||'', views:document.querySelectorAll('#shop-grid canvas.caravan-view').length, orders:[...document.querySelectorAll('#shop-grid button')].filter(b=>/ORDER/.test(b.textContent)).length})); }
  ok('every country’s armoury has its import hall, under its own name', /SQUARE OF THE GUILDS/.test(halls.Italia.head) && /VOLOGESIAS/.test(halls.Ctesiphon.head) && /HU MARKET/.test(halls.Luoyang.head) && /BARYGAZA/.test(halls.Malwa.head), Object.keys(halls).map(k=>k+': '+halls[k].head.split('\n')[0].slice(0,40)).join(' | '));
  ok('…a land at a time, each with its caravan painted crossing its country, and things to order', Object.values(halls).every(H=>H.views>=3 && H.orders>=10), Object.values(halls).map(H=>H.views+'v/'+H.orders+'o').join(' '));
  const kinds=await pg.evaluate(()=>{ const S=window.__SS, K=['sogdian','palmyrene','nabataean','persian','han_cart','indian_ox','indian_sea','roman_sea','steppe_herd','cyrenaic','roman_mule']; return {draw:K.map(k=>S.caravanSprite(k,1,1).h).filter(h=>h>40).length, err:(window.__CARAVANERR||[]).length}; });
  ok('eleven kinds of caravan, each its own procession', kinds.draw===11 && !kinds.err, JSON.stringify(kinds));
  await into('Italia','Roman','west');
  const ord=await pg.evaluate(()=>{ const S=window.__SS, o=S.importOffersGear(), p=o.find(x=>x.from==='persia' && x.slot==='weapon'), i=o.find(x=>x.from==='india'), h=o.find(x=>x.from==='han'); const c0=S.G.coin; S.orderImport(p); S.orderImport(i); return {p:[p.name,p.caravan,p.days], i:[i.name,i.caravan,i.days], h:h&&[h.caravan,h.days], paid:c0-S.G.coin, n:S.G.imports.length}; });
  ok('from Rome: Persian steel by Palmyrene caravan, Indian steel by the monsoon ships, Han goods by the Sogdians — farther takes longer', ord.p[1]==='palmyrene' && ord.i[1]==='indian_sea' && ord.h[0]==='sogdian' && ord.h[1]>ord.p[1+1] && ord.n===2 && ord.paid>0, JSON.stringify(ord));
  await pg.evaluate(()=>window.__SS.enterMap()); await pg.waitForTimeout(800);
  /* the same settling into() does: a late redirect from the previous step can land on the villa after enterMap */
  for(let i=0;i<5 && !(await pg.evaluate(()=>[...document.querySelectorAll('.screen.on')].some(s=>s.id==='scr-map')));i++){
    await pg.evaluate(()=>{ document.querySelectorAll('div[id$="-ov"]').forEach(d=>d.style.display='none'); window.__SS.enterMap(); }); await pg.waitForTimeout(400); }
  const onMap=await pg.waitForFunction(()=>!!document.getElementById('trade-layer'), null, {timeout:4000}).then(()=>true, ()=>false);   // a busy machine draws the map late
  ok('your caravans are on the map, on their way', onMap);
  const arr=await pg.evaluate(()=>{ const S=window.__SS, G=S.G; G.imports[0].risk=0; G.imports[1].risk=1; const w=G.imports[0].id, c0=G.coin; G.day+=12; S.checkImports(); return {owned:G.owned.weapon.includes(w), refund:G.coin-c0, left:G.imports.length, news:(G.importNews||[]).length}; });
  await pg.waitForTimeout(1200);
  ok('the caravan comes in: the weapon is yours, unpacked in a scene of its own', arr.owned && arr.left===0 && await pg.evaluate(()=>!!document.getElementById('import-arrival')), JSON.stringify(arr));
  ok('…and the one the road kept pays back half', arr.refund>0, 'refund '+arr.refund);
  await pg.evaluate(()=>{ const o=document.getElementById('import-arrival'); if(o) o.querySelector('button').click(); }); await pg.waitForTimeout(400);
  await pg.evaluate(()=>{ const o=document.getElementById('import-arrival'); if(o) o.querySelector('button').click(); }); await pg.waitForTimeout(300);
  const sil=await pg.evaluate(()=>{ const S=window.__SS; S.G.day=900; document.getElementById('btn-herbs').click(); const b=[...document.querySelectorAll('#herb-body .herbcard')].find(c=>/Silphium of Cyrene/.test(c.innerText) && /BUY/.test(c.innerText)); if(!b) return 'none'; const bt=[...b.querySelectorAll('button')].find(x=>/^BUY/.test(x.textContent)); bt.click(); const b2=[...document.querySelectorAll('#herb-body .herbcard')].find(c=>/Silphium of Cyrene/.test(c.innerText) && /BUY/.test(c.innerText)); [...b2.querySelectorAll('button')].find(x=>/^BUY/.test(x.textContent)).click(); const b3=[...document.querySelectorAll('#herb-body .herbcard')].find(c=>/Silphium of Cyrene/.test(c.innerText) && /BUY/.test(c.innerText)); return {left:/none left/.test(b3.innerText), disabled:[...b3.querySelectorAll('button')].find(x=>/^BUY/.test(x.textContent)).disabled}; });
  ok('Rome’s silphium is the last of it: two stalks a season, then none', sil.left && sil.disabled, JSON.stringify(sil));

  console.log('\n=== 🏛 THE ROMAN EAST, ON THE ASIA SHEET ===');
  await into('Ctesiphon','PersAzat','east',{pop:95});
  const pins=await pg.evaluate(()=>['Antioch','Alexandria','Petra','Cappadocia'].filter(id=>[...document.querySelectorAll('#region-layer .region')].some(p=>p.dataset.rid===id)).length);
  ok('Antioch, Alexandria, Petra and Cappadocia are on the map of Asia', pins===4, pins+' of 4');
  const homes=await pg.evaluate(()=>{ document.getElementById('btn-new') && 0; return window.__SS.regionsForWorld? window.__SS.regionsForWorld('east').filter(r=>r.nohome).map(r=>r.id).join(',') : 'n/a'; });
  await pg.evaluate(()=>{ window.__SS.G.current='Antioch'; window.__SS.enterMap(); }); await pg.waitForTimeout(700); await pg.evaluate(()=>document.querySelectorAll('div[id$="-ov"]').forEach(d=>d.style.display='none'));
  await pg.evaluate(()=>document.getElementById('btn-shop').click()); await pg.waitForTimeout(500);
  const hallE=await pg.evaluate(()=>{ document.getElementById('btn-shop-imports').click(); return (document.querySelector('#shop-grid .shopcard')||{}).innerText||''; });
  ok('…its import hall is Antioch’s own emporium, not Ostia', /EMPORIUM OF ANTIOCH/.test(hallE), hallE.split('\n')[0]);
  await pg.evaluate(()=>{ [...document.querySelectorAll('#shop-tabs button')].find(b=>/Weapons/i.test(b.textContent)).click(); }); await pg.waitForTimeout(400);
  const an=await pg.evaluate(()=>({head:document.getElementById('scr-shop').innerText.slice(0,600), items:[...document.querySelectorAll('#shop-grid .shopcard')].map(c=>c.innerText.split('\n')[0]).join(' · ')}));
  ok('in Antioch the armoury is the Roman fabrica: spatha and lorica, not the Persian wall (only what you already own of that stays)', /FABRICA/.test(an.head) && /Spatha/.test(an.items) && !/Nēzag|Kontos/.test(an.items), (/FABRICA/.test(an.head)?'F':'-')+(/Spatha/.test(an.items)?'S':'-')+' '+an.head.slice(0,80)+' || '+an.items.slice(0,300));

  console.log('\n=== ⏳ PASS THE TIME, AND THE ROAD HOME ===');
  await into('Ctesiphon','PersAzat','east',{mount:2});
  await pg.evaluate(()=>{ window.__SS.G.current='Hatra'; window.__SS.enterMap(); }); await pg.waitForTimeout(900); await pg.evaluate(()=>document.querySelectorAll('div[id$="-ov"]').forEach(d=>d.style.display='none'));
  let bar; for(let k=0;k<6;k++){ bar=await pg.evaluate(()=>{ const ids=[...document.querySelectorAll('#scr-map > .panel button')].filter(b=>b.offsetParent).map(b=>b.id); return ids[ids.indexOf('btn-time')-1]; }); if(bar) break;   // (a street event can stand in front of the map for a moment: that is the game)
    await pg.evaluate(()=>{ document.querySelectorAll('div[id$="-ov"]').forEach(d=>d.style.display='none'); window.__SS.enterMap(); }); await pg.waitForTimeout(600); }
  ok('⏳ PASS THE TIME is on the town bar, beside WALK THE HOUSE', bar==='btn-walk', 'after '+bar);
  await pg.click('#btn-time'); await pg.waitForTimeout(300);
  const d0=await pg.evaluate(()=>window.__SS.G.day); await pg.click('#time-m1'); await pg.waitForTimeout(300);
  ok('a month passes at a click', await pg.evaluate(()=>window.__SS.G.day)===d0+3);
  await pg.click('#time-home'); await pg.waitForTimeout(700); const rode=await pg.evaluate(()=>!!document.getElementById('travel-ride')); await pg.waitForTimeout(4200);
  ok('…and the road home rides you home across the map', rode && await pg.evaluate(()=>window.__SS.G.current)==='Ctesiphon', 'rode '+rode);

  console.log('\n--- PAGE ERRORS ---'); ok('none', errs.length===0, errs.slice(0,3).join(' | '));
  console.log(fail? ('\n✗ '+fail+' FAILED   ('+(pass+fail)+' checks)') : ('\nALL GREEN   ('+pass+' checks)'));
  await br.close(); process.exit(fail? 1 : 0);
})();

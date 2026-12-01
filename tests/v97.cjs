/* ⚭ V97 — THE RHUNKORSKI DOMOK
   On the Rkai coast (and only there) a husband may marry a Rhunkorski Domok: 5–10 years older, booty FAT 8+, bust BIG 7+,
   by licence of the Mastery of Love for a fee. She commands the armies and runs the estate; he keeps no concubines;
   she fills the quota herself — her summons in the villa, quota nights, and a fine when three months lapse.
   Her wardrobe changes the garment as well as the colour.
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
  await pg.goto(FILE);
  const fresh=async(home, arch)=>{ await pg.evaluate(()=>{ localStorage.clear(); localStorage.setItem('SANDSTEEL_ADULT','1'); }); await pg.reload(); await pg.waitForTimeout(600);
    await pg.evaluate((a)=>{ const S=window.__SS; S.newDemo('P',a.home,a.arch); const G=S.G; G.coin=6000; G.day=60; G.hasVilla=true; G.married=false; G.wife=null; S.enterMap(); }, {home, arch});
    await pg.waitForTimeout(900); await pg.evaluate(()=>document.querySelectorAll('div[id$="-ov"]').forEach(d=>d.style.display='none')); };

  console.log('\n=== ⚭ ONLY ON THE COAST ===');
  await fresh('Italia','Roman');
  await pg.evaluate(()=>{ window.__SS.marryList=null; window.__SS.openMarry(); }); await pg.waitForTimeout(600);
  ok('a Roman marriage page has no Domok section', await pg.evaluate(()=>!document.getElementById('domok-sec')));
  await fresh('Kraiq-Harra','RkKaiq');
  ok('a Rkai husband without a Domok may keep two concubines', await pg.evaluate(()=>window.__SS.hhConsortCap()===2));
  let found=0; for(let i=0;i<8 && !found;i++){ await pg.evaluate(()=>{ window.__SS.marryList=null; window.__SS.openMarry(); }); await pg.waitForTimeout(500); found=await pg.evaluate(()=>document.querySelectorAll('#domok-sec button.gold').length); }
  ok('the Rkai marriage page has its own Domok section, with a licensed match', found>0, 'candidates '+found);

  console.log('\n=== 📜 THE TERMS ===');
  const C=await pg.evaluate(()=>{ const S=window.__SS, out=[]; for(let i=0;i<200;i++){ const w=S.makeDomok(); out.push({d:w.age-S.G.age, bt:w.body.booty, bu:w.body.bust}); } return out; });
  ok('every Domok is five to ten years older than him', C.every(c=>c.d>=5 && c.d<=10), JSON.stringify([...new Set(C.map(c=>c.d))].sort()));
  ok('her booty is at least FAT (8+), and usually COLOSSAL', C.every(c=>c.bt>=8) && C.filter(c=>c.bt>=9).length>=C.length*0.65, 'booty 8/9/10: '+[8,9,10].map(v=>C.filter(c=>c.bt===v).length).join('/'));
  ok('her bust is at least BIG (7+)', C.every(c=>c.bu>=7));
  const coin0=await pg.evaluate(()=>window.__SS.G.coin), inc0=await pg.evaluate(()=>window.__SS.villaIncome? window.__SS.villaIncome().coin : null);
  await pg.evaluate(()=>{ const b=document.querySelector('#domok-sec button.gold'); b.click(); }); await pg.waitForTimeout(1500);
  const S1=await pg.evaluate(()=>{ const S=window.__SS, G=S.G; return {coin:G.coin, dowry:(G.wife&&G.wife.dowryCoin)||0, domok:!!(G.wife&&G.wife.domok), cap:S.hhConsortCap(), consorts:(G.consorts||[]).length, soldiers:G.soldiers}; });
  ok('the licence costs 2,400 and she is wed as Rhunkorski Domok', S1.domok && coin0-S1.coin+S1.dowry===2400, JSON.stringify(S1));
  ok('his obligation: no concubines under her licence', S1.cap===0 && S1.consorts===0);
  ok('she commands an army: her muster joins the house', S1.soldiers>=500, 'soldiers '+S1.soldiers);

  console.log('\n=== 🔥 THE QUOTA ===');
  await pg.evaluate(()=>{ document.getElementById('btn-villapage').click(); }); await pg.waitForTimeout(800);
  ok('her card on the villa page shows her title, the quota and her wardrobe', await pg.evaluate(()=>{ const c=document.getElementById('domok-card'); return !!c && /RHUNKORSKI DOMOK/.test(c.innerText) && /THE QUOTA/.test(c.innerText) && /WARDROBE/.test(c.innerText); }));
  await pg.evaluate(()=>{ window.__SS.enterMap(); }); await pg.waitForTimeout(500); await pg.evaluate(()=>document.querySelectorAll('div[id$="-ov"]').forEach(d=>d.style.display='none'));
  await pg.evaluate(()=>document.getElementById('btn-walk').click()); let call=null; for(let i=0;i<30 && !call;i++){ await pg.waitForTimeout(500); call=await pg.evaluate(()=>{ const D=window.__SS.getDM(); return D&&D.domokCall? D.domokCall.line : null; }); }
  ok('in the villa she calls him: “come here, honey”', !!call && /honey/i.test(call), call);
  ok('and she changes into the quota robe to do it', await pg.evaluate(()=>window.__SS.G.wife.domokOutfit==='quota'));
  await pg.waitForTimeout(500); await pg.keyboard.press('k'); let q=false; for(let i=0;i<80 && !q;i++){ await pg.waitForTimeout(100); q=await pg.evaluate(()=>{ const B=window.__SS.getBC(); return !!(B && B.domokQuota); }); }
  ok('going to her starts a quota night', q);
  await pg.evaluate(()=>{ const B=window.__SS.getBC(); if(B){ B.dur=Math.min(B.dur||9999, (B.T0pos||750)+60); B.t=B.dur-3; } }); await pg.keyboard.press('Enter');
  for(let i=0;i<30;i++){ await pg.waitForTimeout(200); if(await pg.evaluate(()=>(window.__SS.G.domok||{}).nights>0)) break; }
  await pg.evaluate(()=>{ const S=window.__SS; if(!((S.G.domok||{}).nights>0) && S.getBC()) S.finishBed(); }); await pg.waitForTimeout(600);
  const Q=await pg.evaluate(()=>({D:window.__SS.G.domok, outfit:window.__SS.G.wife.domokOutfit}));
  ok('the quota is filled and counted', Q.D.nights===1 && Q.D.owed===0, JSON.stringify(Q.D));
  ok('and she is back in her own clothes in the morning', Q.outfit!=='quota', Q.outfit);
  const L=await pg.evaluate(()=>{ const S=window.__SS, G=S.G, c0=G.coin; S.advanceDay(12); return {c0, c1:G.coin, D:G.domok}; });
  ok('three months unkept and the Mastery fines the house', L.D.owed===3 && L.D.fined && L.c0-L.c1>=300, JSON.stringify({owed:L.D.owed, paid:L.c0-L.c1}));

  console.log('\n=== 👗 HER WARDROBE ===');
  const W=await pg.evaluate(()=>{ const S=window.__SS, w=S.G.wife, out={}; for(const id of ['command','court','house','muster','quota']){ S.domokDress(w,id); out[id]=(w._cutForce||'rk')+'/'+w.dress; } return out; });
  ok('five outfits, each its own garment or colour', new Set(Object.values(W)).size===5 && /cuirass/.test(W.command) && /gown/.test(W.court) && /parka/.test(W.muster), JSON.stringify(W));
  ok('no page errors', errs.length===0, errs.slice(0,3).join(' | '));
  console.log('\n'+pass+' passed, '+fail+' failed');
  await br.close(); process.exit(fail? 1 : 0);
})();

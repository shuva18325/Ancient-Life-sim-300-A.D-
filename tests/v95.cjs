/* 💥 V95 — HER ANSWER, THE PRINT IN EVERY POSITION, THE PIER, THE BRIDES, THE BAR, THE PHOENIX
   ---------------------------------------------------------------------
   - the bed's button bar is there from the first second (skip / to the morning) and gone when the scene is;
   - the phoenix (pose 5) rises and stays risen: no drop back every forty ticks;
   - a slap in the lift leaves a print (the positions that are not from behind paint it too);
   - she answers a slap: a medallion of her face, her people's oath, a line; her nature decides which answer;
   - the lift's wall is the room's own pier in every country;
   - no two brides of one people come in the same gown, veil and metal.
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
  const start=async(home, arch, eth, traits)=>{
    await pg.evaluate(()=>{ localStorage.clear(); localStorage.setItem('SANDSTEEL_ADULT','1'); localStorage.setItem('ss_pov', JSON.stringify({on:false})); });
    await pg.reload(); await pg.waitForTimeout(500);
    await pg.evaluate((a)=>{ const S=window.__SS; S.newDemo('P',a.home,a.arch); const G=S.G; G.married=true; G.hasVilla=true; G.lastLoveDay=1; G.day=400;
      const w=S.makeBride(a.eth,true,9,{male:false}); w.male=false; w.quirks=[]; w.flaws=[]; w.traits=a.traits||[]; G.wife=w; G.wifeRel=60; S.enterMap(); S.startBedScene('fun','long','bed'); }, {home, arch, eth, traits});
    for(let i=0;i<80;i++){ if(await pg.evaluate(()=>!!window.__SS.getBC())) break; await pg.waitForTimeout(100); }
  };
  const bar=()=>pg.evaluate(()=>{ const el=document.getElementById('sceneacts'); return {hide:el.classList.contains('hide'), txt:el.innerText.replace(/\s+/g,' ')}; });

  console.log('\n=== ⏭ THE BAR ===');
  await start('rome','roman','roman');
  await pg.waitForTimeout(400);
  const b0=await bar();
  ok('in the doorway the bar already offers SKIP AHEAD and TO THE MORNING', !b0.hide && /SKIP AHEAD/.test(b0.txt) && /TO THE MORNING/.test(b0.txt), b0.txt);
  const t0=await pg.evaluate(()=>window.__SS.getBC().t);
  await pg.keyboard.press('Space'); await pg.waitForTimeout(250);
  const t1=await pg.evaluate(()=>window.__SS.getBC().t);
  ok('SPACE in the doorway skips ahead (to the next beat of the prelude, since V98.11)', t0<520 && t1>t0+40, t0.toFixed(0)+' → '+t1.toFixed(0));
  await pg.evaluate(()=>{ const B=window.__SS.getBC(); B.t=1500; B.forcePose=2; B.dur=99999; }); await pg.waitForTimeout(300);
  const b1=await bar();
  ok('in a position: POSITION, SLAP, TO THE MORNING', /POSITION/.test(b1.txt) && /SLAP/.test(b1.txt) && /TO THE MORNING/.test(b1.txt), b1.txt);
  await pg.evaluate(()=>{ window.__SS.getBC().dur=1600; }); await pg.keyboard.press('Enter'); await pg.waitForTimeout(1500);
  const b2=await bar(), st=await pg.evaluate(()=>!!window.__SS.getBC());
  ok('and when the scene is over, the bar is gone', !st && b2.hide && b2.txt==='', JSON.stringify(b2));

  console.log('\n=== 🔥 THE PHOENIX ===');
  await start('rome','roman','roman');
  await pg.evaluate(()=>{ const B=window.__SS.getBC(); B.t=1500; B.forcePose=5; B.dur=99999; });
  const A=await pg.evaluate(()=>new Promise(res=>{ const out=[]; const f=()=>{ out.push(window.__SS.bedAroLast); if(out.length<300) requestAnimationFrame(f); else res(out); }; requestAnimationFrame(f); }));
  let drops=0; for(let i=1;i<A.length;i++) if(A[i]!=null && A[i-1]!=null && A[i]<A[i-1]-1e-6) drops++;
  const tail=A.slice(-60);
  ok('his rise never drops back', drops===0, 'drops '+drops+', first '+A.find(x=>x!=null)+', last '+A[A.length-1]);
  ok('and once risen it holds at full', tail.every(x=>x===1), JSON.stringify(tail.slice(0,6)));

  console.log('\n=== 🖐 THE PRINT IN THE LIFT, AND HER ANSWER ===');
  await start('rome','roman','roman',['proud']);
  await pg.evaluate(()=>{ const B=window.__SS.getBC(); B.t=1500; B.forcePose=4; B.dur=99999; }); await pg.waitForTimeout(500);
  const p0=await pg.evaluate(()=>window.__SS.slap3Paints);
  await pg.keyboard.press('Space'); await pg.waitForTimeout(700);
  const after=await pg.evaluate(()=>{ const B=window.__SS.getBC(), R=B.slapReact; return {n:(B.slaps||[]).length, paints:window.__SS.slap3Paints, R:R? {type:R.type, oath:R.oath, line:R.line, fam:R.fam, n:R.n} : null, err:(window.__SLAPERR||[]).concat(window.__SRERR||[]).slice(0,2)}; });
  ok('the slap lands in the lift', after.n===1, JSON.stringify(after.n));
  ok('and the lift paints its print now', after.paints>p0+5, p0+' → '+after.paints);
  ok('she answers it: a reaction, an oath of her own people and a line', !!after.R && !!after.R.oath && !!after.R.line && after.R.fam==='roman', JSON.stringify(after.R));
  const px=await pg.evaluate(()=>{ const tx=document.getElementById('gtext'), g=tx.getContext('2d'), k=tx.width/480; const d=g.getImageData(Math.round(394*k), Math.round(130*k), 2, 2).data; return d[3]; });
  ok('her medallion is drawn on the screen', px>200, 'alpha '+px);
  ok('no errors in the marks or the answer', after.err.length===0, JSON.stringify(after.err));
  for(let k=0;k<3;k++){ await pg.keyboard.press('Space'); await pg.waitForTimeout(420); }
  const combo=await pg.evaluate(()=>{ const R=window.__SS.getBC().slapReact; return R? {n:R.n, type:R.type} : null; });
  ok('four in a run and she counts them, and laughs at you', combo && combo.n===4 && combo.type==='laugh', JSON.stringify(combo));
  await pg.waitForTimeout(3600);
  ok('and the medallion goes away on its own', await pg.evaluate(()=>!window.__SS.getBC().slapReact));
  const dist=await pg.evaluate(()=>{ const out={}; for(const [tr,want] of [['proud','scold'],['pious','shy'],['devoted','purr'],['charming','giggle'],['fierce','dare']]){ let n=0; for(let i=0;i<300;i++) if(window.__SS.srType({traits:[tr]},1,null)===want) n++; out[tr]=n/300; } return out; });
  ok('who she is decides her answer, most of the time', Object.values(dist).every(v=>v>0.55), JSON.stringify(dist));
  const faces=await pg.evaluate(()=>{ const w=window.__SS.G.wife, a=window.__SS.srPortrait(w,'shock'), b=window.__SS.srPortrait(w,'pout'); const px=(cv)=>{ const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]>20) n++; return n; }; return {a:px(a), b:px(b)}; });
  ok('her face is painted for the medallion', faces.a>8000 && faces.b>8000, JSON.stringify(faces));

  console.log('\n=== 🏛 THE PIER ===');
  const piers=await pg.evaluate(()=>{ const S=window.__SS, out={}; for(const k of ['roman','persian','han','kushan','egyptian','celt','steppe','wa','rkrai']){ S.setBedKey(k);
      const cv=document.createElement('canvas'); cv.width=160; cv.height=160; const c=cv.getContext('2d'); let e=null; try{ S.bedLiftPier(c, 40, 150, 0); }catch(x){ e=''+x; }
      const d=c.getImageData(0,0,160,160).data; let n=0, h=0; const seen=new Set(); for(let i=0;i<d.length;i+=4) if(d[i+3]>200){ n++; seen.add((d[i]>>4)+'_'+(d[i+1]>>4)+'_'+(d[i+2]>>4)); }
      out[k]={e, n, colours:seen.size, fam:S.bedRoomFam()}; } S.setBedKey(null); return out; });
  const sigs=Object.values(piers).map(p=>p.colours);
  ok('every country builds its pier, without errors', Object.values(piers).every(p=>!p.e && p.n>1500), JSON.stringify(Object.fromEntries(Object.entries(piers).map(([k,v])=>[k,v.n]))));
  ok('and they are not one brown slab: each is painted in many colours', Object.values(piers).every(p=>p.colours>=12), JSON.stringify(sigs));

  console.log('\n=== 👰 THE BRIDES ===');
  const br2=await pg.evaluate(()=>{ const S=window.__SS, L=[]; for(let i=0;i<14;i++){ const w=S.makeBride('persian',true,7,{people:'elymaean'}); w.male=false; S.ensureLook && S.ensureLook(w); L.push(w); }
    const g=S.makeBride('persian',true,7,{}); const gDress=g.dress; g.male=true; try{ S.ensureLook(g); }catch(e){}
    return {dress:new Set(L.map(w=>w.dress)).size, veil:new Set(L.map(w=>w.veilCol)).size, metals:new Set(L.map(w=>w.metal)).size, looks:new Set(L.map(w=>S.folkLookId(w))).size, groomChanged:g.dress!==gDress, groomFolk:S.folkLookId(g)}; });
  ok('fourteen Elymaean noblewomen come in at least five different gowns', br2.dress>=5, JSON.stringify(br2));
  ok('with their own veils, both metals and more than one headdress', br2.veil>=4 && br2.metals===2 && br2.looks>=2, JSON.stringify(br2));
  /* (V98) a Persian-court groom can be Parthian, Edessan or Arab by birth, and each is given his own people's men's dress —
     never the Palmyrene women's headdress the brides can wear. (It was failing whenever the roll made him an Arab.) */
  ok('and a groom made by the same hand is given back a man’s clothes', br2.groomChanged && ['parthian','edessa','arab',null].includes(br2.groomFolk), JSON.stringify(br2));

  ok('no page errors', errs.length===0, errs.slice(0,3).join(' | '));
  console.log('\n'+pass+' passed, '+fail+' failed');
  await br.close(); process.exit(fail? 1 : 0);
})();

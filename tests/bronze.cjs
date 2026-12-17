/* 🏺 THE BRONZE AGE, END TO END — every trade starts in 1197 BC, the calendar counts down in BC,
   the map, the market, a bout, the house, the bath and the brides all work in the sixth world,
   and the collapse comes at thirty.                                                                  */
const {chromium}=require('playwright');
const FILE=process.env.FILE || ('file://'+require('path').resolve(__dirname,'..','index.html'));
let pass=0, fail=0;
const ok=(name,cond,note)=>{ if(cond){pass++; console.log('  PASS  '+name+(note?'   '+note:''));} else {fail++; console.log('  FAIL  '+name+(note?'   '+note:''));} };
(async()=>{
  const br=await chromium.launch();
  const pg=await br.newPage({viewport:{width:1280,height:900}});
  const errs=[]; pg.on('pageerror',e=>errs.push(''+e));
  await pg.goto(FILE); await pg.evaluate(()=>{ localStorage.clear(); localStorage.setItem('SANDSTEEL_ADULT','1'); }); await pg.reload(); await pg.waitForFunction(()=>window.__SS);
  const T=(fn,arg)=>pg.evaluate(new Function('arg','try{ return ('+fn.toString()+')(arg); }catch(e){ return {err:String(e&&e.stack||e)}; }'), arg);
  const start=(arch)=>T((arch)=>{ const S=window.__SS; S.newDemo('Tarhunta', 'Ugarit', arch); const G=S.G; G.coin=5000; return {world:S.playerWorld(), cur:G.current, arch:G.arch, age:G.age, load:G.loadout}; }, arch);

  console.log('\n=== 🏺 FIVE TRADES, ONE YEAR ===');
  const archs=['BzScribe','BzSmith','BzTrader','BzRaider','BzCharioteer'];
  for(const a of archs){ const R=await start(a);
    ok(a+' starts in the Bronze Age, in a Bronze Age region, with its own kit', !R.err && R.world==='bz' && R.cur && await T((id)=>!!window.__SS.regionAny(id) && window.__SS.regionAny(id).world==='bz', R.cur) && Object.values(R.load||{}).some(v=>/^bz_/.test(v)), R.err||JSON.stringify(R)); }

  console.log('\n=== 📅 THE CALENDAR COUNTS DOWN ===');
  let R=await T(()=>{ const S=window.__SS; S.newDemo('Tarhunta','Ugarit','BzScribe'); const G=S.G, o={}; G.age=18; o.y18=S.bzYearBC(); o.e18=S.bzEra(); G.age=29.9; o.e29=S.bzEra(); G.age=30; o.y30=S.bzYearBC(); o.e30=S.bzEra(); G.age=18; return o; });
  ok('born 1197 BC: at eighteen it is 1179 BC, and the years count DOWN', !R.err && R.y18===1179 && R.y30===1167, JSON.stringify(R));
  ok('the world of the palaces until thirty, the world after the fire from thirty', !R.err && R.e18==='I' && R.e29==='I' && R.e30==='II', JSON.stringify(R));

  console.log('\n=== 🗺 THE MAP ===');
  await start('BzTrader'); await T(()=>{ window.__SS.enterMap(); });
  for(let i=0;i<40;i++){ await pg.waitForTimeout(500); const lit=await T(()=>{ const c=document.getElementById('mapcv'); if(!c||c.width<200) return 0; const x=c.getContext('2d').getImageData(0,0,200,200).data; let n=0; for(let i=3;i<x.length;i+=40) if(x[i]>0) n++; return n; }); if(lit>50) break; }
  R=await T(()=>{ const c=document.getElementById('mapcv');
    const x=c.getContext('2d').getImageData(0,0,Math.min(400,c.width),Math.min(300,c.height)).data; let lit=0, col=new Set(); for(let i=0;i<x.length;i+=16){ if(x[i+3]>0) lit++; col.add((x[i]>>4)+'-'+(x[i+1]>>4)+'-'+(x[i+2]>>4)); }
    return {w:c.width, h:c.height, lit, colours:col.size, here:(window.__SS.regionAny(window.__SS.G.current)||{}).name}; });
  ok('the 1197 BC sheet is drawn: a real painted map, not a blank canvas', !R.err && R.w>400 && R.colours>40, R.err||JSON.stringify(R));
  R=await T(()=>{ const S=window.__SS, rs=S.regionsForWorld? S.regionsForWorld('bz') : []; return {n:rs.length, peoples:new Set(rs.map(r=>r.people||r.cul)).size}; });
  ok('the Bronze Age has its own regions and many peoples to visit', !R.err && R.n>=30 && R.peoples>=8, JSON.stringify(R));

  console.log('\n=== ⚱ THE MARKET ===');
  R=await T(()=>{ const S=window.__SS; S.newDemo('Tarhunta','Ugarit','BzSmith'); S.G.coin=5000; S.openShop(); const txt=document.body.innerText;
    const bzNames=['weapon','armor','helmet','shield'].flatMap(cat=>(S.GEAR[cat]||[]).filter(g=>g && /^bz_/.test(g.id)).map(g=>(g.name||'').toUpperCase())).filter(Boolean);
    const shown=bzNames.filter(n=>txt.toUpperCase().indexOf(n)>=0); const bath=!!document.querySelector('.bh-door');
    return {bz:bzNames.length, shown:shown.length, bath}; });
  ok('the market sells Bronze Age arms and armour', !R.err && R.bz>=8 && R.shown>=3, R.err||JSON.stringify(R));
  ok('and the bath is on the market card', !R.err && R.bath, JSON.stringify(R));

  console.log('\n=== ⚔ A BOUT ===');
  R=await T(()=>{ const S=window.__SS; S.newDemo('Tarhunta','Ugarit','BzRaider'); const G=S.G; S.startFight(S.regionAny(G.current), {}); const FT=S.FT, p=FT.p, e=FT.foe; const h0=e.hp;
    for(let t=0;t<900 && !FT.over;t++){ p.facing=e.x>p.x?1:-1; if(Math.abs(e.x-p.x)>60 && t%8===0 && S.hop) S.hop(p,p.facing); if(Math.abs(e.x-p.x)<90 && t%16===0 && S.doAttack) S.doAttack(p,'slash'); S.updateFight(1); if(t%60===0) S.drawArena(); }
    return {foe:!!e, weapon:(G.loadout||{}).weapon, hit:h0-(FT.foe? FT.foe.hp : 0)}; });
  ok('a bout in the sixth world runs and draws', !R.err && R.foe, R.err||JSON.stringify(R));

  console.log('\n=== 🏛 THE HOUSE ===');
  R=await T(()=>{ const S=window.__SS; S.newDemo('Tarhunta','Ugarit','BzCharioteer'); const G=S.G; G.coin=50000; G.hasVilla=true; G.villa=G.villa||{}; S.openVilla(); const sc=document.getElementById('scr-villa'), body=document.getElementById('villa-body');
    return {open:!!sc && getComputedStyle(sc).display!=='none' && (body? body.innerText.length : 0)>80 ? 1 : 0, len:body? body.innerText.length : 0, head:body? body.innerText.slice(0,80) : ''}; });
  ok('a Bronze Age house opens', !R.err && R.open>=1, R.err||JSON.stringify(R));
  await T(()=>document.querySelectorAll('div[id$="-ov"]').forEach(d=>d.remove()));

  console.log('\n=== 🛁 THE BATH ===');
  await T(()=>{ const S=window.__SS; S.newDemo('Tarhunta','Ugarit','BzTrader'); S.G.coin=900; S.openShop(); document.querySelector('.bh-door').click(); });
  await pg.waitForTimeout(1200);
  R=await T(()=>{ const ov=document.getElementById('bh-ov'), cv=ov&&ov.querySelector('canvas'); const x=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; let lit=0; for(let i=0;i<x.length;i+=40) if(x[i]+x[i+1]+x[i+2]>60) lit++;
    return {open:!!ov, lit, title:(ov.innerText.match(/🛁[^\n]*/)||[''])[0], bronze:/bronze scraper|figs and honey|oil-man|the Lady/i.test(ov.innerText+' '+[...ov.querySelectorAll('button')].map(b=>b.textContent).join(' '))}; });
  ok('the bath opens and paints its pool', !R.err && R.open && R.lit>800, R.err||JSON.stringify(R));
  for(const [tab,re] of [['PLAY','SPLASH'],['PAMPER','SCRAPE'],['TALK','JOKE']]){
    await T(([tab,re])=>{ const b=[...document.querySelectorAll('#bh-ov button')]; const t=b.find(x=>x.textContent.indexOf(tab)>=0); if(t) t.click(); const a=[...document.querySelectorAll('#bh-ov button')].find(x=>new RegExp(re).test(x.textContent)); if(a) a.click(); }, [tab,re]);
    await pg.waitForTimeout(3000); await T(()=>{ const BH=null; }); await pg.waitForTimeout(2800); }
  R=await T(()=>({log:(document.getElementById('bh-log')||{}).innerText||''}));
  ok('things happen in the bath, and people answer (more than one line)', !R.err && R.log.split('\n').filter(Boolean).length>=4, (R.log||'').slice(0,160).replace(/\n/g,' | '));
  await T(()=>{ const b=[...document.querySelectorAll('#bh-ov button')].find(x=>/GET OUT/.test(x.textContent)); if(b) b.click(); });

  console.log('\n=== 💍 THE BRIDES ===');
  R=await T(()=>{ const S=window.__SS; S.newDemo('Tarhunta','Ugarit','BzScribe'); const G=S.G; G.coin=5000; G.married=false; G.wife=null; S.marryList=null; S.openMarry(); const L=S.marryList||[];
    return {n:L.length, peoples:L.map(w=>(w.people||'?')+':'+String(w.name||'').split(' ')[0])}; });
  ok('there are brides to marry in the Bronze Age', !R.err && R.n>=3, R.err||JSON.stringify(R));
  ok('every one of them is of a Bronze Age people (no Romans a thousand years early)', !R.err && R.peoples.every(p=>/^bz_/.test(p)), JSON.stringify(R.peoples));
  await T(()=>document.querySelectorAll('div[id$="-ov"]').forEach(d=>d.remove()));

  console.log('\n=== 🔥 THE COLLAPSE ===');
  R=await T(()=>{ const S=window.__SS; S.newDemo('Tarhunta','Ugarit','BzTrader'); const G=S.G; G.age=30; return {era:S.bzEra(), due:typeof S.bzCollapseDue==='function'? !!S.bzCollapseDue() : 'n/a'}; });
  ok('at thirty the world is the world after the fire', !R.err && R.era==='II', R.err||JSON.stringify(R));

  ok('no page errors anywhere in the sixth world', errs.length===0, errs.slice(0,3).join(' | '));
  console.log('\n'+pass+' passed, '+fail+' failed'); await br.close(); process.exit(fail?1:0);
})();

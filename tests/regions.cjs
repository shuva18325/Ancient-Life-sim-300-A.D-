/* 🧭 V93 — WHERE YOU ARE BORN DECIDES WHO YOU CAN BE
   ---------------------------------------------------------------------
   Every home in the East used to offer the same six cards, so a man born in Ctesiphon or Malwa could only be a
   Kushan cataphract at best, and every armoury sold the same wall. Now the home you pick decides the cards (Persian,
   Indian, Tamil, Kushan, steppe, Han), the birth ladder, where you start, what the armoury and the bowyer stock,
   what the stable sells and what your titles are called; and every world's road has its own beast to ride.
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
  await pg.goto(FILE); await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await pg.waitForTimeout(700);

  console.log('\n=== 🃏 THE CARDS AND THE LADDER FOLLOW THE HOME ===');
  await pg.click('#btn-new'); await pg.waitForTimeout(400);
  await pg.evaluate(()=>{ const b=[...document.querySelectorAll('#world-row button,#world-row .btn')].find(x=>/EASTERN/.test(x.textContent)); if(b) b.click(); }); await pg.waitForTimeout(300);
  const sheet=async(home)=>{ await pg.selectOption('#sel-home', home); await pg.waitForTimeout(350);
    return pg.evaluate(()=>({cards:[...document.querySelectorAll('#card-list > *')].map(c=>c.innerText.split('\n').filter(Boolean)[0]),
      ranks:[...document.querySelectorAll('#class-row button,#class-row .btn')].map(b=>b.textContent.trim().split('·')[0].trim())})); };
  const P=await sheet('Ctesiphon');
  ok('Ctesiphon: five Persian champions, from the canal levy to the great-house cataphract', P.cards.length===5 && /LEVY/.test(P.cards[0]) && /GRĪWPĀNWAR/.test(P.cards[4]) && !P.cards.some(c=>/KUSHAN|HAN /.test(c)), P.cards.join(' | '));
  ok('…born onto the ladder of Ērānšahr, not the Han one', /Wāstaryōš/.test(P.ranks[0]) && /Wispuhr/.test(P.ranks[P.ranks.length-1]) && !P.ranks.some(r=>/庶人|列侯/.test(r)), P.ranks.join(' | '));
  const I=await sheet('Malwa');
  ok('Malwa: five Indian champions, footman to the lord of elephants', I.cards.length===5 && /PADĀTI/.test(I.cards[0]) && /GAJAPATI/.test(I.cards[4]), I.cards.join(' | '));
  ok('…on the ladder of the Deccan inscriptions', /Kārṣaka/.test(I.ranks[0]) && /Mahārathi/.test(I.ranks[I.ranks.length-1]), I.ranks.join(' | '));
  const T=await sheet('Chola Country'), St=await sheet('Xianbei Steppe'), K=await sheet('Goguryeo');
  ok('the Tamil south has its vel-bearer; the steppe its herdsman and lancer', /VEL-BEARER/.test(T.cards[0]) && /HERDSMAN/.test(St.cards[0]) && St.cards.some(c=>/LANCER OF A STEPPE KING/.test(c)), T.cards[0]+' · '+St.cards.join(' | '));
  ok('a home outside the great civilisations keeps the general roster, without the Tamil champion', K.cards.length===5 && !K.cards.some(c=>/TAMIL/.test(c)), K.cards.join(' | '));
  await sheet('Ctesiphon');
  await pg.evaluate(()=>{ const c=[...document.querySelectorAll('#card-list > *')].find(x=>/AZAT/.test(x.innerText)); if(c) c.click(); }); await pg.waitForTimeout(300);
  ok('picking a card of your own people keeps the home you chose', await pg.evaluate(()=>document.getElementById('sel-home').value)==='Ctesiphon');

  console.log('\n=== 🗡 THE CARD SHOWS THE WHOLE WEAPON ===');
  const heads=await pg.evaluate(()=>{ const S=window.__SS, out={};
    for(const k of ['PersAzat','IndSamanta','IndPadati','PersLevy','Roman']){ const c=document.createElement('canvas'); c.width=88; c.height=104; S.drawCardPortrait(c,S.ARCHETYPES[k],'m',3);
      const d=c.getContext('2d').getImageData(0,0,88,104).data; let edge=0; for(let y=0;y<104;y++){ const i=(y*88+87)*4; if(d[i]+d[i+1]+d[i+2]>330) edge++; } out[k]=edge; } return out; });
  ok('the gorz, the gadā and the spears no longer run off the card’s edge', heads.PersAzat<3 && heads.IndSamanta<3 && heads.IndPadati<3 && heads.PersLevy<3, JSON.stringify(heads));

  console.log('\n=== 🏁 THE START, THE ARMOURY, THE STABLE ===');
  const into=async(home,arch)=>{ await pg.evaluate((x)=>{ const S=window.__SS; S.newDemo('P',x[0],x[1]); S.G.world='east'; S.G.origin=x[0]; S.G.current=x[0]; S.enterMap(); }, [home,arch]);
    for(let i=0;i<6;i++){ await pg.waitForTimeout(400); if(await pg.evaluate(()=>[...document.querySelectorAll('.screen.on')].some(s=>s.id==='scr-map'))) break; await pg.evaluate(()=>{ document.querySelectorAll('div[id$="-ov"]').forEach(d=>d.style.display='none'); window.__SS.enterMap(); }); } };
  const wares=async()=>{ await pg.evaluate(()=>document.getElementById('btn-shop').click()); await pg.waitForTimeout(700);
    const w=await pg.evaluate(()=>({title:(document.querySelector('.screen.on h2, .screen.on .title, .screen.on [id$=title]')||{}).textContent||document.querySelector('.screen.on').innerText.slice(0,80), items:[...document.querySelectorAll('.screen.on .shopcard')].map(c=>c.innerText.split('\n').filter(Boolean)[0]).join(' · '), body:document.querySelector('.screen.on').innerText}));
    await pg.evaluate(()=>window.__SS.enterMap()); await pg.waitForTimeout(300); return w; };
  const stable=async()=>{ await pg.evaluate(()=>document.getElementById('btn-stable').click()); await pg.waitForTimeout(500); const t=await pg.evaluate(()=>document.querySelector('.screen.on').innerText); await pg.evaluate(()=>window.__SS.enterMap()); await pg.waitForTimeout(300); return t; };
  const start=await pg.evaluate(()=>{ const S=window.__SS; return S.startProvinceFor('Ctesiphon', ()=>'Luoyang'); });
  ok('a capital far up the ladder starts you in the gentlest province of your OWN people', await pg.evaluate((p)=>window.__SS.eastGroupOf(p)==='persia', start), 'Ctesiphon → '+start);
  await into('Elymais','PersAzat'); const wp=await wares();
  ok('the armourers of Ctesiphon: Arsacid sword, gorz and nēzag on the wall', /ARMOURERS OF CTESIPHON/.test(wp.body) && /Arsacid Longsword/.test(wp.items) && /Gorz/.test(wp.items) && /Nēzag/.test(wp.items), wp.items.slice(0,160));
  ok('…and no Han halberd, no repeating crossbow, no Indian bamboo bow', !/Ji \(Halberd\)|Lian Nu|Cāpa/.test(wp.items));
  ok('…its bath is the garmāba and its bowyer talks of Carrhae', /GARMĀBA/.test(wp.body) && /Carrhae/.test(wp.body));
  const sp=await stable();
  ok('the stable: a Bactrian camel, a white Nisaean, a barded horse', /Bactrian camel/.test(sp) && /Nisaean/.test(sp) && /Barded cataphract horse/.test(sp));
  await into('Malwa','IndSamanta'); const wi=await wares();
  ok('the āyudhāgāra: nistrimśa, gadā, kunta and the bamboo cāpa', /ĀYUDHĀGĀRA/.test(wi.body) && /Nistrimśa/.test(wi.items) && /Gadā/.test(wi.items) && /Kunta/.test(wi.items) && /Cāpa/.test(wi.items), wi.items.slice(0,160));
  ok('…and no gorz or Han crossbow; the bath is the stepwell, the bowyer quotes Arrian', !/Gorz|Lian Nu/.test(wi.items) && /STEPWELL/.test(wi.body) && /Arrian/.test(wi.body));
  const si=await stable();
  ok('the stable: a pack bullock, a Kamboja horse, a war elephant', /Pack bullock/.test(si) && /Kamboja horse/.test(si) && /War elephant/.test(si));
  await into('Xianbei Steppe','SteppeRider'); const ws=await wares();
  ok('the horde’s armourer: akinakes and sagaris, a felt sweat-tent, no Indian or Han wall', /HORDE’S ARMOURER/.test(ws.body) && /Akinakes/.test(ws.items) && /SWEAT-TENT/.test(ws.body) && !/Cāpa|Ji \(Halberd\)|Nistrimśa/.test(ws.items), ws.items.slice(0,140));
  const ttl=await pg.evaluate(()=>{ const S=window.__SS; S.G.origin='Ctesiphon'; S.G.current='Ctesiphon'; const t={id:'e_taizi', name:'太子 TAIZI', fem:'公主 GONGZHU'}; const a=S.titleName(t); S.G.origin='Malwa'; S.G.current='Malwa'; const b=S.titleName(t); return [a,b]; });
  ok('a prince of Iran is a wispuhr, of India a yuvarāja — not 太子', ttl[0]==='WISPUHR' && ttl[1]==='YUVARĀJA', JSON.stringify(ttl));

  console.log('\n=== 🐘 EVERY ROAD ITS OWN BEAST ===');
  const modes=['camel','nisaean','cataphract','bullock','elephant','heavenly','han_chariot','roman_chariot','wa_horse','remounts','dogs','sled','caribou'];
  const drawn=await pg.evaluate((m)=>m.map(x=>{ const E=window.__SS.travelSprite(x,1,window.__SS.travelStyle()); return x+':'+(E&&E.h); }), modes);
  ok('each draws, with no errors painting it', drawn.every(s=>+s.split(':')[1]>8) && !(await pg.evaluate(()=>(window.__TRIDEERR||[]).length)), drawn.join(' '));
  const cart=await pg.evaluate(()=>{ const E=window.__SS.travelSprite('bullock',1,null), g=E.cv.getContext('2d'), d=g.getImageData(0,0,E.cv.width,E.cv.height).data; let pale=0, dark=0;
    for(let i=0;i<d.length;i+=4){ if(d[i+3]<200) continue; const l=d[i]+d[i+1]+d[i+2]; if(l>540 && Math.abs(d[i]-d[i+2])<40) pale++; if(l<120) dark++; } return {pale, dark}; });
  ok('the Indian ox is a pale zebu, not a black fighting bull', cart.pale>400, JSON.stringify(cart));

  console.log('\n--- PAGE ERRORS ---'); ok('none', errs.length===0, errs.slice(0,3).join(' | '));
  console.log(fail? ('\n✗ '+fail+' FAILED   ('+(pass+fail)+' checks)') : ('\nALL GREEN   ('+pass+' checks)'));
  await br.close(); process.exit(fail? 1 : 0);
})();

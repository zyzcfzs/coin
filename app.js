(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const icons = {
    stats:'M4 20v-6m8 6V4m8 16V9',
    coins:'M3 7a7 3.5 0 1 0 14 0A7 3.5 0 1 0 3 7Zm0 0v4c0 2 3 3.5 7 3.5M3 11v4c0 2 3 3.5 6 3.5M17 7v2m-6 7a5.5 5.5 0 1 0 11 0 5.5 5.5 0 1 0-11 0Z',
    flip:'M3 9a9 9 0 0 1 15-4l2 2M20 3v5h-5m6 7a9 9 0 0 1-15 4l-2-2m0 4v-5h5',
    reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
    history:'M2 5v5h5M2.6 10a9.5 9.5 0 1 1 2.6 9M12 7v5l3 2',
    trophy:'M6 3h12v5c0 4-3 8-6 8S6 12 6 8ZM6 5H2c0 5 2 7 5 7m11-7h4c0 5-2 7-5 7m-5 4v4m-5 1h10',
    fire:'M12 22c-5 0-8-3-8-8 0-3 2-6 4-7 0 2 .5 3 2 4 2-2 3-6 2-9 5 3 8 8 8 12 0 5-3 8-8 8Zm0 0c-4-1-4-4 1-9 0 3 5 6-1 9Z',
    eye:'M2 12Q12-4 22 12Q12 28 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    muted:'M3 9h4l5-4v14l-5-4H3Zm14 1 5 5m0-5-5 5',
    sound:'M3 9h4l5-4v14l-5-4H3Zm13 0q3 3 0 6m3-9q6 6 0 12',
    info:'M2.5 12a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0-19 0M12 16v-5m0-3.6v.2',
    down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',close:'M6 6l12 12M18 6 6 18',
    check:'M4 13l5 5L20 6',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
  };
  const icon = key => '<svg class="ico '+key+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>';
  document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
  const {coins,svg}=Mint;
  const byCode=Object.fromEntries(coins.map(c=>[c.code,c]));
  const key='coin-toss.v1', prefsKey=key+'.prefs';
  const labels=['Heads','Tails'];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const rail=$('#rail'), spin=$('#spin'), coin=$('#coin'), dialog=$('dialog'), content=$('#content');
  const number=n=>n.toLocaleString('en-US');
  let available=true, busy=false, side=0, audio;
  const warn=message=>{ $('#warning').hidden=false; $('#warning').textContent=message; };
  function noStorage(){
    available=false;
    warn('Storage is unavailable. New tosses will only be kept in this tab.');
  }
  function read(k){
    if(!available)return null;
    try { return JSON.parse(localStorage.getItem(k)); }
    catch(e){ if(!(e instanceof SyntaxError))noStorage(); return null; }
  }
  function write(k,data){
    if(available)try{localStorage.setItem(k,JSON.stringify(data));}catch{noStorage();}
  }
  const fresh=()=>({total:0,heads:0,tails:0,current:{side:null,length:0},best:[0,0],
    counts:Object.fromEntries(coins.map(c=>[c.code,0])),log:[]});
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  const validSide=s=>s===0||s===1;
  function load(){
    const s=read(key);
    if(!s || ![s.heads,s.tails,s.total,s.current?.length,s.best?.[0],s.best?.[1]].every(count)
      || s.total!==s.heads+s.tails || (s.total&&!validSide(s.current.side))
      || !coins.every(c=>count(s.counts?.[c.code])) || !Array.isArray(s.log) || s.log.length>50
      || !s.log.every(f=>f&&validSide(f.side)&&typeof f.code==='string'&&Object.hasOwn(byCode,f.code)&&count(f.time)&&f.time<=8.64e15))return fresh();
    return s;
  }
  const prefs=read(prefsKey);
  let state=load(), active=coins.find(c=>c.code===prefs?.code)||coins[0], sound=prefs?.sound===true;
  const savePrefs=()=>write(prefsKey,{code:active.code,sound});
  function record(outcome){
    if(available){
      const latest=load();
      if(available)state=latest;
    }
    state.total++;
    state[outcome?'tails':'heads']++;
    state.current={side:outcome,length:state.current.side===outcome?state.current.length+1:1};
    state.best[outcome]=Math.max(state.best[outcome],state.current.length);
    state.counts[active.code]++;
    state.log.unshift({code:active.code,side:outcome,time:Date.now()});
    state.log.length=Math.min(state.log.length,50);
    write(key,state);
  }
  const token=s=>'<b class="token '+(s?'tails':'heads')+'">'+labels[s][0]+'</b>';
  const timestamp=ms=>new Date(ms).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit'});
  function stats(){
    const {total,heads,tails,current,best,log}=state;
    const h=total?Math.round(heads*1000/total)/10:0;
    const fields={total:number(total),heads:number(heads),tails:number(tails),
      hp:h+'%',tp:(total?Math.round((100-h)*10)/10:0)+'%',
      bestH:number(best[0]),bestT:number(best[1]),current:total?labels[current.side]+' × '+number(current.length):'—'};
    for(const [k,v] of Object.entries(fields))$('#'+k).textContent=v;
    $('.bar').style.setProperty('--pct',(total?h:50)+'%');
    $('.bar').classList.toggle('empty',!total);
    $('#recents').innerHTML=log.length?
      '<button class="sequence" aria-label="Open recent tosses">'+log.slice(0,8).map(f=>
        '<span title="'+labels[f.side]+' · '+f.code+' · '+timestamp(f.time)+'">'+token(f.side)+'</span>').join('')+'</button>':
      '<div class="placeholder"><div class="slots" aria-hidden="true">'+('<i></i>'.repeat(8))+'</div>Your tosses will appear here</div>';
    if(log.length) $('.sequence').onclick=showLog;
  }
  window.addEventListener('storage',e=>{if(available && (!e.key||e.key===key)){state=load(); if(!busy)stats();}});
  // Use an SVG flag at small sizes so the button also works on systems with no emoji flags.
  function flag(code){
    const red='#ef3643', white='#fff', blue='#1c459b', yellow='#ffdc51';
    const box=(color,x=0,y=0,w=30,h=20)=>'<rect fill="'+color+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
    const circle=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
    const p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
    const star=(x,y,s,c)=>'<path transform="translate('+x+' '+y+') scale('+s+')" d="M0-5 1.2-1.5 5-1.5 2 1 3 5 0 2.6-3 5-2 1-5-1.5-1.2-1.5Z" fill="'+c+'"/>';
    const union=box(blue)+p('M0 0L30 20M30 0L0 20','none').replace('fill','stroke-width="4" stroke').replace('none',white)+
      p('M0 0L30 20M30 0L0 20','none').replace('fill','stroke-width="1.5" stroke').replace('none',red)+box(white,12,0,6)+box(white,0,7,30,6)+box(red,13,0,4)+box(red,0,8,30,4);
    const cross=c=>box(c,8,0,4)+box(c,0,8,30,4);
    const flags={
      CNY:box('#ec303a')+star(7,7,.84,yellow)+[[12,2],[14,5],[14,9],[12,12]].map(([x,y])=>star(x,y,.21,yellow)).join(''),
      USD:box(white)+Array.from({length:7},(_,i)=>box(red,0,i*3.06,30,1.56)).join('')+box('#26408a',0,0,13,10)+Array.from({length:12},(_,i)=>circle(2+3*(i%4),2+3*Math.floor(i/4),.62,white)).join(''),
      EUR:box('#1748a7')+Array.from({length:12},(_,i)=>circle(15+6.7*Math.sin(i*Math.PI/6),10+6.7*Math.cos(i*Math.PI/6),1,yellow)).join(''),
      JPY:box(white)+circle(15,10,6,red),GBP:union,CHF:box(red)+box(white,13,4,4,12)+box(white,9,8,12,4),
      CAD:box(red)+box(white,6,0,18)+p('M15 3l2 5 4-1-1 4 1 1-5 2v3h-2v-3l-5-2 1-1-1-4 4 1Z',red),
      HKD:box(red)+Array.from({length:5},(_,i)=>'<g transform="rotate('+i*72+' 15 10)">'+p('M15 10Q9 4 17 3Q14 4 16 6Z',white)+'</g>').join(''),
      SGD:box(white)+box(red,0,0,30,10)+circle(6,5,3.6,white)+circle(7.5,5,3.35,red)+star(10,5,.45,white),
      INR:box(white)+box('#ff9233',0,0,30,6.7)+box('#109656',0,13.3,30,7)+circle(15,10,2.9,blue)+circle(15,10,1.8,white),
      KRW:box(white)+circle(15,10,5.2,red)+p('M10 10q3-4 5 0t5 0a5 5 0 0 1-10 0','#1258b0')+p('M4 6l3-4 2 2-3 4zm17-2 2-2 3 4-2 2zM6 12l3 4-2 2-3-4zm15 4 3-4 2 2-3 4z','#232533'),
      SEK:box('#1670aa')+cross('#ffcd17'),NOK:box(red)+box(white,7,0,6)+box(white,0,7,30,6)+cross('#21396c'),
      MXN:box(white)+box('#00835d',0,0,10)+box(red,20,0,10)+circle(15,10,3,'#a67c39'),
      TWD:box(red)+box(blue,0,0,15,10)+circle(7.5,5,3.3,white),
      BRL:box('#00a359')+p('M2 10 15 2 28 10 15 18Z',yellow)+circle(15,10,5,blue),
      ZAR:box(red)+box(blue,0,10,30,10)+p('M0 0H6L16 7H30V13H16L6 20H0Z',white)+p('M0 0H4L15 8H30V12H15L4 20H0Z','#139163')+p('M0 2L11 10 0 18Z',yellow)+p('M0 4L8 10 0 16Z','#111'),
      PLN:box(white)+box('#de174b',0,10,30,10)
    };
    const ocean=box('#12388a')+'<g transform="scale(.5)">'+union+'</g>'+[[21,5],[18,11],[26,9],[23,16]].map(([x,y])=>star(x,y,.31,code==='AUD'?white:red)).join('');
    return '<svg aria-hidden="true" viewBox="0 0 30 20">'+(flags[code]||ocean+(code==='AUD'?star(7,15,.51,white):''))+'</svg>';
  }
  const chip=c=>c.code+' · '+c.value;
  const check='<span class="selected">'+icon('check')+'</span>';
  rail.innerHTML=coins.map(c=>'<button class="option" data-code="'+c.code+'" title="'+c.name+'">'+
    svg(c,c.preview,true)+'<b>'+c.code+'</b><small>'+c.value+'</small>'+check+'</button>').join('');
  function arrows(){
    $('#prev').disabled=rail.scrollLeft<2;
    $('#next').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
  }
  const showPart=to=>rail.scrollTo({left:to,behavior:motion.matches?'instant':'smooth'});
  function scrollToCoin(instant=false){
    const el=rail.querySelector('[aria-pressed=true]');
    if(el.offsetLeft<rail.scrollLeft || el.offsetLeft+el.offsetWidth>rail.scrollLeft+rail.clientWidth){
      const pos=el.offsetLeft-(rail.clientWidth-el.offsetWidth)/2;
      if(instant)rail.scrollLeft=pos;else showPart(pos);
    }
    arrows();
  }
  for(const [id,d] of [['#prev',-1],['#next',1]])$(id).onclick=()=>showPart(rail.scrollLeft+d*rail.clientWidth*.85);
  rail.addEventListener('scroll',arrows,{passive:true});
  window.addEventListener('resize',()=>scrollToCoin(true));
  rail.onclick=e=>{const btn=e.target.closest('[data-code]');if(btn)select(byCode[btn.dataset.code]);};
  function rest(s){
    return 'translate3d(0px,0px,0px) rotateZ(-6deg) rotateY(-14deg) rotateX('+(s*180+15)+'deg)';
  }
  // Flat facets meet at the rim. Specular bands and reeds run around the circumference.
  function edge(c){
    const n=c.polygon?12:64;
    const gold=c.rim!=='S';
    return Array.from({length:n},(_,i)=>{
      const a=i*360/n;
      const light=Math.round(37+27*Math.cos(4*a*Math.PI/180)+17*Math.cos(8*a*Math.PI/180));
      const tone=gold?'41 53%':'225 9%';
      const reeded=c.edge==='reed'||(c.edge==='split'&&Math.floor(i/(c.polygon?1:8))%2);
      const style='--a:'+a+'deg;--tone:'+tone+';--light:'+light+'%;';
      return '<i class="facet'+(reeded?' milled':'')+'" style="'+style+'"></i>';
    }).join('');
  }
  function select(c,init=false){
    if(busy||(!init&&c===active))return;
    active=c; side=0;
    if(!init)savePrefs();
    spin.className=c.polygon?'polygon':'';
    spin.innerHTML=edge(c)+[0,1].map(s=>'<span class="face '+(s?'back':'front')+'">'+svg(c,s)+'<i class="shine"></i></span>').join('');
    spin.style.transform=rest(side);
    $('#flag').innerHTML=flag(c.code);
    $('#chosen').textContent=chip(c);
    $('#picker').setAttribute('aria-label',chip(c)+', choose a coin');
    $('#result').textContent='Heads or tails?';
    $('#result').className='';
    for(const item of rail.children)item.setAttribute('aria-pressed',item.dataset.code===c.code);
    scrollToCoin(init);
  }
  function modal(title,body,type){
    dialog.className=type; $('#title').textContent=title;
    content.innerHTML=body;
    dialog.showModal(); content.scrollTop=0;
  }
  $('#close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    const b=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close();
  });
  dialog.onclose=()=>{if(!dialog.open)content.replaceChildren();};
  $('#all').onclick=$('#picker').onclick=()=>{
    if(busy)return;
    modal('Choose a coin','<div class="grid">'+coins.map(c=>'<button class="option" data-code="'+c.code+'" aria-pressed="'+(active===c)+'">'+
      svg(c,c.preview,true)+'<b>'+chip(c)+'</b><span>'+c.name+'</span><small>'+number(state.counts[c.code])+' '+(state.counts[c.code]===1?'toss':'tosses')+'</small>'+check+'</button>').join('')+'</div>','chooser');
    content.querySelector('.grid').onclick=e=>{
      const b=e.target.closest('button');
      if(b){dialog.close();select(byCode[b.dataset.code]);}
    };
    content.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'});
  };
  $('#sides').onclick=()=>{
    modal(active.name+' · '+chip(active),
      '<div class="both">'+[0,1].map(s=>'<figure>'+svg(active,s)+'<figcaption>'+token(s)+labels[s]+'</figcaption><p>'+active.captions[s]+'</p></figure>').join('')+
      '</div><p class="note">Illustrated coin faces · '+number(state.counts[active.code])+' '+(state.counts[active.code]===1?'toss':'tosses')+' with this coin</p>','details');
  };
  function showLog(){
    modal('Recent tosses',state.log.length?'<p class="caption">Up to 50 tosses, newest first</p>'+
      state.log.map(f=>'<div class="entry">'+token(f.side)+'<span>'+labels[f.side]+'</span><b>'+f.code+'</b><time>'+timestamp(f.time)+'</time></div>').join(''):
      '<p>Toss a coin to start your history. Your last 50 results will appear here.</p>','history');
  }
  $('#history').onclick=showLog;
  $('#about').onclick=()=>modal('How it works',
    '<h3>Make a toss</h3><p>Tap the coin or Toss coin. On a keyboard, press Space when no control has focus. Use View sides to see which design means heads or tails.</p>'+
    '<h3>Equal odds</h3><p>Each toss uses one fresh bit from your browser’s secure random generator. Each side has a 50% chance, even after a long streak. The animation follows the result.</p>'+
    '<h3>20 world coins</h3><p>These illustrations represent circulating coins from the most traded currencies in the 2025 BIS survey. Choose All 20 to see how often you’ve tossed each one.</p>'+
    '<h3>On this device</h3><p>Statistics combine all coins in this browser. The last 50 results include your local time. Reset clears all toss statistics and keeps your coin and sound preferences.</p>','about');
  $('#reset').onclick=()=>{
    if(busy)return;
    modal('Reset statistics?','<p>This permanently clears all tosses, streaks and history for every coin in this browser.</p>'+
      '<div class="confirm"><button class="utility" id="cancel">Cancel</button><button class="danger" id="confirm">Reset stats</button></div>','reset-dialog');
    $('#cancel').onclick=()=>dialog.close();
    $('#confirm').onclick=()=>{
      state=fresh();write(key,state);stats();select(active,true);dialog.close();
    };
    $('#cancel').focus();
  };
  function soundUI(){
    $('#sound').setAttribute('aria-pressed',sound);
    $('#sound').innerHTML=icon(sound?'sound':'muted')+'<span>Sound '+(sound?'on':'off')+'</span>';
  }
  function prepareSound(){
    if(!sound)return;
    try{
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{sound=false;soundUI();warn('Sound is unavailable in this browser.');}
  }
  function clink(){
    if(!sound||!audio)return;
    try{
      for(const [freq,loud,delay,decay] of [[1660,.09,0,.19],[3250,.045,.002,.24],[5440,.034,.001,.08],[2090,.039,.071,.17]]){
        const osc=audio.createOscillator(),amp=audio.createGain(),start=audio.currentTime+delay;
        osc.type='sine';osc.frequency.value=freq;
        amp.gain.setValueAtTime(.0001,start);
        amp.gain.exponentialRampToValueAtTime(loud,start+.002);
        amp.gain.exponentialRampToValueAtTime(.0001,start+decay);
        osc.connect(amp).connect(audio.destination);
        osc.start(start);osc.stop(start+decay+.005);
      }
    }catch{/* Sound is optional. */}
  }
  $('#sound').onclick=()=>{ sound=!sound;prepareSound();soundUI();savePrefs();clink(); };

  // 128 even bytes and 128 odd bytes map to the two sides. No modulo rounding,
  // seed, streak logic, re-roll or animation timing can affect this decision.
  function fairSide(){
    return crypto.getRandomValues(new Uint8Array(1))[0] & 1;
  }
  function animateFlip(target){
    const stop=()=>{spin.style.transform=rest(target);};
    if(!coin.animate){stop();return Promise.resolve();}
    if(motion.matches){
      // Fade the actual two faces, keeping their inscriptions upright.
      const from=spin.querySelector(side?'.back':'.front');
      const to=spin.querySelector(target?'.back':'.front');
      stop();
      const opts={duration:220,easing:'ease-in-out'};
      if(from===to)return coin.animate([{opacity:1},{opacity:.45},{opacity:1}],opts).finished;
      const first=from.animate([{opacity:1,transform:getComputedStyle(to).transform},{opacity:0,transform:getComputedStyle(to).transform}],opts);
      const second=to.animate([{opacity:0},{opacity:1}],opts);
      return Promise.allSettled([first.finished,second.finished]);
    }
    const random=crypto.getRandomValues(new Uint32Array(10));
    const pick=(i,low,high)=>low+(high-low)*random[i]/4294967296;
    const duration=pick(0,1160,1550);
    // Choose pairs of half-turns, plus the parity already dictated by the outcome.
    const turns=2*Math.floor(pick(1,0,3))+(target===side?6:5);
    const direction=random[2]&1?1:-1;
    const height=coin.offsetWidth*pick(3,.26,.43), sway=pick(4,-26,26);
    const yaw=pick(5,16,42), roll=pick(6,-35,35), wobble=pick(7,4,12);
    const contact=pick(8,.73,.81), rebound=pick(9,.065,.115);
    const frames=[],shade=[],glints=[];
    const base=side*180+15;
    for(let i=0;i<=88;i++){
      const t=i/88;
      const f=Math.min(t/contact,1), u=Math.max(0,(t-contact)/(1-contact));
      const jump=4*f*(1-f);
      const bounce=Math.abs(Math.sin(u*2*Math.PI))*(1-u)**2;
      const lift=jump*height+bounce*height*rebound*2;
      const x=sway*Math.sin(f*Math.PI);
      const pitch=base+direction*(turns*180*f*(1.44-.44*f)+wobble*jump*Math.sin(f*Math.PI*4)+wobble*1.85*Math.sin(u*Math.PI*3)*(1-u)**2);
      const y=-12+yaw*jump*Math.sin(f*Math.PI*2)+bounce*wobble;
      const z=-6+roll*Math.sin(f*Math.PI)+wobble*jump*Math.sin(f*9);
      // A slight retreat keeps the coin within the stage near the apex.
      frames.push({transform:'translate3d('+x+'px,'+(-lift)+'px,'+(-jump*155)+'px) rotateZ('+z+'deg) rotateY('+y+'deg) rotateX('+pitch+'deg)'});
      shade.push({transform:'translateX('+x+'px) scale('+(1-jump*.42-bounce*.09)+')',opacity:.72-.52*jump});
      glints.push({opacity:.08+jump*.56*Math.pow(Math.sin(pitch*Math.PI/180+.4),4)});
    }
    const flight=spin.animate(frames,{duration});
    $('.shadow').animate(shade,{duration});
    coin.querySelectorAll('.shine').forEach(el=>el.animate(glints,{duration}));
    $('.ripples').animate([{opacity:.9},{opacity:.35,offset:contact-.03},{opacity:1,offset:contact+.03},{opacity:.9}],{duration});
    return flight.finished;
  }
  function lock(value){
    busy=value;
    for(const el of [coin,$('#toss'),$('#all'),$('#picker'),$('#sides'),$('#reset'),$('#history'),...rail.children]){
      el.setAttribute('aria-disabled',value);
    }
    $('.stage').classList.toggle('in-flight',value);
  }
  async function toss(){
    if(busy||dialog.open)return;
    let outcome;
    try{outcome=fairSide();}catch{
      warn('Secure randomness is unavailable. No toss was made. Try a current browser or use HTTPS.');return;
    }
    lock(true);
    record(outcome); // Durable even if the tab closes in midair.
    prepareSound();
    $('#result').className='';$('#result').textContent='Tossing…';
    try{await animateFlip(outcome);}catch{/* Always reveal the committed result. */}
    side=outcome;spin.style.transform=rest(side);
    $('#result').textContent=labels[side];
    $('#result').className=side?'tails':'heads';
    stats();clink();lock(false);
  }
  $('#toss').onclick=coin.onclick=toss;
  document.addEventListener('keydown',e=>{
    if(e.code!=='Space'||e.altKey||e.ctrlKey||e.metaKey||dialog.open)return;
    if(e.target.closest('button,input,select,textarea,a,[contenteditable]')){
      if(e.repeat && e.target.closest('#coin,#toss'))e.preventDefault();
      return;
    }
    e.preventDefault();if(!e.repeat)toss();
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('[aria-disabled="true"]')||(busy&&e.target.closest('#recents')))e.stopPropagation();
  },true);
  select(active,true);stats();soundUI();
  if(available)savePrefs();
  if(location.protocol==='file:')$('#offline').hidden=false;
  else if('serviceWorker' in navigator){
    navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
      $('#offline').hidden=false;
    }).catch(()=>{/* Normal play still works when private browsing blocks a worker. */});
  }
})();

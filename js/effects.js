/*
  Phu Hoang portfolio
  Visual effects: intro screen, light/dark switch, glowing background,
  scroll progress bar, reveal-on-scroll, counting numbers, typing role.
*/
(function(){
  var root=document.documentElement;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }

  /* ---- light / dark ---- */
  function setTheme(t){ root.setAttribute('data-theme',t); store('theme',t);
    var b=document.getElementById('themeBtn'); if(b) b.setAttribute('aria-label',t==='dark'?'Switch to light mode':'Switch to dark mode'); }
  setTheme(store('theme')||'dark');
  var nav=document.querySelector('.top .wrap');
  if(nav){
    var btn=document.createElement('button'); btn.type='button'; btn.className='theme-btn'; btn.id='themeBtn';
    btn.innerHTML='<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
    btn.addEventListener('click',function(){ setTheme(root.getAttribute('data-theme')==='dark'?'light':'dark'); });
    nav.appendChild(btn); setTheme(root.getAttribute('data-theme'));
  }

  /* ---- glowing background with drifting dots ---- */
  var fx=document.createElement('div'); fx.className='bg-fx'; fx.setAttribute('aria-hidden','true');
  fx.innerHTML='<span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><canvas></canvas>';
  document.body.prepend(fx);
  (function(){
    var cv=fx.querySelector('canvas'),ctx=cv.getContext('2d'),dots=[],w,h,dpr;
    function size(){ dpr=Math.min(window.devicePixelRatio||1,2); w=cv.clientWidth; h=cv.clientHeight; cv.width=w*dpr; cv.height=h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
    function make(){ dots=[]; var n=Math.round(Math.min(60,w*h/26000)); for(var i=0;i<n;i++) dots.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.6+.4,v:Math.random()*.25+.05,a:Math.random()*.5+.15}); }
    function frame(){ ctx.clearRect(0,0,w,h); var light=root.getAttribute('data-theme')==='light';
      for(var i=0;i<dots.length;i++){ var d=dots[i]; d.y-=d.v; if(d.y<-4){ d.y=h+4; d.x=Math.random()*w; }
        ctx.beginPath(); ctx.arc(d.x,d.y,d.r,0,6.283); ctx.fillStyle=light?'rgba(22,163,74,'+(d.a*.6)+')':'rgba(134,239,172,'+d.a+')'; ctx.fill(); }
      if(!reduce) requestAnimationFrame(frame); }
    size(); make(); frame(); window.addEventListener('resize',function(){ size(); make(); if(reduce) frame(); });
  })();

  /* ---- scroll progress bar ---- */
  var bar=document.createElement('div'); bar.className='progress'; bar.setAttribute('aria-hidden','true'); document.body.appendChild(bar);
  function prog(){ var m=document.documentElement.scrollHeight-innerHeight; bar.style.transform='scaleX('+(m>0?scrollY/m:0)+')'; }
  window.addEventListener('scroll',prog,{passive:true}); prog();

  /* ---- reveal on scroll ---- */
  var targets=document.querySelectorAll('.sec-title,.sec .eyebrow,.about-grid > div,.posters > *,.value,.tl,.feature,.facts li,.resume-grid > *,.band,.cta-row,.contact-page .wrap > *');
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -8% 0px',threshold:.08});
    targets.forEach(function(el){
      var sibs=el.parentElement?[].indexOf.call(el.parentElement.children,el):0;
      el.classList.add('reveal'); el.style.setProperty('--d',Math.min(sibs,5)*0.08+'s'); io.observe(el);
    });
  }

  /* ---- numbers count up when they come into view ---- */
  function countUp(el){
    var node=[].find.call(el.childNodes,function(n){ return n.nodeType===3 && /\d/.test(n.nodeValue); }); if(!node) return;
    var m=node.nodeValue.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/s); if(!m || /\d[–-]\d/.test(node.nodeValue)) return;
    var end=parseFloat(m[2]),dec=(m[2].split('.')[1]||'').length,t0=null,dur=1400;
    function step(t){ if(!t0) t0=t; var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
      node.nodeValue=m[1]+(end*e).toFixed(dec)+m[3]; if(p<1) requestAnimationFrame(step); }
    node.nodeValue=m[1]+(0).toFixed(dec)+m[3]; requestAnimationFrame(step);
  }
  if('IntersectionObserver' in window && !reduce){
    var co=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ countUp(e.target); co.unobserve(e.target); } }); },{threshold:.6});
    document.querySelectorAll('.facts b,.num b').forEach(function(b){ if(/^\D*\d/.test(b.textContent)) co.observe(b); });
  }

  /* ---- typing effect on the role line ---- */
  var role=document.querySelector('.hero .role');
  function typeRole(){
    if(!role || reduce) return; var full=role.textContent.trim(),i=0;
    role.setAttribute('aria-label',full); role.textContent=''; var txt=document.createElement('span'); txt.setAttribute('aria-hidden','true');
    var caret=document.createElement('span'); caret.className='typed-caret'; caret.setAttribute('aria-hidden','true'); role.append(txt,caret);
    (function tick(){ txt.textContent=full.slice(0,++i); if(i<full.length) setTimeout(tick,45); })();
  }

  /* ---- intro screen: once per visit, skipped for direct project links ---- */
  var seen=false; try{ seen=sessionStorage.getItem('introSeen')==='1'; }catch(e){}
  var deep=location.hash && location.hash.length>1;
  if(seen || deep){ typeRole(); return; }
  var s=document.createElement('div'); s.className='intro-screen'; s.setAttribute('role','dialog'); s.setAttribute('aria-label','Welcome');
  s.innerHTML='<div><div class="mark">P<span>H</span></div><div class="bar"><i></i></div><div class="status" aria-live="polite">Powering up circuits…</div><div class="pct">0%</div>'+
    '<button class="btn enter" type="button">Enter Portfolio &rarr;</button></div><div class="tag">Electrical engineering student · Iron Range Engineering</div>';
  document.body.appendChild(s); document.body.classList.add('intro-open');
  var fill=s.querySelector('.bar i'),pct=s.querySelector('.pct'),status=s.querySelector('.status'),enter=s.querySelector('.enter');
  var steps=['Powering up circuits…','Spinning up the stepper motor…','Logging sensor data…','Ready.'],t0=null,dur=reduce?200:2200;
  function load(t){ if(!t0) t0=t; var p=Math.min(1,(t-t0)/dur),v=Math.round((1-Math.pow(1-p,2))*100);
    fill.style.width=v+'%'; pct.textContent=v+'%'; status.textContent=steps[Math.min(steps.length-1,Math.floor(p*steps.length))];
    if(p<1) requestAnimationFrame(load); else { s.classList.add('ready'); enter.focus({preventScroll:true}); } }
  requestAnimationFrame(load);
  function go(){ s.classList.add('out'); document.body.classList.remove('intro-open'); try{ sessionStorage.setItem('introSeen','1'); }catch(e){}
    setTimeout(function(){ s.remove(); },800); typeRole(); }
  enter.addEventListener('click',go);
  s.addEventListener('keydown',function(e){ if(e.key==='Escape') go(); });
})();

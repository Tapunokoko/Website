/*
  Phu Hoang portfolio
  Visual effects: boot screen, light/dark switch, circuit board background,
  live scope trace, scroll progress bar, reveal-on-scroll, counting numbers, typing role.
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

  /* ---- circuit board background: faint traces with signal pulses running along them ---- */
  var fx=document.createElement('div'); fx.className='bg-fx'; fx.setAttribute('aria-hidden','true');
  fx.innerHTML='<span class="glow"></span><canvas></canvas>';
  document.body.prepend(fx);
  (function(){
    var cv=fx.querySelector('canvas'),ctx=cv.getContext('2d'),traces=[],pulses=[],w,h,dpr,G=44;
    function size(){ dpr=Math.min(window.devicePixelRatio||1,2); w=cv.clientWidth; h=cv.clientHeight; cv.width=w*dpr; cv.height=h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
    function rnd(n){ return Math.floor(Math.random()*n); }
    /* each trace walks the grid in straight runs with 45 degree bends, like copper on a PCB */
    function build(){
      traces=[]; pulses=[]; var cols=Math.ceil(w/G),rows=Math.ceil(h/G),n=Math.round(Math.min(26,w*h/48000));
      var dirs=[[1,0],[0,1],[-1,0],[0,-1]];
      for(var i=0;i<n;i++){
        var x=rnd(cols)*G,y=rnd(rows)*G,d=dirs[rnd(4)],pts=[[x,y]],segs=3+rnd(4);
        for(var s=0;s<segs;s++){
          var len=(2+rnd(5))*G; x+=d[0]*len; y+=d[1]*len; pts.push([x,y]);
          var diag=[d[0]||(Math.random()<.5?1:-1),d[1]||(Math.random()<.5?1:-1)]; var k=G*(1+rnd(2));
          x+=diag[0]*k; y+=diag[1]*k; pts.push([x,y]);
          d=Math.random()<.5?d:[d[1],d[0]];
        }
        var L=0,lens=[]; for(var p=1;p<pts.length;p++){ var l=Math.hypot(pts[p][0]-pts[p-1][0],pts[p][1]-pts[p-1][1]); lens.push(l); L+=l; }
        traces.push({pts:pts,lens:lens,L:L});
        pulses.push({t:i,pos:Math.random()*L,v:40+Math.random()*70});
      }
    }
    function at(tr,s){ for(var i=0;i<tr.lens.length;i++){ if(s<=tr.lens[i]){ var a=tr.pts[i],b=tr.pts[i+1],f=s/tr.lens[i]; return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]; } s-=tr.lens[i]; } return tr.pts[tr.pts.length-1]; }
    var last=0;
    function frame(ts){
      var dt=last?Math.min(.05,(ts-last)/1000):0; last=ts; ctx.clearRect(0,0,w,h);
      var light=root.getAttribute('data-theme')==='light';
      ctx.lineWidth=1.2; ctx.strokeStyle=light?'rgba(22,163,74,.10)':'rgba(74,222,128,.07)';
      ctx.fillStyle=light?'rgba(22,163,74,.18)':'rgba(74,222,128,.14)';
      traces.forEach(function(tr){ ctx.beginPath(); ctx.moveTo(tr.pts[0][0],tr.pts[0][1]); for(var i=1;i<tr.pts.length;i++) ctx.lineTo(tr.pts[i][0],tr.pts[i][1]); ctx.stroke();
        [tr.pts[0],tr.pts[tr.pts.length-1]].forEach(function(p){ ctx.beginPath(); ctx.arc(p[0],p[1],3,0,6.283); ctx.fill(); }); });
      pulses.forEach(function(p){ var tr=traces[p.t]; p.pos+=p.v*dt; if(p.pos>tr.L) p.pos=0;
        for(var k=0;k<6;k++){ var q=at(tr,Math.max(0,p.pos-k*7)); ctx.beginPath(); ctx.arc(q[0],q[1],2.2-k*.3,0,6.283);
          ctx.fillStyle=light?'rgba(22,163,74,'+(.55-k*.09)+')':'rgba(134,239,172,'+(.8-k*.13)+')'; ctx.fill(); } });
      if(!reduce) requestAnimationFrame(frame);
    }
    size(); build(); requestAnimationFrame(frame); window.addEventListener('resize',function(){ size(); build(); if(reduce) requestAnimationFrame(frame); });
  })();

  /* ---- live scope trace under the role line ---- */
  (function(){
    var role=document.querySelector('.hero .role'); if(!role) return;
    var box=document.createElement('div'); box.className='scope'; box.setAttribute('aria-hidden','true');
    box.innerHTML='<canvas></canvas><span class="scope-tag">CH1 · PWM</span><span class="scope-tag r">1 kHz · 2 V/div</span>';
    role.insertAdjacentElement('afterend',box);
    var cv=box.querySelector('canvas'),ctx=cv.getContext('2d'),w,h,dpr,ph=0,duty=.3,last=0;
    function size(){ dpr=Math.min(window.devicePixelRatio||1,2); w=cv.clientWidth; h=cv.clientHeight; cv.width=w*dpr; cv.height=h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
    function frame(ts){
      var dt=last?Math.min(.05,(ts-last)/1000):0; last=ts; ph+=dt*60; duty=.5+.35*Math.sin(ts/1400);
      var light=root.getAttribute('data-theme')==='light'; ctx.clearRect(0,0,w,h);
      ctx.strokeStyle=light?'rgba(15,122,55,.12)':'rgba(134,239,172,.08)'; ctx.lineWidth=1;
      for(var gx=0;gx<w;gx+=w/10){ ctx.beginPath(); ctx.moveTo(gx,0); ctx.lineTo(gx,h); ctx.stroke(); }
      for(var gy=0;gy<=h;gy+=h/4){ ctx.beginPath(); ctx.moveTo(0,gy); ctx.lineTo(w,gy); ctx.stroke(); }
      var per=w/5,hi=h*.42,lo=h*.86; ctx.beginPath(); ctx.lineWidth=2; ctx.strokeStyle=light?'#16a34a':'#4ade80';
      ctx.shadowColor=light?'transparent':'rgba(74,222,128,.8)'; ctx.shadowBlur=8;
      for(var x=0;x<=w;x++){ var u=((x+ph)%per)/per,y=u<duty?hi:lo; if(x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); }
      ctx.stroke(); ctx.shadowBlur=0;
      if(!reduce) requestAnimationFrame(frame);
    }
    size(); requestAnimationFrame(frame); window.addEventListener('resize',size);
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
  var s=document.createElement('div'); s.className='intro-screen'; s.setAttribute('aria-hidden','true');
  s.innerHTML='<svg class="boot" viewBox="0 0 420 160" role="img" aria-label="PH">'+
    '<path class="trace" d="M0 80 H70 L90 60 H120"/><path class="trace" d="M420 80 H350 L330 100 H300"/>'+
    '<text class="ph" x="210" y="112" text-anchor="middle">PH</text></svg>'+
    '<div class="boot-log"><span>&gt; power ok</span><span>&gt; clock 16 MHz</span><span>&gt; loading portfolio…</span></div>'+
    '<div class="skip">Press any key or click to skip</div>';
  document.body.appendChild(s); document.body.classList.add('intro-open');
  var done=false;
  function go(){ if(done) return; done=true; s.classList.add('out'); document.body.classList.remove('intro-open'); try{ sessionStorage.setItem('introSeen','1'); }catch(e){}
    setTimeout(function(){ s.remove(); },700); typeRole(); }
  setTimeout(go,reduce?300:2300);
  s.addEventListener('click',go); window.addEventListener('keydown',go,{once:true});
})();

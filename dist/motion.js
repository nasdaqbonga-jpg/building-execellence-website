(()=>{
  const root=document.documentElement;
  const nav=document.querySelector('.nav');
  const year=document.getElementById('year');
  if(year)year.textContent=new Date().getFullYear();

  // Count WhatsApp taps in Google Ads / Analytics.
  document.querySelectorAll('[data-wa]').forEach(link=>link.addEventListener('click',()=>{
    if(typeof window.gtag!=='function')return;
    // Google Ads conversion: "WhatsApp click"
    window.gtag('event','conversion',{send_to:'AW-18489592229/HN9WCKyqlccdEKWTw_BE'});
    window.gtag('event','whatsapp_click',{event_category:'enquiry',event_label:link.className||'link'});
  }));

  // Hide the floating WhatsApp button while the enquiry form is on screen (it has its own link).
  const waFloat=document.querySelector('.wa-float'),contact=document.getElementById('contact');
  if(waFloat&&contact&&'IntersectionObserver' in window){
    new IntersectionObserver(([e])=>waFloat.classList.toggle('wa-hidden',e.isIntersecting),{threshold:.25}).observe(contact);
  }

  const setNav=()=>nav&&nav.classList.toggle('scrolled',window.scrollY>60);
  setNav();

  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!('IntersectionObserver' in window)){
    window.addEventListener('scroll',setNav,{passive:true});
    return;
  }
  root.classList.add('motion');

  // Site videos play only while on screen (saves battery and data).
  const videoIO=new IntersectionObserver(entries=>entries.forEach(entry=>{
    const v=entry.target;
    if(entry.isIntersecting){v.play().catch(()=>{})}else{v.pause()}
  }),{threshold:.15});
  document.querySelectorAll('.site-video').forEach(v=>videoIO.observe(v));

  // Stagger children of [data-stagger] and sibling image frames.
  document.querySelectorAll('[data-stagger]').forEach(parent=>{
    [...parent.children].forEach((child,i)=>{child.setAttribute('data-reveal','');child.style.setProperty('--i',i)});
  });
  document.querySelectorAll('.project-grid,.project-progress-strip').forEach(group=>{
    group.querySelectorAll('.ph').forEach((frame,i)=>frame.style.setProperty('--i',i));
  });

  // Count-up numbers (e.g. 25+).
  const countUp=el=>{
    const target=Number(el.dataset.count),suffix=el.textContent.replace(/[0-9]/g,'');
    const start=performance.now(),duration=1600;
    const tick=now=>{
      const t=Math.min(1,(now-start)/duration),eased=1-Math.pow(1-t,3);
      el.textContent=Math.round(target*eased)+suffix;
      if(t<1)requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      const el=entry.target;
      el.classList.add('in');
      el.querySelectorAll(':scope > .ph').forEach(frame=>frame.classList.add('in'));
      el.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(el);
    });
  },{rootMargin:'0px 0px -10% 0px',threshold:.12});
  document.querySelectorAll('[data-reveal],.work-card').forEach(el=>io.observe(el));
  // Clipped frames can't be observed directly, so watch their containers.
  new Set([...document.querySelectorAll('.ph')].map(frame=>frame.parentElement)).forEach(el=>io.observe(el));

  let ticking=false;
  // Selected work: on desktop, vertical scrolling slides the gallery sideways.
  const work=document.querySelector('.work'),track=work&&work.querySelector('.work-track');
  const wide=window.matchMedia('(min-width: 801px)');
  let travel=0;
  const layoutWork=()=>{
    if(!work)return;
    work.classList.toggle('pinned',wide.matches);
    if(!wide.matches){work.style.height='';travel=0;return}
    travel=Math.max(0,track.offsetWidth-window.innerWidth);
    work.style.height=(window.innerHeight+travel)+'px';
  };
  layoutWork();
  if(track)track.addEventListener('scroll',()=>{
    const max=track.scrollWidth-track.clientWidth;
    work.style.setProperty('--wp',max>0?(track.scrollLeft/max).toFixed(3):0);
    if(!ticking){ticking=true;requestAnimationFrame(update)}
  },{passive:true});

  // The place-name band speeds up briefly while the page is scrolling.
  const band=document.querySelector('.marquee-track');
  const bandAnim=band&&band.getAnimations?band.getAnimations()[0]:null;
  let lastY=window.scrollY,boost=0;

  // Parallax: images drift more slowly than the page.
  const hero=document.querySelector('.hero>img');
  const layers=[...document.querySelectorAll('.ph img,.drift img')];
  const update=()=>{
    const vh=window.innerHeight,vw=window.innerWidth,y=window.scrollY;
    if(hero&&y<vh*1.2)hero.style.setProperty('--hy',(y*.32).toFixed(1)+'px');
    if(work&&travel>0){
      const p=Math.min(1,Math.max(0,(y-work.offsetTop)/travel));
      work.style.setProperty('--wx',(-p*travel).toFixed(1)+'px');
      work.style.setProperty('--wp',p.toFixed(3));
    }
    if(bandAnim){
      boost=Math.min(5,boost*.85+Math.abs(y-lastY)/18);lastY=y;
      bandAnim.playbackRate=1+boost;
    }
    for(const img of layers){
      if(img.closest('.work-shot')){
        const box=img.parentElement.getBoundingClientRect();
        if(box.right<-80||box.left>vw+80||box.bottom<0||box.top>vh)continue;
        const progress=(box.left+box.width/2-vw/2)/(vw/2+box.width/2);
        img.style.setProperty('--px',(progress*-6.5).toFixed(2)+'%');
        continue;
      }
      const box=img.parentElement.getBoundingClientRect();
      if(box.bottom<-80||box.top>vh+80)continue;
      const progress=(box.top+box.height/2-vh/2)/(vh/2+box.height/2);
      img.style.setProperty('--py',(progress*-6.5).toFixed(2)+'%');
    }
    ticking=false;
    if(bandAnim&&boost>.05){ticking=true;requestAnimationFrame(update)}
  };
  window.addEventListener('scroll',()=>{
    setNav();
    if(!ticking){ticking=true;requestAnimationFrame(update)}
  },{passive:true});
  window.addEventListener('resize',()=>{layoutWork();update()});
  window.addEventListener('load',()=>{
    layoutWork();update();
    // Re-apply a #section link once the gallery height is known.
    if(location.hash){const target=document.querySelector(location.hash);if(target)requestAnimationFrame(()=>target.scrollIntoView())}
  });
  update();
})();

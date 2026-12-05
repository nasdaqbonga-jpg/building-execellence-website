(()=>{
  const root=document.documentElement;
  const nav=document.querySelector('.nav');
  const year=document.getElementById('year');
  if(year)year.textContent=new Date().getFullYear();

  const setNav=()=>nav&&nav.classList.toggle('scrolled',window.scrollY>60);
  setNav();

  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!('IntersectionObserver' in window)){
    window.addEventListener('scroll',setNav,{passive:true});
    return;
  }
  root.classList.add('motion');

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
  document.querySelectorAll('[data-reveal]').forEach(el=>io.observe(el));
  // Clipped frames can't be observed directly, so watch their containers.
  new Set([...document.querySelectorAll('.ph')].map(frame=>frame.parentElement)).forEach(el=>io.observe(el));

  // Parallax: images drift more slowly than the page.
  const hero=document.querySelector('.hero>img');
  const layers=[...document.querySelectorAll('.ph img,.drift img')];
  let ticking=false;
  const update=()=>{
    const vh=window.innerHeight,y=window.scrollY;
    if(hero&&y<vh*1.2)hero.style.setProperty('--hy',(y*.32).toFixed(1)+'px');
    for(const img of layers){
      const box=img.parentElement.getBoundingClientRect();
      if(box.bottom<-80||box.top>vh+80)continue;
      const progress=(box.top+box.height/2-vh/2)/(vh/2+box.height/2);
      img.style.setProperty('--py',(progress*-6.5).toFixed(2)+'%');
    }
    ticking=false;
  };
  window.addEventListener('scroll',()=>{
    setNav();
    if(!ticking){ticking=true;requestAnimationFrame(update)}
  },{passive:true});
  window.addEventListener('resize',update);
  update();
})();

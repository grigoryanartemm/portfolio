(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const G = window.GALLERY || {};
  const root = new URL('../', document.baseURI);
  const media = (path) => new URL(path, root).href;
  const escape = (text) => String(text).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon = (name) => {
    const nodes = window.PortfolioIcons?.[name] || [];
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + nodes.map(([tag, attrs]) => '<' + tag + ' ' + Object.entries(attrs).map(([k,v]) => k + '="' + escape(v) + '"').join(' ') + '></' + tag + '>').join('') + '</svg>';
  };
  const hydrateIcons = (target = document) => $$('[data-icon]', target).forEach((el) => { el.outerHTML = icon(el.dataset.icon); });
  const image = (path, alt, cls = '') => '<img class="' + cls + '" src="' + media(path) + '" alt="' + escape(alt) + '" loading="lazy" decoding="async">';
  const preview = (src, poster, label) => '<video data-src="' + media(src) + '"' + (poster ? ' poster="' + media(poster) + '"' : '') + ' muted loop playsinline preload="none" aria-label="' + escape(label) + '"></video>';

  const projects = [
    {id:'imkmode',title:'IMKMODE',type:'image',label:'ART DIRECTION / CAMPAIGN',cover:'assets/img/artdir/artdir-003.jpg',gallery:'artdir',description:'An editorial campaign built around bodies, architecture and the tension between them.',role:'Art direction'},
    {id:'cosmetics27',title:'COSMETICS 27',type:'film',label:'COMMERCIAL FILM',cover:'assets/img/projects/cosmetics27.jpg',loop:'assets/video/loops/cosmetics27.mp4',film:'assets/video/full/cosmetics27.mp4',portrait:true,description:'A film for COSMETICS 27. Skin, gesture and a close encounter with material.',role:'Commercial project'},
    {id:'sundukyan',title:'Sundukyan Theatre',type:'space',label:'AUDIOVISUAL EXHIBITION / HOSQ',cover:'assets/img/projects/theatre.jpg',loop:'assets/video/loops/theatre-main.mp4',film:'assets/video/full/theatre.mp4',description:'An audiovisual exhibition at the Gabriel Sundukyan National Academic Theatre in Yerevan, presented by hosq.',role:'Creative director of animation',clips:['theatre-01','theatre-02','theatre-03','theatre-04']},
    {id:'madu',title:'Madu Akhmedova',type:'space',label:'COLLABORATION / EXHIBITION',cover:'assets/img/madu/madu-001.jpg',loop:'assets/video/loops/madu.mp4',film:'assets/video/full/madu.mp4',gallery:'madu',description:'A collaboration with artist Madu Akhmedova for an exhibition. Moving image in dialogue with an artistic practice.',role:'Creative director of animation'},
    {id:'artist-concept',title:'ELDJEY / CONCEPT',type:'film',label:'INDEPENDENT ARTIST CONCEPT',cover:'assets/img/artists/artists-001.jpg',loop:'assets/video/loops/artist-eldzhey.mp4',film:'assets/video/full/artist-eldzhey.mp4',gallery:'artists',description:'An independent visual concept for an artist. Self-initiated; not commissioned or released.',role:'Independent concept'},
    {id:'belgee',title:'Belgee',type:'film',label:'COMMERCIAL FILMS / SCREENWRITING',cover:'assets/img/projects/belgee.jpg',loop:'assets/video/loops/belgee-01.mp4',description:'A series of commercial films for Belgee.',role:'2nd director / screenwriter',clips:Array.from({length:11},(_,i)=>'belgee-'+String(i+1).padStart(2,'0'))},
    {id:'cska',title:'CSKA',type:'film',label:'ARENA VISUALS / LED CONTENT',cover:'assets/img/projects/cska.jpg',loop:'assets/video/loops/cska-preview.mp4',description:'Moving-image content for the arena LED screens. Images created to inhabit an architectural scale.',role:'Arena LED content',clips:['cska-preview','cska-led-01','cska-led-02','cska-led-03','cska-led-04','cska-led-05','cska-gamer']},
    {id:'mons',title:'MONS / BRUSNIKA',type:'film',label:'COMMERCIAL FILM',cover:'assets/img/projects/mons.jpg',loop:'assets/video/loops/mons.mp4',film:'assets/video/full/mons.mp4',description:'An image film for the Brusnika residential project MONS.',role:'Commercial project'},
    {id:'lumiere-noire',title:'Lumière Noire',type:'space',label:'STUDIO / SPACE / PRODUCTION',cover:'assets/img/studio/studio-001.jpg',loop:'assets/video/loops/studio.mp4',gallery:'studio',description:'A space for dark, minimal and industrial projects. Black objects, pale walls, metal and traces of time. Shoots, exhibitions and experiments with light.',role:'Co-producer, Lumière Noire Studio'}
  ];
  const worlds = [
    {id:'ai3',title:'Matter / 03',cover:1,stretch:'tall'},
    {id:'ai1',title:'Forms / 01',cover:0},
    {id:'ai5',title:'Bodies / 05',cover:0},
    {id:'ai2',title:'Elsewhere / 02',cover:2},
    {id:'ai4',title:'Studies / 04',cover:1,stretch:'tall'},
    {id:'aix',title:'Fragments',cover:6,stretch:'wide'}
  ];
  let filter = 'all';
  let mainScroll = 0;
  let lastMainHash = '#work';
  let viewerItems = [];
  let viewerIndex = 0;
  let viewerTitle = '';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const videoObserver = new IntersectionObserver((entries) => entries.forEach(({target:v,isIntersecting}) => {
    if(isIntersecting && !reduceMotion && !v.closest('[hidden]')){
      if(v.dataset.src && !v.getAttribute('src')) v.src=v.dataset.src;
      v.muted=true;
      v.play().catch(()=>{});
    }else v.pause();
  }),{rootMargin:'100px',threshold:.08});
  function observeVideos(target=document){ $$('video[data-src]',target).forEach(v=>videoObserver.observe(v)); }
  function stopVideos(target){ $$('video',target).forEach(v=>{videoObserver.unobserve(v);v.pause();}); }

  function renderWork(){
    const grid=$('#project-grid'); stopVideos(grid);
    const selected=projects.filter(p=>filter==='all'||p.type===filter);
    grid.innerHTML=selected.map(p=>'<article class="project-item'+(p.portrait?' portrait':'')+'"><a class="project-cover" href="#project/'+p.id+'" aria-label="'+escape(p.title)+'"><span class="project-number mono">'+String(projects.indexOf(p)+1).padStart(2,'0')+'</span>'+(p.loop?preview(p.loop,p.cover,p.title):image(p.cover,p.title))+'</a><a class="project-meta" href="#project/'+p.id+'"><h3>'+escape(p.title)+'</h3><span class="mono">'+p.label+'</span>'+icon('ArrowUpRight')+'</a></article>').join('');
    $('#work-count').textContent=String(selected.length).padStart(2,'0');
    $('#empty-state').hidden=selected.length>0;
    observeVideos(grid);
  }
  function renderWorlds(){
    $('#world-grid').innerHTML=worlds.map(w=>'<article class="world-item"'+(w.stretch?' data-stretch="'+w.stretch+'"':'')+'><a class="world-media" href="#world/'+w.id+'" aria-label="'+escape(w.title)+'">'+image(G[w.id][w.cover].src,w.title)+'</a><a class="world-label" href="#world/'+w.id+'"><span>'+w.title+'</span><span class="mono">'+String(G[w.id].length).padStart(2,'0')+' IMAGES '+icon('ArrowUpRight')+'</span></a></article>').join('');
  }
  function frameStretch(key,index){
    if(key==='artdir' && index===4)return 'wide';
    if(key==='artdir' && index===9)return 'tall';
    if(['ai1','ai2','ai3','ai4','ai5','aix'].includes(key) && index%11===1)return 'tall';
    if(key==='aix' && index===6)return 'wide';
    return '';
  }
  function galleryMarkup(key,title){
    return '<div class="case-gallery">'+(G[key]||[]).map((it,i)=>{
      const stretch=frameStretch(key,i);
      return '<button class="case-frame" type="button" data-gallery="'+key+'" data-image-index="'+i+'"'+(stretch?' data-stretch="'+stretch+'"':'')+' aria-label="'+escape(title)+' / image '+(i+1)+'">'+image(it.src,title+' / '+String(i+1).padStart(2,'0'))+'</button>';
    }).join('')+'</div>';
  }
  function renderProject(kind,id){
    const p=kind==='world'?worlds.find(x=>x.id===id):projects.find(x=>x.id===id);
    if(!p){location.hash='#work';return;}
    const view=$('#project-view'); stopVideos(view);
    const isWorld=kind==='world';
    const title=p.title;
    const description=isWorld?'Independent image studies exploring bodies, material and imagined environments.':p.description;
    const role=isWorld?'Visual development / AI-assisted image studies':p.role;
    const player=p.loop?'<div class="project-player">'+preview(p.loop,p.cover,p.title)+(p.film?'<button class="watch-film" type="button" data-film="'+p.film+'">'+icon('Play')+' WATCH FILM</button>':'')+'</div>':'';
    const clips=p.clips?'<div class="case-videos">'+p.clips.map((name,i)=>'<video src="'+media('assets/video/loops/'+name+'.mp4')+'" poster="'+media('assets/img/projects/'+name+'.jpg')+'" controls playsinline preload="none" aria-label="'+escape(title)+' / film '+(i+1)+'"></video>').join('')+'</div>':'';
    const source=isWorld?p.id:p.gallery;
    const next=isWorld?worlds[(worlds.indexOf(p)+1)%worlds.length]:projects[(projects.indexOf(p)+1)%projects.length];
    view.innerHTML='<a class="project-back mono" href="'+(isWorld?'#worlds':'#work')+'">'+icon('ArrowLeft')+(isWorld?'VISUAL WORLDS':'ALL WORK')+'</a><header class="project-header"><div><p class="eyebrow mono">'+(isWorld?'VISUAL WORLDS':p.label)+'</p><h1>'+escape(title)+'</h1></div><div class="project-description"><p>'+escape(description)+'</p><p class="mono">'+escape(role)+'</p></div></header>'+player+clips+(source?galleryMarkup(source,title):'')+'<a class="project-next" href="#'+kind+'/'+next.id+'"><span>'+escape(next.title)+'</span>'+icon('ArrowRight')+'</a>';
    $('#main-view').hidden=true; view.hidden=false;
    stopVideos($('#main-view'));
    observeVideos(view);
    document.title=title+' | Artem Grigoryan';
    window.scrollTo({top:0,behavior:'instant'});
  }
  function route(){
    let hash='#home';
    try { hash=decodeURIComponent(location.hash || '#home'); } catch { location.hash='#home'; }
    const match=hash.match(/^#(project|world)\/([a-z0-9-]+)$/);
    if(match){
      if(!$('#main-view').hidden)mainScroll=window.scrollY;
      renderProject(match[1],match[2]);
      return;
    }
    const returning=!$('#project-view').hidden;
    stopVideos($('#project-view'));
    $('#project-view').hidden=true;
    $('#main-view').hidden=false;
    observeVideos($('#main-view'));
    document.title='Artem Grigoryan | Film, Image, Space';
    const target=$(hash);
    if(target){
      requestAnimationFrame(()=>target.scrollIntoView({behavior:reduceMotion||returning?'instant':'smooth',block:'start'}));
      lastMainHash=hash;
    }else if(returning){window.scrollTo({top:mainScroll,behavior:'instant'});location.hash=lastMainHash;}
  }

  const filmDialog=$('#film-dialog');
  const filmPlayer=$('#film-player');
  function showFilm(src){filmPlayer.src=media(src);filmDialog.showModal();document.body.classList.add('dialog-open');$$('video').filter(v=>v!==filmPlayer).forEach(v=>v.pause());filmPlayer.play().catch(()=>{});}
  filmDialog.addEventListener('close',()=>{filmPlayer.pause();filmPlayer.removeAttribute('src');filmPlayer.load();document.body.classList.remove('dialog-open');observeVideos($('#project-view').hidden?$('#main-view'):$('#project-view'));});
  $('[data-close-film]').addEventListener('click',()=>filmDialog.close());
  const imageDialog=$('#image-dialog');
  function showImage(){
    const it=viewerItems[viewerIndex];
    $('#viewer-image').src=media(it.src);
    $('#viewer-image').alt=viewerTitle+' / '+(viewerIndex+1);
    imageDialog.dataset.stretch=it.stretch||'';
    $('#image-label').textContent=viewerTitle;
    $('#image-count').textContent=String(viewerIndex+1).padStart(2,'0')+' / '+String(viewerItems.length).padStart(2,'0');
  }
  function stepImage(direction){viewerIndex=(viewerIndex+direction+viewerItems.length)%viewerItems.length;showImage();}
  imageDialog.addEventListener('close',()=>document.body.classList.remove('dialog-open'));
  $('[data-close-image]').addEventListener('click',()=>imageDialog.close());
  $$('[data-image-step]').forEach(b=>b.addEventListener('click',()=>stepImage(Number(b.dataset.imageStep))));
  imageDialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();stepImage(1);}if(e.key==='ArrowLeft'){e.preventDefault();stepImage(-1);}});
  let touchStart=0;
  imageDialog.addEventListener('touchstart',e=>{touchStart=e.changedTouches[0].clientX;},{passive:true});
  imageDialog.addEventListener('touchend',e=>{const delta=e.changedTouches[0].clientX-touchStart;if(Math.abs(delta)>50)stepImage(delta<0?1:-1);},{passive:true});
  document.addEventListener('click',e=>{
    const film=e.target.closest('[data-film]');if(film){showFilm(film.dataset.film);return;}
    const frame=e.target.closest('[data-gallery]');
    if(frame){const key=frame.dataset.gallery;viewerItems=G[key].map((it,i)=>({...it,stretch:frameStretch(key,i)}));viewerIndex=Number(frame.dataset.imageIndex);viewerTitle=$('#project-view h1').textContent;showImage();imageDialog.showModal();document.body.classList.add('dialog-open');}
  });
  $$('[data-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.filter;$$('[data-filter]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});renderWork();}));
  window.addEventListener('hashchange',route);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)$$('video').forEach(v=>v.pause());else observeVideos($('#project-view').hidden?$('#main-view'):$('#project-view'));});
  hydrateIcons(); renderWork(); renderWorlds(); route();
})();

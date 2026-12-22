'use strict';
const gallery = (() => {
  const titles = [
    'Ángel de la Independencia','Templo en relieve','Trail La Ahumada','Mini maratón','México en relieve',
    'Máscara en relieve','La Ruta de los Dioses','Pista en cobre','XXII Torneo en cobre','Escudos en cobre',
    'Atletismo en arco','Carrera invernal','Calavera calada','Perfil con penacho','Placa deportiva',
    'Camiseta en relieve','XXII Torneo en dorado','Escudos en dorado','Medalla circular con texto','Ciclismo en relieve',
    'Reto con ciclista','Tres acabados metálicos','Diseño floral','Trail del Coyote','Aniversario con flores',
    'Ultra de montaña','Electric Ribs','Trail Nocturno','Trail de montaña','Santa Claus',
    'Maratón en verde','Búho en relieve','San Silvestre','Listón rosa','5K y 13K',
    'Carrera 10K','Finisher','Pato Run','Coyote 10K','Calavera a color',
    'Rueda de la fortuna','Calavera con listón','Medalla naranja con listón','Diseño geométrico','Ciclotón',
    'Monarca','Carrera atlética · frente','Carrera atlética · reverso','Pieza giratoria · reverso','Pieza giratoria · frente',
    'Armadillo Ultra','Diseño rojo en relieve','Estrella con centro verde','Cuerpo al límite','Colibrí calado'
  ];
  const el = id => document.getElementById(id);
  const dialog = el('catalog');
  const code = n => 'M' + String(n).padStart(2,'0');
  const url = (n,small=false) => 'medallas/' + code(n).slice(1) + (small?'-mini':'') + '.webp';
  const title = n => code(n) + ' · ' + titles[n-1];
  const ratios=[0.72267, 0.94, 0.75, 0.85, 0.872, 0.80533, 0.84333, 0.81933, 0.794, 0.88133, 0.85, 0.92533, 0.8, 0.826, 0.80533, 0.75, 0.834, 0.888, 0.81133, 0.88133, 0.81533, 0.54733, 0.89733, 0.87933, 0.75, 0.75, 0.82667, 0.97467, 0.82667, 0.93733, 0.85267, 0.89467, 0.828, 0.89, 0.884, 0.8, 0.75, 0.90733, 1.0745, 0.84533, 0.91, 0.81067, 0.75, 0.896, 0.9, 0.92, 0.75, 0.75, 1.08303, 1.0745, 1.0699, 0.94933, 0.85467, 0.88133, 0.946];
  const order = [6,5,23,14,40,24,...titles.map((_,i)=>i+1).filter(n=>![6,5,23,14,40,24].includes(n))];
  let current=40,ref=0,sequence=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const zoom=el('zoom'),photo=el('zoomPhoto');
  function display(n,direction=1){
    const ticket=++sequence;
    current=n;
    el('position').textContent=code(n)+'   ·   '+(order.indexOf(n)+1)+' / '+order.length;
    el('catalogTitle').textContent=titles[n-1];
    const tiny=new Image();
    tiny.src=url(n,true);
    photo.style.setProperty('--aspect',ratios[n-1]);
    photo.alt=title(n);
    photo.src=tiny.src;
    const full=new Image();
    full.onload=()=>{if(ticket===sequence)photo.src=full.src;};
    full.src=url(n);
    if(!dialog.open)dialog.showModal();
    if(!reduced.matches&&zoom.animate){
      zoom.getAnimations().forEach(a=>a.cancel());
      zoom.animate([{opacity:.45,transform:'translateX('+direction*20+'px) scale(.976)'},{opacity:1,transform:'none'}],{duration:310,easing:'cubic-bezier(.19,.8,.25,1)'});
    }
  }
  for(const [index,n] of order.entries()){
    const b=document.createElement('button');
    b.className='piece';b.type='button';b.setAttribute('aria-label','Ver '+title(n));
    const img=new Image();img.alt=titles[n-1];img.decoding='async';
    img.loading=index<10?'eager':'lazy';
    img.src=url(n,true);
    img.srcset=url(n,true)+' 320w, '+url(n)+' 1500w';
    img.sizes='(max-width:599px) 46vw,(max-width:949px) 30vw,(max-width:1240px) 23vw, 18vw';
    const name=document.createElement('span');name.textContent=titles[n-1];
    const number=document.createElement('small');number.textContent=code(n);
    b.append(img,name,number);
    b.onclick=()=>{display(n);};
    el('photoGrid').append(b);
  }
  function move(step){display(order[(order.indexOf(current)+step+order.length)%order.length],step);}
  dialog.querySelector('.next').onclick=()=>move(1);
  dialog.querySelector('.prev').onclick=()=>move(-1);
  dialog.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}};
  el('closeCatalog').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
  let start=null;
  zoom.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
  zoom.addEventListener('touchcancel',()=>{start=null;});
  zoom.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.35)move(dx>0?-1:1);
  },{passive:true});
  function preview(showRef=false){
    el('selectedView').hidden=!showRef;
    el('designStage').hidden=showRef;
    el('viewRef').hidden=!ref||showRef;
    el('stageLabel').textContent=showRef?'Referencia':'Vista previa';
  }
  function setRef(n){
    ref=n;
    el('chosenPhoto').hidden=!ref;
    el('refName').textContent=ref?title(ref):'';
    if(ref){el('selectedImage').src=url(ref);el('selectedImage').alt=title(ref);}
    preview(Boolean(ref));
  }
  el('chooseView').onclick=()=>{dialog.close();selectProduct('med');setRef(current);};
  el('clearPhoto').onclick=()=>setRef(0);
  el('viewModel').onclick=()=>preview();
  el('viewRef').onclick=()=>preview(true);
  return {
    open:display,
    reset(isMedal,value){setRef(isMedal?titles.findIndex((_,i)=>title(i+1)===value)+1:0);},
    reference:()=>ref?title(ref):'',
    preview
  };
})();

'use strict';
const gallery = (() => {
  const titles = [
    'Ángel de la Independencia','Templo en relieve','Trail La Ahumada','Mini maratón','México en relieve',
    'Penacho en relieve','Guerrero Jaguar','Pista en cobre','XXII Torneo en cobre','Escudos en cobre',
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
  const order = [40,5,46,6,24,23,...titles.map((_,i)=>i+1).filter(n=>![40,5,46,6,24,23].includes(n))];
  let current=40, ref=0;
  function mode(photos) {
    el('medalPhotos').hidden=!photos;
    el('designStage').hidden=photos;
    el('showPhotos').setAttribute('aria-pressed',photos);
    el('showModel').setAttribute('aria-pressed',!photos);
    el('stageLabel').textContent=photos?'Galería de referencias':'Vista previa en vivo';
  }
  function thumb(n,grid) {
    const button=document.createElement('button');
    button.type='button';button.className='thumb';button.title=title(n);
    button.setAttribute('aria-label',title(n));
    button.setAttribute('aria-current',n===current);
    const img=new Image();img.alt='';img.loading='lazy';img.src=url(n,true);button.append(img);
    if(grid){const tag=document.createElement('span');tag.textContent=code(n);button.append(tag);}
    button.onclick=()=>{show(n);if(grid)zoom();else el('strip').querySelector('[aria-current=true]').focus({preventScroll:true});};
    return button;
  }
  function updateRef(){
    el('chosenPhoto').hidden=!ref;
    el('refName').textContent=ref?'Referencia · '+title(ref):'';
    el('usePhoto').textContent=ref===current?'Referencia seleccionada ✓':'Usar como referencia';
    el('usePhoto').disabled=ref===current;
  }
  function show(n){
    current=n;
    el('mainPhoto').src=url(n);el('mainPhoto').alt='Medalla · '+title(n);
    el('photoFrame').style.setProperty('--image','url("'+url(n,true)+'")');
    el('photoName').textContent=titles[n-1];
    el('photoCode').textContent='FABRIK2 · '+code(n);
    const start=Math.min(Math.floor(order.indexOf(n)/6)*6,order.length-6);
    el('strip').replaceChildren(...order.slice(start,start+6).map(id=>thumb(id,false)));
    if(dialog.open&&!el('zoom').hidden)zoom();
    updateRef();
  }
  function zoom(){
    el('photoGrid').hidden=true; el('zoom').hidden=false;el('chooseView').hidden=false;
    el('catalogTitle').textContent=title(current);
    el('zoomPhoto').src=url(current);el('zoomPhoto').alt=title(current);
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;el('closeCatalog').focus({preventScroll:true});
  }
  function move(step){show(order[(order.indexOf(current)+step+order.length)%order.length]);}
  el('allPhotos').onclick=()=>{
    el('catalogTitle').textContent='Medallas · 55 fotos';
    el('photoGrid').hidden=false;el('zoom').hidden=true;el('chooseView').hidden=true;
    el('photoGrid').replaceChildren(...order.map(n=>thumb(n,true)));
    dialog.showModal();dialog.scrollTop=0;
  };
  el('expandPhoto').onclick=zoom;
  el('closeCatalog').onclick=el('chooseView').onclick=()=>dialog.close();
  for(const btn of document.querySelectorAll('.photo-nav'))btn.onclick=()=>move(btn.classList.contains('next')?1:-1);
  dialog.onkeydown=e=>{if(!el('zoom').hidden&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowRight'?1:-1);};
  el('showPhotos').onclick=()=>mode(true);
  el('showModel').onclick=()=>mode(false);
  el('usePhoto').onclick=()=>{ref=current;updateRef();};
  el('clearPhoto').onclick=()=>{ref=0;updateRef();};
  return {
    reset(isMedal,value){
      el('medalTools').hidden=!isMedal;
      ref=isMedal?titles.findIndex((_,i)=>title(i+1)===value)+1:0;
      mode(isMedal);
      if(isMedal)show(ref||current);else updateRef();
    },
    reference:()=>ref?title(ref):'',
    preview:()=>mode(false)
  };
})();

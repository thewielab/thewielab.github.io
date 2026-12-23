// Interactive lessons on the landing page. All observations stay in the browser.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const ko = () => document.documentElement.lang === 'ko';
  const t = (english,korean) => ko() ? korean : english;
  const pressed = (button,value) => button.setAttribute('aria-pressed',String(value));
  const movie = key => document.querySelector('[data-switch="cell"][aria-controls="'+key+'"]').click();

  // Separate papers co-authored by J. Wie from background reading.
  const labPapers = new Set((window.WIE_PAPERS || []).map(p=>String(p.pmid)));
  const structures = {
    lyso:{
      name:['Lysosome','리소좀'],
      title:['How does a lysosome hear a signal from outside the cell?', '세포 밖 신호가 어떻게 리소좀에 닿을까요?'],
      body:['A growth factor can change the shape of AKT. That change opens TMEM175, a potassium channel in the lysosomal membrane. Other channels here include TRPML1 and the two-pore channels (TPCs).',
        '성장인자의 신호를 받은 AKT 단백질은 모양이 바뀌면서 리소좀 막의 칼륨 채널 TMEM175를 엽니다. 이 막에는 TRPML1과 TPC 계열 채널도 있습니다.'],
      papers:[33505021,37386829], go:'tm'
    },
    mito:{
      name:['Mitochondrion','미토콘드리아'],
      title:['How does calcium get inside?', '칼슘은 어떻게 안으로 들어갈까요?'],
      body:['A mitochondrion has two membranes. The calcium uniporter, MCU, lets calcium cross the inner membrane into the matrix. In the microscope, follow the shape of a mitochondrion. The blue signal marks its location, not its calcium level.',
        '미토콘드리아는 두 겹의 막으로 둘러싸여 있습니다. 안쪽 막에 있는 MCU 채널을 통해 칼슘이 기질로 들어갑니다. 가상 현미경에서 미토콘드리아의 모양을 따라가 보세요. 파란 형광은 미토콘드리아의 위치를 표시합니다.'],
      papers:[21685888], go:'scope'
    },
    er:{
      name:['Endoplasmic reticulum (ER)','소포체'],
      title:['Where can a calcium signal begin?', '칼슘 신호는 어디서 시작될까요?'],
      body:['The ER stores calcium. When channels called IP₃ receptors open, calcium flows into the surrounding cytoplasm. In our ER movie, look at how the red signal from a calcium-sensitive indicator changes over time.',
        '소포체는 칼슘을 저장합니다. 소포체 막의 IP₃ 수용체라는 채널이 열리면 칼슘이 주변 세포질로 나옵니다. 소포체 영상에서 칼슘에 반응하는 지표의 붉은 신호가 시간에 따라 어떻게 바뀌는지 살펴보세요.'],
      papers:[30540949,24923787], go:'erFilm'
    },
    golgi:{
      name:['Golgi apparatus','골지체'],
      title:['How do proteins reach different destinations?', '단백질은 어떻게 목적지를 찾아갈까요?'],
      body:['Many proteins travel through a stack of flattened membrane compartments called the Golgi. At the exit, cells sort proteins into different carriers. Some head for the cell surface, others toward lysosomes.',
        '많은 단백질이 납작한 막 주머니가 겹겹이 쌓인 골지체를 통과합니다. 골지체 출구에서 단백질은 목적지에 따라 서로 다른 운반체에 실립니다. 일부는 세포 표면으로, 일부는 리소좀으로 향합니다.'],
      papers:[2945253], go:'gpm'
    },
    pm:{
      name:['Plasma membrane','세포막'],
      title:['What creates an electrical signal at the cell surface?', '세포 표면의 전기 신호는 어디서 올까요?'],
      body:['Ions crossing the cell membrane carry current. NALCN lets sodium leak into neurons and helps set their resting voltage. TRPC4 is another channel that lets several positive ions, including calcium, pass through.',
        '이온이 세포막을 지나면 전류가 흐릅니다. 신경세포에서 NALCN은 나트륨이 들어오는 통로로 안정막전위 유지에 관여합니다. 또 다른 채널 TRPC4는 칼슘을 비롯한 여러 양이온을 통과시킵니다.'],
      papers:[32620897,24011658], go:'ions'
    }
  };
  const routes = {
    lum:{
      pair:['lyso','mito'], name:['Lysosome & mitochondrion','리소좀과 미토콘드리아'],
      title:['Can calcium cross the gap between two organelles?', '두 소기관 사이의 틈을 칼슘이 건널 수 있을까요?'],
      body:['At close contacts, calcium released through TRPML1 in a lysosome can enter a nearby mitochondrion. VDAC1 in the outer membrane and MCU in the inner membrane help it reach the interior. The two organelles stay separate.',
        '리소좀과 미토콘드리아가 가까이 맞닿은 곳에서는 리소좀의 TRPML1을 통해 나온 칼슘이 미토콘드리아로 들어갈 수 있습니다. 바깥막의 VDAC1과 안쪽 막의 MCU가 이 과정에 관여합니다. 두 소기관은 각각의 막을 유지합니다.'],
      papers:[32703809], go:'scope'
    },
    erl:{
      pair:['er','lyso'], name:['ER & lysosome','소포체와 리소좀'],
      title:['How does a lysosome refill its calcium store?', '리소좀은 칼슘을 어떻게 다시 채울까요?'],
      body:['Some lysosomes sit near clusters of IP₃ receptors on the ER. Opening these channels creates a brief local rise in calcium. Nearby lysosomes can take up some of that calcium and replenish their stores.',
        '일부 리소좀은 소포체의 IP₃ 수용체가 모인 곳 가까이에 자리합니다. 수용체가 열리면 그 주변의 칼슘 농도가 잠시 높아집니다. 가까이 있는 리소좀이 이 칼슘의 일부를 흡수해 다시 저장할 수 있습니다.'],
      papers:[30540949,27213518], go:'erFilm'
    },
    erm:{
      pair:['er','mito'], name:['ER & mitochondrion','소포체와 미토콘드리아'],
      title:['Why does distance matter to a mitochondrion?', '미토콘드리아와 소포체 사이의 거리는 왜 중요할까요?'],
      body:['Calcium can rise sharply near an open ER channel even when the average change across the cell is small. A mitochondrion close to the channel can pick up that local signal. What might a measurement of the whole cell miss?',
        '세포 전체의 평균 칼슘 농도가 조금만 변해도, 열린 소포체 채널 근처의 농도는 크게 올라갈 수 있습니다. 가까이 있는 미토콘드리아는 이 신호를 받아들입니다. 세포 전체의 평균만 보면 무엇을 놓칠까요?'],
      papers:[8235595,9624056], go:'mitoFilm'
    },
    erg:{
      pair:['er','golgi'], name:['ER & Golgi','소포체와 골지체'],
      title:['How does a new protein leave the ER?', '새로 만들어진 단백질은 소포체를 어떻게 떠날까요?'],
      body:['Many proteins destined for the cell surface begin their journey in the ER. A coat of proteins called COPII helps form carriers that take this cargo toward the Golgi, where it can be sorted for the next leg of its journey.',
        '세포 표면으로 향하는 많은 단백질이 소포체에서 출발합니다. COPII라는 단백질 복합체는 소포체에서 운반체가 만들어지는 과정을 돕습니다. 운반체를 타고 골지체에 도착한 단백질은 다음 목적지에 따라 분류됩니다.'],
      papers:[15979504,9681629], go:'gpm'
    },
    gpm:{
      pair:['golgi','pm'], name:['Golgi & plasma membrane','골지체와 세포막'],
      title:['How does a membrane protein reach the surface?', '막단백질은 어떻게 세포 표면에 도착할까요?'],
      body:['A small membrane pouch called a vesicle carries proteins from the Golgi toward the cell surface. When its membrane fuses with the plasma membrane, proteins embedded in the pouch become part of the cell surface.',
        '골지체에서 출발한 작은 막 주머니인 소낭이 단백질을 세포 표면으로 운반합니다. 소낭의 막과 세포막이 융합하면 주머니의 막에 박혀 있던 단백질이 세포막의 일부가 됩니다.'],
      papers:[9681629,2945253], go:'pm'
    }
  };
  const next = {
    tm:['#research-stories','Read the TMEM175 story','TMEM175 연구 이야기'],
    ions:['#explore-ion-channels','Try the ion channel model','이온채널 체험하기'],
    scope:['#virtual-microscopy','Trace a mitochondrion','미토콘드리아 길이 재기'],
    erFilm:['#inside-the-cell','Watch the ER movie','소포체 영상 보기'],
    mitoFilm:['#inside-the-cell','Watch the mitochondrial movie','미토콘드리아 영상 보기'],
    gpm:['#explore-organelles','Follow a protein to the surface','세포 표면까지 따라가기'],
    pm:['#explore-organelles','Meet the membrane channels','세포막 채널 알아보기']
  };
  const parts = {...structures,...routes};
  const choice=$('cell-choice'), page=$('map-next');
  let current='lum';
  const edges=all('[data-route]');
  // Keep each link target at finger size even when the diagram scales down.
  for(const path of edges) {
    const key=path.dataset.route;
    const p=path.getPointAtLength(path.getTotalLength()/2);
    const button=document.createElement('button');
    button.type='button';
    button.className='joint';
    button.dataset.part=key;
    button.style.left=(100*p.x/660)+'%';
    button.style.top=(100*p.y/500)+'%';
    button.innerHTML='<span aria-hidden="true"></span>';
    path.closest('div').append(button);
    const hit=path.cloneNode(false);
    hit.removeAttribute('data-route');
    hit.dataset.region=key;
    hit.setAttribute('class','joint-hit');
    path.after(hit);
  }
  function choose(key) {
    current=key;
    const part=parts[key];
    choice.value=key;
    all('[data-part]').forEach(b=>{
      const name=b.dataset.part;
      pressed(b,name===key);
      b.classList.toggle('neighbor',!!part.pair?.includes(name));
      b.setAttribute('aria-label',t(...parts[name].name));
      b.setAttribute('title',t(...parts[name].name));
    });
    edges.forEach(path=>path.classList.toggle('picked',path.dataset.route===key));
    all('.cell-organ').forEach(o=>{
      const name=o.dataset.region;
      o.classList.toggle('lit',key===name||!!part.pair?.includes(name));
    });
    $('map-question').textContent=t(...part.title);
    $('map-answer').textContent=t(...part.body);
    const [url,en,kr]=next[part.go];
    page.href=url;
    page.textContent=t(en,kr);
    $('map-citations').replaceChildren(...part.papers.map(id=>{
      const link=document.createElement('a');
      link.target='_blank';
      link.rel='noreferrer noopener';
      link.href='https://pubmed.ncbi.nlm.nih.gov/'+id+'/';
      const attribution=labPapers.has(String(id)) ? t('Wie and colleagues','위진홍 교수 참여 논문') : t('Further reading','참고 논문');
      link.textContent=attribution+' · PubMed '+id;
      return link;
    }));
  }
  function renderAtlas(){
    choice.replaceChildren();
    for(const [group,title] of [[structures,t('Structures','세포 구조')],[routes,t('Connections','구조 간 연결')]]){
      const options=document.createElement('optgroup');
      options.label=title;
      for(const [value,part] of Object.entries(group))options.append(new Option(t(...part.name),value));
      choice.append(options);
    }
    choose(current);
  }
  choice.addEventListener('change',()=>choose(choice.value));
  all('[data-part]').forEach(el=>el.addEventListener('click',()=>choose(el.dataset.part)));
  all('[data-region]').forEach(el=>el.addEventListener('click',()=>choose(el.dataset.region)));
  page.addEventListener('click',e=>{
    const key=parts[current].go;
    if(parts[key]){e.preventDefault();choose(key);choice.focus({preventScroll:true});}
    if(key==='tm')document.querySelector('[data-story="tm"]').click();
    if(key==='erFilm')movie('er-recording');
    if(key==='mitoFilm')movie('mitochondria-pair');
  });
  all('[data-map-jump]').forEach(a=>a.addEventListener('click',()=>choose(a.dataset.mapJump)));
  all('[data-film]').forEach(a=>a.addEventListener('click',()=>movie(a.dataset.film)));
  all('[data-week-link]').forEach(a=>a.addEventListener('click',()=>{
    document.querySelector('[aria-controls="field-week'+a.dataset.weekLink+'"]').click();
  }));

  // One half of the existing 1652 × 720 paired poster. Measurements
  // always use image pixels, not physical device pixels or CSS pixels.
  const W=826,H=720,barPixels=54,umPerPx=5/barPixels;
  const field=$('scope-field'), stage=field.parentElement;
  const limit=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const dist=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]);
  const length=points=>points.reduce((s,p,i)=>i?s+dist(points[i-1],p):0,0)*umPerPx;
  const chord=points=>points.length<2?0:dist(points[0],points.at(-1))*umPerPx;
  const asUm=n=>(n<.05?'<0.1':n.toFixed(1))+' µm';
  const example=[[266,94],[271,92],[284,90],[290,91],[294,95],[298,101],[303,105],[311,107],[325,107],[334,108],[338,110]];
  const palette=['#69ffe7','#ff9b7a','#d2b3ff','#91d7ff','#f9b1e0','#bde780'];
  let zoom=1, left=0, top=0, tool='trace', guide=false, channel='bfp', pointer=null;
  let points=[],history=[],cursor=[W/2,H/2], keyboard=false;
  const recorded=[];
  const asPairs=list=>list.map(p=>p.join(',')).join(' ');
  const svgNode=(tag,attrs)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    return node;
  };
  const ends=(target,list)=>{
    const endpoints=list.length>1?[list[0],list.at(-1)]:list;
    $(target).replaceChildren(...endpoints.map(([cx,cy])=>svgNode('circle',{cx,cy,r:5*unit(),'stroke-width':1.6*unit()})));
  };
  const unit=()=>W/zoom/(field.getBoundingClientRect().width||W);
  const local=(x,y)=>[limit(x,left,left+W/zoom),limit(y,top,top+H/zoom)];
  function fromPointer(event){
    const r=field.getBoundingClientRect();
    return local(left+(event.clientX-r.left)*W/(zoom*r.width),top+(event.clientY-r.top)*H/(zoom*r.height));
  }
  function crosshair(){
    $('reticle').toggleAttribute('hidden',!keyboard || tool==='move');
    $('reticle').setAttribute('transform','translate('+cursor.join(' ')+') scale('+unit()+')');
  }
  function draw(){
    const enough=points.length>1;
    $('user-trace').setAttribute('points',asPairs(points));
    $('direct-path').setAttribute('points',points.length>2?asPairs([points[0],points.at(-1)]):'');
    ends('trace-points',points);
    $('path-length').textContent=enough?asUm(length(points)):'—';
    $('chord-length').textContent=enough?asUm(chord(points)):'—';
    $('scope-undo').disabled=!history.length;
    $('scope-erase').disabled=!points.length;
    const max=recorded.length>=palette.length;
    $('save-line').disabled=!enough||max;
    $('scope-status').textContent=max?t('Remove a trace to add another.','기존 기록을 지우면 더 추가할 수 있습니다.'):
      points.length===1?t('Mark one more point.','한 점 더 찍어 보세요.'):
      enough?t('Extra length ','길이 차이 ')+(length(points)-chord(points)).toFixed(1)+' µm':
      recorded.length?t('Traces saved · ','저장한 선 · ')+recorded.length:
      t('Add up to six traces.','여섯 개까지 비교할 수 있습니다.');
    crosshair();
  }
  function display(){
    field.setAttribute('viewBox',[left,top,W/zoom,H/zoom].join(' '));
    $('zoom-value').textContent=zoom+'×';
    $('scope-out').disabled=zoom===1;
    $('scope-in').disabled=zoom===6;
    $('scope-fit').disabled=zoom===1;
    stage.style.setProperty('--measure',100*zoom*barPixels/W+'%');
    ends('model-points',example);
    ends('trace-points',points);
    crosshair();
  }
  function pan(x,y){
    left=limit(x,0,W-W/zoom);
    top=limit(y,0,H-H/zoom);
    cursor=local(...cursor);
    display();
  }
  function setZoom(next,center){
    const [x,y]=center||[left+W/(zoom*2),top+H/(zoom*2)];
    zoom=limit(next,1,6);
    pan(x-W/(zoom*2),y-H/(zoom*2));
    cursor=local(x,y);
    crosshair();
    if(zoom===1 && tool==='move')setTool('trace');
  }
  function setTool(name){
    if(name==='move'&&zoom===1)setZoom(2);
    tool=name;
    stage.dataset.mode=name;
    all('[data-tool]').forEach(b=>pressed(b,b.dataset.tool===name));
    crosshair();
  }
  function setOptic(key){
    channel=key;
    stage.dataset.opticView=key;
    all('[data-optic]').forEach(b=>pressed(b,b.dataset.optic===key));
  }
  function showExample(){
    pressed($('scope-example'),guide);
    $('scope-example').querySelector('span').textContent=guide?t('Hide example','예시 선 숨기기'):t('Zoom to an example','예시 구간 확대');
    document.querySelector('.guide-path').toggleAttribute('hidden',!guide);
    $('example-legend').hidden=!guide;
    $('example-legend').textContent=t('Gold dashes mark one possible path. Try tracing it yourself.','노란 점선은 한 가지 예시입니다. 같은 구간을 직접 따라 그려 보세요.')+' ('+t('about ','약 ')+asUm(length(example))+')';
  }
  $('model-trace').setAttribute('points',asPairs(example));
  $('scope-example').addEventListener('click',()=>{
    guide=!guide;
    if(guide){setZoom(4,[302,103]);setTool('trace');setOptic('bfp');}
    showExample();
  });
  all('[data-tool]').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.tool)));
  all('[data-optic]').forEach(b=>b.addEventListener('click',()=>setOptic(b.dataset.optic)));
  $('scope-in').addEventListener('click',()=>setZoom(zoom+1,points.at(-1)));
  $('scope-out').addEventListener('click',()=>setZoom(zoom-1));
  $('scope-fit').addEventListener('click',()=>setZoom(1));
  function clearTrace(){points=[];history=[];draw();}
  function undo(){if(history.length){points.length=history.pop();draw();}}
  $('scope-undo').addEventListener('click',undo);
  $('scope-erase').addEventListener('click',clearTrace);
  function put(p,tolerance){
    if(points.length && dist(points.at(-1),p)<tolerance)return;
    points.push(p);
    cursor=p;
  }
  // One click adds one point. A continuous drag is a single undo step.
  field.addEventListener('pointerdown',event=>{
    if(pointer||event.button!==0||!event.isPrimary)return;
    field.setPointerCapture(event.pointerId);
    keyboard=false;
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY,left,top,base:points.length,mode:tool};
    if(tool==='trace')put(fromPointer(event),.25);
    draw();
  });
  field.addEventListener('pointermove',event=>{
    if(!pointer || event.pointerId!==pointer.id)return;
    if(pointer.mode==='move'){
      pan(pointer.left+(pointer.x-event.clientX)*unit(),pointer.top+(pointer.y-event.clientY)*unit());
    }else{
      put(fromPointer(event),Math.max(1.2,unit()*4));
      draw();
    }
  });
  function finish(event){
    if(!pointer||event.pointerId!==pointer.id)return;
    if(pointer.mode==='trace'){
      if(event.type==='pointerup'){
        put(fromPointer(event),Math.max(.35,unit()));
        if(points.length>pointer.base)history.push(pointer.base);
      }else points.length=pointer.base;
    }
    pointer=null;
    draw();
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(name,finish);
  field.addEventListener('focus',()=>{keyboard=field.matches(':focus-visible');crosshair();});
  field.addEventListener('blur',()=>{keyboard=false;crosshair();});
  field.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||pointer)return;
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
    keyboard=true;
    if(delta){
      const step=(e.shiftKey?15:1)*unit();
      const [dx,dy]=delta.map(n=>n*step);
      if(tool==='move')pan(left+dx,top+dy);
      else cursor=local(cursor[0]+dx,cursor[1]+dy);
    }else if((e.key==='Enter'||e.key===' ')&&tool==='trace'){
      const base=points.length;
      put(cursor,.05);
      if(points.length>base)history.push(base);
      draw();
    }else if(e.key==='Backspace')undo();
    else if(e.key==='Escape')clearTrace();
    else if(e.key==='+'||e.key==='=')setZoom(zoom+1,cursor);
    else if(e.key==='-')setZoom(zoom-1,cursor);
    else return;
    e.preventDefault();
    crosshair();
  });
  function renderRecords(){
    $('scope-graph').hidden=!recorded.length;
    const lines=$('strokes'),bars=$('trace-bars');
    bars.replaceChildren();
    lines.replaceChildren();
    const max=Math.max(1,...recorded.map(row=>length(row.points)));
    recorded.forEach((row,i)=>{
      const distance=length(row.points);
      const color=palette[i];
      const line=svgNode('polyline',{points:asPairs(row.points),stroke:color,'stroke-width':2.4,fill:'none','vector-effect':'non-scaling-stroke'});
      const li=document.createElement('li');
      const button=document.createElement('button');
      button.type='button';
      button.className='chart-entry';
      button.style.setProperty('--extent',100*distance/max+'%');
      button.style.setProperty('--color',color);
      button.setAttribute('aria-label',t('Show trace ','선 보기 ')+(i+1)+', '+row.label+', '+asUm(distance));
      button.title=t('Center this trace','이 선을 가운데에 표시');
      button.innerHTML='<span>'+(i+1)+'</span><i></i><b>'+asUm(distance)+'</b>';
      button.addEventListener('click',()=>{
        const xs=row.points.map(p=>p[0]),ys=row.points.map(p=>p[1]);
        const xmin=Math.min(...xs),ymin=Math.min(...ys);
        const dx=Math.max(...xs)-xmin,dy=Math.max(...ys)-ymin;
        setOptic(row.channel);
        setZoom(Math.floor(Math.min(W/(dx+50),H/(dy+50))),[xmin+dx/2,ymin+dy/2]);
      });
      const remove=document.createElement('button');
      remove.type='button';
      remove.className='chart-remove';
      remove.textContent='×';
      remove.setAttribute('aria-label',t('Remove trace ','측정 삭제 ')+(i+1));
      remove.addEventListener('click',()=>{recorded.splice(i,1);renderRecords();draw();});
      li.append(button,remove);
      bars.append(li);
      lines.append(line);
    });
  }
  $('save-line').addEventListener('click',()=>{
    if(points.length<2||recorded.length>=palette.length)return;
    recorded.push({points,channel,label:{ht:'HT',both:'Overlay',bfp:'Mito-BFP'}[channel]});
    renderRecords();clearTrace();
  });
  $('trace-csv').addEventListener('click',()=>{
    if(!recorded.length)return;
    const table=['trace,view_at_save,approx_path_um,approx_end_to_end_um,scale_um,scale_px,source,usage',
      ...recorded.map((v,i)=>[i+1,v.label,length(v.points).toFixed(1),chord(v.points).toFixed(1),5,barPixels,'mitochondria-pair.webp','educational 2D estimates'].join(','))];
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([table.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}));
    link.download='WieLab_microscopy.csv';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  });
  function refresh(){
    renderAtlas(); showExample(); renderRecords(); display(); draw();
  }
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  if('ResizeObserver' in window)new ResizeObserver(display).observe(field);
  else window.addEventListener('resize',display);
  refresh();
})();


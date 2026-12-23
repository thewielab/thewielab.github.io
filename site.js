(() => {
  'use strict';
  const one = (s, from = document) => from.querySelector(s);
  const all = (s, from = document) => Array.from(from.querySelectorAll(s));
  const esc = str => String(str).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  const papers = window.WIE_PAPERS || [];
  const byId = id => papers.find(p => p.pmid === String(id));
  const pubmed = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';
  const outside = (url, label) => '<a href="'+esc(url)+'" rel="noopener" target="_blank">'+esc(label)+'</a>';
  const params = new URLSearchParams(location.search);
  const archive = !!one('#records');
  const dialog = one('#detail');
  const content = one('#detail-body');
  const mast = one('#mast');
  const menu = one('.hamburger');
  const originalTitle = document.title;
  let language = 'en';
  const t = (en, ko) => language === 'ko' ? ko : en;
  const choose = pair => t(...pair);
  const translations = all('[data-ko]').map(el => [el, el.textContent, el.dataset.ko]);
  const attributes = ['aria-label','placeholder','alt'].flatMap(attr => {
    const source = 'data-ko-' + (attr === 'aria-label' ? 'aria' : attr);
    return all('['+source+']').map(el => [el, attr, el.getAttribute(attr), el.getAttribute(source)]);
  });

  function setLanguage(next, remember = false) {
    language = next === 'ko' ? 'ko' : 'en';
    document.documentElement.lang = language;
    document.title = t(originalTitle, document.body.dataset.koTitle + ' | The Wie Lab · 가톨릭대학교 의과대학');
    for (const [el,en,ko] of translations) el.textContent = t(en,ko);
    for (const [el,attr,en,ko] of attributes) el.setAttribute(attr,t(en,ko));
    all('[data-lang]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.lang === language)));
    // Preserve the selected language and a linked project week across pages.
    all('a[href]').forEach(link => {
      const target = link.getAttribute('href');
      if (!/^[a-z-]+\.html(?:[?#]|$)/.test(target)) return;
      const url = new URL(target, location.href);
      url.searchParams.set('lang', language);
      link.setAttribute('href', target.split(/[?#]/)[0] + url.search + url.hash);
    });
    if (remember) {
      try { localStorage.setItem('wie-language', language); } catch {}
      try {
        const url = new URL(location.href);
        url.searchParams.set('lang', language);
        history.replaceState(null, '', url.href);
      } catch {}
    }
    if (archive) renderArchive();
    if (one('#selected-papers')) renderHighlights();
    if (one('#join')) updateDraft();
    updatePlayerLabels();
    if (redrawChannels) redrawChannels();
  }
  all('[data-lang]').forEach(btn => btn.addEventListener('click', () => setLanguage(btn.dataset.lang,true)));
  function toggleMenu(open) {
    mast.classList.toggle('open',open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', event => {
    const open = !mast.classList.contains('open');
    toggleMenu(open);
    if (open && event.detail === 0) one('#navigation a').focus();
  });
  document.addEventListener('click', e => {
    if (e.target.closest('a') || !mast.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('focusin', e => { if (!mast.contains(e.target)) toggleMenu(false); });
  function markSection() {
    mast.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', markSection,{passive:true});
  window.addEventListener('resize', () => { if (window.innerWidth>985) toggleMenu(false); markSection(); });

  // The microscope, films, cell map and channel model share a page, as do
  // the two publication lists. Keep their controls and measurements intact.
  const viewLinks = all('[data-views] a');
  if (viewLinks.length) {
    const panels = viewLinks.map(link => document.getElementById(link.hash.slice(1)));
    function showView(moveFocus = false) {
      const target = document.getElementById(location.hash.slice(1));
      const index = Math.max(0, panels.findIndex(panel => panel.contains(target)));
      panels.forEach((panel,i) => {
        panel.hidden = i !== index;
        if (panel.hidden) {
          all('video',panel).forEach(v => v.pause());
          viewLinks[i].removeAttribute('aria-current');
        } else viewLinks[i].setAttribute('aria-current','location');
      });
      if (moveFocus && panels.includes(target)) {
        window.scrollTo({top:0,behavior:'instant'});
        if (!one('[data-views]').contains(document.activeElement)) {
          target.setAttribute('tabindex','-1');
          target.focus({preventScroll:true});
        }
      }
    }
    showView();
    window.addEventListener('hashchange', () => showView(true));
    window.addEventListener('pageshow', () => showView());
  }

  // Introductory explanations are tied to published studies, with outside work identified separately.
  const topics = {
    featured:{
      art:0,
      name:['How do growth factors open a lysosomal channel?', '성장인자는 어떻게 리소좀 이온채널을 열까요?'],
      question:['Wie et al. · Nature · 2021', '위진홍 교수 및 공동 연구진 · Nature · 2021'],
      body:[
        ['Growth factors send signals from outside a cell. Jinhong Wie and colleagues found that these signals change the shape of AKT, a protein that opens the lysosomal potassium channel TMEM175.', '성장인자는 세포 밖에서 안으로 신호를 보냅니다. 위진홍 교수와 공동 연구진은 이 신호에 반응해 AKT 단백질의 구조가 변하면서 리소좀 칼륨 채널 TMEM175가 열린다는 사실을 밝혔습니다.'],
        ['The team also studied two TMEM175 variants linked to Parkinson’s disease risk. One reduced channel currents. The other increased channel activity during nutrient deprivation and helped neurons withstand stress.', '연구진은 파킨슨병 발병 위험과 관련된 두 가지 TMEM175 변이도 분석했습니다. 한 변이는 채널 전류를 감소시켰고, 다른 변이는 영양분이 부족할 때 채널 활성을 높여 신경세포가 스트레스에 견디는 데 도움을 주었습니다.']
      ],papers:[33505021]
    },
    lysosome:{
      name:['Lysosome','리소좀'],
      question:['How does a signal outside a cell reach a lysosome?', '세포 밖의 신호는 어떻게 리소좀에 도달할까요?'],
      body:[
        ['A lysosome breaks down worn-out material so that a cell can reuse its components. Channels in its membrane also regulate the movement of ions. A change in channel activity can link signals outside the cell to the recycling machinery inside it.', '리소좀은 수명이 다한 세포 성분을 분해해 다시 쓰도록 돕습니다. 리소좀을 둘러싼 막에는 이온의 이동을 조절하는 여러 채널이 있습니다. 이 채널들은 세포 바깥의 신호에 반응해 리소좀의 작동 방식을 바꿀 수 있습니다.'],
        ['In a 2021 study, Jinhong Wie and colleagues found that growth factors trigger a change in the shape of AKT that opens TMEM175, a lysosomal potassium channel.', '위진홍 교수와 공동 연구진은 2021년 연구에서 성장인자 신호로 AKT의 구조가 바뀌면 리소좀 칼륨 채널 TMEM175가 열린다는 사실을 밝혔습니다.']
      ],papers:[33505021,37386829]
    },
    er:{
      name:['Endoplasmic reticulum','소포체'],
      question:['Where does the lysosome get its calcium?', '리소좀은 칼슘을 어디서 공급받을까요?'],
      body:[
        ['The endoplasmic reticulum (ER) forms a network of membranes that stores calcium. Parts of the ER come very close to lysosomes. These contact sites create small spaces where a local calcium signal can pass between organelles.', '소포체는 세포 안에 그물처럼 뻗어 있는 막 구조로 칼슘을 저장합니다. 소포체가 리소좀에 가까이 다가가면 두 막 사이에 좁은 공간이 생깁니다. 이 접촉 부위에서 국소적인 칼슘 신호가 전달될 수 있습니다.'],
        ['Studies of living cells show that calcium released through ER IP₃ receptors can replenish lysosomal calcium stores. Our lab asks how these exchanges change under stress.', '살아 있는 세포를 관찰한 연구에서는 소포체의 IP₃ 수용체를 통해 나온 칼슘이 리소좀의 칼슘 저장량을 회복시킬 수 있음을 보였습니다. 저희는 세포가 스트레스를 받을 때 이 과정이 어떻게 달라지는지 연구합니다.']
      ],external:[[30540949,'IP₃ receptors at ER–lysosome contacts','소포체와 리소좀의 접촉 부위에서 IP₃ 수용체의 역할'],[27213518,'ER calcium and lysosomal refilling','소포체와 리소좀 칼슘의 재충전']]
    },
    channels:{
      art:0,name:['Lysosomal Ion Channels','리소좀 이온채널'],
      question:['What opens an ion channel on the lysosomal membrane?', '리소좀 막의 이온채널은 어떤 신호에 반응해 열릴까요?'],
      channelOverview:[
        ['TMEM175','K⁺',
          'TMEM175 is a potassium channel in the lysosomal membrane. When a growth factor signal changes the shape of AKT, the channel opens and K⁺ can cross the membrane.',
          'TMEM175는 리소좀 막의 칼륨(K⁺) 채널입니다. 성장인자 신호로 AKT 단백질의 구조가 바뀌면 채널이 열려 K⁺가 막을 통과합니다.'],
        ['TRPML','Ca²⁺',
          'The membrane lipid PI(3,5)P₂ can open TRPML channels, allowing Ca²⁺ stored in the lysosome to enter the cytosol.',
          '리소좀 막의 지질인 PI(3,5)P₂가 TRPML 채널을 열면 리소좀에 저장된 Ca²⁺가 세포질로 나올 수 있습니다.'],
        ['TPC','Na⁺ · Ca²⁺',
          'Two-pore channels (TPCs) can conduct both Na⁺ and Ca²⁺. Their relative permeability to these ions can change with the signal that opens the channel.',
          'TPC를 통해 Na⁺와 Ca²⁺가 이동할 수 있습니다. 채널을 여는 신호에 따라 두 이온의 상대적인 투과성이 달라질 수 있습니다.']
      ],
      body:[
        ['We study the full range of lysosomal ion channels. We record currents directly from organelle membranes and compare them with calcium and zinc signals in living cells.',
         '우리 연구실은 리소좀 이온채널 전반을 연구합니다. 세포소기관 막에서 직접 기록한 전류를 살아 있는 세포의 칼슘과 아연 신호 변화와 비교합니다.']
      ],papers:[33505021,29019979,37386829]
    },
    network:{
      art:1,name:['Organelle Communication','세포소기관 간 신호전달'],
      question:['What changes when two organelles come into contact?', '두 세포소기관이 가까워지면 무엇이 달라질까요?'],
      body:[
        ['A lysosome can move alongside a mitochondrion or a branch of the endoplasmic reticulum. At these points of contact, local signals can differ from those measured across the whole cell.', '리소좀은 미토콘드리아 옆이나 소포체의 가지를 따라 이동합니다. 이들이 가까워지는 막접촉 부위의 이온 신호는 세포 전체에서 측정한 신호와 다를 수 있습니다.'],
        ['We follow lysosomes, mitochondria, the ER and the Golgi apparatus in living cells. We combine fluorescence imaging, holotomography and electron microscopy to relate changes in shape and proximity to ion signaling.', '리소좀, 미토콘드리아, 소포체, 골지체를 관찰합니다. 형광 이미징, 홀로토모그래피와 전자현미경을 함께 사용해 소기관의 형태와 거리 변화가 이온 신호와 어떻게 연결되는지 분석합니다.']
      ],external:[[32703809,'TRPML1 and calcium at mitochondria–lysosome contacts','미토콘드리아와 리소좀 접촉 부위의 TRPML1과 칼슘 신호'],[30540949,'IP₃ receptors at ER–lysosome contacts','소포체와 리소좀의 접촉 부위에서 IP₃ 수용체의 역할']]
    },
    disease:{
      art:2,name:['Cellular Stress & Disease','세포 스트레스와 질환'],
      question:['Why do some cells recover from stress while others die?', '같은 스트레스에 노출된 세포가 서로 다른 운명을 맞는 이유는 무엇일까요?'],
      body:[
        ['Cells can remove damaged components through autophagy. We ask how lysosomes recognize and clear injured mitochondria through mitophagy, and how changes in ion handling affect susceptibility to ferroptosis, an iron-dependent form of cell death.', '세포는 자가포식으로 손상된 구성 성분을 제거합니다. 저희는 손상된 미토콘드리아를 선택적으로 제거하는 미토파지와 철 의존성 세포사멸인 페롭토시스에 리소좀 이온 신호가 어떻게 관여하는지 연구합니다.'],
        ['Our disease studies examine neurodegeneration, inflammation, cancer and metabolic disorders. We test whether changing the activity of a channel can restore a specific cellular function after injury.', '신경퇴행, 염증, 암과 대사질환에서 세포소기관 기능이 달라지는 과정을 조사합니다. 이온채널의 활성을 조절하면 손상된 세포의 특정 기능을 회복시킬 수 있는지 검토합니다.']
      ],papers:[33505021,38581953]
    }
  };
  const methods = [
    ['Organelle patch clamp','세포소기관 패치클램프','We record currents across the lysosomal membrane to see how a channel responds to changes in voltage or chemical signals.','리소좀 막에서 전류를 기록하고 전압이나 화학적 신호에 따라 채널이 어떻게 반응하는지 측정합니다.'],
    ['Ca²⁺ and Zn²⁺ imaging','칼슘과 아연 이미징','Fluorescent probes let us follow the timing and location of ion signals in individual living cells.','형광 지시약으로 살아 있는 단일 세포에서 이온 신호가 나타나는 위치와 시간을 추적합니다.'],
    ['Holotomography & electron microscopy','홀로토모그래피와 전자현미경','Tomocube holotomography follows three-dimensional changes in living cells without fluorescent labels. Electron microscopy resolves fine structural details in prepared samples.','토모큐브 홀로토모그래피로 형광 표지 없이 살아 있는 세포의 3차원 변화를 관찰합니다. 전자현미경으로는 시료의 미세 구조를 확인합니다.'],
    ['Molecular biology','분자생물학','We test whether a change in ion flow coincides with altered protein expression or signaling.','이온 흐름이 변할 때 단백질 발현이나 신호전달에도 변화가 생기는지 분석합니다.']
  ];
  const career = [
    ['2023–','Department of Physiology, The Catholic University of Korea','가톨릭대학교 의과대학 생리학교실'],
    ['2021–2023','Assistant Professor, Konkuk University','건국대학교 의과대학 조교수'],
    ['2016–2021','Postdoctoral Fellow, University of Pennsylvania','펜실베이니아대학교 생물학과 박사후연구원'],
    ['2015–2016','Postdoctoral Fellow, Seoul National University','서울대학교 의과학과 박사후연구원'],
    ['2015','Ph.D. in Biomedical Sciences, Seoul National University','서울대학교 의과학과 박사'],
    ['2010','B.S. in Biomedical Engineering, Yonsei University','연세대학교 의공학 학사']
  ];
  const photos = [
    [0,'The Wie Lab team','연구실 단체 사진'],[3,'Poster discussion','학회 포스터 토론'],[5,'In the lab','실험실에서'],[1,'Dinner with the team','연구실 저녁 모임'],[2,'At a scientific meeting','학술대회 현장'],[4,'A lab outing','연구실 나들이']
  ];
  const heading = str => '<h2 id="dialog-title">'+esc(str)+'</h2>';
  let photo = 0;
  function showPhoto(n) {
    photo = (n + photos.length) % photos.length;
    const [img,en,ko] = photos[photo];
    const label = esc(t(en,ko));
    const el = one('figure img',content);
    el.src='assets/members'+img+'.webp';
    el.alt = t(en,ko);
    one('.album-title',content).innerHTML = label+'<small>'+(photo+1)+' / '+photos.length+'</small>';
  }
  function showDetail(key, start=0) {
    let markup = '';
    dialog.classList.toggle('gallery', key==='gallery');
    if (topics[key]) {
      const item = topics[key];
      const art = item.art !== undefined;
      const comparison = item.channelOverview
        ? '<dl class="channel-overview">'+item.channelOverview.map(([channel,ions,en,ko]) =>
            '<div><dt>'+esc(channel)+' <span>'+esc(ions)+'</span></dt><dd>'+esc(t(en,ko))+'</dd></div>'
          ).join('')+'</dl>'
        : '';
      const reading = item.papers ? item.papers.map(byId).filter(Boolean).map(p => outside(pubmed(p.pmid),p.journal+' · '+p.year+' — '+p.title)).join('') :
        item.external.map(([id,en,ko]) => outside(pubmed(id),t(en,ko)+' · PMID '+id)).join('');
      markup = (art?'<div class="modal-art"><div class="art area'+item.art+'"></div></div>':'')+
        '<article class="modal-content'+(art?'':' no-art')+'">'+heading(choose(item.name))+'<p class="question">'+esc(choose(item.question))+'</p>'+
        comparison+item.body.map(pair=>'<p>'+esc(choose(pair))+'</p>').join('')+
        '<div class="modal-links"><span>'+ (key==='featured'?t('Read the paper on PubMed','PubMed에서 논문 보기'):item.papers?t('Related work by Jinhong Wie and colleagues','위진홍 교수 및 공동 연구진의 논문'):t('Background reading from other groups','관련 분야의 다른 연구진이 발표한 논문'))+'</span>'+reading+'</div></article>';
    } else if (key==='plate') {
      const frame = one('.vision-diagram');
      const plate = one('.organelle-plate',frame);
      const keyContent = one('#plate-key');
      const home = keyContent.parentElement;
      const title = one('h2',keyContent);
      // Keep a single copy of the labelled figure at both sizes.
      content.replaceChildren(keyContent);
      title.id = 'dialog-title';
      keyContent.hidden = false;
      one('.plate-scroll',keyContent).replaceChildren(plate);
      dialog.classList.add('scientific-plate');
      dialog.addEventListener('close',()=>{
        frame.append(plate);
        title.removeAttribute('id');
        keyContent.hidden = true;
        home.append(keyContent);
        dialog.classList.remove('scientific-plate');
      },{once:true});
      dialog.showModal();
      dialog.scrollTop = 0;
      const area = one('.plate-scroll',keyContent);
      const sizeButton = one('.plate-size',keyContent);
      const fit = full => {
        area.classList.toggle('fit',full);
        one('.plate-tip',keyContent).hidden = full;
        sizeButton.firstElementChild.hidden = full;
        sizeButton.lastElementChild.hidden = !full;
        // The right side of the plate contains all three channel labels.
        area.scrollLeft = full ? 0 : area.scrollWidth;
      };
      sizeButton.onclick = () => fit(!area.classList.contains('fit'));
      fit(false);
      return;
    } else if (key==='methods') {
      markup = '<div class="modal-content no-art">'+heading(t('Our Methods','연구 방법과 장비'))+methods.map(([en,ko,desc,kor])=>'<h3>'+t(en,ko)+'</h3><p>'+t(desc,kor)+'</p>').join('')+'</div>';
    } else if (key==='pi') {
      markup = '<div class="modal-content no-art">'+heading(t('Jinhong Wie, Ph.D.','위진홍 교수'))+
        '<p>'+t('Jinhong Wie leads the Organelle Network Laboratory at The Catholic University of Korea. His research connects the electrical properties of lysosomal membranes with changes in cell function, particularly in neurodegenerative disease.','가톨릭대학교 의과대학 생리학교실에서 세포소기관 네트워크 연구실을 이끌고 있습니다. 리소좀 막의 전기적 특성과 세포 기능의 연관성에 관심을 두고, 특히 신경퇴행성 질환에서 나타나는 변화를 연구합니다.')+'</p>'+
        '<h3>'+t('Academic appointments & education','주요 경력과 학력')+'</h3><ul class="timeline">'+career.map(([year,en,ko])=>'<li><span>'+year+'</span>'+t(en,ko)+'</li>').join('')+'</ul>'+
        '<div class="modal-links">'+outside('https://www.ibric.org/bric/hanbitsa/han-interview.do?mode=view&id=63638&authorId=32422#!/list',t('BRIC interview (in Korean)','BRIC 한빛사 인터뷰'))+outside('https://pubmed.ncbi.nlm.nih.gov/?term=%28Wie%2C+Jinhong%5BFAU%5D+OR+ORCID+0000-0002-1095-8867%5BAUID%5D%29+NOT+Published+Erratum%5BPT%5D',t('Publications on PubMed','PubMed 저자 검색'))+'<a href="mailto:catholicphysiology@gmail.com">catholicphysiology@gmail.com</a></div></div>';
    } else if (key==='map') {
      markup = '<div class="modal-content no-art">'+heading(t('Campus Map','교내 약도'))+'<p>'+t('Omnibus Park · 6F, Room 6109','옴니버스파크 의과대학 6층 6109호')+'</p><a href="assets/location0.webp" target="_blank" rel="noopener"><img class="map-art" src="assets/location0.webp" alt="'+t('Campus map with Omnibus Park marked in blue. Open full size.','옴니버스파크 위치를 표시한 캠퍼스 지도. 새 창에서 크게 보기.')+'"></a></div>';
    } else if (key==='gallery') {
      const control = sign=>'<button class="icon-btn" data-step="'+sign+'" aria-label="'+(sign===1?t('Next photo','다음 사진'):t('Previous photo','이전 사진'))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(sign===1?'m9 5 7 7-7 7':'m15 5-7 7 7 7')+'"/></svg></button>';
      markup = '<figure><img alt=""><figcaption>'+control(-1)+'<span id="dialog-title" class="album-title" aria-live="polite"></span>'+control(1)+'</figcaption></figure>';
    } else return;
    content.innerHTML = markup;
    if (key==='gallery') showPhoto(start);
    dialog.showModal();
    dialog.scrollTop=0;
  }
  all('[data-open]').forEach(b=>b.addEventListener('click',()=>showDetail(b.dataset.open)));
  all('[data-photo]').forEach(b=>b.addEventListener('click',()=>showDetail('gallery', Number(b.dataset.photo))));
  one('.close',dialog).addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if (e.target===dialog) dialog.close();
    const control=e.target.closest('[data-step]');
    if (control) showPhoto(photo+Number(control.dataset.step));
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && mast.classList.contains('open')){toggleMenu(false);menu.focus();}
    if(dialog.open && dialog.classList.contains('gallery') && ['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      showPhoto(photo+(e.key==='ArrowLeft'?-1:1));
    }
  });

  const highlights = [
    [33505021,'Growth factors open the lysosomal potassium channel TMEM175 through AKT. Parkinson’s disease risk variants altered the channel’s response and neuronal resilience to stress.','성장인자 신호가 AKT를 통해 리소좀 칼륨 채널 TMEM175를 여는 기전을 규명하고, 파킨슨병 관련 변이가 채널 기능과 신경세포의 스트레스 저항성에 미치는 영향을 분석했습니다.'],
    [43176482,'Three calcium phosphate materials produced different AKT phosphorylation responses in MG63 cells, even though each increased alkaline phosphatase activity.','세 가지 인산칼슘 소재가 모두 MG63 세포의 알칼리성 인산분해효소 활성을 높였지만, AKT 인산화에 미치는 영향은 소재마다 달랐습니다.'],
    [42983543,'In a drug-resistant tumor model, combining a nanovaccine with chemotherapy and PD-L1 blockade strengthened the T cell response and delayed recurrence after surgery.','항암제 내성 종양 모델에서 나노백신, 항암제와 PD-L1 차단제를 병용했을 때 T세포 반응이 강화되고 수술 후 재발이 지연됐습니다.'],
    [37386829,'This review explains how lysosomal channels link ion transport to calcium signaling, nutrient sensing and autophagy, and how channel defects contribute to disease.','리소좀 이온채널이 칼슘 신호, 영양소 감지, 자가포식을 조절하는 원리와 채널 기능 이상이 질환으로 이어지는 과정을 정리한 종설입니다.'],
    [32620897,'An UNC80 variant preserved whole-cell NALCN currents but disrupted localization to dendrites, revealing why the location of a channel matters for neuronal function.','UNC80 변이가 있는 경우 세포 전체에서 측정한 NALCN 전류는 유지되더라도 수상돌기에서의 분포가 달라질 수 있음을 확인했습니다.']
  ];
  const award = p => p.pmid === '37386829' ? '<div class="award">'+outside('https://www.koreaphysiology.org/index.php?gt=com/com01&bt=1&key=468&handler=read',t('2025 KJPP Best Paper Award · Review category','2025 KJPP 우수논문상 · 종설 부문'))+'</div>' : '';
  const doiLink = p => p.doi ? outside('https://doi.org/'+p.doi,'DOI') : '';
  function renderHighlights() {
    one('#selected-papers').innerHTML = highlights.map(([id,en,ko]) => {
      const p = byId(id);
      if (!p) return '';
      return '<article class="paper"><div class="journal">'+esc(p.journal)+'<span>'+esc(p.authors.split(',')[0])+' et al. · '+p.year+'</span></div>'+
        '<div><h3 lang="en">'+outside(pubmed(id),p.title)+'</h3><p>'+esc(t(en,ko))+'</p>'+award(p)+'</div>'+
        '<div class="cite-links">'+outside(pubmed(id),'PubMed')+doiLink(p)+'</div></article>';
    }).join('');
  }
  const keywords = {
    43176482:'calcium phosphate ceramics HA β-TCP OCP AKT Fura-2 bioceramics 생체재료 인산칼슘 칼슘 세포신호',
    42983543:'anticancer immunotherapy PD-L1 nanovaccine 암 나노백신 항암 면역',
    38581953:'mitochondria mitochondrial fission mitophagy 미토콘드리아 분열',
    37394095:'KV vascular ion channels 혈관 칼륨 이온채널',
    37386829:'TRPML1 TRPML TPC TMEM175 autophagy mucolipin calcium lysosome lysosomal ion channel 리소좀 라이소좀 칼슘 이온채널 자가포식',
    36979764:'calcium phosphate bioceramics 인산칼슘 골세포 생체재료',
    36313230:'OCP calcium phosphate bioceramics 인산칼슘 골세포 생체재료',
    33505021:'TMEM175 lysoKGF Parkinson potassium PD potassium AKT lysosome α-synuclein alpha-synuclein 파킨슨병 리소좀 라이소좀 칼륨 이온채널 신경퇴행',
    32620897:'NALCN UNC80 UNC79 dendrites ion channel 나트륨 신경 수상돌기 이온채널',
    31080350:'TRPC5',
    29019979:'lysosome calcium TRPML3 cryo-EM mucolipin 리소좀 극저온 전자현미경 칼슘 이온채널',
    28856709:'GABBR2 epilepsy 뇌전증 렛증후군',
    23455440:'헌팅턴병 칼슘 신경퇴행',
    23948741:'TRPC1 TRPC4'
  };
  const normalize = s => s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/β/g,'beta').replace(/α/g,'alpha').replace(/[\u2010-\u2015]/g,'-').replace(/[’']/g,'');
  let results = [];
  function renderArchive() {
    const words = normalize(one('#query').value.trim().replace(/^pmid\s*:?\s*/i,'')).split(/\s+/);
    const topic = one('#topic').value;
    const year = one('#year').value;
    results=papers.filter(p=>{
      if ((year && String(p.year)!==year) || (topic && p.topic!==topic)) return false;
      const haystack=normalize([p.pmid,p.year,p.title,p.authors,p.journal,p.doi,keywords[p.pmid]||'',p.topic==='channels'?'channel 이온채널':'','Jinhong Wie 위진홍'].join(' '));
      return words.every(term => haystack.includes(term));
    });
    const n=results.length;
    const month = window.WIE_PUBMED_MONTH;
    const asOf = month ? ' · '+t('As of '+month.replace('-', '.'),month.replace('-', '.')+' 기준') : '';
    one('#count').textContent=t(n+(n===1?' publication':' publications'),'논문 '+n+'편')+asOf;
    one('#empty').hidden=!!n;
    one('#export').disabled=!n;
    one('#records').innerHTML=results.map(p=>{
      const authors = esc(p.authors).replace(/\bWie J\b/g,'<strong>Wie J</strong>');
      return '<article class="record"><div class="date">'+p.year+'</div><div><h3 lang="en">'+outside(pubmed(p.pmid),p.title)+'</h3>'+
        '<p class="authors" lang="en">'+authors+'</p><p class="ref"><em lang="en">'+esc(p.journal)+'</em>'+(p.details?' · '+esc(p.details):'')+'</p>'+
        '<div class="cite-links">'+outside(pubmed(p.pmid),'PMID '+p.pmid)+doiLink(p)+
        '<button type="button" data-copy="'+p.pmid+'">'+t('Copy citation','인용 정보 복사')+'</button></div>'+award(p)+'</div></article>';
    }).join('');
  }
  function ris(p) {
    const [,vol,issue,pages] = p.auto ? ['',p.volume,p.issue,p.pages] :
      p.details.match(/^(\d+)(?:\(([^)]+)\))?(?:, (.*))?$/) || [];
    let [first,last]=(pages||'').split(/[–-]/);
    if (last && last.length<first.length) last=first.slice(0,first.length-last.length)+last;
    const authors=p.authors.split(', ').map(name=>{
      const match=name.match(/^(.+?) ([A-Z]+)(?: (Jr|Sr|II|III))?$/);
      if(!match)return 'AU  - '+name+',';
      return 'AU  - '+match[1]+', '+match[2].split('').join('. ')+'.'+(match[3]?', '+match[3]:'');
    });
    return ['TY  - JOUR','TI  - '+p.title,...authors,'JO  - '+p.journal,'PY  - '+p.year,vol&&'VL  - '+vol,issue&&'IS  - '+issue,first&&'SP  - '+first,last&&'EP  - '+last,p.doi&&'DO  - '+p.doi,'AN  - '+p.pmid,'DB  - PubMed','UR  - '+pubmed(p.pmid),'ER  - '].filter(Boolean).join('\r\n');
  }
  function exportRIS() {
    if (!results.length) return;
    const blob = new Blob([results.map(ris).join('\r\n\r\n')+'\r\n'],{type:'application/x-research-info-systems;charset=utf-8'});
    const link = document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download='Wie-Lab-'+results.length+'.ris';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  async function copyText(text,el,isEmail=false) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok=true; } catch {
      const tmp=document.createElement('textarea');
      tmp.value=text;
      tmp.style.cssText='position:fixed;left:-9999px;top:0;';
      document.body.append(tmp);
      tmp.focus();
      tmp.select();
      try {ok=document.execCommand('copy');} catch {}
      tmp.remove();
      if (!ok) window.prompt(t('Copy this text','내용을 복사하세요'),text);
    }
    if (!ok) return;
    const feedback=isEmail?one('.toast'):el;
    feedback.textContent=t('Copied','복사 완료');
    clearTimeout(feedback.restoreTimer);
    feedback.restoreTimer=setTimeout(()=>{feedback.textContent=isEmail?'':el.id==='copy-draft'?t('Copy draft','예시 복사'):t('Copy citation','인용 정보 복사');},1900);
  }
  if (archive) {
    const other=one('#topic option[value="other"]');
    if (other && !papers.some(p=>p.topic==='other')) other.remove();
    const years=[...new Set(papers.map(x=>x.year))].sort((a,b)=>b-a);
    for(const y of years) one('#year').append(new Option(y,y));
    one('#filters').addEventListener('submit',e=>e.preventDefault());
    one('#filters').addEventListener('input',renderArchive);
    one('#filters').addEventListener('change',renderArchive);
    one('#filters').addEventListener('reset',()=>setTimeout(renderArchive,0));
    one('#export').addEventListener('click',exportRIS);
    one('#records').addEventListener('click',e=>{
      const btn=e.target.closest('[data-copy]');
      if (!btn) return;
      const p=byId(btn.dataset.copy);
      const details=p.details?';'+p.details.replace(', ',':'):'';
      const doi=p.doi?' doi: '+p.doi+'.':'';
      copyText(p.authors+'. '+p.title+'. '+p.journal+'. '+p.year+details+'.'+doi+' PMID: '+p.pmid+'.',btn);
    });
  } else if (one('#copy-email')) {
    one('#copy-email').addEventListener('click',e=>copyText(one('.email a').textContent,e.currentTarget,true));
  }
  // The sample stays in this browser until the visitor opens their email app.
  const interests = {
    imaging: ['cell imaging', '세포 관찰', 'how to identify mitochondria in different images of the same cell', '같은 세포를 서로 다른 방식으로 촬영한 영상에서 미토콘드리아를 구분하는 방법이 궁금합니다.'],
    current: ['ion channels', '이온채널', 'what electrical recordings tell us about lysosomal ion channels', '전류 기록을 통해 리소좀 이온채널의 기능을 어떻게 알아내는지 궁금합니다.'],
    illness: ['cellular stress and disease', '세포 스트레스와 질환', 'how lysosomal channels affect the way neurons respond to stress', '리소좀 이온채널이 신경세포의 스트레스 반응에 어떤 영향을 주는지 궁금합니다.']
  };
  function updateDraft() {
    const topic = one('[data-switch="interest"][aria-pressed="true"]').getAttribute('aria-controls');
    const graduate = one('[data-level="graduate"]').getAttribute('aria-pressed')==='true';
    const [en,ko,idea,question] = interests[topic];
    const subject = t((graduate?'Graduate study':'Undergraduate research')+' inquiry · '+en, (graduate?'대학원 진학':'학부생 연구 참여')+' 문의 · '+ko);
    const ask = graduate ? t('Could we discuss possible [degree] projects starting in [term]?', '[입학 희망 시기]에 [희망 학위] 과정으로 진학해 관련 연구를 할 수 있을지 상담을 부탁드립니다.') :
      t('Would it be possible to take part in a research project during [dates and availability]?', '[참여 가능한 기간과 요일]에 관련 연구에 참여할 기회가 있을지 문의드립니다.');
    const message = t('Dear Professor Wie,\n\nI’m [name], studying [major] at [university]. I’m interested in '+idea+'. '+ask+'\n\nBest regards,\n[name]',
      '위진홍 교수님, 안녕하세요.\n\n저는 [학교·전공]의 [이름]입니다. '+question+' '+ask+'\n\n감사합니다.\n[이름] 드림');
    one('#subject').textContent=subject;
    one('#message').textContent=message;
    one('#write-email').href='mailto:catholicphysiology@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message.replace(/\n/g,'\r\n'));
    const copy=one('#copy-draft');
    clearTimeout(copy.restoreTimer);
    copy.textContent=t('Copy draft','예시 복사');
  }
  function updatePlayerLabels() {
    for(const button of all('[data-play]')) {
      const video=document.getElementById(button.getAttribute('aria-controls'));
      button.classList.toggle('playing', !video.paused);
      one('span',button).textContent=video.paused?t('Play','재생'):t('Pause','일시 정지');
    }
  }
  if (one('[data-switch]')) {
    const players=all('.movie video');
    const groups=all('[data-switch]');
    groups.forEach(button=>button.addEventListener('click',()=>{
      const group=button.dataset.switch;
      for (const candidate of groups) {
        if(candidate.dataset.switch!==group) continue;
        const region=document.getElementById(candidate.getAttribute('aria-controls'));
        candidate.setAttribute('aria-pressed',String(button===candidate));
        region.hidden=button!==candidate;
        if(region.hidden) one('video',region)?.pause();
      }
      if(group==='interest') updateDraft();
    }));
    if (one('#first-project') && /^[1-4]$/.test(params.get('week') || '')) {
      one('[aria-controls="field-week'+params.get('week')+'"]').click();
    }
    const io='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
      for(const entry of entries) if(!entry.isIntersecting&&!entry.target.matches(':fullscreen')) entry.target.pause();
    }) : null;
    players.forEach(video=>{
      io?.observe(video);
      for(const event of ['play','pause','ended']) video.addEventListener(event, updatePlayerLabels);
    });
    all('[data-play]').forEach(button=>button.addEventListener('click',()=>{
      const player=document.getElementById(button.getAttribute('aria-controls'));
      if(player.paused) player.play().catch(e=>{
        if(e.name==='NotSupportedError') one('span',button).textContent=t('Use the video link below','아래 영상 링크로 열어 주세요');
      });
      else player.pause();
    }));
    all('[data-slow]').forEach(button=>{
      const video=one('video',button.closest('.movie'));
      button.addEventListener('click',()=>{video.defaultPlaybackRate=video.playbackRate=video.playbackRate===0.5?1:0.5;});
      video.addEventListener('ratechange',()=>button.setAttribute('aria-pressed',String(video.playbackRate===0.5)));
    });
    const comparison=one('#comparison');
    const split=one('#image-split');
    split?.addEventListener('input',()=>comparison.style.setProperty('--cut',split.value+'%'));
    all('[data-layout]').forEach(button=>button.addEventListener('click',()=>{
      const slider=button.dataset.layout==='slider';
      all('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      comparison.classList.toggle('is-split',slider);
      split.hidden=!slider;
      if(slider) split.focus({preventScroll:true});
    }));
    all('[data-level]').forEach(button=>button.addEventListener('click',()=>{
      all('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      updateDraft();
    }));
    one('#copy-draft')?.addEventListener('click',e=>copyText(one('#subject').textContent+'\n\n'+one('#message').textContent,e.currentTarget));
  }

  // All story links land at the heading so the story selector stays in view.
  const storyBtns = all('[data-story]');
  if (storyBtns.length) {
    function chooseStory(button) {
      for (const candidate of storyBtns) {
        const selected = candidate === button;
        candidate.setAttribute('aria-pressed', String(selected));
        document.getElementById(candidate.getAttribute('aria-controls')).hidden = !selected;
      }
    }
    function followStoryLink() {
      const button = storyBtns.find(b => b.dataset.anchor === location.hash.slice(1));
      if (button) chooseStory(button);
    }
    storyBtns.forEach(button => button.addEventListener('click', () => {
      chooseStory(button);
      // Share the active story without scrolling away from the controls.
      const url = new URL(location.href);
      url.hash = button.dataset.anchor;
      try { history.replaceState(history.state, '', url.href); } catch {}
    }));
    window.addEventListener('hashchange', followStoryLink);
    window.addEventListener('pageshow', followStoryLink);
    followStoryLink();
  }

  // Illustrative single-ion, ohmic conductance. All currents are computed, in pA.
  function setupChannels(){
    const scope=one('#explore-ion-channels');
    const select=s=>one(s,scope);
    const choices=all('[data-ion]',scope);
    const ions={
      K:{label:'K⁺',reversal:-80},
      Na:{label:'Na⁺',reversal:60},
      Ca:{label:'Ca²⁺',reversal:120}
    };
    const vm=select('#vm'), gate=select('#gate'), model=select('.sim-membrane');
    const still=select('#still-flow');
    const reduced=window.matchMedia('(prefers-reduced-motion:reduce)');
    let paused=reduced.matches, ion='K', open=true;
    const signed=(v,places=0)=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(places);
    function draw(){
      const v=Number(vm.value), {label,reversal}=ions[ion];
      const g=open?20:0;
      const currentAt=voltage=>g*(voltage-reversal)/1000;
      const amp=currentAt(v), direction=!open?'closed':amp===0?'balanced':amp>0?'out':'in';
      model.dataset.direction=direction;
      model.dataset.choice=ion;
      model.classList.toggle('stopped',paused);
      model.style.setProperty('--flight',(2.15/(1+Math.abs(amp)*.95)).toFixed(2)+'s');
      gate.setAttribute('aria-checked',String(open));
      select('#gate-state').textContent=open?t('Open','열림'):t('Closed','닫힘');
      still.setAttribute('aria-pressed',String(paused));
      still.textContent=paused?t('Show motion','움직임 보기'):t('Pause motion','움직임 멈추기');
      still.disabled=!open || !amp;
      choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ion===ion)));
      select('#vm-num').textContent=signed(v)+' mV';
      vm.setAttribute('aria-valuetext',signed(v)+' mV');
      vm.style.setProperty('--pct',100*(v-Number(vm.min))/(Number(vm.max)-Number(vm.min))+'%');
      select('#rev-value').textContent=signed(reversal)+' mV';
      select('#amp').textContent=signed(amp,2)+' pA';
      const action={
        closed:t('Channel closed','채널 닫힘'), balanced:t('No net flow','순이동 없음'),
        out:t(label+' moves out',label+' 순이동 · 세포 밖으로'), in:t(label+' moves in',label+' 순이동 · 세포 안으로')
      }[direction];
      select('#direction-label').textContent=action;
      select('#flow-arrow').setAttribute('d',amp>0?'M235 53V14':'M235 193V232');
      const x=voltage=>52+(voltage+120)*1.3;
      const y=i=>129-i*20;
      select('#iv-line').setAttribute('d','M52 '+y(currentAt(-120))+' L416 '+y(currentAt(160)));
      select('#iv-zero').setAttribute('cx',x(reversal));
      select('#iv-zero').style.visibility=open?'visible':'hidden';
      select('#iv-guide').setAttribute('d','M52 '+y(amp)+'H'+x(v)+'V229');
      for(const el of all('.iv-point,.iv-pulse',scope)){
        el.setAttribute('cx',x(v));
        el.setAttribute('cy',y(amp));
      }
      select('#iv-desc').textContent=t('Simulated '+label+' current at '+signed(v)+' mV is '+signed(amp,2)+' pA. '+action+'.',
        '모형에서 막전압 '+signed(v)+' mV일 때 '+label+' 전류는 '+signed(amp,2)+' pA입니다. '+action+'.');
      const prompts={
        balanced:t('You found the reversal potential.','역전전위를 찾았습니다.'),
        closed:t('The gate is closed. What happens if you open it?', '채널을 다시 열면 어떻게 될까요?'),
        out:t('Can you bring the current down to zero?', '어느 전압에서 순전류가 0이 될까요?'),
        in:t('Can you bring the current up to zero?', '어느 전압에서 순전류가 0이 될까요?')
      };
      const hint={
        closed:t('No ions cross through the closed channel, so the current stays at zero at every voltage.', '채널이 닫히면 이온이 통과하지 못해 전압을 바꿔도 전류가 0으로 유지됩니다.'),
        balanced:t('The channel is open. At '+signed(reversal)+' mV, movement in each direction balances. Take one step to either side and watch the direction reverse.',
          '채널은 열려 있습니다. '+signed(reversal)+' mV에서는 양쪽으로 이동하는 양이 같습니다. 전압을 양쪽으로 한 칸씩 바꿔 순이동 방향을 비교해 보세요.'),
        out:t('The voltage is above the reversal potential. Lower it until the orange dot meets the zero-current line.', '막전압이 역전전위보다 높습니다. 주황색 점이 전류 0인 가로선에 닿을 때까지 전압을 낮춰 보세요.'),
        in:t('The voltage is below the reversal potential. Raise it until the orange dot meets the zero-current line.', '막전압이 역전전위보다 낮습니다. 주황색 점이 전류 0인 가로선에 닿을 때까지 전압을 높여 보세요.')
      };
      select('#challenge-title').textContent=prompts[direction];
      select('#explain-ion').textContent=hint[direction];
      select('.zero-voltage').textContent=!open?t('Open channel','채널 열기'):!amp?t('Move 20 mV lower','20 mV 낮추기'):t('Go to reversal','역전전위로 이동');
      select('#calculation').textContent=g+' pS × ('+signed(v)+' − ('+signed(reversal)+')) mV ÷ 1,000 = '+signed(amp,2)+' pA';
    }
    choices.forEach(b=>b.addEventListener('click',()=>{ion=b.dataset.ion;draw();}));
    gate.addEventListener('click',()=>{open=!open;draw();});
    vm.addEventListener('input',draw);
    still.addEventListener('click',()=>{paused=!paused;draw();});
    reduced.addEventListener('change',()=>{paused=reduced.matches;draw();});
    select('.zero-voltage').addEventListener('click',()=>{
      const reversal=ions[ion].reversal;
      if(!open) open=true;
      else if(Number(vm.value)===reversal) vm.value=String(reversal-20);
      else vm.value=String(reversal);
      draw();
    });
    select('#channel-reset').addEventListener('click',()=>{
      ion='K'; open=true; vm.value='-40'; paused=reduced.matches; draw();
    });
    if('IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        model.classList.toggle('offscreen',!entries[0].isIntersecting);
      });
      observer.observe(model);
    }
    return draw;
  }
  const redrawChannels = one('#explore-ion-channels') ? setupChannels() : null;

  let preferred;
  try { preferred = localStorage.getItem('wie-language'); } catch {}
  setLanguage(params.get('lang') || preferred);
  markSection();
  window.addEventListener('pageshow', () => { if (archive) renderArchive(); markSection(); });
})();

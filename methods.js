(() => {
  'use strict';
  const get=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const field=get('#paired'), video=get('.rg-film video'), note=get('#spot-note');
  const phrases=[
   ['원 안에서 파란 가닥이 오른쪽 아래로 휘어집니다. 흑백 사진에도 그 굴곡이 이어지는지 살펴보세요.','The blue strand bends down to the right. Can you follow the same bend in the HT image?'],
   ['흑백 사진에서 매우 밝게 보이는 영역에 뚜렷한 파란 신호가 보이지 않습니다. 흑백 사진의 밝기만으로 이 구조가 무엇인지 알 수 있을까요?','The bright area in HT has no obvious blue counterpart. Could you identify this structure from its brightness alone?'],
   ['두 원 안에서 선이 휘어지는 방향과 주변의 모양을 비교하세요. 위치와 윤곽이 모두 비슷한지 살펴보세요.','Compare the bend and the surrounding shapes inside the two circles. Do both the position and the outline match?'],
   ['원하는 곳을 눌러 두 사진의 같은 위치를 비교하거나 A와 B를 선택해 보세요.','Select a spot to compare both views, or choose example A or B.']
  ];
  let lang=Number(document.documentElement.lang === "en"),choice=0,x=35.5,y=15.3;
  function showSpot(n,u,v){
   choice=n;x=Math.max(0,Math.min(100,u));y=Math.max(0,Math.min(100,v));
   field.style.setProperty('--x',x+'%');field.style.setProperty('--y',y+'%');
   field.classList.toggle('no-mark',n===3);
   all('[data-spot]').forEach(e=>e.setAttribute('aria-pressed',String(Number(e.dataset.spot)===n)));
   note.textContent=phrases[n][lang];
   field.setAttribute('aria-label',(lang?'Compare positions. Use arrow keys to move. ':'두 영상의 위치 비교. 방향키로 이동하세요. ')+(choice===3?'':Math.round(x)+'%, '+Math.round(y)+'%'));
  }
  field.tabIndex=0;field.setAttribute('role','group');
  field.addEventListener('click',e=>{
   const r=field.getBoundingClientRect();
   showSpot(2,(((e.clientX-r.left)/r.width*2)%1)*100,(e.clientY-r.top)/r.height*100);
  });
  field.addEventListener('keydown',e=>{
   const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(!d)return;e.preventDefault();
   const step=e.shiftKey?5:1;
   showSpot(2,x+d[0]*step,y+d[1]*step);
  });
  get('[data-spot="0"]').onclick=()=>showSpot(0,35.5,15.3);
  get('[data-spot="1"]').onclick=()=>showSpot(1,91,37);
  get('#clear').onclick=()=>showSpot(3,x,y);
  // site.js switches all static text first. Only the marker feedback is dynamic.
  function updateMarker() {
    lang = Number(document.documentElement.lang === 'en');
    showSpot(choice, x, y);
  }
  all('[data-lang]').forEach(button => button.addEventListener('click', updateMarker));
  updateMarker();

  // Keep the current method addressable without moving the row of method buttons.
  const selectors = all('[data-page]');
  function selectMethod(tab) {
    for (const button of selectors) {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      button.setAttribute('aria-pressed', String(button === tab));
      panel.hidden = button !== tab;
    }
    if (video.closest('section').hidden) video.pause();
  }
  function fromURL() {
    const selected = selectors.find(button => button.dataset.page === location.hash.slice(1));
    selectMethod(selected || selectors[0]);
  }
  selectors.forEach(button => button.addEventListener('click', () => {
    selectMethod(button);
    const target = new URL(location.href);
    target.hash = button.dataset.page;
    try { history.replaceState(history.state, '', target.href); } catch {}
  }));
  window.addEventListener('hashchange', fromURL);
  window.addEventListener('pageshow', fromURL);
  fromURL();

  // The short clip and its poster are the original lab files.
  all('[data-time]').forEach(button => button.addEventListener('click', () => {
    video.pause();
    video.currentTime = Number(button.dataset.time);
  }));
  get('#replay').onclick = () => {
    video.currentTime = 0;
    video.play().catch(() => { video.controls = true; });
  };
})();

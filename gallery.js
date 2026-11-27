const galleries = {
  shot: {
    name: 'SHOT ON BEAT!',
    images: [
      {file: 'shot-on-beat-poster', title: '메인 포스터', caption: '생성형 AI를 사용하지 않고 구상, 일러스트, 글자 배치와 최종 디자인까지 직접 맡은 졸업전시 포스터입니다.'},
      {file: 'shot-on-beat-gameplay', title: '전투 화면 UI', caption: '체력과 리듬 레인을 아래에, 스킬과 아이템 정보는 양옆에 배치하고 인게임 UI 리소스를 제작했습니다.'},
      {file: 'shot-on-beat-battle-prep', title: '전투 준비 UI', caption: '아이템과 유물(칩) UI를 디자인했습니다. 전투 준비 화면에서는 스킬·아이템·모듈 메뉴를 오른쪽에 모았습니다.'},
      {file: 'shot-on-beat-character', title: '캐릭터 디자인', caption: '캐릭터와 몬스터 비주얼 콘셉트를 맡았습니다. 이 시트에는 세 방향에서 본 주인공의 헤드폰, 의상과 신발을 담았습니다.'},
      {file: 'shot-on-beat-perfect', title: 'PERFECT! 컷신 스틸', caption: '영상 콘티, 콘셉트 아트, 컷신 디자인과 편집을 직접 맡았습니다. 캐릭터의 발차기와 판정 문구를 한 화면에 배치한 장면입니다.'}
    ]
  },
  satto: {
    name: '사또:강령록',
    images: [{file:'satto-poster',title:'게임 포스터',caption:'푸른 달빛 아래의 인물을 중심으로 구성한 사또:강령록 포스터입니다.'}]
  },
  last: {
    name: 'LAST ORDER',
    images: [{file:'last-order-title',title:'타이틀 배경',caption:'벚꽃이 핀 라멘 가게를 담은 라스트오더의 실제 타이틀 배경입니다.'}]
  }
};
const viewer = document.getElementById('viewer');
const thumbTray = document.getElementById('thumbnails');
const closeViewer = viewer.querySelector('.close');
let currentGallery;
let index = 0;
let opener;
function imagePath(item) {return 'assets/' + item.file + '.webp';}
function renderImage() {
  const item = currentGallery.images[index];
  const image = document.getElementById('large-image');
  image.src = imagePath(item);
  image.alt = item.title + '. ' + item.caption;
  document.getElementById('viewer-title').textContent = item.title;
  document.getElementById('image-caption').textContent = item.caption;
  document.getElementById('position').textContent = (index + 1) + ' / ' + currentGallery.images.length;
  Array.from(thumbTray.children).forEach((thumb,i) => thumb.setAttribute('aria-pressed',String(i === index)));
}
function step(delta) {
  const size = currentGallery.images.length;
  index = (index + delta + size) % size;
  renderImage();
}
for (const link of document.querySelectorAll('[data-gallery]')) {
  link.addEventListener('click', ev => {
    if (typeof viewer.showModal !== 'function' || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    opener = link;
    currentGallery = galleries[link.dataset.gallery];
    index = Number(link.dataset.start || 0);
    document.getElementById('viewer-project').textContent = currentGallery.name;
    thumbTray.replaceChildren();
    const multiple = currentGallery.images.length > 1;
    viewer.querySelector('.page-controls').hidden = !multiple;
    thumbTray.hidden = !multiple;
    if (multiple) currentGallery.images.forEach((item,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label',item.title + ' 보기');
      const image = document.createElement('img');
      image.src = imagePath(item);
      image.alt = '';
      button.append(image);
      button.addEventListener('click', () => {index = i; renderImage();});
      thumbTray.append(button);
    });
    renderImage();
    viewer.showModal();
    document.body.classList.add('viewing');
    closeViewer.focus();
  });
}
closeViewer.addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {if (event.target === viewer) viewer.close();});
viewer.addEventListener('close', () => {
  document.body.classList.remove('viewing');
  if (opener) opener.focus({preventScroll:true});
});
document.getElementById('previous').addEventListener('click', () => step(-1));
document.getElementById('next').addEventListener('click', () => step(1));
viewer.addEventListener('keydown', ev => {
  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
    ev.preventDefault();
    step(ev.key === 'ArrowLeft' ? -1 : 1);
  }
});


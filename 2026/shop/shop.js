const labels = {
  en: {
    orbit:'Send a ripple through the black hole',
    home:'Back to Nyades', shop:'Shop', products:'VRChat tools & gimmicks', bundles:'Bundles',
    copy:'Copy shop link', copied:'Link copied', close:'Close', stores:'Stores',
    'stocking-pull':'Grab stockings or sleeves in VRChat and pull until the fabric stretches and tears.',
    bodypen:'Draw on avatar skin and clothing with your fingers in VRChat.',
    gogoloco:'Swap GoGoLoco poses, dances and AFK animations in Unity.',
    'nyades-ft':'Track facial expressions with a webcam and bring them to your VRChat avatar.',
    blending:'Smooth the seam between the head and body by matching normals and colors.',
    halo:'Two black holes orbit above your avatar and react to music through AudioLink.',
    pack:'Stocking Pull and BodyPen together in one pack.',
    complete:'All six Nyades Lab products in one bundle.'
  },
  ru: {
    orbit:'Запустить волну по кольцу чёрной дыры',
    home:'На главную', shop:'Магазин', products:'Инструменты для VRChat', bundles:'Наборы',
    copy:'Скопировать ссылку на магазин', copied:'Ссылка скопирована', close:'Закрыть', stores:'Магазины',
    'stocking-pull':'В VRChat можно потянуть за чулок или рукав аватара. Ткань растянется и порвётся.',
    bodypen:'Рисуйте пальцами на коже и одежде аватара в VRChat.',
    gogoloco:'Меняйте позы, танцы и AFK-анимации GoGoLoco в Unity.',
    'nyades-ft':'Передавайте мимику на аватар в VRChat с помощью веб-камеры.',
    blending:'Сгладьте шов между головой и телом аватара, выровняв нормали и цвет.',
    halo:'Две чёрные дыры вращаются над аватаром и реагируют на музыку через AudioLink.',
    pack:'Stocking Pull и BodyPen в одном наборе.',
    complete:'Все шесть продуктов Nyades Lab в одном наборе.'
  },
  ja: {
    orbit:'ブラックホールのリングに波紋を起こす',
    home:'ホームに戻る', shop:'ショップ', products:'VRChat ツール・ギミック', bundles:'セット',
    copy:'ショップのリンクをコピー', copied:'コピーしました', close:'閉じる', stores:'ショップ一覧',
    'stocking-pull':'VRChatでストッキングや袖をつかんで引っ張ると、布が伸びて破れます。',
    bodypen:'VRChatでアバターの肌や服に指で絵を描けます。',
    gogoloco:'UnityでGoGoLocoのポーズやダンス、AFKアニメーションを入れ替えられます。',
    'nyades-ft':'ウェブカメラで表情を読み取り、VRChatのアバターに反映します。',
    blending:'法線と色をなじませて、頭と体のつなぎ目を目立たなくします。',
    halo:'頭上を周回する2つのブラックホールがAudioLinkで音楽に反応します。',
    pack:'Stocking PullとBodyPenのセットです。',
    complete:'Nyades Labの全6製品をまとめたセットです。'
  },
  ko: {
    orbit:'블랙홀 고리에 파동 보내기',
    home:'홈으로 돌아가기', shop:'상점', products:'VRChat 도구 및 기믹', bundles:'번들',
    copy:'상점 링크 복사', copied:'링크 복사 완료', close:'닫기', stores:'상점 목록',
    'stocking-pull':'VRChat에서 스타킹이나 소매를 잡아당기면 천이 늘어나다가 찢어집니다.',
    bodypen:'VRChat에서 손가락으로 아바타의 피부와 옷에 그림을 그릴 수 있습니다.',
    gogoloco:'Unity에서 GoGoLoco 포즈와 댄스, AFK 애니메이션을 교체할 수 있습니다.',
    'nyades-ft':'웹캠으로 표정을 추적해 VRChat 아바타에 반영합니다.',
    blending:'노멀과 색상을 맞춰 머리와 몸 사이의 경계선을 부드럽게 만듭니다.',
    halo:'두 블랙홀이 머리 위를 돌며 AudioLink를 통해 음악에 반응합니다.',
    pack:'Stocking Pull과 BodyPen을 한 번에 만나보세요.',
    complete:'Nyades Lab의 여섯 가지 제품을 모두 담은 번들입니다.'
  }
};

let preferred;
try { preferred = localStorage.getItem('ny_l'); } catch {}
const languages = (navigator.languages || [navigator.language]).map(s => s.slice(0,2).toLowerCase());
const lang = [preferred, ...languages].find(key => Object.hasOwn(labels, key)) || 'en';
const text = labels[lang];
const $ = selector => document.querySelector(selector);
document.documentElement.lang = lang;
document.querySelectorAll('[data-label]').forEach(el => el.textContent = text[el.dataset.label]);
$('nav').ariaLabel = text.stores;
$('h1').ariaLabel = 'Nyades Lab ' + text.shop;
$('#orbit').ariaLabel = text.orbit;
$('.close').ariaLabel = text.close;

const copy = $('#copy');
copy.hidden = !navigator.clipboard;
copy.title = copy.ariaLabel = text.copy;
let reset;
copy.onclick = async () => {
  const url = 'https://nyades.dev/shop';
  try {
    await navigator.clipboard.writeText(url);
    $('#copy span').textContent = text.copied;
    clearTimeout(reset);
    reset = setTimeout(() => $('#copy span').textContent = 'nyades.dev/shop', 1800);
  } catch {
    window.prompt(text.copy, url);
  }
};

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const dialog = $('dialog');
const visible = new Set();
function syncPlayback() {
  for (const video of document.querySelectorAll('video')) {
    const active = dialog.open ? dialog.contains(video) : visible.has(video);
    if (!active || document.hidden || reduced.matches) {
      video.pause();
    } else if (video.paused) {
      video.muted = true;
      video.play().catch(() => {});
    }
  }
}
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  syncPlayback();
});
document.querySelectorAll('main video').forEach(video => observer.observe(video));
document.addEventListener('visibilitychange', syncPlayback);
reduced.onchange = syncPlayback;

if (dialog.showModal) {
  document.body.classList.add('enhanced');
  for (const button of document.querySelectorAll('article button')) {
    button.onclick = () => {
      const demo = button.firstElementChild.cloneNode(true);
      $('#demo').replaceChildren(demo);
      $('#product-name').textContent = button.querySelector('.name').textContent;
      $('#description').textContent = text[button.dataset.id];
      $('#destinations').replaceChildren(button.nextElementSibling.cloneNode(true));
      dialog.showModal();
      syncPlayback();
    };
  }
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  dialog.onclose = () => {
    $('#demo').replaceChildren();
    syncPlayback();
  };
}

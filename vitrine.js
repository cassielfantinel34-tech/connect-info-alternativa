const catalog = document.querySelector('#catalogo');
const products = Array.from(catalog.children);
const order = document.querySelector('#ordem');
order.closest('label').hidden = false;

order.addEventListener('change', () => {
  const sorted = [...products];
  if (order.value !== 'default') {
    const direction = order.value === 'asc' ? 1 : -1;
    sorted.sort((first, second) => {
      if (!first.dataset.price || !second.dataset.price) return Number(!first.dataset.price) - Number(!second.dataset.price);
      return direction * (Number(first.dataset.price) - Number(second.dataset.price));
    });
  }
  catalog.append(...sorted);
});

const gallery = document.querySelector('#galeria');
const galleryImage = gallery.querySelector('img');
const galleryTitle = gallery.querySelector('h2');
const galleryNext = gallery.querySelector('.gallery-next');
let galleryPhotos = [];
let photoIndex = 0;

function showGalleryPhoto() {
  galleryImage.src = galleryPhotos[photoIndex];
  galleryImage.alt = photoIndex === 0 ? galleryTitle.textContent : `${galleryTitle.textContent} — foto ${photoIndex + 1}`;
  galleryNext.hidden = galleryPhotos.length < 2;
  if (!galleryNext.hidden) {
    galleryNext.textContent = galleryPhotos.length > 2
      ? `Próxima foto (${photoIndex + 1} de ${galleryPhotos.length})`
      : photoIndex === 0 ? 'Ver outra foto' : 'Voltar à primeira foto';
  }
}

galleryNext.addEventListener('click', () => {
  photoIndex = (photoIndex + 1) % galleryPhotos.length;
  showGalleryPhoto();
});

catalog.addEventListener('click', (event) => {
  const trigger = event.target.closest('.photo');
  if (!trigger) return;
  const image = trigger.querySelector('img');
  const otherPhotos = trigger.dataset.photos || trigger.dataset.alternate;
  galleryTitle.textContent = image.alt;
  galleryPhotos = [image.currentSrc || image.src, ...(otherPhotos ? otherPhotos.split(/\s+/) : [])];
  photoIndex = 0;
  showGalleryPhoto();
  gallery.showModal();
});

document.querySelector('#preferencias').addEventListener('submit', (event) => {
  event.preventDefault();
  const choices = new FormData(event.currentTarget);
  const message = `Olá! Quero ajuda para escolher um notebook. Uso: ${choices.get('uso')}. Orçamento: ${choices.get('orcamento')}.`;
  const destination = new URL(document.querySelector('.nav-contact').href);
  destination.searchParams.set('text', message);
  window.location.assign(destination.href);
});

// Carrossel sem rotação automática: toque, mouse e teclado.
(() => {
  const track = document.querySelector('#review-track');
  if (!track) return;
  const cards = [...track.querySelectorAll('.review-card')];
  const prev = document.querySelector('[data-review-prev]');
  const next = document.querySelector('[data-review-next]');
  const pager = document.querySelector('.review-pagination');
  document.querySelector('.review-arrows').hidden = false;
  pager.hidden = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const max = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const position = i => Math.min(max(), cards[i].offsetLeft - cards[0].offsetLeft);
  const go = i => track.scrollTo({left:position(i),behavior:reduced.matches ? 'instant' : 'smooth'});
  let current = 0;
  const dots = cards.map((card,i) => {
    const dot = document.createElement('button');
    dot.type = 'button'; dot.setAttribute('aria-label', `Ver avaliação de ${card.querySelector('h3').textContent}`);
    dot.addEventListener('click', () => go(i)); pager.append(dot); return dot;
  });
  function update() {
    current = cards.reduce((best,_,i) => Math.abs(position(i)-track.scrollLeft) < Math.abs(position(best)-track.scrollLeft) ? i : best,0);
    if (track.scrollLeft >= max()-2 && max()>0) current = cards.length-1;
    prev.disabled = track.scrollLeft < 2; next.disabled = track.scrollLeft >= max()-2;
    dots.forEach((dot,i) => dot.setAttribute('aria-current',String(i===current)));
  }
  prev.addEventListener('click', () => go(Math.max(0,current-1)));
  next.addEventListener('click', () => go(Math.min(cards.length-1,current+1)));
  track.addEventListener('scroll',update,{passive:true});
  track.addEventListener('keydown',e => {if(e.target!==track)return;if(e.key==='ArrowRight'){e.preventDefault();next.click()}if(e.key==='ArrowLeft'){e.preventDefault();prev.click()}});
  let drag = null, moved = false;
  track.addEventListener('pointerdown',e => {if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('a'))return;drag={x:e.clientX,left:track.scrollLeft};moved=false});
  track.addEventListener('pointermove',e => {if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>5){moved=true;track.classList.add('is-dragging');track.setPointerCapture(e.pointerId);track.scrollLeft=drag.left-dx}});
  const end=()=>{drag=null;track.classList.remove('is-dragging')};
  track.addEventListener('pointerup',end);track.addEventListener('pointercancel',end);track.addEventListener('pointerleave',()=>{if(!moved)end()});
  track.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false}},true);
  new ResizeObserver(update).observe(track);update();
})();

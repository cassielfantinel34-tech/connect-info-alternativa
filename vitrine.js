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

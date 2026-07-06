const DEFAULT_CONFIG = {
  settings: {
    apiBaseUrl: ''
  },
  site: {
    documentTitle: 'Baby Shower - Lista de regalos',
    brand: 'Baby Shower',
    hero: {
      eyebrow: '',
      title: 'Lista de regalos',
      subtitle: '',
      description: '',
      buttonText: 'Ver lista de regalos',
      bannerImage: 'assets/banner.jpg'
    },
    giftList: {
      eyebrow: '',
      title: 'Regalos',
      description: ''
    },
    footerText: ''
  },
  ui: {
    available: 'Disponible',
    partiallyReserved: 'cupos reservados',
    reservedSeal: 'RESERVADO',
    completedSeal: 'COMPLETADO',
    reservedBy: 'Reservado por:',
    giftButton: 'Quiero regalar este',
    exampleLink: 'Ver link de ejemplo',
    nameLabel: 'Nombre de quien regalara el producto',
    namePlaceholder: 'Escribe tu nombre',
    confirmButton: 'Confirmar regalo',
    loading: 'Cargando regalos...',
    empty: 'Aun no hay regalos disponibles.',
    nameRequired: 'Por favor escribe tu nombre antes de confirmar.',
    confirmQuestion: 'Confirmas que deseas reservar este regalo?',
    success: 'Regalo reservado con exito. Muchas gracias!',
    genericError: 'No pudimos completar la reserva. Intentalo de nuevo.'
  }
};

const state = {
  config: DEFAULT_CONFIG,
  gifts: [],
  activeGift: null,
  toastTimer: null
};

const elements = {
  brandName: document.querySelector('#brandName'),
  heroMedia: document.querySelector('#heroMedia'),
  heroEyebrow: document.querySelector('#heroEyebrow'),
  heroTitle: document.querySelector('#heroTitle'),
  heroSubtitle: document.querySelector('#heroSubtitle'),
  heroDescription: document.querySelector('#heroDescription'),
  scrollToGiftsButton: document.querySelector('#scrollToGiftsButton'),
  giftListEyebrow: document.querySelector('#giftListEyebrow'),
  giftListTitle: document.querySelector('#giftListTitle'),
  giftListDescription: document.querySelector('#giftListDescription'),
  giftsGrid: document.querySelector('#giftsGrid'),
  footerText: document.querySelector('#footerText'),
  giftModal: document.querySelector('#giftModal'),
  modalGiftImage: document.querySelector('#modalGiftImage'),
  modalGiftStatus: document.querySelector('#modalGiftStatus'),
  modalGiftName: document.querySelector('#modalGiftName'),
  modalGiftDescription: document.querySelector('#modalGiftDescription'),
  modalGiftLink: document.querySelector('#modalGiftLink'),
  reservationForm: document.querySelector('#reservationForm'),
  reservedByInput: document.querySelector('#reservedByInput'),
  reservedByLabel: document.querySelector('#reservedByLabel'),
  confirmGiftButton: document.querySelector('#confirmGiftButton'),
  formMessage: document.querySelector('#formMessage'),
  toast: document.querySelector('#toast')
};

const mergeConfig = (base, override) => ({
  ...base,
  ...override,
  settings: { ...base.settings, ...(override.settings || {}) },
  site: {
    ...base.site,
    ...(override.site || {}),
    hero: { ...base.site.hero, ...((override.site || {}).hero || {}) },
    giftList: { ...base.site.giftList, ...((override.site || {}).giftList || {}) }
  },
  ui: { ...base.ui, ...(override.ui || {}) }
});

const escapeHtml = (value) => String(value || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

const normalizeText = (value) => String(value || '').trim().replace(/\s+/g, ' ');

const getApiBaseUrl = () => String(state.config.settings.apiBaseUrl || '').replace(/\/$/, '');

const apiUrl = (path) => `${getApiBaseUrl()}${path}`;

const resolveAssetPath = (path) => {
  const cleanPath = String(path || '').trim();

  if (!cleanPath) {
    return 'assets/regalos/placeholder.jpg';
  }

  if (/^(https?:)?\/\//i.test(cleanPath) || cleanPath.startsWith('data:')) {
    return cleanPath;
  }

  return cleanPath.replace(/^\/+/, '');
};

const getGiftIsCompleted = (gift) => {
  const cupos = Number(gift.cupos) || 1;
  const reservados = Number(gift.reservados) || 0;
  return gift.estado === 'completado' || reservados >= cupos;
};

const getReservedNames = (gift) => {
  if (!Array.isArray(gift.reservadoPor)) {
    return [];
  }

  return gift.reservadoPor.map(normalizeText).filter(Boolean);
};

const getStatusText = (gift) => {
  const ui = state.config.ui;
  const cupos = Number(gift.cupos) || 1;
  const reservados = Number(gift.reservados) || 0;
  const completed = getGiftIsCompleted(gift);

  if (completed) {
    return cupos > 1 ? ui.completedSeal : ui.reservedSeal;
  }

  if (cupos > 1) {
    return `${ui.available} - ${reservados} de ${cupos} ${ui.partiallyReserved}`;
  }

  return ui.available;
};

const showToast = (message) => {
  window.clearTimeout(state.toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.add('is-visible');

  state.toastTimer = window.setTimeout(() => {
    elements.toast.classList.remove('is-visible');
  }, 3600);
};

const setFormMessage = (message) => {
  elements.formMessage.textContent = message || '';
};

const loadConfig = async () => {
  try {
    const response = await fetch('site-config.json', { cache: 'no-store' });

    if (!response.ok) {
      throw new Error('No se pudo cargar site-config.json.');
    }

    const config = await response.json();
    state.config = mergeConfig(DEFAULT_CONFIG, config);
  } catch (error) {
    console.warn(error);
    state.config = DEFAULT_CONFIG;
  }
};

const applyConfig = () => {
  const { site, ui } = state.config;
  const hero = site.hero;
  const giftList = site.giftList;
  const bannerPath = resolveAssetPath(hero.bannerImage);

  document.title = site.documentTitle;
  elements.brandName.textContent = site.brand;
  elements.heroMedia.style.backgroundImage = `url("${bannerPath.replace(/"/g, '\\"')}")`;
  elements.heroEyebrow.textContent = hero.eyebrow;
  elements.heroTitle.textContent = hero.title;
  elements.heroSubtitle.textContent = hero.subtitle;
  elements.heroDescription.textContent = hero.description;
  elements.scrollToGiftsButton.textContent = hero.buttonText;
  elements.giftListEyebrow.textContent = giftList.eyebrow;
  elements.giftListTitle.textContent = giftList.title;
  elements.giftListDescription.textContent = giftList.description;
  elements.footerText.textContent = site.footerText;
  elements.reservedByLabel.textContent = ui.nameLabel;
  elements.reservedByInput.placeholder = ui.namePlaceholder;
  elements.confirmGiftButton.textContent = ui.confirmButton;
  elements.modalGiftLink.textContent = ui.exampleLink;
};

const renderLoading = () => {
  elements.giftsGrid.innerHTML = `<div class="loading-state">${escapeHtml(state.config.ui.loading)}</div>`;
};

const renderEmpty = () => {
  elements.giftsGrid.innerHTML = `<div class="empty-state">${escapeHtml(state.config.ui.empty)}</div>`;
};

const renderError = (message) => {
  elements.giftsGrid.innerHTML = `<div class="error-state">${escapeHtml(message)}</div>`;
};

const renderGifts = () => {
  const ui = state.config.ui;

  if (!state.gifts.length) {
    renderEmpty();
    return;
  }

  elements.giftsGrid.innerHTML = state.gifts.map((gift, index) => {
    const completed = getGiftIsCompleted(gift);
    const names = getReservedNames(gift);
    const showSeal = completed;
    const statusText = getStatusText(gift);
    const imagePath = resolveAssetPath(gift.imagen);
    const buttonLabel = completed ? statusText : ui.giftButton;
    const reservedBlock = names.length
      ? `<p class="gift-card__reserved"><strong>${escapeHtml(ui.reservedBy)}</strong> ${escapeHtml(names.join(', '))}</p>`
      : '';
    const seal = showSeal ? `<span class="gift-card__seal">${escapeHtml(statusText)}</span>` : '';

    return `
      <article class="gift-card" style="animation-delay: ${Math.min(index * 35, 350)}ms">
        <div class="gift-card__image-wrap">
          ${seal}
          <img src="${escapeHtml(imagePath)}" alt="${escapeHtml(gift.nombre)}" loading="lazy" />
        </div>
        <div class="gift-card__body">
          <h3 class="gift-card__name">${escapeHtml(gift.nombre)}</h3>
          <p class="gift-card__status">${escapeHtml(statusText)}</p>
          ${reservedBlock}
          <button
            class="gift-card__button"
            type="button"
            data-gift-id="${escapeHtml(gift.id)}"
            ${completed ? 'disabled' : ''}
          >
            ${escapeHtml(buttonLabel)}
          </button>
        </div>
      </article>
    `;
  }).join('');
};

const loadGifts = async () => {
  renderLoading();

  try {
    const response = await fetch(apiUrl('/api/gifts'), { cache: 'no-store' });

    if (!response.ok) {
      throw new Error('No se pudo cargar la lista de regalos.');
    }

    state.gifts = await response.json();
    renderGifts();
  } catch (error) {
    renderError(error.message || state.config.ui.genericError);
  }
};

const fetchGift = async (giftId) => {
  const response = await fetch(apiUrl(`/api/gifts/${giftId}`), { cache: 'no-store' });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || state.config.ui.genericError);
  }

  return data;
};

const openGiftModal = async (giftId) => {
  try {
    const gift = await fetchGift(giftId);

    if (getGiftIsCompleted(gift)) {
      showToast(`${state.config.ui.reservedBy} ${getReservedNames(gift).join(', ')}`);
      await loadGifts();
      return;
    }

    state.activeGift = gift;
    delete elements.modalGiftImage.dataset.fallbackApplied;
    elements.modalGiftImage.src = resolveAssetPath(gift.imagen);
    elements.modalGiftImage.alt = gift.nombre;
    elements.modalGiftStatus.textContent = getStatusText(gift);
    elements.modalGiftName.textContent = gift.nombre;
    elements.modalGiftDescription.textContent = gift.descripcion || '';

    if (gift.linkEjemplo) {
      elements.modalGiftLink.href = gift.linkEjemplo;
      elements.modalGiftLink.hidden = false;
    } else {
      elements.modalGiftLink.hidden = true;
      elements.modalGiftLink.removeAttribute('href');
    }

    elements.reservedByInput.value = '';
    setFormMessage('');
    elements.giftModal.hidden = false;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => elements.reservedByInput.focus(), 80);
  } catch (error) {
    showToast(error.message || state.config.ui.genericError);
  }
};

const closeGiftModal = () => {
  elements.giftModal.hidden = true;
  document.body.style.overflow = '';
  state.activeGift = null;
  setFormMessage('');
};

const reserveActiveGift = async () => {
  const gift = state.activeGift;
  const reservedBy = normalizeText(elements.reservedByInput.value);

  if (!gift) {
    return;
  }

  if (!reservedBy) {
    setFormMessage(state.config.ui.nameRequired);
    return;
  }

  if (!window.confirm(state.config.ui.confirmQuestion)) {
    return;
  }

  elements.confirmGiftButton.disabled = true;
  setFormMessage('');

  try {
    const response = await fetch(apiUrl(`/api/gifts/reservar/${gift.id}`), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ reservadoPor: reservedBy })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || state.config.ui.genericError);
    }

    closeGiftModal();
    showToast(data.message || state.config.ui.success);
    await loadGifts();
  } catch (error) {
    setFormMessage(error.message || state.config.ui.genericError);
    showToast(error.message || state.config.ui.genericError);
    await loadGifts();
  } finally {
    elements.confirmGiftButton.disabled = false;
  }
};

const bindEvents = () => {
  elements.scrollToGiftsButton.addEventListener('click', () => {
    document.querySelector('#lista-regalos').scrollIntoView({ behavior: 'smooth' });
  });

  elements.giftsGrid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-gift-id]');

    if (!button || button.disabled) {
      return;
    }

    openGiftModal(button.dataset.giftId);
  });

  elements.giftsGrid.addEventListener('error', (event) => {
    if (event.target.tagName === 'IMG' && !event.target.dataset.fallbackApplied) {
      event.target.dataset.fallbackApplied = 'true';
      event.target.src = 'assets/regalos/placeholder.jpg';
    }
  }, true);

  elements.modalGiftImage.addEventListener('error', () => {
    if (!elements.modalGiftImage.dataset.fallbackApplied) {
      elements.modalGiftImage.dataset.fallbackApplied = 'true';
      elements.modalGiftImage.src = 'assets/regalos/placeholder.jpg';
    }
  });

  document.querySelectorAll('[data-close-modal]').forEach((element) => {
    element.addEventListener('click', closeGiftModal);
  });

  elements.reservationForm.addEventListener('submit', (event) => {
    event.preventDefault();
    reserveActiveGift();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !elements.giftModal.hidden) {
      closeGiftModal();
    }
  });
};

const init = async () => {
  await loadConfig();
  applyConfig();
  bindEvents();
  await loadGifts();
};

init();

// Mobile menu toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileDrawer = document.getElementById('mobileDrawer');

if (mobileMenuBtn && mobileDrawer) {
  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.toggle('open');
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

// Product thumbnail image & video switcher
const hlsInstances = new Map();

function loadHlsVideo(videoEl, src) {
  if (videoEl.dataset.loaded === src) {
    videoEl.play().catch(() => {});
    return;
  }

  if (window.Hls && window.Hls.isSupported()) {
    if (hlsInstances.has(videoEl)) {
      hlsInstances.get(videoEl).destroy();
    }
    const hls = new window.Hls();
    hls.loadSource(src);
    hls.attachMedia(videoEl);
    hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
      videoEl.play().catch(() => {});
    });
    hlsInstances.set(videoEl, hls);
  } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
    videoEl.src = src;
    videoEl.play().catch(() => {});
  }

  videoEl.dataset.loaded = src;
}

function bindVideoAudioSync(videoEl, audioEl) {
  if (!videoEl || !audioEl || videoEl.dataset.audioBound === 'true') return;
  videoEl.dataset.audioBound = 'true';

  videoEl.addEventListener('play', () => {
    if (!audioEl.muted) {
      if (Math.abs(audioEl.currentTime - videoEl.currentTime) > 0.5) {
        audioEl.currentTime = Math.min(videoEl.currentTime, audioEl.duration || videoEl.currentTime);
      }
      audioEl.play().catch(() => {});
    }
  });

  videoEl.addEventListener('pause', () => {
    audioEl.pause();
  });

  videoEl.addEventListener('ended', () => {
    audioEl.pause();
    audioEl.currentTime = 0;
  });

  videoEl.addEventListener('seeking', () => {
    if (audioEl.duration) {
      audioEl.currentTime = Math.min(videoEl.currentTime, audioEl.duration);
    }
  });

  videoEl.addEventListener('volumechange', () => {
    audioEl.muted = videoEl.muted;
    audioEl.volume = videoEl.volume;
  });
}

document.querySelectorAll('.thumb-row').forEach((row) => {
  const productKey = row.dataset.product;
  const mainImg = document.getElementById(productKey === 'vitc' ? 'vitcMainImg' : 'niaMainImg');
  const videoEl = document.getElementById(productKey === 'vitc' ? 'vitcVideo' : 'niaVideo');
  const audioEl = document.getElementById(productKey === 'vitc' ? 'vitcAudio' : 'niaAudio');

  bindVideoAudioSync(videoEl, audioEl);

  row.querySelectorAll('.thumb').forEach((thumb) => {
    thumb.addEventListener('click', () => {
      row.querySelectorAll('.thumb').forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');

      const type = thumb.dataset.type || 'image';
      if (type === 'video' && videoEl && mainImg) {
        mainImg.classList.add('hidden');
        videoEl.classList.remove('hidden');
        // Start audio synchronously inside user click gesture so browser autoplay never blocks it
        if (audioEl) {
          audioEl.currentTime = 0;
          audioEl.muted = videoEl.muted;
          audioEl.volume = videoEl.volume;
          audioEl.play().catch(() => {});
        }
        loadHlsVideo(videoEl, thumb.dataset.src);
      } else if (mainImg) {
        if (videoEl) {
          videoEl.pause();
          videoEl.classList.add('hidden');
        }
        if (audioEl) {
          audioEl.pause();
        }
        mainImg.classList.remove('hidden');
        mainImg.src = thumb.dataset.src;
      }
    });
  });
});

// Interactive Skin Concern Finder
const concernRecommendations = {
  brightening: {
    badge: 'Recommended for Brightening & Glow',
    badgeClass: 'badge-amber',
    title: 'DermaViz 15% Vitamin C Face Serum (30 ml)',
    description:
      'Formulated with 15% Vitamin C to reduce dark spots and hyperpigmentation, boost collagen production, and promote a radiant, even-looking complexion. Suitable for combination, dry, normal, and sensitive skin.',
    img: 'assets/images/vitc/main.jpg',
    ctaText: 'View 15% Vitamin C Serum →',
    ctaHref: '#vitc',
    btnClass: 'btn-amber',
  },
  oil: {
    badge: 'Recommended for Oily & Acne-Prone Skin',
    badgeClass: 'badge-teal',
    title: 'DermaViz 10% Niacinamide + Zinc 2% Serum (30 ml)',
    description:
      'Non-comedogenic, dermatologist-tested formula that controls excess oil and shine in 7 days while visibly reducing acne marks and blemishes.',
    img: 'assets/images/niacinamide/main.jpg',
    ctaText: 'View 10% Niacinamide Serum →',
    ctaHref: '#niacinamide',
    btnClass: 'btn-teal',
  },
  both: {
    badge: 'Complete AM + PM Clinical Duo',
    badgeClass: 'badge-teal',
    title: 'Use 15% Vitamin C (AM) + 10% Niacinamide (PM)',
    description:
      'Pair both 30 ml serums for comprehensive care: brighten dark spots and support collagen every morning with Vitamin C, then balance excess sebum and fade acne marks every evening with Niacinamide + Zinc.',
    img: 'assets/images/vitc/2.jpg',
    ctaText: 'See AM / PM Routine →',
    ctaHref: '#routine',
    btnClass: 'btn-primary',
  },
};

const finderResult = document.getElementById('finderResult');
const finderTabs = document.querySelectorAll('.finder-tab');

function renderFinder(concernKey) {
  const rec = concernRecommendations[concernKey];
  if (!rec || !finderResult) return;

  finderResult.innerHTML = `
    <img src="${rec.img}" alt="${rec.title}" />
    <div>
      <span class="hero-card-badge ${rec.badgeClass}">${rec.badge}</span>
      <h3>${rec.title}</h3>
      <p>${rec.description}</p>
      <a href="${rec.ctaHref}" class="btn ${rec.btnClass} btn-lg">${rec.ctaText}</a>
    </div>
  `;
}

finderTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    finderTabs.forEach((t) => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    renderFinder(tab.dataset.concern);
  });
});

// Initial finder render
renderFinder('brightening');

// FAQ Accordion
document.querySelectorAll('.accordion-trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const item = trigger.closest('.accordion-item');
    const isOpen = item.classList.toggle('open');
    trigger.setAttribute('aria-expanded', String(isOpen));
    const icon = trigger.querySelector('.acc-icon');
    if (icon) icon.textContent = isOpen ? '−' : '+';
  });
});

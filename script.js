const modalData = {
  trust: {
    icon: 'shield-check',
    title: 'Trust Building',
    tagline: 'So people trust you before they even talk to you.',
    body: "Today, before a customer buys anything or hires a service, the first thing they do is check reviews on Google, Facebook, or Trustpilot. It's the single biggest factor in their decision — no matter how good your product or service is, thin or negative reviews send that customer straight to your competitor. Great reviews don't just build trust — they're the single most powerful marketing tool you can get for free, because people trust other people's experiences far more than they trust ads. We build an effective strategy to request reviews from your real customers at the right time and in the right way, write a professional response to every review so your business feels more attentive, and calmly handle any negative review that comes in to protect your reputation. The result: new customers trust your business the moment they see it, and decide to buy faster.",
    cta: 'Build my trust'
  },
  video: {
    icon: 'video',
    title: 'Video Production',
    tagline: 'So people see, understand, and engage.',
    body: "Video is now the most powerful marketing medium — people would rather watch a video than read text, and video lets a business explain its product or service in a few seconds, something that would take much longer to describe in writing. Video content's reach and engagement on social media are many times higher than photos or text — meaning more people watch, like, share, and remember your brand. A professional video instantly tells a customer your business is serious, trustworthy, and modern. Our expert editing team takes your raw footage, product photos, or idea and turns it into a complete, engaging, brand-ready video — editing, color grading, sound design, and motion graphics, all handled together. Whether it's a promotional video, an ad film, a corporate video, or viral short-form content, we make it so it doesn't just look good — it turns viewers into real customers.",
    cta: 'Produce my content'
  },
  web: {
    icon: 'monitor',
    title: 'Web Presence',
    tagline: 'So people interact professionally — and convert.',
    body: "Your website is your business's digital address — open 24 hours a day, 7 days a week, and it forms a new customer's very first impression of your business. A customer will leave an outdated, slow, or poorly mobile-optimized website within seconds, no matter how good your product or service actually is. A modern, fast-loading, easy-to-navigate website helps customers understand your business, trust it, and buy from it. We don't stop once a new website is built — website redesign, bug fixing, speed optimization, security, maintenance, and hosting are all handled from one place, covering the entire lifecycle. That means you never have to go looking for separate developers — your website stays live, secure, and always ready to help your business grow.",
    cta: 'Build my website'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) lucide.createIcons();

  // Mobile nav
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

  // Modal
  const overlay = document.getElementById('modalOverlay');
  const modalIcon = document.getElementById('modalIcon');
  const modalTitle = document.getElementById('modalTitle');
  const modalTagline = document.getElementById('modalTagline');
  const modalBody = document.getElementById('modalBody');
  const modalCta = document.getElementById('modalCta');

  function openModal(key) {
    const d = modalData[key];
    if (!d) return;
    modalIcon.innerHTML = `<i data-lucide="${d.icon}"></i>`;
    modalTitle.textContent = d.title;
    modalTagline.textContent = d.tagline;
    modalBody.textContent = d.body;
    modalCta.innerHTML = `${d.cta} <i data-lucide="arrow-right"></i>`;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (window.lucide) lucide.createIcons();
  }
  function closeModal() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.modal));
  });
  document.getElementById('modalClose').addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  // ---------- Scroll reveal (shared observer, reusable for dynamic content) ----------
  const supportsIO = 'IntersectionObserver' in window;
  const io = supportsIO ? new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }) : null;

  function makeRevealable(el) {
    el.setAttribute('data-reveal', '');
    if (supportsIO) io.observe(el);
    else el.classList.add('visible');
  }

  document.querySelectorAll('.section-intro, .pillar, .why-inner, .why-card, .about-box, .contact-box, .posline-card, .team-section, .reviews-section, .experience-box')
    .forEach(makeRevealable);

  // ---------- Write a review ----------
  const reviewOverlay = document.getElementById('reviewOverlay');
  const writeReviewBtn = document.getElementById('writeReviewBtn');
  const reviewModalClose = document.getElementById('reviewModalClose');
  const reviewForm = document.getElementById('reviewForm');
  const reviewsGrid = document.getElementById('reviewsGrid');
  const starPicker = document.getElementById('starPicker');
  const starBtns = starPicker.querySelectorAll('button');
  let selectedRating = 5;

  function setRating(n) {
    selectedRating = n;
    starBtns.forEach(b => b.classList.toggle('active', Number(b.dataset.star) <= n));
  }
  setRating(5);
  starBtns.forEach(b => b.addEventListener('click', () => setRating(Number(b.dataset.star))));

  function openReviewModal() {
    reviewOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeReviewModal() {
    reviewOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }
  writeReviewBtn.addEventListener('click', openReviewModal);
  reviewModalClose.addEventListener('click', closeReviewModal);
  reviewOverlay.addEventListener('click', e => { if (e.target === reviewOverlay) closeReviewModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && reviewOverlay.classList.contains('open')) closeReviewModal(); });

  function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  }

  function buildReviewCard({ name, role, rating, text }) {
    const card = document.createElement('div');
    card.className = 'review-card';

    const stars = document.createElement('div');
    stars.className = 'review-stars';
    for (let i = 0; i < 5; i++) {
      const icon = document.createElement('i');
      icon.setAttribute('data-lucide', 'star');
      if (i >= rating) icon.style.color = 'rgba(255,255,255,0.25)';
      stars.appendChild(icon);
    }

    const p = document.createElement('p');
    p.className = 'review-text';
    p.textContent = text;

    const author = document.createElement('div');
    author.className = 'review-author';
    const avatar = document.createElement('span');
    avatar.className = 'review-avatar';
    avatar.textContent = initials(name) || '?';
    const nameWrap = document.createElement('div');
    const nameEl = document.createElement('div');
    nameEl.className = 'review-name';
    nameEl.textContent = name;
    const metaEl = document.createElement('div');
    metaEl.className = 'review-meta';
    metaEl.textContent = role || 'Client';
    nameWrap.appendChild(nameEl);
    nameWrap.appendChild(metaEl);
    author.appendChild(avatar);
    author.appendChild(nameWrap);

    card.appendChild(stars);
    card.appendChild(p);
    card.appendChild(author);
    return card;
  }

  function renderReviews(reviews) {
    reviewsGrid.innerHTML = '';
    reviews.forEach(r => {
      const card = buildReviewCard(r);
      reviewsGrid.appendChild(card);
      makeRevealable(card);
    });
    if (window.lucide) lucide.createIcons();
  }

  function showFormNotice(message, isError) {
    let notice = reviewForm.querySelector('.form-notice');
    if (!notice) {
      notice = document.createElement('p');
      notice.className = 'form-notice';
      reviewForm.appendChild(notice);
    }
    notice.textContent = message;
    notice.style.color = isError ? '#F16B6B' : 'var(--accent)';
  }

  reviewForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reviewName').value.trim();
    const role = document.getElementById('reviewRole').value.trim();
    const text = document.getElementById('reviewText').value.trim();
    if (!name || !text) return;

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, role, rating: selectedRating, text })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong.');

      reviewForm.reset();
      setRating(5);
      showFormNotice('');
      closeReviewModal();
      alert('Thanks! Your review has been submitted and will appear on the site once approved.');
    } catch (err) {
      showFormNotice(err.message, true);
    }
  });

  // ---------- Payments ----------
  const paymentOverlay = document.getElementById('paymentOverlay');
  const openPaymentBtn = document.getElementById('openPaymentBtn');
  const paymentModalClose = document.getElementById('paymentModalClose');
  const paymentForm = document.getElementById('paymentForm');
  const payButton = document.getElementById('payButton');

  function openPaymentModal() {
    paymentOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closePaymentModal() {
    paymentOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }
  openPaymentBtn.addEventListener('click', openPaymentModal);
  paymentModalClose.addEventListener('click', closePaymentModal);
  paymentOverlay.addEventListener('click', e => { if (e.target === paymentOverlay) closePaymentModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && paymentOverlay.classList.contains('open')) closePaymentModal(); });

  function showPaymentNotice(message, isError) {
    let notice = paymentForm.querySelector('.form-notice');
    if (!notice) {
      notice = document.createElement('p');
      notice.className = 'form-notice';
      paymentForm.appendChild(notice);
    }
    notice.textContent = message;
    notice.style.color = isError ? '#F16B6B' : 'var(--accent)';
  }

  paymentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const clientName = document.getElementById('payName').value.trim();
    const clientEmail = document.getElementById('payEmail').value.trim();
    const amount = document.getElementById('payAmount').value;
    const note = document.getElementById('payNote').value.trim();
    if (!clientName || !clientEmail || !amount) return;

    payButton.disabled = true;
    payButton.textContent = 'Redirecting to secure payment…';
    showPaymentNotice('');

    try {
      const res = await fetch('/api/payments/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientName, clientEmail, amount, note })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start payment.');
      window.location.href = data.url;
    } catch (err) {
      showPaymentNotice(err.message, true);
      payButton.disabled = false;
      payButton.innerHTML = 'Continue to secure payment <i data-lucide="arrow-right"></i>';
      if (window.lucide) lucide.createIcons();
    }
  });

  // ---------- Team rendering ----------
  const teamGrid = document.getElementById('teamGrid');
  function buildTeamCard(member) {
    const card = document.createElement('div');
    card.className = 'team-card';

    const avatar = document.createElement('span');
    avatar.className = 'team-avatar ' + (member.gender === 'female' ? 'avatar-female' : 'avatar-male');
    avatar.innerHTML = `<i data-lucide="${member.gender === 'female' ? 'venus' : 'mars'}"></i>`;

    const h3 = document.createElement('h3');
    h3.textContent = member.name;

    const role = document.createElement('div');
    role.className = 'team-role';
    role.textContent = member.role;

    const p = document.createElement('p');
    p.textContent = member.bio || '';

    card.appendChild(avatar);
    card.appendChild(h3);
    card.appendChild(role);
    card.appendChild(p);
    return card;
  }
  function renderTeam(team) {
    teamGrid.innerHTML = '';
    team.forEach(m => {
      const card = buildTeamCard(m);
      teamGrid.appendChild(card);
      makeRevealable(card);
    });
    if (window.lucide) lucide.createIcons();
  }

  // ---------- Why cards rendering ----------
  const whyGrid = document.getElementById('whyGrid');
  function renderWhy(why) {
    const cards = whyGrid.querySelectorAll('.why-card');
    why.forEach((data, i) => {
      const card = cards[i];
      if (!card) return;
      const iconEl = card.querySelector('.icon-box i');
      if (iconEl) iconEl.setAttribute('data-lucide', data.icon || iconEl.getAttribute('data-lucide'));
      const h3 = card.querySelector('h3');
      if (h3) h3.textContent = data.title;
      const p = card.querySelector('p');
      if (p) p.textContent = data.desc;
    });
    if (window.lucide) lucide.createIcons();
  }

  // ---------- Apply fetched content across the page ----------
  function applyContent(content) {
    if (content.hero) {
      const h1 = document.getElementById('heroHeadline');
      if (h1 && content.hero.headlinePrefix) {
        h1.innerHTML = `${content.hero.headlinePrefix} <span class="grad">${content.hero.headlineAccent || ''}</span>`;
      }
      const sub = document.getElementById('heroSubText');
      if (sub && content.hero.sub) sub.textContent = content.hero.sub;
    }

    if (content.contact) {
      const { email, phone, whatsapp, facebook } = content.contact;
      if (email) {
        document.querySelectorAll('.js-mail-link').forEach(a => a.href = `mailto:${email}`);
        document.querySelectorAll('.js-mail-text').forEach(el => el.textContent = email);
      }
      if (phone) {
        document.querySelectorAll('.js-phone-text').forEach(el => el.textContent = phone);
      }
      if (whatsapp) {
        document.querySelectorAll('.js-phone-link').forEach(a => a.href = `tel:+${whatsapp}`);
        document.querySelectorAll('.js-whatsapp-link').forEach(a => a.href = `https://wa.me/${whatsapp}`);
      }
      if (facebook) {
        document.querySelectorAll('.js-facebook-link').forEach(a => a.href = facebook);
      }
    }

    if (content.footer) {
      const desc = document.getElementById('footerDescText');
      if (desc && content.footer.description) desc.textContent = content.footer.description;
      const resp = document.getElementById('footerResponseText');
      if (resp && content.footer.responseNote) resp.textContent = content.footer.responseNote;
      const tagline = document.getElementById('footerTaglineText');
      if (tagline && content.footer.tagline) tagline.textContent = content.footer.tagline;
      const pricing = document.getElementById('pricingNoteText');
      if (pricing && content.footer.pricingNote) pricing.textContent = content.footer.pricingNote;
    }

    if (content.why && content.why.length) renderWhy(content.why);
    if (content.team && content.team.length) renderTeam(content.team);
    if (content.reviews) renderReviews(content.reviews);
  }

  fetch('/api/content')
    .then(res => res.ok ? res.json() : Promise.reject())
    .then(applyContent)
    .catch(() => { /* keep static fallback content already in the HTML */ });

  // ---------- Navbar shadow + back-to-top on scroll ----------
  const navbar = document.querySelector('.navbar');
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY > 40;
    navbar.classList.toggle('scrolled', scrolled);
    backToTop.classList.toggle('visible', window.scrollY > 500);
  });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
});

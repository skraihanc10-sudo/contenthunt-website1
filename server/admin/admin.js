const loginScreen = document.getElementById('loginScreen');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const toastEl = document.getElementById('toast');

let currentContent = null;

function showToast(message, isError) {
  toastEl.textContent = message;
  toastEl.classList.toggle('error', !!isError);
  toastEl.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { toastEl.hidden = true; }, 3200);
}

async function api(url, options) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

// ---------- Auth ----------
async function checkSession() {
  const data = await api('/admin/api/session');
  if (data.authenticated) {
    loginScreen.hidden = true;
    dashboard.hidden = false;
    await loadContent();
  } else {
    loginScreen.hidden = false;
    dashboard.hidden = true;
  }
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.hidden = true;
  try {
    await api('/admin/api/login', {
      method: 'POST',
      body: JSON.stringify({
        username: document.getElementById('loginUsername').value,
        password: document.getElementById('loginPassword').value
      })
    });
    await checkSession();
  } catch (err) {
    loginError.textContent = err.message;
    loginError.hidden = false;
  }
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
  await api('/admin/api/logout', { method: 'POST' });
  location.reload();
});

// ---------- Nav ----------
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.panel').forEach(p => p.hidden = true);
    document.getElementById(btn.dataset.panel).hidden = false;
  });
});

// ---------- Load content into forms ----------
async function loadContent() {
  currentContent = await api('/admin/api/content');
  const c = currentContent;

  document.getElementById('heroBadge').value = c.hero.badge || '';
  document.getElementById('heroPrefix').value = c.hero.headlinePrefix || '';
  document.getElementById('heroAccent').value = c.hero.headlineAccent || '';
  document.getElementById('heroSub').value = c.hero.sub || '';

  document.getElementById('contactEmail').value = c.contact.email || '';
  document.getElementById('contactPhone').value = c.contact.phone || '';
  document.getElementById('contactWhatsapp').value = c.contact.whatsapp || '';
  document.getElementById('contactFacebook').value = c.contact.facebook || '';

  document.getElementById('footerDesc').value = c.footer.description || '';
  document.getElementById('footerResponse').value = c.footer.responseNote || '';
  document.getElementById('footerTagline').value = c.footer.tagline || '';
  document.getElementById('footerPricing').value = c.footer.pricingNote || '';

  renderWhy(c.why);
  renderTeam(c.team);
  renderReviews(c.reviews);
  updatePendingBadge(c.reviews);

  if (window.lucide) lucide.createIcons();
}

function updatePendingBadge(reviews) {
  const pending = reviews.filter(r => !r.approved).length;
  const badge = document.getElementById('pendingBadge');
  if (pending > 0) {
    badge.textContent = pending;
    badge.hidden = false;
  } else {
    badge.hidden = true;
  }
}

// ---------- Why cards ----------
function renderWhy(why) {
  const list = document.getElementById('whyList');
  list.innerHTML = '';
  why.forEach(card => {
    const tpl = document.getElementById('whyCardTpl').content.cloneNode(true);
    tpl.querySelector('.why-icon').value = card.icon || '';
    tpl.querySelector('.why-title').value = card.title || '';
    tpl.querySelector('.why-desc').value = card.desc || '';
    list.appendChild(tpl);
  });
}

// ---------- Team ----------
function renderTeam(team) {
  const list = document.getElementById('teamList');
  list.innerHTML = '';
  team.forEach(member => {
    const node = document.getElementById('teamCardTpl').content.cloneNode(true);
    const root = node.querySelector('.edit-card');
    root.dataset.id = member.id;
    node.querySelector('.team-name').value = member.name || '';
    node.querySelector('.team-role').value = member.role || '';
    node.querySelector('.team-gender').value = member.gender || 'male';
    node.querySelector('.team-bio').value = member.bio || '';
    node.querySelector('.team-save').addEventListener('click', () => saveTeamMember(root));
    node.querySelector('.team-delete').addEventListener('click', () => deleteTeamMember(member.id));
    list.appendChild(node);
  });
  if (window.lucide) lucide.createIcons();
}

async function saveTeamMember(card) {
  const id = card.dataset.id;
  const payload = {
    name: card.querySelector('.team-name').value.trim(),
    role: card.querySelector('.team-role').value.trim(),
    gender: card.querySelector('.team-gender').value,
    bio: card.querySelector('.team-bio').value.trim()
  };
  try {
    if (id) {
      await api(`/admin/api/team/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      const data = await api('/admin/api/team', { method: 'POST', body: JSON.stringify(payload) });
      card.dataset.id = data.member.id;
    }
    showToast('Team member saved.');
  } catch (err) {
    showToast(err.message, true);
  }
}

async function deleteTeamMember(id) {
  if (!id) return;
  if (!confirm('Remove this team member from the site?')) return;
  try {
    await api(`/admin/api/team/${id}`, { method: 'DELETE' });
    await loadContent();
    showToast('Team member removed.');
  } catch (err) {
    showToast(err.message, true);
  }
}

document.getElementById('addTeamBtn').addEventListener('click', () => {
  const list = document.getElementById('teamList');
  const node = document.getElementById('teamCardTpl').content.cloneNode(true);
  const root = node.querySelector('.edit-card');
  node.querySelector('.team-save').addEventListener('click', () => saveTeamMember(root));
  node.querySelector('.team-delete').addEventListener('click', () => {
    if (root.dataset.id) deleteTeamMember(root.dataset.id);
    else root.remove();
  });
  list.appendChild(node);
  if (window.lucide) lucide.createIcons();
});

// ---------- Reviews ----------
function renderReviews(reviews) {
  const list = document.getElementById('reviewsList');
  list.innerHTML = '';
  reviews.forEach(review => {
    const node = document.getElementById('reviewCardTpl').content.cloneNode(true);
    const root = node.querySelector('.edit-card');
    root.dataset.id = review.id;
    node.querySelector('.review-status').textContent = review.approved ? 'Approved' : 'Pending approval';
    node.querySelector('.review-status').classList.add(review.approved ? 'approved' : 'pending');
    node.querySelector('.review-date').textContent = new Date(review.createdAt).toLocaleDateString();
    node.querySelector('.review-name').value = review.name || '';
    node.querySelector('.review-role').value = review.role || '';
    node.querySelector('.review-rating').value = review.rating || 5;
    node.querySelector('.review-text').value = review.text || '';
    node.querySelector('.review-approve').addEventListener('click', () => saveReview(root));
    node.querySelector('.review-delete').addEventListener('click', () => deleteReview(review.id));
    list.appendChild(node);
  });
  if (window.lucide) lucide.createIcons();
}

async function saveReview(card) {
  const id = card.dataset.id;
  const payload = {
    name: card.querySelector('.review-name').value.trim(),
    role: card.querySelector('.review-role').value.trim(),
    rating: Number(card.querySelector('.review-rating').value) || 5,
    text: card.querySelector('.review-text').value.trim(),
    approved: true
  };
  try {
    if (id) {
      await api(`/admin/api/reviews/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await api('/admin/api/reviews', { method: 'POST', body: JSON.stringify(payload) });
    }
    await loadContent();
    showToast('Review saved and live on the site.');
  } catch (err) {
    showToast(err.message, true);
  }
}

async function deleteReview(id) {
  if (!id) return;
  if (!confirm('Delete this review?')) return;
  try {
    await api(`/admin/api/reviews/${id}`, { method: 'DELETE' });
    await loadContent();
    showToast('Review deleted.');
  } catch (err) {
    showToast(err.message, true);
  }
}

document.getElementById('addReviewBtn').addEventListener('click', () => {
  const list = document.getElementById('reviewsList');
  const node = document.getElementById('reviewCardTpl').content.cloneNode(true);
  const root = node.querySelector('.edit-card');
  node.querySelector('.review-status').textContent = 'New';
  node.querySelector('.review-date').textContent = '';
  node.querySelector('.review-rating').value = 5;
  node.querySelector('.review-approve').addEventListener('click', () => saveReview(root));
  node.querySelector('.review-delete').addEventListener('click', () => root.remove());
  list.prepend(node);
  if (window.lucide) lucide.createIcons();
});

// ---------- Simple field saves ----------
document.querySelectorAll('.save-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    const section = btn.dataset.save;
    try {
      if (section === 'hero') {
        await api('/admin/api/hero', {
          method: 'PUT',
          body: JSON.stringify({
            badge: document.getElementById('heroBadge').value,
            headlinePrefix: document.getElementById('heroPrefix').value,
            headlineAccent: document.getElementById('heroAccent').value,
            sub: document.getElementById('heroSub').value
          })
        });
      } else if (section === 'contact') {
        await api('/admin/api/contact', {
          method: 'PUT',
          body: JSON.stringify({
            email: document.getElementById('contactEmail').value,
            phone: document.getElementById('contactPhone').value,
            whatsapp: document.getElementById('contactWhatsapp').value.replace(/\D/g, ''),
            facebook: document.getElementById('contactFacebook').value
          })
        });
      } else if (section === 'footer') {
        await api('/admin/api/footer', {
          method: 'PUT',
          body: JSON.stringify({
            description: document.getElementById('footerDesc').value,
            responseNote: document.getElementById('footerResponse').value,
            tagline: document.getElementById('footerTagline').value,
            pricingNote: document.getElementById('footerPricing').value
          })
        });
      } else if (section === 'why') {
        const cards = Array.from(document.querySelectorAll('#whyList .edit-card')).map(card => ({
          icon: card.querySelector('.why-icon').value.trim(),
          title: card.querySelector('.why-title').value.trim(),
          desc: card.querySelector('.why-desc').value.trim()
        }));
        await api('/admin/api/why', { method: 'PUT', body: JSON.stringify(cards) });
      }
      showToast('Saved. Changes are live on the site now.');
    } catch (err) {
      showToast(err.message, true);
    }
  });
});

// ---------- Password change ----------
document.getElementById('changePwBtn').addEventListener('click', async () => {
  const pwError = document.getElementById('pwError');
  pwError.hidden = true;
  const currentPassword = document.getElementById('curPassword').value;
  const newPassword = document.getElementById('newPassword').value;
  try {
    await api('/admin/api/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    });
    document.getElementById('curPassword').value = '';
    document.getElementById('newPassword').value = '';
    showToast('Password updated.');
  } catch (err) {
    pwError.textContent = err.message;
    pwError.hidden = false;
  }
});

checkSession();

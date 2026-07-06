const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');

const ROOT_DIR = path.join(__dirname, '..');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const PORT = process.env.PORT || 4000;

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const SEED_CONTENT_FILE = path.join(__dirname, 'data', 'content.json');
if (!fs.existsSync(CONTENT_FILE) && fs.existsSync(SEED_CONTENT_FILE)) {
  fs.copyFileSync(SEED_CONTENT_FILE, CONTENT_FILE);
}

if (!fs.existsSync(ADMIN_FILE)) {
  const generatedPassword = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64').replace(/[+/=]/g, '');
  const admin = {
    username: process.env.ADMIN_USERNAME || 'admin',
    passwordHash: bcrypt.hashSync(generatedPassword, 10)
  };
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(admin, null, 2), 'utf-8');
  console.log('================================================');
  console.log('First run: generated admin login for /admin');
  console.log('Username:', admin.username);
  console.log('Password:', generatedPassword);
  console.log('Save this now — it will not be shown again. Change it under Admin > Account after logging in.');
  console.log('================================================');
}

const app = express();
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 8 }
}));

function readJSON(file) {
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
}
function readContent() { return readJSON(CONTENT_FILE); }
function writeContent(data) { writeJSON(CONTENT_FILE, data); }
function readAdmin() { return readJSON(ADMIN_FILE); }

function requireAuth(req, res, next) {
  if (req.session && req.session.isAdmin) return next();
  return res.status(401).json({ error: 'Not authenticated' });
}

function publicContent() {
  const c = readContent();
  return {
    hero: c.hero,
    contact: c.contact,
    why: c.why,
    team: c.team,
    footer: c.footer,
    reviews: c.reviews.filter(r => r.approved)
  };
}

function newId(prefix) {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ---------- Public API ----------
app.get('/api/content', (req, res) => {
  res.json(publicContent());
});

app.post('/api/reviews', (req, res) => {
  const { name, role, rating, text } = req.body || {};
  if (!name || typeof name !== 'string' || !text || typeof text !== 'string') {
    return res.status(400).json({ error: 'Name and review text are required.' });
  }
  const safeName = name.trim().slice(0, 60);
  const safeRole = (role || '').toString().trim().slice(0, 60);
  const safeText = text.trim().slice(0, 500);
  let safeRating = Number(rating);
  if (!Number.isFinite(safeRating) || safeRating < 1 || safeRating > 5) safeRating = 5;
  if (!safeName || !safeText) {
    return res.status(400).json({ error: 'Name and review text are required.' });
  }

  const content = readContent();
  const entry = {
    id: newId('r'),
    name: safeName,
    role: safeRole,
    rating: Math.round(safeRating),
    text: safeText,
    approved: false,
    source: 'visitor',
    createdAt: new Date().toISOString()
  };
  content.reviews.unshift(entry);
  writeContent(content);
  res.json({ ok: true, message: 'Thanks! Your review has been submitted and will appear once approved.' });
});

// ---------- Admin auth ----------
app.post('/admin/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const admin = readAdmin();
  if (username !== admin.username || !password || !bcrypt.compareSync(password, admin.passwordHash)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  req.session.isAdmin = true;
  req.session.username = username;
  res.json({ ok: true });
});

app.post('/admin/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/admin/api/session', (req, res) => {
  res.json({ authenticated: !!(req.session && req.session.isAdmin) });
});

app.post('/admin/api/change-password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const admin = readAdmin();
  if (!currentPassword || !bcrypt.compareSync(currentPassword, admin.passwordHash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }
  admin.passwordHash = bcrypt.hashSync(newPassword, 10);
  writeJSON(ADMIN_FILE, admin);
  res.json({ ok: true });
});

// ---------- Admin content management ----------
app.get('/admin/api/content', requireAuth, (req, res) => {
  res.json(readContent());
});

app.put('/admin/api/hero', requireAuth, (req, res) => {
  const content = readContent();
  content.hero = { ...content.hero, ...req.body };
  writeContent(content);
  res.json({ ok: true, hero: content.hero });
});

app.put('/admin/api/contact', requireAuth, (req, res) => {
  const content = readContent();
  content.contact = { ...content.contact, ...req.body };
  writeContent(content);
  res.json({ ok: true, contact: content.contact });
});

app.put('/admin/api/footer', requireAuth, (req, res) => {
  const content = readContent();
  content.footer = { ...content.footer, ...req.body };
  writeContent(content);
  res.json({ ok: true, footer: content.footer });
});

app.put('/admin/api/why', requireAuth, (req, res) => {
  if (!Array.isArray(req.body)) return res.status(400).json({ error: 'Expected an array of 4 cards.' });
  const content = readContent();
  content.why = req.body.slice(0, 4);
  writeContent(content);
  res.json({ ok: true, why: content.why });
});

// Team CRUD
app.post('/admin/api/team', requireAuth, (req, res) => {
  const { name, role, gender, bio } = req.body || {};
  if (!name || !role) return res.status(400).json({ error: 'Name and role are required.' });
  const content = readContent();
  const member = { id: newId('t'), name, role, gender: gender === 'female' ? 'female' : 'male', bio: bio || '' };
  content.team.push(member);
  writeContent(content);
  res.json({ ok: true, member });
});

app.put('/admin/api/team/:id', requireAuth, (req, res) => {
  const content = readContent();
  const idx = content.team.findIndex(m => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Team member not found.' });
  content.team[idx] = { ...content.team[idx], ...req.body, id: content.team[idx].id };
  writeContent(content);
  res.json({ ok: true, member: content.team[idx] });
});

app.delete('/admin/api/team/:id', requireAuth, (req, res) => {
  const content = readContent();
  const before = content.team.length;
  content.team = content.team.filter(m => m.id !== req.params.id);
  if (content.team.length === before) return res.status(404).json({ error: 'Team member not found.' });
  writeContent(content);
  res.json({ ok: true });
});

// Reviews CRUD + moderation
app.get('/admin/api/reviews', requireAuth, (req, res) => {
  const content = readContent();
  res.json(content.reviews);
});

app.post('/admin/api/reviews', requireAuth, (req, res) => {
  const { name, role, rating, text, approved } = req.body || {};
  if (!name || !text) return res.status(400).json({ error: 'Name and review text are required.' });
  const content = readContent();
  const entry = {
    id: newId('r'),
    name, role: role || '',
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    text,
    approved: approved !== false,
    source: 'admin',
    createdAt: new Date().toISOString()
  };
  content.reviews.unshift(entry);
  writeContent(content);
  res.json({ ok: true, review: entry });
});

app.put('/admin/api/reviews/:id', requireAuth, (req, res) => {
  const content = readContent();
  const idx = content.reviews.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Review not found.' });
  content.reviews[idx] = { ...content.reviews[idx], ...req.body, id: content.reviews[idx].id };
  writeContent(content);
  res.json({ ok: true, review: content.reviews[idx] });
});

app.delete('/admin/api/reviews/:id', requireAuth, (req, res) => {
  const content = readContent();
  const before = content.reviews.length;
  content.reviews = content.reviews.filter(r => r.id !== req.params.id);
  if (content.reviews.length === before) return res.status(404).json({ error: 'Review not found.' });
  writeContent(content);
  res.json({ ok: true });
});

// ---------- Static hosting ----------
app.use('/admin', express.static(path.join(__dirname, 'admin')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'admin', 'index.html')));
app.get('/admin/*', (req, res) => res.sendFile(path.join(__dirname, 'admin', 'index.html')));

app.use(express.static(ROOT_DIR));

app.listen(PORT, () => {
  console.log(`XYZ DIGITAL SOLUTION server running at http://localhost:${PORT}`);
  console.log(`Admin dashboard at http://localhost:${PORT}/admin`);
});

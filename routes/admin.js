const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');

function ensureAuth(req, res, next) {
  if (req.session && req.session.isAdmin) return next();
  res.redirect('/admin/login');
}

router.get('/login', (req, res) => {
  res.render('admin/login', { error: null });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM admins WHERE username = ?', [username], (err, admin) => {
    if (err || !admin) return res.render('admin/login', { error: 'Invalid credentials' });
    if (bcrypt.compareSync(password, admin.password)) {
      req.session.isAdmin = true;
      req.session.adminUser = username;
      return res.redirect('/admin');
    }
    res.render('admin/login', { error: 'Invalid credentials' });
  });
});

router.get('/', ensureAuth, (req, res) => {
  db.all('SELECT key, value FROM settings', (err, rows) => {
    const settings = {};
    rows.forEach(r => settings[r.key] = r.value);
    db.all('SELECT * FROM services', (e, services) => {
      db.all('SELECT * FROM team', (e2, team) => {
        db.all('SELECT * FROM contacts ORDER BY created_at DESC', (e3, contacts) => {
          res.render('admin/dashboard', { settings, services, team, contacts });
        });
      });
    });
  });
});

// Settings update
router.post('/settings', ensureAuth, (req, res) => {
  const fields = ['company_name','tagline','description','primary_color','email','phone','address'];
  const updates = [];
  fields.forEach(f => {
    if (req.body[f] !== undefined) {
      updates.push({ key: f, value: req.body[f] });
    }
  });
  updates.forEach(u => {
    db.run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [u.key, u.value]);
  });
  res.redirect('/admin');
});

// Services CRUD
router.post('/services/new', ensureAuth, (req, res) => {
  const { title, description } = req.body;
  db.run('INSERT INTO services (title,description) VALUES (?,?)', [title, description]);
  res.redirect('/admin');
});

router.post('/services/:id/delete', ensureAuth, (req, res) => {
  db.run('DELETE FROM services WHERE id = ?', [req.params.id]);
  res.redirect('/admin');
});

router.post('/services/:id/edit', ensureAuth, (req, res) => {
  const { title, description } = req.body;
  db.run('UPDATE services SET title = ?, description = ? WHERE id = ?', [title, description, req.params.id]);
  res.redirect('/admin');
});

// Team CRUD (basic)
router.post('/team/new', ensureAuth, (req, res) => {
  const { name, role, bio } = req.body;
  db.run('INSERT INTO team (name,role,bio) VALUES (?,?,?)', [name, role, bio]);
  res.redirect('/admin');
});

router.post('/team/:id/delete', ensureAuth, (req, res) => {
  db.run('DELETE FROM team WHERE id = ?', [req.params.id]);
  res.redirect('/admin');
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;

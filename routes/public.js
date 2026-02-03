const express = require('express');
const router = express.Router();
const db = require('../db');

function getSettings(cb) {
  db.all("SELECT key, value FROM settings", (err, rows) => {
    if (err) return cb(err);
    const settings = {};
    rows.forEach(r => settings[r.key] = r.value);
    cb(null, settings);
  });
}

router.get('/', (req, res) => {
  getSettings((err, settings) => {
    if (err) return res.status(500).send('DB error');
    db.all('SELECT * FROM services', (e, services) => {
      db.all('SELECT * FROM team', (e2, team) => {
        res.render('index', { settings, services, team });
      });
    });
  });
});

router.get('/about', (req, res) => {
  getSettings((err, settings) => {
    res.render('about', { settings });
  });
});

router.get('/services', (req, res) => {
  getSettings((err, settings) => {
    db.all('SELECT * FROM services', (err, services) => {
      res.render('services', { settings, services });
    });
  });
});

router.get('/team', (req, res) => {
  getSettings((err, settings) => {
    db.all('SELECT * FROM team', (err, team) => {
      res.render('team', { settings, team });
    });
  });
});

router.get('/contact', (req, res) => {
  getSettings((err, settings) => {
    res.render('contact', { settings, success: null });
  });
});

router.post('/contact', (req, res) => {
  const { name, email, message } = req.body;
  const now = new Date().toISOString();
  db.run('INSERT INTO contacts (name,email,message,created_at) VALUES (?,?,?,?)', [name, email, message, now], (err) => {
    getSettings((e, settings) => {
      res.render('contact', { settings, success: err ? false : true });
    });
  });
});

module.exports = router;

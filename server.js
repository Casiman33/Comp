const express = require('express');
const path = require('path');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const bcrypt = require('bcrypt');
const db = require('./db');
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Use express-ejs-layouts for simple layout support
const expressLayouts = require('express-ejs-layouts');
app.use(expressLayouts);
app.set('layout', 'layout');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  store: new SQLiteStore({ db: 'sessions.sqlite', dir: './data' }),
  // Use SESSION_SECRET from environment in production
  secret: process.env.SESSION_SECRET || 'change_this_secret',
  resave: false,
  saveUninitialized: false,
}));

// Initialize DB and seed defaults
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)`);
  db.run(`CREATE TABLE IF NOT EXISTS services (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, description TEXT)`);
  db.run(`CREATE TABLE IF NOT EXISTS team (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, role TEXT, bio TEXT, photo TEXT)`);
  db.run(`CREATE TABLE IF NOT EXISTS contacts (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT, message TEXT, created_at TEXT)`);
  db.run(`CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password TEXT)`);

  // Seed default settings if missing
  db.get("SELECT value FROM settings WHERE key='company_name'", (err, row) => {
    if (!row) {
      const now = new Date().toISOString();
      db.run("INSERT INTO settings (key,value) VALUES (?,?)", ['company_name', 'PT. Contoh Nusantara']);
      db.run("INSERT INTO settings (key,value) VALUES (?,?)", ['tagline', 'Solusi Teknologi & Layanan Profesional']);
      db.run("INSERT INTO settings (key,value) VALUES (?,?)", ['description', 'Kami menyediakan solusi teknologi untuk membantu bisnis tumbuh.']);
      db.run("INSERT INTO settings (key,value) VALUES (?,?)", ['primary_color', '#0d6efd']);
      db.run("INSERT INTO settings (key,value) VALUES (?,?)", ['email', 'info@contoh.co.id']);
      db.run("INSERT INTO settings (key,value) VALUES (?,?)", ['phone', '+62 812-3456-7890']);
      db.run("INSERT INTO settings (key,value) VALUES (?,?)", ['address', 'Jl. Merdeka No.1, Jakarta, Indonesia']);

      // Default admin
      const defaultPassword = bcrypt.hashSync('admin123', 10);
      db.run("INSERT OR IGNORE INTO admins (username,password) VALUES (?,?)", ['admin', defaultPassword]);

      // Example service and team
      db.run("INSERT INTO services (title,description) VALUES (?,?)", ['Pengembangan Web', 'Solusi web custom untuk bisnis Anda']);
      db.run("INSERT INTO team (name,role,bio) VALUES (?,?,?)", ['Budi Santoso','CEO','Pakar teknologi dengan pengalaman 10+ tahun']);
      console.log('Seeded default settings and admin.');
    }
  });
});

// Routes
app.use('/', publicRoutes);
app.use('/admin', adminRoutes);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

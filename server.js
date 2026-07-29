const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const { promisify } = require('util');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const DB_DIR = process.env.DATA_DIR || __dirname;
const DB_PATH = path.join(DB_DIR, 'inventario.db');

function hashPassword(password) {
  return crypto.createHash('sha256').update(password, 'utf8').digest('hex');
}

async function openDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, '');
  }
  const db = new sqlite3.Database(DB_PATH);
  db.runAsync = promisify(db.run.bind(db));
  db.getAsync = promisify(db.get.bind(db));
  db.allAsync = promisify(db.all.bind(db));
  db.execAsync = promisify(db.exec.bind(db));

  await db.execAsync(`PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  passwordHash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user'
);
CREATE TABLE IF NOT EXISTS computers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  identificador TEXT UNIQUE,
  categoria TEXT NOT NULL,
  marca TEXT,
  modelo TEXT,
  estado TEXT,
  ubicacion TEXT,
  notas TEXT,
  imagen TEXT,
  fechaRegistro TEXT
);
`);

  const admin = await db.getAsync('SELECT id FROM users WHERE username = ?', ['admin']);
  if (!admin) {
    await db.runAsync('INSERT INTO users (username, passwordHash, role) VALUES (?, ?, ?)', [
      'admin',
      hashPassword('admin123'),
      'admin'
    ]);
    console.log('Usuario admin creado con contraseña inicial admin123');
  }

  return db;
}

function createIdentifier(category, id) {
  const map = {
    COMPUTADORAS: 'PC',
    MOUSE: 'MOU',
    ROUTERS: 'ROU',
    IMPRESORAS: 'IMP',
    TECLADOS: 'TEC',
    MONITORES: 'MON'
  };
  const prefix = map[category] || category.substring(0, 3).toUpperCase();
  return `${prefix}-${id}`;
}

function sanitizeItem(item) {
  return {
    id: item.id,
    Identificador: item.identificador,
    Categoria: item.categoria,
    Marca: item.marca || '',
    Modelo: item.modelo || '',
    Estado: item.estado || '',
    Ubicacion: item.ubicacion || '',
    Notas: item.notas || '',
    ImagenPath: item.imagen || '',
    FechaRegistro: item.fechaRegistro || ''
  };
}

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.static(path.join(__dirname)));

app.get('/api/ping', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
    const db = await openDb();
    const user = await db.getAsync('SELECT id, username, passwordHash, role FROM users WHERE username = ?', [username]);
    if (!user) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    if (hashPassword(password) !== user.passwordHash) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    res.json({ id: user.id, username: user.username, role: user.role });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
    const db = await openDb();
    const existing = await db.getAsync('SELECT id FROM users WHERE username = ?', [username]);
    if (existing) return res.status(400).json({ error: 'El usuario ya existe' });
    await db.runAsync('INSERT INTO users (username, passwordHash, role) VALUES (?, ?, ?)', [
      username,
      hashPassword(password),
      'user'
    ]);
    res.json({ message: 'Usuario creado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/items', async (req, res) => {
  try {
    const category = req.query.category || '';
    const db = await openDb();
    const items = await db.allAsync(category
      ? 'SELECT * FROM computers WHERE categoria = ? ORDER BY id ASC'
      : 'SELECT * FROM computers ORDER BY id ASC',
      category ? [category] : []);
    res.json(items.map(sanitizeItem));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/items/:id', async (req, res) => {
  try {
    const db = await openDb();
    const item = await db.getAsync('SELECT * FROM computers WHERE id = ?', [req.params.id]);
    if (!item) return res.status(404).json({ error: 'Equipo no encontrado' });
    res.json(sanitizeItem(item));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/items', async (req, res) => {
  try {
    const payload = req.body;
    if (!payload.Categoria) return res.status(400).json({ error: 'Categoría requerida' });
    const db = await openDb();
    const result = await db.runAsync(
      'INSERT INTO computers (identificador, categoria, marca, modelo, estado, ubicacion, notas, imagen, fechaRegistro) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        null,
        payload.Categoria,
        payload.Marca || '',
        payload.Modelo || '',
        payload.Estado || '',
        payload.Ubicacion || '',
        payload.Notas || '',
        payload.ImagenPath || '',
        payload.FechaRegistro || new Date().toISOString()
      ]
    );
    const id = result.lastID;
    const identificador = createIdentifier(payload.Categoria, id);
    await db.runAsync('UPDATE computers SET identificador = ? WHERE id = ?', [identificador, id]);
    const item = await db.getAsync('SELECT * FROM computers WHERE id = ?', [id]);
    res.json(sanitizeItem(item));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/items/:id', async (req, res) => {
  try {
    const payload = req.body;
    const db = await openDb();
    const item = await db.getAsync('SELECT * FROM computers WHERE id = ?', [req.params.id]);
    if (!item) return res.status(404).json({ error: 'Equipo no encontrado' });

    const updated = {
      categoria: payload.Categoria || item.categoria,
      marca: payload.Marca !== undefined ? payload.Marca : item.marca,
      modelo: payload.Modelo !== undefined ? payload.Modelo : item.modelo,
      estado: payload.Estado !== undefined ? payload.Estado : item.estado,
      ubicacion: payload.Ubicacion !== undefined ? payload.Ubicacion : item.ubicacion,
      notas: payload.Notas !== undefined ? payload.Notas : item.notas,
      imagen: payload.ImagenPath !== undefined ? payload.ImagenPath : item.imagen,
      fechaRegistro: item.fechaRegistro
    };

    await db.runAsync(
      'UPDATE computers SET categoria = ?, marca = ?, modelo = ?, estado = ?, ubicacion = ?, notas = ?, imagen = ? WHERE id = ?',
      [updated.categoria, updated.marca, updated.modelo, updated.estado, updated.ubicacion, updated.notas, updated.imagen, req.params.id]
    );

    const fresh = await db.getAsync('SELECT * FROM computers WHERE id = ?', [req.params.id]);
    res.json(sanitizeItem(fresh));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/items/:id', async (req, res) => {
  try {
    const db = await openDb();
    await db.runAsync('DELETE FROM computers WHERE id = ?', [req.params.id]);
    res.json({ message: 'Equipo eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/dashboard', async (req, res) => {
  try {
    const db = await openDb();
    const categories = ['COMPUTADORAS', 'MOUSE', 'ROUTERS', 'IMPRESORAS', 'TECLADOS', 'MONITORES'];
    const counts = {};
    for (const cat of categories) {
      const row = await db.getAsync('SELECT COUNT(*) AS count FROM computers WHERE categoria = ?', [cat]);
      counts[cat] = row.count;
    }
    res.json(counts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



app.listen(PORT, HOST, () => {
  console.log(`Servidor iniciado en http://${HOST}:${PORT}`);
});

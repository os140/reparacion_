-- Base de datos SQLite para Inventario de Equipos Escolares
-- Crea las tablas y el usuario admin inicial.

PRAGMA foreign_keys = ON;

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

INSERT OR IGNORE INTO users (username, passwordHash, role)
VALUES ('admin', 'ef92b778bafe771e89245b89ecbc4cc4f9bd8d0f81ba7b7cdf5f2a92d3e0b6f0', 'admin');

-- Nota: la contraseña del admin es admin123 (hash SHA-256)

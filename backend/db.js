const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database connection
const dbPath = path.join(__dirname, 'documents.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Initialize database schema
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      filepath TEXT NOT NULL,
      filesize INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating table:', err.message);
    } else {
      console.log('Documents table ready');
    }
  });
});

// Database operations
const dbOperations = {
  // Insert new document
  insertDocument: (filename, filepath, filesize) => {
    return new Promise((resolve, reject) => {
      const sql = 'INSERT INTO documents (filename, filepath, filesize) VALUES (?, ?, ?)';
      db.run(sql, [filename, filepath, filesize], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID });
        }
      });
    });
  },

  // Get all documents
  getAllDocuments: () => {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM documents ORDER BY created_at DESC';
      db.all(sql, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // Get document by ID
  getDocumentById: (id) => {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM documents WHERE id = ?';
      db.get(sql, [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  // Delete document
  deleteDocument: (id) => {
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM documents WHERE id = ?';
      db.run(sql, [id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ changes: this.changes });
        }
      });
    });
  }
};

module.exports = { db, dbOperations };
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Initialize SQLite DB
const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS workspaces (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS files (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT,
      language_id TEXT NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
    )
  `);
});

// Sync endpoint: Save state
app.post('/api/sync', (req, res) => {
  const { workspaces, files } = req.body;
  
  db.serialize(() => {
    db.run('BEGIN TRANSACTION');
    
    db.run('DELETE FROM files');
    db.run('DELETE FROM workspaces');
    
    const stmtWorkspace = db.prepare('INSERT INTO workspaces (id, name) VALUES (?, ?)');
    for (const wsId in workspaces) {
      stmtWorkspace.run(workspaces[wsId].id, workspaces[wsId].name);
    }
    stmtWorkspace.finalize();
    
    const stmtFile = db.prepare('INSERT INTO files (id, workspace_id, title, content, language_id, updated_at) VALUES (?, ?, ?, ?, ?, ?)');
    for (const fileId in files) {
      const file = files[fileId];
      let wsId = 'default';
      for (const w in workspaces) {
        if (workspaces[w].fileIds.includes(fileId)) {
          wsId = workspaces[w].id;
          break;
        }
      }
      stmtFile.run(file.id, wsId, file.title, file.content, file.language_id, file.updatedAt);
    }
    stmtFile.finalize();
    
    db.run('COMMIT', (err) => {
      if (err) {
        res.status(500).json({ success: false, error: err.message });
      } else {
        res.json({ success: true, message: 'Sync successful' });
      }
    });
  });
});

// Sync endpoint: Load state
app.get('/api/sync', (req, res) => {
  const state = { workspaces: {}, files: {} };
  
  db.all('SELECT * FROM workspaces', [], (err, wsRows) => {
    if (err) return res.status(500).json({ error: err.message });
    
    wsRows.forEach(ws => {
      state.workspaces[ws.id] = { id: ws.id, name: ws.name, fileIds: [] };
    });
    
    db.all('SELECT * FROM files', [], (err, fileRows) => {
      if (err) return res.status(500).json({ error: err.message });
      
      fileRows.forEach(f => {
        state.files[f.id] = {
          id: f.id,
          title: f.title,
          content: f.content,
          language_id: f.language_id,
          updatedAt: f.updated_at
        };
        if (state.workspaces[f.workspace_id]) {
          state.workspaces[f.workspace_id].fileIds.push(f.id);
        }
      });
      
      res.json(state);
    });
  });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

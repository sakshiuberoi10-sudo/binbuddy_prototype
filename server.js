import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');

// Serve static assets from public/ (including favicon.ico and any static .json files)
if (fs.existsSync(PUBLIC_DIR)) {
  app.use(
    express.static(PUBLIC_DIR, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.json')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
        }
      },
    })
  );
}

// Serve binbuddy_trained_model.json explicitly from root or public/ with proper JSON headers
app.get('/binbuddy_trained_model.json', (_req, res) => {
  const candidates = [
    path.join(__dirname, 'binbuddy_trained_model.json'),
    path.join(PUBLIC_DIR, 'binbuddy_trained_model.json'),
  ];
  const modelPath = candidates.find((p) => fs.existsSync(p));
  if (!modelPath) {
    res.status(404).json({ error: 'No local trained model file found.' });
    return;
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(modelPath);
});

app.get('/favicon.ico', (_req, res) => {
  const candidates = [
    path.join(PUBLIC_DIR, 'favicon.ico'),
    path.join(__dirname, 'favicon.ico'),
  ];
  const iconPath = candidates.find((p) => fs.existsSync(p));
  if (!iconPath) {
    res.status(204).end();
    return;
  }
  res.sendFile(iconPath);
});

// Return a clean 404 JSON for missing .json requests instead of falling back to HTML
app.get('/*.json', (_req, res) => {
  res.status(404).json({ error: 'JSON file not found.' });
});

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/index.html', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`BinBuddy server running at http://${HOST}:${PORT}`);
});

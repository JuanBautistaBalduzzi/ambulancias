import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 8080;
const BACKEND_URL = process.env.BACKEND_URL || 'http://ambulancias-back.railway.internal:8080';
const DIST_DIR = path.join(__dirname, 'dist');

const app = express();

console.log(`Starting proxy → ${BACKEND_URL}`);

app.use('/api/realtime', createProxyMiddleware({
  target: BACKEND_URL + '/api',
  changeOrigin: true,
  selfHandleResponse: false,
  headers: { Connection: 'keep-alive' },
  onProxyReq: (proxyReq) => {
    proxyReq.setHeader('X-Forwarded-Proto', 'https');
  },
}));

app.use('/api', createProxyMiddleware({
  target: BACKEND_URL + '/api',
  changeOrigin: true,
  onProxyReq: (proxyReq) => {
    proxyReq.setHeader('X-Forwarded-Proto', 'https');
  },
}));

app.use(express.static(DIST_DIR));

app.use((req, res) => {
  res.sendFile(path.join(DIST_DIR, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server on :${PORT} → backend ${BACKEND_URL}`);
});
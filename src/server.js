const express = require('express');
const multer = require('multer');
const qrcode = require('qrcode');
const path = require('path');
const fs = require('fs');
const os = require('os');

const { resolveDestPath } = require('./storage');
const { listFiles } = require('./listing');

const PORT = process.env.PORT || 3000;
const FILES_DIR = path.join(__dirname, '..', 'files');
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

// Ensure files/ exists and is writable
function ensureFilesDir() {
  fs.mkdirSync(FILES_DIR, { recursive: true });
  fs.accessSync(FILES_DIR, fs.constants.W_OK);
}

function getTodayDirName() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Detect the first non-loopback IPv4 LAN address
function getLanIP() {
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const iface of ifaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

// Multer: use disk storage so we can resolve conflicts before writing
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dayDir = path.join(FILES_DIR, getTodayDirName());
    fs.mkdirSync(dayDir, { recursive: true });
    cb(null, dayDir);
  },
  filename: (req, file, cb) => {
    const dayDir = path.join(FILES_DIR, getTodayDirName());
    const dest = resolveDestPath(dayDir, file.originalname);
    cb(null, path.basename(dest));
  },
});
const upload = multer({ storage });

const app = express();

app.use(express.static(PUBLIC_DIR));

// LAN URL and QR code data
app.get('/api/info', async (req, res) => {
  const ip = getLanIP();
  const url = `http://${ip}:${PORT}`;
  try {
    const qrDataUrl = await qrcode.toDataURL(url, { width: 200 });
    res.json({ url, qrDataUrl });
  } catch (err) {
    res.json({ url, qrDataUrl: null });
  }
});

// File listing
app.get('/api/files', (req, res) => {
  const ip = getLanIP();
  const baseUrl = `http://${ip}:${PORT}`;
  try {
    res.json(listFiles(FILES_DIR, baseUrl));
  } catch (err) {
    res.status(500).json({ error: '无法读取文件列表' });
  }
});

// Upload endpoint
app.post('/upload', upload.array('files'), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: '未收到任何文件' });
  }
  res.json({
    uploaded: req.files.map(f => path.relative(FILES_DIR, f.path).split(path.sep).join('/')),
  });
});

// Static file download
app.use('/files', express.static(FILES_DIR));

// Start
try {
  ensureFilesDir();
} catch (err) {
  console.error('启动失败：files/ 目录不可用', err.message);
  process.exit(1);
}

const server = app.listen(PORT, '0.0.0.0', async () => {
  const ip = getLanIP();
  const url = `http://${ip}:${PORT}`;
  console.log(`\n✅ file-server 已启动`);
  console.log(`   本机访问: http://localhost:${PORT}`);
  console.log(`   局域网:   ${url}`);
  try {
    const qr = await qrcode.toString(url, { type: 'terminal', small: true });
    console.log('\n用手机扫描下面的二维码：\n');
    console.log(qr);
  } catch (_) {}
});

server.on('error', err => {
  if (err.code === 'EADDRINUSE') {
    console.error(`端口 ${PORT} 已被占用，请换一个端口再试。`);
  } else {
    console.error('服务器错误：', err.message);
  }
  process.exit(1);
});

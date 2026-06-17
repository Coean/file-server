# file-server Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local LAN file upload server with a responsive web page, batch file upload, simple file list, and QR code for easy phone access.

**Architecture:** Single Express app — `src/server.js` bootstraps everything, `src/storage.js` handles duplicate-safe saves, `src/listing.js` reads the files directory. Frontend is one plain HTML file with vanilla JS.

**Tech Stack:** Node.js, Express, Multer, `qrcode`, `os` (stdlib for LAN IP)

---

### Task 1: Scaffold project

**Files:**
- Create: `package.json`
- Create: `src/server.js` (stub)
- Create: `src/storage.js` (stub)
- Create: `src/listing.js` (stub)
- Create: `public/index.html` (stub)
- Create: `files/.gitkeep`
- Create: `.gitignore`
- Create: `README.md`

- [ ] Create all files and run `npm install`

---

### Task 2: Implement `src/storage.js`

- [ ] Export `resolveDestPath(filesDir, originalName)` — returns a non-conflicting absolute path by appending `-1`, `-2`, … before the extension if needed

---

### Task 3: Implement `src/listing.js`

- [ ] Export `listFiles(filesDir, baseUrl)` — returns `[{ name, url, size }]` sorted by name

---

### Task 4: Implement `src/server.js`

- [ ] Detect LAN IP with `os.networkInterfaces()`
- [ ] Generate QR code data URL for the LAN address
- [ ] `GET /` — serve `public/index.html`
- [ ] `GET /api/info` — return `{ url, qrDataUrl }`
- [ ] `GET /api/files` — return file listing
- [ ] `POST /upload` — multer upload, save with `resolveDestPath`, return `{ uploaded: [...names] }`
- [ ] `GET /files/:filename` — static serve from `files/`
- [ ] Create `files/` if missing; fail fast on bind error or unwritable dir

---

### Task 5: Implement `public/index.html`

- [ ] Mobile-friendly responsive layout
- [ ] Fetch `/api/info` and render LAN URL + QR code image
- [ ] Multi-file picker (`<input multiple>`) + drag-and-drop zone
- [ ] Upload via `fetch POST /upload` (FormData), show progress/result
- [ ] Fetch `/api/files` and render file list with download links
- [ ] Refresh list after each upload

---

### Task 6: Manual smoke-test

- [ ] `npm start` — confirm startup message with URL and QR
- [ ] Open URL in browser, upload a file, verify it appears in `files/` and file list
- [ ] Upload a duplicate-named file, verify it is renamed rather than overwritten

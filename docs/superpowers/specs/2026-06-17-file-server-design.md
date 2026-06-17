# file-server Design Spec

**Goal:** Build a small local Node.js HTTP server that lets a phone or computer open one page, batch upload photos/files, and save them into a local `files/` directory.

**Architecture:** A single Express app serves a responsive upload page, a multipart upload endpoint, and a simple file list endpoint. The page shows the local LAN URL and a QR code so a phone can open it quickly. Uploaded files are stored directly in `files/` at the project root, with duplicate names automatically renamed instead of overwritten.

**Tech Stack:** Node.js, Express, Multer, QR code generation, plain HTML/CSS/vanilla JS.

---

## Scope

- Responsive web page for phone and desktop use
- Multiple file selection from the browser file picker
- Upload photos and arbitrary local files
- Save uploads into `files/`
- Show a simple list of uploaded files with download links
- Display local access URL and QR code on startup/page load

## Out of Scope

- User accounts or password login
- File deletion, rename, or bulk management
- Cloud sync or external storage
- Folder upload support
- Image editing or preview tooling

## File Structure

- `package.json` — project metadata and scripts
- `src/server.js` — Express app, routes, startup, LAN URL detection
- `src/storage.js` — file save path handling and duplicate-name resolution
- `src/listing.js` — read `files/` and produce a file list
- `public/index.html` — upload page markup and client-side JS
- `files/` — uploaded content
- `README.md` — local run instructions

## Behavior

### Upload page

- Single-page layout that works on mobile and desktop
- `multiple` file picker for batch uploads
- Shows current local URL and QR code
- Shows a simple list of files already uploaded
- Refreshes the list after successful upload

### Upload handling

- Accept multipart form uploads
- Save each file directly into `files/`
- If a file name already exists, append a numeric suffix before the extension
- Reject empty uploads with a clear message

### File list

- Read the contents of `files/`
- Return file names and download URLs
- Keep it simple: no pagination, no search, no delete actions

## Error Handling

- Create `files/` on startup if it does not exist
- Fail fast if the port cannot be bound or the directory is not writable
- Return readable JSON or text errors for upload failures
- Surface client-side upload errors in the page instead of silently ignoring them

## Manual Verification

- Start the server
- Open the page from desktop and phone on the same LAN
- Select multiple files and upload them
- Confirm files appear under `files/`
- Confirm the file list updates and download links work


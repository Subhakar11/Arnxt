ARNXT 

Full project README with setup, file structure, usage, troubleshooting, and deployment guidance for the MERN + Three.js sample project (frontend using Vite + React, backend using Express + MongoDB).

Table of contents

Project overview

Features

File / directory structure

Prerequisites

Environment variables

Installation & local development

Backend

Frontend

Seeding data

API reference (basic)

How 3D models are loaded

Adding / updating models & images

Production build & deployment notes

Troubleshooting — common issues & fixes

Backup & delete operations

Testing

Security & best practices

Contributing

Useful links / references

License

Project overview

This repository contains a MERN-style demo showing integration of 3D product models into a React app.
Main pieces:

Backend: Node + Express API using MongoDB (products collection).

Frontend: Vite + React gallery and product viewer. Viewer uses Three.js (GLTFLoader, OrbitControls) to show .glb / .gltf models.

Static models and thumbnails are loaded from frontend/public/ during development to avoid CORS issues.

Use it for learning, demos, or as a starting point for a 3D product catalog / configurator.

Features

Product listing (gallery) from backend API.

Product detail page with Three.js model viewer.

Seed script to populate example products.

Diagnostics in viewer to detect HTML responses, DNS issues, and file-type mismatches.

Local-first workflow: store models/images in frontend/public/ for easy development.

File & directory structure
project-root/
├─ backend/
│  ├─ package.json
│  ├─ .env.example
│  ├─ server.js
│  ├─ config/db.js
│  ├─ models/Product.js
│  ├─ routes/products.js
│  ├─ seed/seed.js
│  └─ README.md
├─ frontend/
│  ├─ package.json
│  ├─ vite.config.js
│  ├─ index.html
│  ├─ public/
│  │  ├─ models/       <-- .glb/.gltf files (sample.glb)
│  │  └─ images/       <-- optional thumbnails (svg/png)
│  └─ src/
│     ├─ main.jsx
│     ├─ App.jsx
│     ├─ index.css
│     ├─ api/api.js
│     └─ pages/
│        ├─ ProductGallery.jsx
│        └─ ProductViewer.jsx
└─ .gitignore

Prerequisites

Node.js (v18+ recommended) and npm (or yarn/pnpm)

MongoDB (local mongod or MongoDB Atlas)

Optional: curl, mongosh, mongoexport, mongodump for admin tasks

Environment variables

Create .env from .env.example in backend/.

backend/.env

PORT=5000
MONGO_URI=mongodb://localhost:27017/arnxtdb


frontend/.env (optional)

VITE_API_BASE=http://localhost:5000


Do not commit real secrets. Keep .env.example in repo and add .env to .gitignore.

Installation & local development
Backend
cd backend
npm install
# copy .env.example -> .env and set MONGO_URI if needed
npm run seed       # optional: inserts sample products
npm run dev        # or npm start


Default backend URL: http://localhost:5000

Frontend
cd frontend
npm install
npm run dev


Vite default: http://localhost:5173

Open http://localhost:5173.

Seeding data

Seed script backend/seed/seed.js inserts example products with modelUrl set to /models/sample.glb by default.

Run:

cd backend
npm run seed


Verify inserted docs in MongoDB:

use arnxtdb
db.products.find().pretty()

API reference (basic)

Base: http://localhost:5000/api

GET /api/products — list products

GET /api/products/:id — product details

(You may optionally add DELETE or other endpoints as needed.)

How 3D models are loaded

Place .glb or .gltf files in frontend/public/models/. Files in public/ are available at /models/<filename>.

Use relative paths in your DB modelUrl (e.g. /models/sample.glb) to avoid cross-host issues.

Viewer flow:

Resolve modelUrl → if starts with / it becomes window.location.origin + modelUrl.

Fetch the file to inspect first bytes: detect GLB (binary starts with "glTF") or GLTF JSON (text).

If GLB → parse with GLTFLoader.parse(ArrayBuffer, basePath, onLoad). If GLTF JSON → parse JSON text via loader.

If the fetch returns text/html (index.html or error page), the viewer reports an error — this usually means the model file is missing or modelUrl is wrong.

Adding / updating models & images

Add model: put yourModel.glb into frontend/public/models/.

Update DB:

db.products.updateOne({ name: "Product X" }, { $set: { modelUrl: "/models/yourModel.glb" } })


Thumbnails: put images under frontend/public/images/ and use /images/.. in DB to avoid external DNS/CORS issues.

For production, consider hosting models on S3/Cloud and storing absolute URLs (with proper CORS headers), or use Git LFS for large assets.

Production build & deployment notes
Frontend build
cd frontend
npm run build
# outputs frontend/dist/


public/ contents get copied into dist/ (including /models and /images).

Serve frontend from backend (example)

In backend/server.js (after building frontend):

const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// API routes above...

// fallback to index.html for SPA
app.get('*', (req,res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist', 'index.html'));
});


Ensure dist/models/* exists after build if you served models from public/.

Deployment options

Frontend: Vercel, Netlify, S3 + CloudFront, GitHub Pages

Backend: Render, Heroku, DigitalOcean, AWS, Docker containers

DB: MongoDB Atlas (recommended for production)

Troubleshooting — common issues & fixes
net::ERR_NAME_NOT_RESOLVED for images

Browser can't resolve domain (DNS issue). Quick fixes:

Use local images in public/images/ and DB paths like /images/....

Check internet, VPN, hosts file, or switch DNS to 8.8.8.8 temporarily.

Try the image URL directly in the browser.

Unexpected token '<' or THREE.GLTFLoader: JSON content not found.

Cause: server returned HTML (index.html or error page) instead of GLB/GLTF.

Fix:

Ensure file exists at frontend/public/models/<file> and restart Vite.

Use modelUrl: "/models/sample.glb" so the browser requests the frontend origin.

Test http://localhost:5173/models/sample.glb directly — should return binary.

React Router future flag warnings

Non-fatal. To silence, opt-in:

<BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
  <App />
</BrowserRouter>

CORS errors when loading models from another host

If models are on another domain, that host must send correct CORS headers. Prefer same-origin during development.

Backup & delete operations
Backup
mongodump --db=arnxtdb --out=./mongodump-backup
# export products collection
mongoexport --db=arnxtdb --collection=products --out=./products-export.json

Delete all products (careful)

In mongosh:

use arnxtdb
db.products.deleteMany({})

Drop DB (destructive)
use arnxtdb
db.dropDatabase()

Testing

Manual:

Start backend and frontend.

Seed DB or insert test products.

Open frontend, verify gallery and 3D viewer load.

Use DevTools Network tab to confirm /models/*.glb returns 200 and proper content-type.

Automated: add Jest/Mocha tests for backend endpoints and React Testing Library for components.

Security & best practices

Do not commit .env or secrets. Keep .env.example with placeholders.

Use HTTPS in production.

Limit DB user privileges (use dedicated user for app).

Use Git LFS or cloud storage for large binary assets (.glb, textures).

Sanitize user input on backend and validate file uploads when adding new models.

Contributing

Fork the repo.

Create a branch: git checkout -b feat/your-feature.

Make changes, add tests if applicable.

Open a PR with a description of changes.

Useful links / references

Three.js GLTFLoader docs

Khronos glTF Sample Models (for test models)

Vite docs

MongoDB docs

(Use official docs for details when modifying loader behavior, model formats, or deployment.)
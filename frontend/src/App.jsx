import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import ProductGallery from './pages/ProductGallery';
import ProductViewer from './pages/ProductViewer';

export default function App() {
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 16 }}>
      <header style={{ marginBottom: 16 }}>
        <Link to="/" style={{ textDecoration: 'none', color: '#111' }}>
          <h1>ARNXT Mini — Product Gallery</h1>
        </Link>
      </header>

      <Routes>
        <Route path="/" element={<ProductGallery />} />
        <Route path="/viewer/:id" element={<ProductViewer />} />
      </Routes>
    </div>
  );
}

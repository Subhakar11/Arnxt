import React, { useEffect, useState } from 'react';
import api from '../api/api';
import { Link } from 'react-router-dom';

export default function ProductGallery() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products')
      .then(res => setProducts(res.data))
      .catch(err => {
        console.error(err);
        alert('Error fetching products');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading products...</p>;
  if (!products.length) return <p>No products found. Seed the DB.</p>;

  return (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
      {products.map(p => (
        <div key={p._id} style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
          <img src={p.image || 'https://via.placeholder.com/400x300?text=No+Image'} alt={p.name} style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 6 }} />
          <h3 style={{ margin: '8px 0 4px' }}>{p.name}</h3>
          <p style={{ margin: 0, color: '#555' }}>{p.category} • ${p.price.toFixed(2)}</p>
          <p style={{ fontSize: 14, color: '#666' }}>{p.description?.slice(0, 100)}</p>
          <Link to={`/viewer/${p._id}`} style={{ display: 'inline-block', marginTop: 8 }}>Open 3D Viewer ➜</Link>
        </div>
      ))}
    </div>
  );
}

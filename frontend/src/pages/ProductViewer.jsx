import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import api from '../api/api';

export default function ProductViewer() {
  const { id } = useParams();
  const mountRef = useRef(null);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // fetch product details
  useEffect(() => {
    setLoading(true);
    setErrorMsg('');
    api.get(`/products/${id}`)
      .then(res => setProduct(res.data))
      .catch(err => {
        console.error(err);
        setErrorMsg('Failed to load product details.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  // three.js scene
  useEffect(() => {
    if (!product) return;
    const container = mountRef.current;
    if (!container) return;

    setErrorMsg('');

    // --- scene setup ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf7f7f7);

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 1.2, 2.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio || 1);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // lights
    const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.2);
    hemi.position.set(0, 1, 0);
    scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xffffff, 0.6);
    dir.position.set(3, 10, 5);
    scene.add(dir);

    // ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    scene.add(ground);

    // controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // loader
    const loader = new GLTFLoader();
    let model = null;

    // compute fullPath
    const modelPath = product.modelUrl || '/models/sample.glb';
    let fullPath = modelPath;
    if (modelPath.startsWith('/')) fullPath = window.location.origin + modelPath;

    // Debug log
    console.log('Attempting to load model from:', fullPath);

    // Helper: handle loaded gltf
    const handleGLTF = (gltf) => {
      model = gltf.scene || gltf.scenes?.[0] || gltf;
      if (!model) {
        setErrorMsg('Model loaded but scene not found in GLTF.');
        return;
      }
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      // center & scale
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x || 1, size.y || 1, size.z || 1);
      const scale = 1.2 / maxDim;
      model.scale.setScalar(scale);

      const center = new THREE.Vector3();
      box.getCenter(center);
      model.position.x += (model.position.x - center.x);
      model.position.y -= box.min.y * scale;

      scene.add(model);
    };

    // Fetch first (so we can detect HTML error pages or DNS issues)
    (async () => {
      try {
        const resp = await fetch(fullPath, { method: 'GET' });
        console.log('Model fetch status:', resp.status, 'content-type:', resp.headers.get('content-type'));

        if (!resp.ok) {
          throw new Error(`Model request failed with status ${resp.status}`);
        }

        const arrBuffer = await resp.arrayBuffer();
        if (!arrBuffer || arrBuffer.byteLength === 0) {
          throw new Error('Empty response for model');
        }

        // Inspect first bytes to detect GLB (magic "glTF") vs text/html
        const head = new Uint8Array(arrBuffer.slice(0, 16));
        const headText = new TextDecoder().decode(head).slice(0, 16);
        console.log('Model first bytes (text-ish):', headText);
        console.log('Model first bytes (hex):', Array.from(head.slice(0,8)).map(b => b.toString(16).padStart(2,'0')).join(' '));

        // If the server returned HTML (starts with '<' or "<!doctype"), bail with useful message
        if (headText.trim().startsWith('<') || /<!doctype/i.test(headText)) {
          throw new Error('Server returned HTML instead of a GLB/GLTF. Check model path or server static assets.');
        }

        // Detect GLB by magic bytes "glTF" (0x67 0x6c 0x54 0x46)
        if (head[0] === 0x67 && head[1] === 0x6c && head[2] === 0x54 && head[3] === 0x46) {
          // It's a binary GLB - parse with ArrayBuffer
          loader.parse(arrBuffer, fullPath.substring(0, fullPath.lastIndexOf('/') + 1), (gltf) => {
            handleGLTF(gltf);
          }, (err) => {
            console.error('GLTFLoader parse (GLB) error:', err);
            setErrorMsg('Failed to parse GLB model. See console for details.');
          });
        } else {
          // Might be a .gltf JSON. Try decode -> parse JSON -> loader.parse(JSONtext, basePath)
          const text = new TextDecoder().decode(arrBuffer);
          try {
            // quick JSON sanity check
            JSON.parse(text);
            loader.parse(text, fullPath.substring(0, fullPath.lastIndexOf('/') + 1), (gltf) => {
              handleGLTF(gltf);
            }, (err) => {
              console.error('GLTFLoader parse (GLTF JSON) error:', err);
              setErrorMsg('Failed to parse GLTF JSON model. See console for details.');
            });
          } catch (jsonErr) {
            console.error('Not GLB and not valid JSON:', jsonErr);
            setErrorMsg('Model is neither a valid GLB nor a glTF JSON. Check the file.');
          }
        }
      } catch (err) {
        console.error('Error loading model:', err);
        setErrorMsg(String(err.message || err));
      }
    })();

    // handle resize
    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    // animation loop
    let rafId;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // cleanup
    return () => {
      window.removeEventListener('resize', onResize);
      controls.dispose();
      // stop animation
      cancelAnimationFrame(rafId);
      // dispose renderer properly
      renderer.dispose();
      try {
        if (model) {
          scene.remove(model);
        }
      } catch (e) { /* ignore */ }
      container.innerHTML = '';
    };
  }, [product]);

  return (
    <div>
      <Link to="/">← Back to Gallery</Link>
      {loading && <p>Loading product...</p>}
      {!loading && !product && <p>Product not found.</p>}
      {!loading && product && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 16, marginTop: 12 }}>
          <div style={{ height: '70vh', border: '1px solid #ddd', borderRadius: 8 }} ref={mountRef} />
          <aside style={{ padding: 12 }}>
            <h2>{product.name}</h2>
            <p><strong>Category:</strong> {product.category}</p>
            <p><strong>Price:</strong> ${product.price?.toFixed(2)}</p>
            <p>{product.description}</p>
            <p style={{ fontSize: 12, color: '#777' }}>Model: {product.modelUrl}</p>
            {errorMsg ? (
              <p style={{ color: 'crimson', marginTop: 12 }}>{errorMsg}</p>
            ) : (
              <p style={{ marginTop: 16, fontSize: 13 }}><em>Use mouse to rotate/zoom/pan (scroll to zoom).</em></p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

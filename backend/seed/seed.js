// Simple seed script to add one product (modelUrl refers to frontend public path)
require('dotenv').config();
const connectDB = require('../config/db');
const Product = require('../models/Product');

const sampleProducts = [
  {
    name: 'Floor Lamp - Modern',
    image: 'https://via.placeholder.com/400x300.png?text=Floor+Lamp',
    category: 'Lighting',
    price: 49.99,
    description: 'A modern floor lamp with wooden base.',
    modelUrl: '/models/sample.glb'
  },
  {
    name: 'Chair - Minimalist',
    image: 'https://via.placeholder.com/400x300.png?text=Chair',
    category: 'Furniture',
    price: 109.99,
    description: 'Comfortable dining chair.',
    modelUrl: '/models/sample.glb'
  }
];

const run = async () => {
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/arnxtdb';
  await connectDB(MONGO_URI);
  try {
    await Product.deleteMany({});
    await Product.insertMany(sampleProducts);
    console.log('Seed complete');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

run();

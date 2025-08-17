require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const productsRoute = require('./routes/products');

const app = express();
app.use(cors());
app.use(express.json());

// Connect DB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/arnxtdb';
connectDB(MONGO_URI);

// API routes
app.use('/api/products', productsRoute);

// Health
app.get('/', (req, res) => res.send('ARNXT Mini API is running'));

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));

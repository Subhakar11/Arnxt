const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String }, // URL to thumbnail
  category: { type: String },
  price: { type: Number, default: 0 },
  description: { type: String },
  modelUrl: { type: String, required: true } // example: "/models/sample.glb"
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);

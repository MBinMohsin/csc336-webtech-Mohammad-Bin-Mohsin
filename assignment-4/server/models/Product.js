const mongoose = require("mongoose");

const specSchema = new mongoose.Schema({
  label: { type: String, required: true },
  value: { type: String, required: true }
}, { _id: false });

const productSchema = new mongoose.Schema({
  productId: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number, required: true },
  discount: { type: String, required: true },
  image: { type: String, required: true },
  alt: { type: String, required: true },
  brand: { type: String, required: true },
  rating: { type: String, required: true },
  reviews: { type: Number, required: true },
  description: { type: String, required: true },
  specs: [specSchema]
});

module.exports = mongoose.model("Product", productSchema);

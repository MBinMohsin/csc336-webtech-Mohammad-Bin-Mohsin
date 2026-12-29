const mongoose = require("mongoose");

const specSchema = new mongoose.Schema({
  label: { type: String, required: true },
  value: { type: String, required: true }
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  brand: { type: String, default: "Daraz Official" },
  category: { type: String, default: "Electronics" },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, min: 0 },
  discount: { type: String, default: "" },
  image: { type: String, required: true },
  description: { type: String, required: true },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  reviews: { type: Number, default: 0, min: 0 },
  stock: { type: Number, default: 10, min: 0 },
  specs: { type: [specSchema], default: [] }
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);

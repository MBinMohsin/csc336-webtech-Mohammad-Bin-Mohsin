const mongoose = require("mongoose");

const specSchema = new mongoose.Schema({
  label: { type: String, required: true },
  value: { type: String, required: true }
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  category: {
    type: String,
    required: true,
    enum: ["Electronics", "Mobiles", "Home & Living", "Fashion"]
  },
  image: { type: String, default: "" },
  description: { type: String, default: "" },
  stock: { type: Number, min: 0, default: 10 },
  brand: { type: String, default: "Daraz Official" },
  originalPrice: { type: Number, min: 0 },
  discount: { type: String, default: "" },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  reviews: { type: Number, default: 0, min: 0 },
  specs: { type: [specSchema], default: [] }
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);

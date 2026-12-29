const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

const MAX_QTY = 3;
const FREE_SHIPPING_THRESHOLD = 5500;

router.get("/", async function (req, res, next) {
  try {
    const products = await Product.find().sort({ createdAt: 1 });
    res.render("index", { products: products });
  } catch (err) {
    next(err);
  }
});

router.get("/products/:id", async function (req, res, next) {
  try {
    const id = req.params.id;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id);
    }

    if (!product) {
      return res.status(404).send("Product not found");
    }

    res.render("product", {
      product: product,
      maxQty: MAX_QTY,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

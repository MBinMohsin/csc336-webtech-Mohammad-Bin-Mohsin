const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

const MAX_QTY = 3;

router.post("/add/:id", async function (req, res, next) {
  try {
    const id = req.params.id;
    const redirectBack = req.get("Referrer") || "/";

    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash("error", "Product not found.");
      return res.redirect(redirectBack);
    }

    const product = await Product.findById(id);
    if (!product) {
      req.flash("error", "Product not found.");
      return res.redirect(redirectBack);
    }

    if (product.stock <= 0) {
      req.flash("error", product.name + " is out of stock.");
      return res.redirect(redirectBack);
    }

    let qty = 1;
    if (typeof req.body.qty !== "undefined" && req.body.qty !== "") {
      qty = parseInt(req.body.qty, 10);
    }

    if (isNaN(qty) || qty < 1) {
      req.flash("error", "Please enter a valid quantity of at least 1.");
      return res.redirect(redirectBack);
    }

    if (!Array.isArray(req.session.cart)) {
      req.session.cart = [];
    }

    let existingItem = null;
    for (let i = 0; i < req.session.cart.length; i++) {
      if (req.session.cart[i].productId === product._id.toString()) {
        existingItem = req.session.cart[i];
        break;
      }
    }

    const currentQty = existingItem ? existingItem.qty : 0;
    const newQty = currentQty + qty;
    const maxAllowed = Math.min(MAX_QTY, product.stock);

    if (newQty > maxAllowed) {
      if (product.stock < MAX_QTY) {
        req.flash("error", "Cannot add to cart. Maximum available stock for " + product.name + " is " + product.stock + ".");
      } else {
        req.flash("error", "Cannot add to cart. Maximum limit is " + MAX_QTY + " per product.");
      }
      return res.redirect(redirectBack);
    }

    if (existingItem) {
      existingItem.qty = newQty;
    } else {
      req.session.cart.push({
        productId: product._id.toString(),
        qty: qty
      });
    }

    req.flash("success", product.name + " added to cart");
    return res.redirect(redirectBack);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

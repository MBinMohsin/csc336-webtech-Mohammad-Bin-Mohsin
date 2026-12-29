const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

const MAX_QTY = 3;
const FREE_SHIPPING_THRESHOLD = 5500;
const SHIPPING_FEE = 200;

router.get("/", async function (req, res, next) {
  try {
    const cart = Array.isArray(req.session.cart) ? req.session.cart : [];

    if (cart.length === 0) {
      return res.render("cart", {
        cartItems: [],
        subtotal: 0,
        shipping: 0,
        isFreeShipping: false,
        amountForFreeShipping: FREE_SHIPPING_THRESHOLD,
        grandTotal: 0,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD
      });
    }

    const productIds = cart
      .map(function (item) {
        return item.productId;
      })
      .filter(function (id) {
        return mongoose.Types.ObjectId.isValid(id);
      });

    const products = productIds.length > 0
      ? await Product.find({ _id: { $in: productIds } })
      : [];

    const cartItems = cart
      .map(function (item) {
        const product = products.find(function (p) {
          return p._id.toString() === item.productId;
        });
        if (!product) {
          return null;
        }
        return {
          product: product,
          qty: item.qty,
          lineTotal: product.price * item.qty
        };
      })
      .filter(function (entry) {
        return entry !== null;
      });

    const subtotal = cartItems.reduce(function (sum, item) {
      return sum + item.lineTotal;
    }, 0);

    const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
    const shipping = cartItems.length === 0 ? 0 : (isFreeShipping ? 0 : SHIPPING_FEE);
    const amountForFreeShipping = isFreeShipping ? 0 : (FREE_SHIPPING_THRESHOLD - subtotal);
    const grandTotal = subtotal + shipping;

    return res.render("cart", {
      cartItems: cartItems,
      subtotal: subtotal,
      shipping: shipping,
      isFreeShipping: isFreeShipping,
      amountForFreeShipping: amountForFreeShipping,
      grandTotal: grandTotal,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD
    });
  } catch (err) {
    next(err);
  }
});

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

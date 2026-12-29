const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

const MAX_QTY = 3;
const FREE_SHIPPING_THRESHOLD = 5500;
const SHIPPING_FEE = 200;

function calcCartCount(cart) {
  let count = 0;
  for (let i = 0; i < cart.length; i++) {
    count = count + cart[i].qty;
  }
  return count;
}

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

    const validCart = [];
    const cartItems = [];
    let removedCount = 0;

    for (let i = 0; i < cart.length; i++) {
      const item = cart[i];
      const product = products.find(function (p) {
        return p._id.toString() === item.productId;
      });
      if (!product) {
        removedCount = removedCount + 1;
      } else {
        validCart.push(item);
        cartItems.push({
          product: product,
          qty: item.qty,
          lineTotal: product.price * item.qty
        });
      }
    }

    if (removedCount > 0) {
      req.session.cart = validCart;
      res.locals.cartCount = calcCartCount(validCart);
      const removedMsg = removedCount === 1
        ? "One item was removed from your cart because the product is no longer available."
        : removedCount + " items were removed from your cart because those products are no longer available.";
      if (!res.locals.flash) {
        res.locals.flash = { success: [], error: [] };
      }
      res.locals.flash.error = res.locals.flash.error.concat([removedMsg]);
    }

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

router.post("/update/:id", async function (req, res, next) {
  try {
    const id = req.params.id;
    const cart = Array.isArray(req.session.cart) ? req.session.cart : [];
    const qty = parseInt(req.body.qty, 10);

    if (isNaN(qty)) {
      req.flash("error", "Please enter a valid quantity.");
      return res.redirect("/cart");
    }

    if (qty <= 0) {
      req.session.cart = cart.filter(function (item) {
        return item.productId !== id;
      });
      req.flash("success", "Item removed from cart.");
      return res.redirect("/cart");
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.session.cart = cart.filter(function (item) {
        return item.productId !== id;
      });
      req.flash("error", "Product no longer exists and was removed from your cart.");
      return res.redirect("/cart");
    }

    const product = await Product.findById(id);
    if (!product) {
      req.session.cart = cart.filter(function (item) {
        return item.productId !== id;
      });
      req.flash("error", "Product no longer exists and was removed from your cart.");
      return res.redirect("/cart");
    }

    const maxAllowed = Math.min(MAX_QTY, product.stock);
    if (qty > maxAllowed) {
      if (product.stock < MAX_QTY) {
        req.flash("error", "Cannot update quantity. Maximum available stock for " + product.name + " is " + product.stock + ".");
      } else {
        req.flash("error", "Cannot update quantity. Maximum limit is " + MAX_QTY + " per product.");
      }
      return res.redirect("/cart");
    }

    let found = false;
    for (let i = 0; i < cart.length; i++) {
      if (cart[i].productId === id) {
        cart[i].qty = qty;
        found = true;
        break;
      }
    }

    if (found) {
      req.session.cart = cart;
      req.flash("success", product.name + " quantity updated.");
    } else {
      req.flash("error", "Item not found in cart.");
    }

    return res.redirect("/cart");
  } catch (err) {
    next(err);
  }
});

router.post("/remove/:id", function (req, res) {
  const id = req.params.id;
  const cart = Array.isArray(req.session.cart) ? req.session.cart : [];
  req.session.cart = cart.filter(function (item) {
    return item.productId !== id;
  });
  req.flash("success", "Item removed from cart.");
  return res.redirect("/cart");
});

router.post("/clear", function (req, res) {
  req.session.cart = [];
  req.flash("success", "Cart cleared.");
  return res.redirect("/cart");
});

module.exports = router;

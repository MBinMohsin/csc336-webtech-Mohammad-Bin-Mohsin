const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Product = require("./models/Product");
const User = require("./models/User");
const Order = require("./models/Order");
const middleware = require("./middleware");

dotenv.config();
dotenv.config({ path: "atlas-credentials.env" });

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/daraz_store";
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_key";
const DELIVERY_FEE = 109;

app.use(cors());
app.use(express.json());
app.use(middleware.requestLogger);

app.get("/api/products", async function (req, res) {
  try {
    const products = await Product.find().sort({ productId: 1 });
    return res.status(200).json(products);
  } catch (error) {
    return res.status(500).json({ error: "Could not fetch products." });
  }
});

app.get("/api/products/:id", async function (req, res) {
  try {
    const productId = Number(req.params.id);
    if (!productId || productId < 1) {
      return res.status(400).json({ error: "Invalid product ID." });
    }
    const product = await Product.findOne({ productId: productId });
    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }
    return res.status(200).json(product);
  } catch (error) {
    return res.status(500).json({ error: "Could not fetch product." });
  }
});

app.post("/api/auth/register", async function (req, res) {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    const nameRegex = /^[A-Za-z\s.'-]{2,60}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!nameRegex.test(name)) {
      return res.status(400).json({ error: "Enter a valid full name." });
    }
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Enter a valid email address." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const existing = await User.findOne({ email: email });
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name,
      email: email,
      passwordHash: passwordHash
    });

    const token = jwt.sign(
      { userId: user._id.toString(), name: user.name, email: user.email },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.status(201).json({
      message: "Account created successfully.",
      token: token,
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    return res.status(500).json({ error: "Registration failed." });
  }
});

app.post("/api/auth/login", async function (req, res) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (email === "" || password === "") {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = jwt.sign(
      { userId: user._id.toString(), name: user.name, email: user.email },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.status(200).json({
      message: "Login successful.",
      token: token,
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    return res.status(500).json({ error: "Login failed." });
  }
});

app.post("/api/orders", middleware.requireAuth, async function (req, res) {
  try {
    const items = req.body.items;
    const customerName = String(req.body.name || "").trim();
    const customerEmail = String(req.body.email || "").trim();
    const customerPhone = String(req.body.phone || "").trim();
    const shippingAddress = String(req.body.address || "").trim();

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Cart cannot be empty." });
    }

    const nameRegex = /^[A-Za-z\s.'-]{2,60}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phoneRegex = /^(?:\+92|0)?3\d{2}[-\s]?\d{7}$/;
    const addressRegex = /^.{10,200}$/;

    if (!nameRegex.test(customerName) || !emailRegex.test(customerEmail) || !phoneRegex.test(customerPhone) || !addressRegex.test(shippingAddress)) {
      return res.status(400).json({ error: "Invalid checkout details." });
    }

    const orderItems = [];
    let subtotal = 0;

    for (let i = 0; i < items.length; i++) {
      const requestedId = Number(items[i].id);
      const qty = Number(items[i].quantity);
      if (!requestedId || !qty || qty < 1) {
        return res.status(400).json({ error: "Invalid item in cart." });
      }
      const product = await Product.findOne({ productId: requestedId });
      if (!product) {
        return res.status(404).json({ error: "Product not found: " + requestedId });
      }
      orderItems.push({
        productId: product.productId,
        name: product.name,
        price: product.price,
        quantity: qty
      });
      subtotal += product.price * qty;
    }

    const total = subtotal + DELIVERY_FEE;

    const order = await Order.create({
      user: req.user.userId,
      items: orderItems,
      subtotal: subtotal,
      deliveryFee: DELIVERY_FEE,
      total: total,
      customerName: customerName,
      customerEmail: customerEmail,
      customerPhone: customerPhone,
      shippingAddress: shippingAddress
    });

    return res.status(201).json({
      message: "Order placed successfully.",
      orderId: order._id,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      total: order.total
    });
  } catch (error) {
    return res.status(500).json({ error: "Could not create order." });
  }
});

app.get("/api/orders/mine", middleware.requireAuth, async function (req, res) {
  try {
    const orders = await Order.find({ user: req.user.userId }).sort({ createdAt: -1 });
    return res.status(200).json(orders);
  } catch (error) {
    return res.status(500).json({ error: "Could not fetch orders." });
  }
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI, { dbName: "daraz_store" });
    console.log("Connected to MongoDB:", MONGO_URI);
    app.listen(PORT, function () {
      console.log("Server running on http://localhost:" + PORT);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();

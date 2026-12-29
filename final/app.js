const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const session = require("express-session");
const flash = require("connect-flash");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;
const SESSION_SECRET = process.env.SESSION_SECRET;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: SESSION_SECRET || "dev-missing-secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 1000
  }
}));

app.use(flash());

app.use(function (req, res, next) {
  const cart = req.session.cart || [];
  let cartCount = 0;
  for (let i = 0; i < cart.length; i++) {
    cartCount = cartCount + cart[i].qty;
  }
  res.locals.cartCount = cartCount;
  res.locals.successMessages = req.flash("success");
  res.locals.errorMessages = req.flash("error");
  next();
});

app.use("/", productRoutes);
app.use("/cart", cartRoutes);

app.use(function (req, res) {
  res.status(404).render("error", {
    pageTitle: "Page not found - Daraz.pk",
    statusCode: 404,
    heading: "Page not found",
    message: "The page you are looking for does not exist."
  });
});

app.use(function (err, req, res, next) {
  console.error(err);
  res.status(500).render("error", {
    pageTitle: "Server error - Daraz.pk",
    statusCode: 500,
    heading: "Something went wrong",
    message: "An unexpected error occurred. Please try again later."
  });
});

async function startServer() {
  if (!MONGO_URI) {
    console.error("Failed to connect to MongoDB: MONGO_URI is not set in .env");
    process.exit(1);
  }
  if (!SESSION_SECRET) {
    console.error("Failed to start server: SESSION_SECRET is not set in .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");
    app.listen(PORT, function () {
      console.log("Server running on http://localhost:" + PORT);
    });
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
}

startServer();

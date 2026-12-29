function requestLogger(req, res, next) {
  const startTime = Date.now();
  res.on("finish", function () {
    const durationMs = Date.now() - startTime;
    console.log(req.method + " " + req.originalUrl + " " + res.statusCode + " " + durationMs + "ms");
  });
  next();
}

function attachLocals(req, res, next) {
  const cart = Array.isArray(req.session.cart) ? req.session.cart : [];
  let cartCount = 0;
  for (let i = 0; i < cart.length; i++) {
    cartCount = cartCount + cart[i].qty;
  }
  res.locals.cartCount = cartCount;
  res.locals.flash = {
    success: req.flash("success"),
    error: req.flash("error")
  };
  next();
}

module.exports = {
  requestLogger: requestLogger,
  attachLocals: attachLocals
};

const jwt = require("jsonwebtoken");

function requestLogger(req, res, next) {
  const now = new Date().toISOString();
  console.log("[" + now + "] " + req.method + " " + req.originalUrl);
  next();
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || authHeader.indexOf("Bearer ") !== 0) {
    return res.status(401).json({ error: "Login required. Missing token." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const secret = process.env.JWT_SECRET || "dev_secret_key";
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

module.exports = {
  requestLogger: requestLogger,
  requireAuth: requireAuth
};

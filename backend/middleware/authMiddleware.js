const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ===============================
// 🔐 Middleware: Vérifier Token
// ===============================
const protect = async (req, res, next) => {
  try {
    let token;

    // Vérifier si le header contient "Bearer token"
    if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "Aucun token fourni." });
    }

    // Vérifier validité du token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Récupérer user (sans mot de passe)
    const user = await User.findById(decoded.id).select("-motDePasse");

    if (!user) {
      return res.status(401).json({ message: "Utilisateur non trouvé." });
    }

    req.user = user; // Injecter user dans la requête
    next();
  } catch (error) {
    return res.status(401).json({ message: "Token invalide ou expiré." });
  }
};

// ===============================
// 🛡 Middlewares d'autorisations
// ===============================

// Admin uniquement
const adminOnly = (req, res, next) => {
  if (req.user?.role === "admin") return next();
  return res.status(403).json({ message: "Accès refusé: Admin requis." });
};

// Client uniquement
const clientOnly = (req, res, next) => {
  if (req.user?.role === "client") return next();
  return res.status(403).json({ message: "Accès refusé: Client requis." });
};

// Vendeur uniquement
const vendeurOnly = (req, res, next) => {
  if (req.user?.role === "vendeur") return next();
  return res.status(403).json({ message: "Accès refusé: Vendeur requis." });
};

// Admin ou Vendeur
const adminOrVendeurOnly = (req, res, next) => {
  if (["admin", "vendeur"].includes(req.user?.role)) return next();
  return res
    .status(403)
    .json({ message: "Accès refusé: Admin ou Vendeur requis." });
};

module.exports = {
  protect,
  adminOnly,
  clientOnly,
  vendeurOnly,
  adminOrVendeurOnly,
};

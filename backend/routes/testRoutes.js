const express = require("express");
const { protect, adminOnly, vendeurOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// Route عامة (أي واحد ينجم يوصلها)
router.get("/public", (req, res) => {
  res.json({ message: "Route publique: accessible à tous 🚀" });
});

// Route خاصة: لازم تسجيل الدخول
router.get("/profile", protect, (req, res) => {
  res.json({ message: `Bienvenue ${req.user.nom}!`, role: req.user.role });
});

// Route admin فقط
router.get("/admin", protect, adminOnly, (req, res) => {
  res.json({ message: "Route admin 👑" });
});

// Route vendeur فقط
router.get("/vendeur", protect, vendeurOnly, (req, res) => {
  res.json({ message: "Route vendeur 🛍️" });
});

module.exports = router;

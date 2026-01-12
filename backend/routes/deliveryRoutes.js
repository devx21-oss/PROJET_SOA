const express = require("express");
const {
  creerLivraison,
  updateStatutLivraison,
  getMesLivraisons,
  getAllLivraisons,
} = require("../controllers/deliveryController");

const {
  protect,
  adminOnly,
  clientOnly,
  adminOrVendeurOnly,
} = require("../middleware/authMiddleware");

const router = express.Router();

// 👑 Admin ou vendeur ينجم يعمل livraison
router.post("/", protect, adminOrVendeurOnly, creerLivraison);

// 🔄 Admin أو vendeur يحدّث الحالة
router.put("/:id/statut", protect, adminOrVendeurOnly, updateStatutLivraison);

// 👤 Client يشوف التوصيلات متاعو
router.get("/mes-livraisons", protect, clientOnly, getMesLivraisons);

// 👑 Admin يشوف الكل
router.get("/", protect, adminOnly, getAllLivraisons);

module.exports = router;

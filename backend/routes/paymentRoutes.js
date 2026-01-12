const express = require("express");
const {
effectuerPaiement,
getAllPayments,
getMyPayments,
} = require("../controllers/paymentController");

const {
protect,
clientOnly,
adminOnly,
} = require("../middleware/authMiddleware");

const router = express.Router();

// 💳 Client يخلّص طلب
router.post("/", protect, clientOnly, effectuerPaiement);

// 👤 Client يشوف مدفوعاتو
router.get("/mes-paiements", protect, clientOnly, getMyPayments);

// 👑 Admin يشوف الكل
router.get("/", protect, adminOnly, getAllPayments);

module.exports = router;

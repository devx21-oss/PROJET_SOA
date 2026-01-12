const express = require("express");
const router = express.Router();
const {
    addOrderItems,
    getMyOrders,
    getAllOrders,
    updateOrderStatus
} = require("../controllers/orderController");
const { protect, adminOnly, adminOrVendeurOnly } = require("../middleware/authMiddleware");

router.post("/", protect, addOrderItems);
router.get("/myorders", protect, getMyOrders);
router.get("/", protect, adminOrVendeurOnly, getAllOrders);
router.put("/:id/status", protect, adminOrVendeurOnly, updateOrderStatus);

module.exports = router;

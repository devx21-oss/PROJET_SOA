const express = require("express");
const {
  createCategory,
  getAllCategories,
  updateCategory,
  getCategoryById,
  deleteCategory,
} = require("../controllers/categoryController");

const { protect, adminOnly, adminOrVendeurOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// 👑 Admin ou Vendeur ينجم يزيد / يعدّل / يحذف
router.post("/", protect, adminOrVendeurOnly, createCategory);
router.put("/:id", protect, adminOrVendeurOnly, updateCategory);
router.delete("/:id", protect, adminOrVendeurOnly, deleteCategory);

// 🌍 Public routes
router.get("/", getAllCategories);
router.get("/:id", getCategoryById);  // ⬅️ زيد هذي

module.exports = router;

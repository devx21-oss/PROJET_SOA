// routes/productRoutes.js
const express = require("express");
const router = express.Router();
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const { protect, adminOnly, adminOrVendeurOnly } = require("../middleware/authMiddleware");

// Public
router.get("/", getAllProducts);
router.get("/:id", getProductById);

// Admin or Vendeur
router.post("/", protect, adminOrVendeurOnly, createProduct);
router.put("/:id", protect, adminOrVendeurOnly, updateProduct);
router.delete("/:id", protect, adminOrVendeurOnly, deleteProduct);

module.exports = router;

// routes/userRoutes.js
const express = require("express");
const {
  registerUser,
  loginUser,
  getAllUsers,
  deleteUser,
  createUserByAdmin,
  getUserById,
  updateUser,
  getUserProfile
} = require("../controllers/userController");

const { protect, adminOnly } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const router = express.Router();

// Public
router.post("/register", upload.single('photo'), registerUser);
router.post("/login", loginUser);

// Profile (Authenticated)
router.get("/profile", protect, getUserProfile);

// Admin only
router.get("/", protect, adminOnly, getAllUsers);
router.delete("/:id", protect, adminOnly, deleteUser);
router.post("/admin/create-user", protect, adminOnly, createUserByAdmin);

// Get single user (admin or self)
router.get("/:id", protect, getUserById);

// Update user (admin or self)
router.put("/:id", protect, upload.single('photo'), updateUser);

module.exports = router;

const express = require("express");
const router = express.Router();
const {
    createContact,
    getAllContacts,
    deleteContact,
    markAsRead
} = require("../controllers/contactController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.post("/", createContact);
router.get("/", protect, adminOnly, getAllContacts);
router.delete("/:id", protect, adminOnly, deleteContact);
router.put("/:id/read", protect, adminOnly, markAsRead);

module.exports = router;

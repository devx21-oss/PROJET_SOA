const express = require("express");
const {
  ajouterProduit,
  supprimerProduit,
  viderPanier,
  getPanier,
  updateQuantite
} = require("../controllers/panierController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/ajouter", protect, ajouterProduit);
router.get("/", protect, getPanier);
router.put("/update", protect, updateQuantite);
router.delete("/supprimer/:productId", protect, supprimerProduit);
router.delete("/vider", protect, viderPanier);

module.exports = router;

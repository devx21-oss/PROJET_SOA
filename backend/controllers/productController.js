// controllers/productController.js
const Product = require("../models/Product");
const Category = require("../models/Category");

// ➕ Ajouter un produit
const createProduct = async (req, res) => {
  try {
    const {
      nomProduit,
      description,
      prix,
      stock,
      image,
      genre,
      sousCategorie,
      couleurs,
      pointures,
      categoryId
    } = req.body;

    // Vérifier catégorie
    const categoryExists = await Category.findById(categoryId);
    if (!categoryExists) {
      return res.status(400).json({ message: "Catégorie non trouvée" });
    }

    const newProduct = new Product({
      nomProduit,
      description,
      prix,
      stock,
      image,
      genre,
      sousCategorie,
      couleurs,
      pointures,
      categoryId,
      user: req.user._id // Ajout du vendeur
    });

    const saved = await newProduct.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// 📌 Get ALL + filtrage genre + sousCategorie
// 📌 Get ALL + filtrage genre + sousCategorie + Pagination
const getAllProducts = async (req, res) => {
  try {
    const { genre, sousCategorie } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (genre) filter.genre = genre;
    if (sousCategorie) filter.sousCategorie = sousCategorie;

    const count = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate("categoryId", "nom")
      .populate("user", "nom prenom") // Afficher le nom du vendeur
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      products,
      page,
      pages: Math.ceil(count / limit),
      total: count
    });
  } catch (error) {
    console.error("Erreur getAllProducts:", error);
    res.status(500).json({ message: error.message });
  }
};

// 🔍 Get product by ID
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("user", "nom prenom");
    if (!product)
      return res.status(404).json({ message: "Produit introuvable." });

    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✏️ Modifier un produit
const updateProduct = async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true }
    );

    if (!updated)
      return res.status(404).json({ message: "Produit introuvable." });

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🗑️ Supprimer produit
const deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);

    if (!deleted)
      return res.status(404).json({ message: "Produit introuvable." });

    res.status(200).json({ message: "Produit supprimé avec succès." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};

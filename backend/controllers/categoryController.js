const Category = require("../models/Category");

// 🟩 Ajouter une catégorie (admin only)
const createCategory = async (req, res) => {
  try {
    const { nom, description } = req.body;

    // vérifier si existe déjà
    const existing = await Category.findOne({ nom });
    if (existing) {
      return res.status(400).json({ message: "Cette catégorie existe déjà." });
    }

    const category = await Category.create({ nom, description });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🟩 Récupérer toutes les catégories
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ dateAjout: -1 });
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🟩 Modifier une catégorie
const updateCategory = async (req, res) => {
  try {
    const { nom, description } = req.body;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { nom, description },
      { new: true }
    );

    if (!category) {
      return res.status(404).json({ message: "Catégorie introuvable." });
    }

    res.status(200).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// 🟩 Get Category by ID
const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: "Catégorie introuvable." });
    }

    res.status(200).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🟩 Supprimer une catégorie
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Catégorie introuvable." });
    }

    res.status(200).json({ message: `Catégorie ${category.nom} supprimée.` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCategory,
  getAllCategories,
  updateCategory,
  getCategoryById,
  deleteCategory,
};

// controllers/userController.js
const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Générer token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// 1) Register (client)
const registerUser = async (req, res) => {
  try {
    const { nom, prenom = "", email, motDePasse } = req.body;
    let photo = "default.png";
    if (req.file) {
      photo = req.file.filename;
    }

    if (!nom || !email || !motDePasse) {
      return res.status(400).json({ message: "Champs manquants." });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    const user = await User.create({
      nom,
      prenom,
      email,
      motDePasse,
      role: "client",
      photo
    });

    res.status(201).json({
      id: user._id,
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      role: user.role,
      photo: user.photo,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// 2) Login
const loginUser = async (req, res) => {
  try {
    const { email, motDePasse } = req.body;
    if (!email || !motDePasse) {
      return res.status(400).json({ message: "Email et mot de passe requis." });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Utilisateur introuvable." });
    }

    const isMatch = await user.matchPassword(motDePasse);
    if (!isMatch) {
      return res.status(401).json({ message: "Mot de passe incorrect." });
    }

    res.status(200).json({
      id: user._id,
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      role: user.role,
      photo: user.photo,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// 3) Admin: get all users with pagination
const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const count = await User.countDocuments();
    const users = await User.find().select("-motDePasse").skip(skip).limit(limit);

    res.status(200).json({
      users,
      page,
      pages: Math.ceil(count / limit),
      total: count
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// 4) Admin: delete user
const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable." });
    }

    await User.findByIdAndDelete(userId);

    res.status(200).json({ message: `Utilisateur ${user.nom} supprimé.` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// 5) Get User Profile
const getUserProfile = async (req, res) => {
  try {
    // req.user is set by protect middleware
    const user = await User.findById(req.user._id).select("-motDePasse");
    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// 6) Admin crée admin/vendeur
const createUserByAdmin = async (req, res) => {
  try {
    const { nom, prenom = "", email, motDePasse, role } = req.body;

    if (!["admin", "vendeur"].includes(role)) {
      return res
        .status(400)
        .json({ message: "Le rôle doit être 'admin' ou 'vendeur'." });
    }

    const exist = await User.findOne({ email });
    if (exist) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    const user = await User.create({
      nom,
      prenom,
      email,
      motDePasse,
      role,
    });

    res.status(201).json({
      message: `Utilisateur ${role} créé.`,
      user: {
        id: user._id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// 7) Get single user (admin or self)
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-motDePasse");
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// 8) Update user (admin or self)
const updateUser = async (req, res) => {
  try {
    const targetId = req.params.id;
    const { nom, prenom, email, role, motDePasse } = req.body;

    const user = await User.findById(targetId);
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });

    // If non-admin tries to update another user -> forbidden
    if (req.user.role !== "admin" && req.user.id !== targetId) {
      return res.status(403).json({ message: "Non autorisé." });
    }

    if (nom) user.nom = nom;
    if (prenom !== undefined) user.prenom = prenom;
    if (email) user.email = email;
    // Only admin can change role
    if (role && req.user.role === "admin") {
      if (!["client", "vendeur", "admin"].includes(role)) {
        return res.status(400).json({ message: "Rôle invalide." });
      }
      user.role = role;
    }
    // Option: change password if provided (hashing is done by pre save)
    if (motDePasse) user.motDePasse = motDePasse;

    // Photo update
    if (req.file) {
      user.photo = req.file.filename;
    }

    const updated = await user.save();
    res.json({
      id: updated._id,
      nom: updated.nom,
      prenom: updated.prenom,
      email: updated.email,
      role: updated.role,
      photo: updated.photo
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getAllUsers,
  deleteUser,
  getUserProfile,
  createUserByAdmin,
  getUserById,
  updateUser,
};

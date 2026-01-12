const Delivery = require("../models/Delivery");
const Order = require("../models/Order");

// 🚚 Créer une livraison (admin ou vendeur)
const creerLivraison = async (req, res) => {
  try {
    const { orderId, livreur, dateLivraisonEstimee } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Commande introuvable" });

    const livraisonExistante = await Delivery.findOne({ order: orderId });
    if (livraisonExistante)
      return res.status(400).json({ message: "Livraison déjà existante" });

    const livraison = await Delivery.create({
      order: orderId,
      livreur: livreur || "Non assigné",
      adresseLivraison: order.adresseLivraison,
      dateLivraisonEstimee,
    });

    order.status = "expédiée";
    await order.save();

    res.status(201).json({ message: "Livraison créée avec succès", livraison });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔄 Mettre à jour le statut de livraison
const updateStatutLivraison = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const livraison = await Delivery.findById(id);
    if (!livraison)
      return res.status(404).json({ message: "Livraison introuvable" });

    livraison.status = status;
    await livraison.save();

    res
      .status(200)
      .json({ message: "Statut de livraison mis à jour", livraison });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 👤 Voir la livraison d’un client
const getMesLivraisons = async (req, res) => {
  try {
    const livraisons = await Delivery.find()
      .populate({
        path: "order",
        match: { user: req.user._id },
        select: "total status",
      })
      .exec();

    const livraisonsFiltrees = livraisons.filter((l) => l.order !== null);

    res.status(200).json(livraisonsFiltrees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 👑 Voir toutes les livraisons (Admin)
const getAllLivraisons = async (req, res) => {
  try {
    const livraisons = await Delivery.find()
      .populate("order", "total status user")
      .sort({ createdAt: -1 });

    res.status(200).json(livraisons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  creerLivraison,
  updateStatutLivraison,
  getMesLivraisons,
  getAllLivraisons,
};

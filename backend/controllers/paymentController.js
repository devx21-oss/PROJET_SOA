const Payment = require("../models/Payment");
const Order = require("../models/Order");

// 💰 Effectuer un paiement (simulation)
const effectuerPaiement = async (req, res) => {
  try {
    const userId = req.user._id;
    const { orderId, methode } = req.body;

    const order = await Order.findById(orderId);
    if (!order)
      return res.status(404).json({ message: "Commande introuvable" });

    // ❌ منع الدفع المكرر
    if (order.status !== "en attente") {
      return res.status(400).json({
        message: "La commande a déjà été payée ou traitée.",
      });
    }

    // 💳 إنشاء عملية الدفع
    const paiement = await Payment.create({
      order: orderId,
      user: userId,
      montant: order.total,
      methode,
      statut: "réussi",
      transactionId: "TX-" + Date.now(),
    });

    // 🔄 تحديث حالة الطلب بعد الدفع
    order.status = "confirmée";
    await order.save();

    return res.status(201).json({
      message: "Paiement réussi 💳",
      paiement,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// 🔎 Voir tous les paiements (admin)
const getAllPayments = async (req, res) => {
  try {
    const paiements = await Payment.find()
      .populate("order", "total status")
      .populate("user", "nom email");

    return res.status(200).json(paiements);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// 👤 Voir mes paiements (client)
const getMyPayments = async (req, res) => {
  try {
    const paiements = await Payment.find({ user: req.user._id })
      .populate("order", "total status");

    return res.status(200).json(paiements);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  effectuerPaiement,
  getAllPayments,
  getMyPayments,
};

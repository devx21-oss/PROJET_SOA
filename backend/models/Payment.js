const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    montant: {
      type: Number,
      required: true,
    },
    methode: {
      type: String,
      enum: ["carte", "paypal", "livraison"],
      default: "livraison",
    },
    statut: {
      type: String,
      enum: ["en attente", "réussi", "échoué"],
      default: "en attente",
    },
    transactionId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);

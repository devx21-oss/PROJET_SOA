const mongoose = require("mongoose");

const deliverySchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    livreur: {
      type: String,
      default: "Non assigné",
    },
    status: {
      type: String,
      enum: ["en préparation", "en route", "livré", "annulé"],
      default: "en préparation",
    },
    adresseLivraison: {
      type: String,
      required: true,
    },
    dateLivraisonEstimee: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Delivery", deliverySchema);

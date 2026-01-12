const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    nomProduit: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    prix: {
      type: Number,
      required: true,
      min: 0,
    },

    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    image: {
      type: String,
      required: true,
    },

    images: {
      type: [String],
      default: []
    },

    genre: {
      type: String,
      enum: ["femme", "homme", "enfant", "unisex"],
      required: true,
    },

    sousCategorie: {
      type: String,
      trim: true,
    },

    couleurs: {
      type: [String],
      default: [],
    },

    pointures: {
      type: [Number],
      default: [],
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    dateAjout: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);

// models/User.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  prenom: { type: String, default: "" },
  email: { type: String, required: true, unique: true },
  motDePasse: { type: String, required: true },
  role: {
    type: String,
    enum: ["client", "vendeur", "admin"],
    default: "client",
  },
  photo: { type: String, default: "default.png" },
  favoris: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product"
  }],
  dateInscription: { type: Date, default: Date.now },
}, {
  timestamps: true
});

// Hash du mot de passe avant save
userSchema.pre("save", async function (next) {
  if (!this.isModified("motDePasse")) return next();
  const salt = await bcrypt.genSalt(10);
  this.motDePasse = await bcrypt.hash(this.motDePasse, salt);
  next();
});

// Instance method: compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.motDePasse);
};

module.exports = mongoose.model("User", userSchema);

const Cart = require("../models/Panier");
const Product = require("../models/Product");

// 💰 حساب المجموع
const calculerTotal = (items) => {
  return items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
};

// 🛒 ajouterProduit()
const ajouterProduit = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId, quantity, couleur, pointure } = req.body;

    const produit = await Product.findById(productId);
    if (!produit)
      return res.status(404).json({ message: "Produit introuvable" });

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = new Cart({
        user: userId,
        items: [
          {
            product: productId,
            quantity,
            unitPrice: produit.prix,
            couleur: couleur || null,
            pointure: pointure || null
          },
        ],
      });
    } else {
      const index = cart.items.findIndex(
        (item) =>
          item.product.toString() === productId &&
          item.couleur === (couleur || null) &&
          item.pointure === (pointure || null)
      );

      if (index > -1) {
        cart.items[index].quantity += quantity;
      } else {
        cart.items.push({
          product: productId,
          quantity,
          unitPrice: produit.prix,
          couleur: couleur || null,
          pointure: pointure || null
        });
      }
    }

    cart.total = calculerTotal(cart.items);
    await cart.save();

    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔄 updateQuantite()
const updateQuantite = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId, quantity } = req.body;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ message: "Panier introuvable" });

    // Note: This logic updates ALL items with this product ID.
    // If we want to update a specific variant, we should pass item._id or colour/size.
    // For now we assume productId updates the first match or all matches?
    // Let's iterate and update any item with this productId to valid logic or just strict equality.

    // Better logic: Update specific Item by Product ID (simple version)
    // Caveat: If user has 2 variants of same product, this might be ambiguous.
    // Ideally update by Item ID. But frontend passes productId.
    // I will search for the item by product ID.

    const item = cart.items.find(item => item.product.toString() === productId);

    if (item) {
      item.quantity = quantity;
    } else {
      return res.status(404).json({ message: "Produit non trouvé dans le panier" });
    }

    cart.total = calculerTotal(cart.items);
    await cart.save();

    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ❌ supprimerProduit()
const supprimerProduit = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ message: "Panier introuvable" });

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    cart.total = calculerTotal(cart.items);
    await cart.save();

    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🧹 viderPanier()
const viderPanier = async (req, res) => {
  try {
    const userId = req.user._id;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ message: "Panier introuvable" });

    cart.items = [];
    cart.total = 0;

    await cart.save();
    res.status(200).json({ message: "Panier vidé avec succès" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔎 getPanier()
const getPanier = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
      "nomProduit prix image"
    );

    if (!cart) return res.status(404).json({ message: "Panier vide" });

    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  ajouterProduit,
  updateQuantite,
  supprimerProduit,
  viderPanier,
  getPanier,
};

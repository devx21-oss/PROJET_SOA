const User = require("../models/User");

// Toggle Wishlist
const toggleWishlist = async (req, res) => {
    try {
        const userId = req.user._id;
        const { productId } = req.body;

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });

        const index = user.favoris.indexOf(productId);

        if (index === -1) {
            // Add
            user.favoris.push(productId);
            await user.save();
            return res.status(200).json({ message: "Produit ajouté aux favoris", favoris: user.favoris, type: 'added' });
        } else {
            // Remove
            user.favoris = user.favoris.filter(id => id.toString() !== productId);
            await user.save();
            return res.status(200).json({ message: "Produit retiré des favoris", favoris: user.favoris, type: 'removed' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Wishlist
const getWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate("favoris");
        if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });

        res.status(200).json(user.favoris);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    toggleWishlist,
    getWishlist
};

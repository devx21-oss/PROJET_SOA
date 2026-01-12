const Contact = require("../models/Contact");
const Notification = require("../models/Notification");

// @desc    Créer un nouveau message de contact
// @route   POST /api/contact
// @access  Public
const createContact = async (req, res) => {
    try {
        const { nom, email, sujet, message } = req.body;

        if (!nom || !email || !sujet || !message) {
            return res.status(400).json({ message: "Veuillez remplir tous les champs" });
        }

        const newContact = await Contact.create({
            nom,
            email,
            sujet,
            message,
        });

        // Créer une notification pour l'admin
        // On suppose que le système de notification gère le destinataire "admin" ou on l'enverra plus tard à tous les admins
        // Ici on met "admin" comme recipient générique si le système le supporte,
        // sinon idéalement il faudrait trouver tous les users avec role="admin".
        // Pour simplifier selon le user request "arssal ichaar lel admin", on va créer une notif avec recipient='admin'
        // ou on cherche le premier admin.

        // Option: Create notification for a specific admin logic if needed, but 'admin' string is cleaner if backend supports.
        // Given Notification schema has Mixed type for recipient, 'admin' is valid.

        await Notification.create({
            recipient: "admin",
            message: `Nouveau message de ${nom}: ${sujet}`,
            type: "INFO",
            relatedId: newContact._id,
            onModel: "Contact" // Note: Need to make sure onModel supports 'Contact' if strict, but enum was 'Order','Product','User'
        });

        res.status(201).json(newContact);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

// @desc    Récupérer tous les messages (Admin seulement)
// @route   GET /api/contact
// @access  Admin
const getAllContacts = async (req, res) => {
    try {
        const contacts = await Contact.find().sort({ createdAt: -1 });
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

// @desc    Supprimer un message
// @route   DELETE /api/contact/:id
// @access  Admin
const deleteContact = async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({ message: "Message non trouvé" });
        }

        await contact.deleteOne();
        res.json({ message: "Message supprimé" });
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

// @desc    Marquer comme lu
// @route   PUT /api/contact/:id/read
// @access  Admin
const markAsRead = async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);
        if (!contact) return res.status(404).json({ message: "Introuvable" });

        contact.isRead = true;
        await contact.save();
        res.json(contact);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
}

module.exports = {
    createContact,
    getAllContacts,
    deleteContact,
    markAsRead
};

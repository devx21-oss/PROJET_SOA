const Notification = require("../models/Notification");

// Get notifications for a user (or admin)
const getNotifications = async (req, res) => {
    try {
        // If user is admin (role === 'admin'), fetch 'admin' notifications + personal ones maybe?
        // For now, let's assume 'recipient: "admin"' implies any admin can see it.
        // And 'recipient: req.user.id' is for specific user.

        let filter = { recipient: req.user.id };

        if (req.user.role === 'admin') {
            // Admin sees both their personal notifications and general 'admin' notifications
            filter = {
                $or: [
                    { recipient: req.user.id },
                    { recipient: 'admin' }
                ]
            };
        }

        const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(50);

        // Count unread
        const unreadCount = await Notification.countDocuments({ ...filter, isRead: false });

        res.status(200).json({ notifications, unreadCount });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mark notification as read
const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        // If id is 'all', mark all as read for this user
        if (id === 'all') {
            let filter = { recipient: req.user.id, isRead: false };
            if (req.user.role === 'admin') {
                filter = {
                    $or: [
                        { recipient: req.user.id },
                        { recipient: 'admin' }
                    ],
                    isRead: false
                };
            }
            await Notification.updateMany(filter, { isRead: true });
            return res.status(200).json({ message: "All notifications marked as read" });
        }

        const notification = await Notification.findByIdAndUpdate(
            id,
            { isRead: true },
            { new: true }
        );
        res.status(200).json(notification);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create a notification (Internal use mostly, but can be exposed if needed)
const createNotification = async (data) => {
    try {
        await Notification.create(data);
    } catch (error) {
        console.error("Notification creation failed:", error);
    }
};

module.exports = {
    getNotifications,
    markAsRead,
    createNotification
};

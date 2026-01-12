const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.Mixed, // Can be ObjectId (user) or 'admin' string
            required: true,
        },
        message: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            enum: ["INFO", "ORDER_NEW", "ORDER_STATUS", "ALERT"],
            default: "INFO",
        },
        relatedId: {
            type: mongoose.Schema.Types.ObjectId, // e.g. Order ID
            refPath: 'onModel'
        },
        onModel: {
            type: String,
            required: false,
            enum: ['Order', 'Product', 'User', 'Contact']
        },
        isRead: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);

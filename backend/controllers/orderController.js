const Order = require("../models/Order");
const Panier = require("../models/Panier");
const Notification = require("../models/Notification");

// @desc    Create new order
const addOrderItems = async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      totalPrice,
    } = req.body;

    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ message: "No order items" });
    } else {
      const order = new Order({
        orderItems,
        user: req.user._id, // from protect middleware
        shippingAddress,
        paymentMethod,
        totalPrice,
      });

      const createdOrder = await order.save();

      // Clear the user's cart after successful order
      await Panier.findOneAndDelete({ user: req.user._id });

      // NOTIFICATION TO ADMIN
      await Notification.create({
        recipient: 'admin',
        message: `Nouvelle commande de ${req.user.nom || 'Client'} (${totalPrice} DT)`,
        type: 'ORDER_NEW',
        relatedId: createdOrder._id,
        onModel: 'Order'
      });

      res.status(201).json(createdOrder);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Order creation failed" });
  }
};

// @desc    Get logged in user orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Error fetching orders" });
  }
};

// @desc    Get all orders (Admin) with Pagination
const getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const count = await Order.countDocuments({});
    const orders = await Order.find({})
      .populate("user", "id nom prenom email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      orders,
      page,
      pages: Math.ceil(count / limit),
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching all orders" });
  }
};

// @desc    Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (order) {
      order.status = status;
      if (status === "Livré") {
        order.isDelivered = true;
        order.isPaid = true;
        order.deliveredAt = Date.now();
      }
      const updatedOrder = await order.save();

      // NOTIFICATION TO USER
      // NOTIFICATION TO USER
      let notifMessage = `Votre commande #${order._id.toString().slice(-6)} est maintenant ${status}`;

      // Customize message if order is accepted (Confirmé)
      if (status === 'Confirmé') {
        notifMessage = `Votre commande #${order._id.toString().slice(-6)} a été acceptée par l'administrateur.`;
      }

      await Notification.create({
        recipient: order.user.toString(), // Fix: Ensure it's a string to match logic in getNotifications
        message: notifMessage,
        type: 'ORDER_STATUS',
        relatedId: order._id,
        onModel: 'Order'
      });

      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: "Order not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Error updating order status" });
  }
};

module.exports = {
  addOrderItems,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
};

import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../api/axios";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cartCount, setCartCount] = useState(0);

    // Helper to calculate and set count from cart object
    const updateFromCart = (cartData) => {
        if (cartData && Array.isArray(cartData.items)) {
            const count = cartData.items.reduce((sum, item) => sum + item.quantity, 0);
            setCartCount(count);
        }
    };

    const fetchCartCount = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            const local = JSON.parse(localStorage.getItem("localCart") || "[]");
            // For local cart, assume it's array of items with quantity
            const count = local.reduce((sum, item) => sum + (item.quantity || 1), 0);
            setCartCount(count);
            return;
        }

        try {
            const res = await api.get("/panier");
            updateFromCart(res.data);
        } catch (err) {
            console.error("Failed to fetch cart count", err);
            // Don't reset to 0 on error, maybe keep previous? or 0.
            // setCartCount(0); 
        }
    };

    useEffect(() => {
        fetchCartCount();
    }, []);

    return (
        <CartContext.Provider value={{ cartCount, fetchCartCount, updateFromCart, setCartCount }}>
            {children}
        </CartContext.Provider>
    );
};

import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../api/axios";

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
    const [wishlistCount, setWishlistCount] = useState(0);

    const fetchWishlistCount = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setWishlistCount(0);
            return;
        }

        try {
            const res = await api.get("/wishlist");
            // Assuming res.data is the list of products or an object containing the list
            // Based on previous step, getWishlist returns the user.favoris populated
            if (Array.isArray(res.data)) {
                setWishlistCount(res.data.length);
            } else if (res.data && Array.isArray(res.data.favoris)) {
                setWishlistCount(res.data.favoris.length);
            } else {
                // If backend returns just the array directly
                setWishlistCount(Array.isArray(res.data) ? res.data.length : 0);
            }
        } catch (err) {
            console.error("Failed to fetch wishlist count", err);
        }
    };

    useEffect(() => {
        fetchWishlistCount();
    }, []);

    return (
        <WishlistContext.Provider value={{ wishlistCount, fetchWishlistCount }}>
            {children}
        </WishlistContext.Provider>
    );
};

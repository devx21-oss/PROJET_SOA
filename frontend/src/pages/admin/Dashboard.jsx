import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    FiUsers, FiShoppingBag, FiBox, FiTrash2, FiEdit2, FiPlus,
    FiCheck, FiX, FiSearch, FiArrowLeft, FiGrid, FiMessageSquare
} from "react-icons/fi";
import { api } from "../../api/axios"; // Adjust path
import { toast } from "react-toastify";
import { ToastContainer } from "react-toastify";

// Sub-components would be cleaner but putting all in one for simplicity as requested "a page"
// Tabs: Users, Orders, Products

export default function Dashboard() {
    const [activeTab, setActiveTab] = useState("orders");
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState([]);

    // Pagination State
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const navigate = useNavigate();

    // For Modals
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentAction, setCurrentAction] = useState(null); // 'add', 'edit'
    const [selectedItem, setSelectedItem] = useState(null);

    // Form states
    const [productForm, setProductForm] = useState({
        nomProduit: "", description: "", prix: "", stock: "",
        genre: "homme", image: "",
        categoryId: ""
    });
    const [userForm, setUserForm] = useState({ nom: "", prenom: "", email: "", role: "client" });
    const [categoryForm, setCategoryForm] = useState({ nom: "", description: "" });
    const [categoriesList, setCategoriesList] = useState([]); // For dropdown

    // Fetch Data Function
    const fetchData = async () => {
        setLoading(true);
        try {
            let res;
            const query = `?page=${page}&limit=10`;

            if (activeTab === "users") {
                res = await api.get(`/users${query}`);
                setData(res.data.users);
                setTotalPages(res.data.pages);
            }
            if (activeTab === "orders") {
                res = await api.get(`/orders${query}`);
                setData(res.data.orders);
                setTotalPages(res.data.pages);
            }
            if (activeTab === "products") {
                res = await api.get(`/products${query}`);
                setData(res.data.products);
                setTotalPages(res.data.pages);
            }
            if (activeTab === "categories") {
                // Assuming categories API might not have pagination for now or we just use simple get
                // If createCategory API returns array directly or {categories: []}
                // Let's check backend... returns array directly in getAllCategories
                // But we want to maintain consistency if possible.
                // For now, let's assume it returns plain array and client-side paginate or just show all
                res = await api.get("/categories");
                // Simulate pagination if needed or just show all
                setData(res.data);
                setTotalPages(1);
            }
            if (activeTab === "contacts") {
                res = await api.get("/contact");
                setData(res.data);
                setTotalPages(1);
            }
        } catch (err) {
            console.error(err);
            toast.error("Erreur chargement données");
            if (err.response?.status === 401 || err.response?.status === 403) {
                navigate("/");
            }
        } finally {
            setLoading(false);
        }
    };

    // Helper to fetch categories list for dropdown
    const fetchCategoriesList = async () => {
        try {
            const res = await api.get("/categories");
            setCategoriesList(res.data);
        } catch (err) {
            console.error("Failed to load categories list");
        }
    }

    useEffect(() => {
        setPage(1); // Reset page on tab switch
    }, [activeTab]);

    useEffect(() => {
        fetchData();
    }, [activeTab, page]);

    // Handlers
    const handleDelete = async (id) => {
        if (!window.confirm("Êtes-vous sûr ?")) return;
        try {
            if (activeTab === "users") await api.delete(`/users/${id}`);
            if (activeTab === "products") await api.delete(`/products/${id}`);
            if (activeTab === "categories") await api.delete(`/categories/${id}`);
            if (activeTab === "contacts") await api.delete(`/contact/${id}`);
            fetchData();
            toast.success("Suppression réussie");
        } catch (err) {
            toast.error("Erreur suppression");
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await api.put(`/orders/${id}/status`, { status: newStatus });
            fetchData();
            toast.success("Statut mis à jour");
        } catch (err) {
            toast.error("Erreur mise à jour");
        }
    };

    const openModal = async (action, item = null) => {
        setCurrentAction(action);
        setSelectedItem(item);
        if (activeTab === "products") {
            await fetchCategoriesList(); // Fetch categories for the dropdown
            if (item) {
                // Handle populated categoryId
                const catId = item.categoryId && typeof item.categoryId === 'object' ? item.categoryId._id : item.categoryId;
                setProductForm({
                    ...item,
                    categoryId: catId || "",
                    couleurs: item.couleurs ? item.couleurs.join(', ') : "",
                    pointures: item.pointures ? item.pointures.join(', ') : "",
                    images: item.images && item.images.length > 0 ? item.images : [""]
                });
            }
            else setProductForm({
                nomProduit: "", description: "", prix: "", stock: "",
                genre: "homme", image: "", categoryId: "",
                couleurs: "", pointures: "", images: [""]
            });
        }
        if (activeTab === "users") {
            if (item) setUserForm(item);
            else setUserForm({ nom: "", prenom: "", email: "", role: "client", motDePasse: "123456" });
        }
        if (activeTab === "categories") {
            if (item) setCategoryForm(item);
            else setCategoryForm({ nom: "", description: "" });
        }
        setIsModalOpen(true);
    };

    const submitForm = async (e) => {
        e.preventDefault();
        try {
            if (activeTab === "users") {
                if (currentAction === "add") await api.post("/users/admin/create-user", userForm);
                else await api.put(`/users/${selectedItem._id}`, userForm);
            }
            if (activeTab === "products") {
                // Prepare payload: convert strings to arrays for colors/sizes
                const payload = { ...productForm };
                if (typeof payload.couleurs === 'string') {
                    payload.couleurs = payload.couleurs.split(',').map(s => s.trim()).filter(Boolean);
                }
                if (typeof payload.pointures === 'string') {
                    payload.pointures = payload.pointures.split(',').map(s => s.trim()).filter(Boolean).map(Number);
                }
                if (Array.isArray(payload.images)) {
                    payload.images = payload.images.map(s => s.trim()).filter(Boolean);
                } else if (typeof payload.images === 'string') {
                    // Fallback just in case
                    payload.images = payload.images.split(',').map(s => s.trim()).filter(Boolean);
                }

                if (currentAction === "add") await api.post("/products", payload);
                else await api.put(`/products/${selectedItem._id}`, payload);
            }
            if (activeTab === "categories") {
                if (currentAction === "add") await api.post("/categories", categoryForm);
                else await api.put(`/categories/${selectedItem._id}`, categoryForm);
            }
            setIsModalOpen(false);
            fetchData();
            toast.success("Opération réussie");
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Erreur");
        }
    };

    const userRole = localStorage.getItem("userRole");

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow-lg min-h-screen hidden md:flex flex-col">
                <div className="p-6 border-b flex items-center justify-center">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        {userRole === 'admin' ? 'Admin' : 'Dashboard'}
                    </h1>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <button
                        onClick={() => setActiveTab("orders")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'orders' ? 'bg-blue-50 text-blue-600 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                        <FiShoppingBag /> Commandes
                    </button>

                    {userRole === 'admin' && (
                        <button
                            onClick={() => setActiveTab("users")}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'users' ? 'bg-blue-50 text-blue-600 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            <FiUsers /> Utilisateurs
                        </button>
                    )}

                    {userRole === 'admin' && (
                        <button
                            onClick={() => setActiveTab("contacts")}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'contacts' ? 'bg-blue-50 text-blue-600 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            <FiMessageSquare /> Messages
                        </button>
                    )}

                    <button
                        onClick={() => setActiveTab("categories")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'categories' ? 'bg-blue-50 text-blue-600 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                        <FiGrid /> Catégories
                    </button>
                    <button
                        onClick={() => setActiveTab("products")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'products' ? 'bg-blue-50 text-blue-600 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                        <FiBox /> Produits
                    </button>
                </nav>
                <div className="p-4 border-t">
                    <Link to="/" className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition">
                        <FiArrowLeft /> Retour au site
                    </Link>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-8">
                <header className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 capitalize">Gestion des {activeTab}</h2>
                    {(activeTab === "users" || activeTab === "products") && (
                        <button
                            onClick={() => openModal("add")}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
                        >
                            <FiPlus /> Ajouter
                        </button>
                    )}
                </header>

                {loading ? (
                    <p>Chargement...</p>
                ) : (
                    <>
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">

                            {/* ORDERS TABLE */}
                            {activeTab === "orders" && (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                                            <tr>
                                                <th className="p-4">ID</th>
                                                <th className="p-4">Client</th>
                                                <th className="p-4">Total</th>
                                                <th className="p-4">Date</th>
                                                <th className="p-4">Statut</th>
                                                <th className="p-4">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {data.map(order => (
                                                <tr key={order._id} className="hover:bg-gray-50">
                                                    <td className="p-4 font-mono text-xs">{order._id.slice(-6).toUpperCase()}</td>
                                                    <td className="p-4">
                                                        <div className="font-semibold">{order.user?.nom} {order.user?.prenom}</div>
                                                        <div className="text-xs text-gray-500">{order.user?.email}</div>
                                                    </td>
                                                    <td className="p-4 font-bold">{order.totalPrice?.toFixed(3)} TND</td>
                                                    <td className="p-4 text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                                                    <td className="p-4">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold 
                                     ${order.status === 'Livré' ? 'bg-green-100 text-green-700' :
                                                                order.status === 'Annulé' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                            {order.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-4">
                                                        <select
                                                            value={order.status}
                                                            onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                                                            className="border rounded p-1 text-sm bg-white"
                                                        >
                                                            <option>En attente</option>
                                                            <option>Confirmé</option>
                                                            <option>Expédié</option>
                                                            <option>Livré</option>
                                                            <option>Annulé</option>
                                                        </select>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* USERS TABLE */}
                            {activeTab === "users" && (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                                            <tr>
                                                <th className="p-4">Image</th>
                                                <th className="p-4">Nom</th>
                                                <th className="p-4">Email</th>
                                                <th className="p-4">Rôle</th>
                                                <th className="p-4 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {data.map(user => (
                                                <tr key={user._id} className="hover:bg-gray-50">
                                                    <td className="p-4">
                                                        <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center">
                                                            {user.photo && user.photo !== "default.png" ? (
                                                                <img
                                                                    src={user.photo.startsWith('http') ? user.photo : `http://localhost:5000/uploads/${user.photo}`}
                                                                    alt={user.nom}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <FiUsers className="text-gray-400" />
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="p-4 font-medium capitalize">{user.prenom} {user.nom}</td>
                                                    <td className="p-4 text-gray-600">{user.email}</td>
                                                    <td className="p-4">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                                                            {user.role}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 flex gap-2 justify-end">
                                                        <button onClick={() => openModal("edit", user)} className="p-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"><FiEdit2 /></button>
                                                        <button onClick={() => handleDelete(user._id)} className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-100"><FiTrash2 /></button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* PRODUCTS TABLE */}
                            {activeTab === "products" && (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                                            <tr>
                                                <th className="p-4">Image</th>
                                                <th className="p-4">Produit</th>
                                                <th className="p-4">Vendeur</th>
                                                <th className="p-4">Prix</th>
                                                <th className="p-4">Stock</th>
                                                <th className="p-4">Catégorie</th>
                                                <th className="p-4 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {data.map(item => (
                                                <tr key={item._id} className="hover:bg-gray-50">
                                                    <td className="p-4">
                                                        <img
                                                            src={item.image?.startsWith('http') ? item.image : `http://localhost:5000/uploads/${item.image}`}
                                                            className="w-12 h-12 rounded object-cover"
                                                            alt=""
                                                        />
                                                    </td>
                                                    <td className="p-4 font-medium">{item.nomProduit}</td>
                                                    <td className="p-4 text-sm text-gray-600">
                                                        {item.user ? `${item.user.prenom || ''} ${item.user.nom || ''}` : 'Inconnu'}
                                                    </td>
                                                    <td className="p-4 font-bold">{item.prix} DT</td>
                                                    <td className="p-4">
                                                        {item.stock > 0 ? <span className="text-green-600">{item.stock}</span> : <span className="text-red-500">Hors stock</span>}
                                                    </td>
                                                    <td className="p-4 capitalize text-sm text-gray-500">{item.genre} / {item.categoryId?.nom || 'N/A'}</td>
                                                    <td className="p-4 flex gap-2 justify-end">
                                                        <button onClick={() => openModal("edit", item)} className="p-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"><FiEdit2 /></button>
                                                        <button onClick={() => handleDelete(item._id)} className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-100"><FiTrash2 /></button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* CATEGORIES TABLE */}
                            {activeTab === "categories" && (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                                            <tr>
                                                <th className="p-4">Nom</th>
                                                <th className="p-4">Description</th>
                                                <th className="p-4 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {data.map(cat => (
                                                <tr key={cat._id} className="hover:bg-gray-50">
                                                    <td className="p-4 font-medium capitalize">{cat.nom}</td>
                                                    <td className="p-4 text-gray-600 truncate max-w-xs">{cat.description}</td>
                                                    <td className="p-4 flex gap-2 justify-end">
                                                        <button onClick={() => openModal("edit", cat)} className="p-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"><FiEdit2 /></button>
                                                        <button onClick={() => handleDelete(cat._id)} className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-100"><FiTrash2 /></button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* CONTACTS TABLE */}
                            {activeTab === "contacts" && (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                                            <tr>
                                                <th className="p-4">Date</th>
                                                <th className="p-4">Nom</th>
                                                <th className="p-4">Email</th>
                                                <th className="p-4">Sujet</th>
                                                <th className="p-4">Message</th>
                                                <th className="p-4 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {data.map(msg => (
                                                <tr key={msg._id} className={`hover:bg-gray-50 ${!msg.isRead ? 'bg-blue-50' : ''}`}>
                                                    <td className="p-4 text-xs text-gray-500 whitespace-nowrap">
                                                        {new Date(msg.createdAt).toLocaleDateString()} {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </td>
                                                    <td className="p-4 font-medium">{msg.nom}</td>
                                                    <td className="p-4 text-sm text-gray-600">{msg.email}</td>
                                                    <td className="p-4 font-semibold text-gray-800">{msg.sujet}</td>
                                                    <td className="p-4 text-sm text-gray-600 max-w-sm truncate" title={msg.message}>{msg.message}</td>
                                                    <td className="p-4 flex gap-2 justify-end">
                                                        <button onClick={() => handleDelete(msg._id)} className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-100" title="Supprimer">
                                                            <FiTrash2 />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                        </div>

                        {/* Pagination Controls */}
                        <div className="flex justify-center items-center gap-4 mt-6 mb-8">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                            >
                                Précédent
                            </button>
                            <span className="font-medium text-gray-600">Page {page} sur {totalPages}</span>
                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                            >
                                Suivant
                            </button>
                        </div>
                    </>
                )}
            </div>

            {/* MODAL (Generic for both User & Product forms simply handled) */}
            <AnimatePresence>
                {isModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/5 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
                    >
                        <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-lg">
                            <h3 className="text-xl font-bold mb-6">
                                {currentAction === 'add' ? 'Ajouter' : 'Modifier'} {activeTab === 'users' ? 'Utilisateur' : activeTab === 'products' ? 'Produit' : 'Catégorie'}
                            </h3>

                            <form onSubmit={submitForm} className="space-y-4">
                                {/* USER FORM */}
                                {activeTab === 'users' && (
                                    <>
                                        <input type="text" placeholder="Nom" className="w-full p-2 border rounded" value={userForm.nom} onChange={e => setUserForm({ ...userForm, nom: e.target.value })} required />
                                        <input type="text" placeholder="Prénom" className="w-full p-2 border rounded" value={userForm.prenom} onChange={e => setUserForm({ ...userForm, prenom: e.target.value })} />
                                        <input type="email" placeholder="Email" className="w-full p-2 border rounded" value={userForm.email} onChange={e => setUserForm({ ...userForm, email: e.target.value })} required />
                                        <select className="w-full p-2 border rounded" value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })}>
                                            <option value="client">Client</option>
                                            <option value="vendeur">Vendeur</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                        {currentAction === 'add' && (
                                            <input type="password" placeholder="Mot de passe" className="w-full p-2 border rounded" value={userForm.motDePasse} onChange={e => setUserForm({ ...userForm, motDePasse: e.target.value })} required />
                                        )}
                                    </>
                                )}

                                {/* PRODUCT FORM */}
                                {activeTab === 'products' && (
                                    <>
                                        <input type="text" placeholder="Nom Produit" className="w-full p-2 border rounded" value={productForm.nomProduit} onChange={e => setProductForm({ ...productForm, nomProduit: e.target.value })} required />
                                        <textarea placeholder="Description" className="w-full p-2 border rounded" value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} />
                                        <div className="grid grid-cols-2 gap-4">
                                            <input type="number" placeholder="Prix" className="w-full p-2 border rounded" value={productForm.prix} onChange={e => setProductForm({ ...productForm, prix: e.target.value })} required />
                                            <input type="number" placeholder="Stock" className="w-full p-2 border rounded" value={productForm.stock} onChange={e => setProductForm({ ...productForm, stock: e.target.value })} required />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <select className="w-full p-2 border rounded" value={productForm.genre} onChange={e => setProductForm({ ...productForm, genre: e.target.value })}>
                                                <option value="homme">Homme</option>
                                                <option value="femme">Femme</option>
                                                <option value="enfant">Enfant</option>
                                            </select>
                                        </div>
                                        <input type="text" placeholder="URL Image principale ou nom fichier" className="w-full p-2 border rounded" value={productForm.image} onChange={e => setProductForm({ ...productForm, image: e.target.value })} />

                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-gray-700">Images supplémentaires</label>
                                            {productForm.images.map((img, index) => (
                                                <div key={index} className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        placeholder={`URL Image ${index + 1}`}
                                                        className="w-full p-2 border rounded"
                                                        value={img}
                                                        onChange={e => {
                                                            const newImages = [...productForm.images];
                                                            newImages[index] = e.target.value;
                                                            setProductForm({ ...productForm, images: newImages });
                                                        }}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const newImages = productForm.images.filter((_, i) => i !== index);
                                                            setProductForm({ ...productForm, images: newImages });
                                                        }}
                                                        className="text-red-500 hover:text-red-700 font-bold px-2"
                                                    >
                                                        X
                                                    </button>
                                                </div>
                                            ))}
                                            <button
                                                type="button"
                                                onClick={() => setProductForm({ ...productForm, images: [...productForm.images, ""] })}
                                                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                                            >
                                                <FiPlus /> Ajouter une image
                                            </button>
                                        </div>

                                        {/* Colors and Sizes Inputs */}
                                        <input
                                            type="text"
                                            placeholder="Couleurs (ex: rouge, bleu, noir)"
                                            className="w-full p-2 border rounded"
                                            value={productForm.couleurs}
                                            onChange={e => setProductForm({ ...productForm, couleurs: e.target.value })}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Pointures (ex: 38, 39, 40)"
                                            className="w-full p-2 border rounded"
                                            value={productForm.pointures}
                                            onChange={e => setProductForm({ ...productForm, pointures: e.target.value })}
                                        />
                                        {/* Category Select Dropdown */}
                                        <select
                                            className="w-full p-2 border rounded"
                                            value={productForm.categoryId}
                                            onChange={e => setProductForm({ ...productForm, categoryId: e.target.value })}
                                            required
                                        >
                                            <option value="">Sélectionner une catégorie</option>
                                            {categoriesList.map(cat => (
                                                <option key={cat._id} value={cat._id}>{cat.nom}</option>
                                            ))}
                                        </select>
                                    </>
                                )}

                                {/* CATEGORY FORM */}
                                {activeTab === 'categories' && (
                                    <>
                                        <input
                                            type="text"
                                            placeholder="Nom de la catégorie"
                                            className="w-full p-2 border rounded"
                                            value={categoryForm.nom}
                                            onChange={e => setCategoryForm({ ...categoryForm, nom: e.target.value })}
                                            required
                                        />
                                        <textarea
                                            placeholder="Description"
                                            className="w-full p-2 border rounded"
                                            value={categoryForm.description}
                                            onChange={e => setCategoryForm({ ...categoryForm, description: e.target.value })}
                                        />
                                    </>
                                )}

                                <div className="flex justify-end gap-3 mt-6">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded">Annuler</button>
                                    <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Enregistrer</button>
                                </div>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            <ToastContainer />
        </div >
    );
}

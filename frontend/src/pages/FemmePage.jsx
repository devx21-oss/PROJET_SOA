import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Sparkles, Filter, ChevronDown, Search } from "lucide-react";
import CardProduit from "../components/CardProduit";
import { api } from "../api/axios";

export default function FemmePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("newest");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        // Using the api instance is better if we want to handle base URL, but for now fetch is fine
        // switching to api.get to be consistent if possible, otherwise keep fetch
        // Switching to api.get to be consistent if possible, otherwise keep fetch
        // Use server-side filtering with a higher limit to show all items
        const res = await fetch("http://localhost:5000/api/products?genre=femme&limit=100");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();

        setProducts(data.products || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    // 1. Search Filter
    const term = searchTerm.trim().toLowerCase();
    if (term) {
      result = result.filter((p) => {
        const name = (p.nomProduit || "").toLowerCase();
        const desc = (p.description || "").toLowerCase();
        return name.includes(term) || desc.includes(term);
      });
    }

    // 2. Sorting
    result.sort((a, b) => {
      const priceA = a.prix || 0;
      const priceB = b.prix || 0;

      switch (sortBy) {
        case "price-asc":
          return priceA - priceB;
        case "price-desc":
          return priceB - priceA;
        case "newest":
        default:
          // If we had a date field we would sort by it. 
          // For now, assuming default DB order (or _id) is creation time approx.
          // We can verify if there is createdAt. If not, return 0.
          return 0;
      }
    });

    return result;
  }, [products, searchTerm, sortBy]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative mb-12 rounded-3xl overflow-hidden bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white shadow-2xl"
      >
        <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]"></div>
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-500/30 rounded-full blur-3xl"></div>

        <div className="relative z-10 px-8 py-16 md:py-20 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 mb-4 text-pink-100 bg-white/10 w-fit px-4 py-1.5 rounded-full backdrop-blur-md mx-auto md:mx-0"
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium tracking-wide border-r border-white/20 pr-3 mr-3">Collection 2025</span>
              <span className="text-sm font-bold">Nouvelle Arrivée</span>
            </motion.div>

            <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tight leading-tight">
              Collection <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-200 to-white">Femme</span>
            </h1>
            <p className="text-lg md:text-xl text-pink-50/90 font-light leading-relaxed max-w-lg mx-auto md:mx-0">
              Découvrez notre sélection exclusive. L'élégance rencontre le confort dans chaque paire.
            </p>
          </div>

          <div className="hidden md:block">
            {/* Visual element or decorative icon */}
            <div className="w-32 h-32 border-4 border-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <span className="text-5xl">👠</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Filters & Controls */}
      <div className="sticky top-20 z-30 bg-white/80 backdrop-blur-lg rounded-2xl shadow-sm border border-gray-100 p-4 mb-8">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">

          {/* Search */}
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Rechercher un modèle..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-purple-200 outline-none transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ✖
              </button>
            )}
          </div>

          {/* Sort & Stats */}
          <div className="flex items-center gap-4 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            <div className="flex items-center gap-2 text-sm text-gray-500 whitespace-nowrap bg-gray-50 px-4 py-2.5 rounded-xl">
              <span className="font-bold text-gray-900">{filteredProducts.length}</span> Modèles
            </div>

            <div className="relative group">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-gray-50 pl-4 pr-10 py-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-200 cursor-pointer hover:bg-gray-100 transition-colors"
              >
                <option value="newest">Nouveautés</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 h-96 animate-pulse">
              <div className="w-full h-48 bg-gray-200 rounded-xl mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div
          className="text-center py-20"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-50 rounded-full mb-4">
            <Filter className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun modèle trouvé</h3>
          <p className="text-gray-500">Essayez de modifier vos filtres de recherche.</p>
          <button
            onClick={() => { setSearchTerm(""); setSortBy("newest"); }}
            className="mt-6 px-6 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition"
          >
            Voir tout
          </button>
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          // Key helps force re-render if sort changes drastically, but avoiding for smooth search
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
        >
          {/* Fallback to simple map if motion fails, but motion is standard */}
          {filteredProducts.map((p) => (
            <motion.div key={p._id} variants={itemVariants}>
              <CardProduit produit={p} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

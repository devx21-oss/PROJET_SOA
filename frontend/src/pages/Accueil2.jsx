import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ChevronRight, Sparkles, Shield, Truck, RefreshCw, Star, TrendingUp, Users, Package, Clock, Award, CheckCircle, Zap, Heart } from "lucide-react";
import CardProduit from "../components/CardProduit";
import Chatbot from "../components/Chatbot";

// Images de fond optimisées
const IMAGES = [
  "/images/img1.webp",
  "/images/img2.webp",
  "/images/img3.webp",
  "/images/img4.webp",
  "/images/img5.webp",
];

// Routes
const ROUTES = {
  COLLECTION: "/collection",
  FEMME: "/femme",
  HOMME: "/homme",
  ENFANT: "/enfant",
  NOUVEAUTES: "/nouveautes",
  DECOUVERTE: "/decouverte",
};

// Features principales
const FEATURES = [
  { 
    icon: <Truck className="w-6 h-6" />, 
    title: "Livraison Express", 
    desc: "24-48h en France" 
  },
  { 
    icon: <RefreshCw className="w-6 h-6" />, 
    title: "Retours Gratuits", 
    desc: "30 jours pour décider" 
  },
  { 
    icon: <Shield className="w-6 h-6" />, 
    title: "Paiement Sécurisé", 
    desc: "Cryptage SSL" 
  },
  {
    icon: <Package className="w-6 h-6" />,
    title: "Emballage Premium",
    desc: "Boîte cadeau luxueuse"
  },
  {
    icon: <Clock className="w-6 h-6" />,
    title: "Service Client 7j/7",
    desc: "Disponible de 8h à 22h"
  },
  {
    icon: <Award className="w-6 h-6" />,
    title: "Produits Certifiés",
    desc: "Qualité garantie"
  }
];

export default function Accueil() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page] = useState(1);
  const [totalPages] = useState(1);
  const itemsPerPage = 6;

  // Effet de parallaxe et tracking souris
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX - window.innerWidth / 2) * 0.01,
        y: (e.clientY - window.innerHeight / 2) * 0.01,
      });
    };

    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("scroll", handleScroll);
    
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Simuler le chargement des produits (remplacer par votre API)
  useEffect(() => {
    const fetchProduits = async () => {
      try {
        setLoading(true);
        setError("");
        
        // Simuler un délai de chargement
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Produits fictifs - remplacer par votre appel API
        const produitsSimules = [
          {
            _id: "1",
            nom: "Sneakers Luxe Édition Limitée",
            prix: 189.99,
            image: "/images/sneakers1.jpg",
            categorie: "sneakers",
            promotion: 15,
            nouveaute: true,
            note: 4.9
          },
          {
            _id: "2",
            nom: "Baskets Confort Premium",
            prix: 149.99,
            image: "/images/sneakers2.jpg",
            categorie: "sneakers",
            promotion: 10,
            bestseller: true,
            note: 4.7
          },
          {
            _id: "3",
            nom: "Chaussures Sport Élégantes",
            prix: 169.99,
            image: "/images/sneakers3.jpg",
            categorie: "sport",
            nouveaute: true,
            note: 4.8
          },
          {
            _id: "4",
            nom: "Escarpins Design Audacieux",
            prix: 219.99,
            image: "/images/escarpins1.jpg",
            categorie: "escarpins",
            promotion: 20,
            note: 4.6
          },
          {
            _id: "5",
            nom: "Sandales Été Collection",
            prix: 129.99,
            image: "/images/sandales1.jpg",
            categorie: "sandales",
            bestseller: true,
            note: 4.5
          },
          {
            _id: "6",
            nom: "Bottes Cuir Authentique",
            prix: 259.99,
            image: "/images/bottes1.jpg",
            categorie: "bottes",
            promotion: 25,
            note: 4.9
          }
        ];
        
        setProduits(produitsSimules);
      } catch (err) {
        console.error("Erreur fetch produits:", err);
        setError("Erreur lors du chargement des produits.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduits();
  }, [page]);

  // Catégories principales
  const categories = [
    { nom: "Femme", route: ROUTES.FEMME, color: "from-pink-500 to-rose-500" },
    { nom: "Homme", route: ROUTES.HOMME, color: "from-blue-500 to-indigo-500" },
    { nom: "Enfant", route: ROUTES.ENFANT, color: "from-green-500 to-emerald-500" },
    { nom: "Nouveautés", route: ROUTES.NOUVEAUTES, color: "from-purple-500 to-violet-500" },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-gray-50 to-white">
      {/* Background Dynamique avec Parallax */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className="absolute inset-0 grid grid-cols-3 grid-rows-2 gap-4 p-4 opacity-20"
          style={{
            transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
            transition: "transform 0.3s ease-out"
          }}
        >
          {IMAGES.map((src, i) => (
            <div 
              key={i}
              className="relative rounded-2xl overflow-hidden transform hover:scale-105 transition-transform duration-700"
              style={{
                transform: `translateY(${scrollY * 0.02}px)`,
              }}
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>
          ))}
        </div>
        
        {/* Effets de lumière animés */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/60 to-white/40" />

      {/* Main Content */}
      <main className="relative z-20">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 py-16 md:py-24">
          <div className="text-center">
            {/* Badge animé */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full text-white text-sm font-semibold mb-8 animate-bounce">
              <Sparkles className="w-4 h-4" />
              NOUVELLE COLLECTION 2025
            </div>

            {/* Titre principal */}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight mb-6">
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent bg-size-200 animate-gradient">
                StepLux
              </span>
              <br />
              <span className="text-gray-900">
                Redéfinissez votre <span className="italic">style</span>
              </span>
            </h1>

            {/* Sous-titre */}
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto mb-10 leading-relaxed font-light">
              Des sneakers qui allient <span className="font-semibold text-gray-800">design audacieux</span>,
              <span className="font-semibold text-gray-800"> confort premium</span> et 
              <span className="font-semibold text-gray-800"> durabilité exceptionnelle</span>.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link
                to={ROUTES.COLLECTION}
                className="group relative px-10 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300 focus:ring-opacity-50"
                aria-label="Explorer notre collection de chaussures"
              >
                <span className="flex items-center justify-center gap-3">
                  Explorer notre collection
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                </span>
              </Link>

              <Link
                to={ROUTES.DECOUVERTE}
                className="group px-10 py-4 bg-white/80 backdrop-blur-sm text-gray-900 border-2 border-gray-200 rounded-xl text-lg font-semibold hover:bg-white hover:border-gray-300 hover:shadow-2xl transition-all duration-500 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-gray-300 focus:ring-opacity-50"
                aria-label="Découvrir notre vidéo de présentation"
              >
                <span className="flex items-center justify-center gap-3">
                  Voir la Vidéo
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white">
                    ▶
                  </div>
                </span>
              </Link>
            </div>

            {/* Stats impressionnantes */}
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 text-center mb-16">
              <div className="transform hover:scale-110 transition-transform duration-300">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  50K+
                </div>
                <div className="text-gray-600 text-sm font-medium mt-2">
                  <Users className="inline-block mr-2" />
                  Clients Satisfaits
                </div>
              </div>
              <div className="transform hover:scale-110 transition-transform duration-300">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  120+
                </div>
                <div className="text-gray-600 text-sm font-medium mt-2">
                  <Package className="inline-block mr-2" />
                  Modèles Exclusifs
                </div>
              </div>
              <div className="transform hover:scale-110 transition-transform duration-300">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  4.9★
                </div>
                <div className="text-gray-600 text-sm font-medium mt-2">
                  <Star className="inline-block mr-2" />
                  Avis Clients
                </div>
              </div>
              <div className="transform hover:scale-110 transition-transform duration-300">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  24h
                </div>
                <div className="text-gray-600 text-sm font-medium mt-2">
                  <Zap className="inline-block mr-2" />
                  Livraison Express
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="max-w-6xl mx-auto px-4 py-12">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-900">
            Pourquoi choisir <span className="text-blue-600">StepLux</span> ?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature, index) => (
              <div
                key={index}
                className="group bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-gray-100 shadow-lg hover:shadow-2xl hover:scale-105 hover:border-blue-200 transition-all duration-500 hover:-translate-y-2"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="inline-flex p-3 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl text-blue-600 group-hover:scale-110 transition-transform duration-500 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Catégories */}
        <section className="max-w-6xl mx-auto px-4 py-16">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-900">
            Explorez par <span className="text-blue-600">catégorie</span>
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <Link
                key={index}
                to={category.route}
                className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
              >
                <div className={`h-48 bg-gradient-to-br ${category.color} relative overflow-hidden`}>
                  <div className="absolute inset-0 flex items-center justify-center text-white">
                    <div className="text-center p-6">
                      <h3 className="text-2xl font-bold mb-2">{category.nom}</h3>
                      <p className="opacity-90">Découvrir →</p>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors duration-300" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Produits Populaires */}
        <section className="max-w-7xl mx-auto px-4 py-16">
          <div className="flex flex-col md:flex-row justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                Nos <span className="text-blue-600">produits</span> populaires
              </h2>
              <p className="text-gray-600 mt-2">
                Découvrez nos meilleures ventes et nouveautés
              </p>
            </div>
            <Link
              to={ROUTES.COLLECTION}
              className="mt-4 md:mt-0 flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all"
            >
              Voir toute la collection
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              <p className="mt-4 text-gray-600">Chargement des produits...</p>
            </div>
          )}

          {error && (
            <div className="text-center py-12 text-red-600 bg-red-50 rounded-xl">
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {produits.map((produit) => (
                  <div
                    key={produit._id}
                    className="transform hover:scale-105 transition-transform duration-300"
                  >
                    <CardProduit produit={produit} />
                  </div>
                ))}
              </div>

              {/* Badges de confiance */}
              <div className="mt-16 grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm text-center">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <h3 className="font-semibold text-gray-900">Garantie 2 ans</h3>
                  <p className="text-gray-600 text-sm mt-1">Sur tous nos produits</p>
                </div>
                <div className="bg-white rounded-xl p-6 shadow-sm text-center">
                  <Heart className="w-12 h-12 text-red-500 mx-auto mb-4" />
                  <h3 className="font-semibold text-gray-900">Produits éthiques</h3>
                  <p className="text-gray-600 text-sm mt-1">Fabriqués responsablement</p>
                </div>
                <div className="bg-white rounded-xl p-6 shadow-sm text-center">
                  <TrendingUp className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                  <h3 className="font-semibold text-gray-900">Tendance 2024</h3>
                  <p className="text-gray-600 text-sm mt-1">Styles les plus populaires</p>
                </div>
                <div className="bg-white rounded-xl p-6 shadow-sm text-center">
                  <Star className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                  <h3 className="font-semibold text-gray-900">Qualité premium</h3>
                  <p className="text-gray-600 text-sm mt-1">Matériaux de haute qualité</p>
                </div>
              </div>
            </>
          )}
        </section>

        {/* CTA Final */}
        <section className="max-w-6xl mx-auto px-4 py-20">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-1/3 translate-y-1/3"></div>
            
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Prêt à redéfinir votre style ?
              </h2>
              <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                Rejoignez plus de 50 000 clients satisfaits et découvrez le confort exceptionnel de StepLux.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to={ROUTES.COLLECTION}
                  className="px-8 py-4 bg-white text-blue-600 font-semibold rounded-xl hover:bg-gray-100 transition-all"
                >
                  Commander maintenant
                </Link>
                <Link
                  to={ROUTES.DECOUVERTE}
                  className="px-8 py-4 bg-transparent border-2 border-white font-semibold rounded-xl hover:bg-white/20 transition-all"
                >
                  En savoir plus
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Scroll indicator */}
      <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-30 animate-bounce">
        <div className="flex flex-col items-center">
          <div className="text-gray-600 text-sm mb-1">Défiler</div>
          <div className="w-6 h-10 border-2 border-gray-300 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-gray-400 rounded-full mt-2 animate-scroll" />
          </div>
        </div>
      </div>

      {/* Chatbot 
      <div className="fixed bottom-8 right-8 z-30">
        <button 
          className="w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white shadow-2xl hover:scale-110 transition-transform duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300"
          aria-label="Ouvrir le chat d'assistance"
        >
          💬
        </button>
      </div>*/}

      {/* Styles CSS pour animations */}
      <style jsx>{`
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        @keyframes scroll {
          0% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(10px); opacity: 0; }
        }
        
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
        
        .animate-scroll {
          animation: scroll 2s ease-in-out infinite;
        }
        
        .bg-size-200 {
          background-size: 200% auto;
        }
      `}</style>

      {/* Chatbot Component */}
      <Chatbot />
    </div>
  );
}
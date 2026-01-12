import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ChevronRight, Sparkles, Shield, Truck, RefreshCw } from "lucide-react";

// Images optimisées - Utiliser WebP pour de meilleures performances
const IMAGES = [
  "/images/img1.webp",
  "/images/img2.webp",
  "/images/img3.webp",
  "/images/img4.webp",
  "/images/img5.webp",
];

// Ajout de la constante ROUTES
const ROUTES = {
  FEMME: "/femme",
  DECOUVERTE: "/decouverte",
};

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
];

export default function Accueil() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);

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

  // Styles CSS pour animations
  const styles = `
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
  `;

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-gray-50 to-white">
      {/* Ajout des styles CSS */}
      <style>{styles}</style>
      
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

      {/* Main Content avec animations */}
      <main className="relative z-20 max-w-6xl mx-auto px-4 py-16">
        <div className="text-center">
          {/* Badge animé */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full text-white text-sm font-semibold mb-8 animate-bounce">
            <Sparkles className="w-4 h-4" />
            NOUVELLE COLLECTION 2025
          </div>

          {/* Titre principal avec effet gradiant animé */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight mb-6">
            <span 
              className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
              style={{
                backgroundSize: "200% 200%",
                animation: "gradient 3s ease infinite"
              }}
            >
              StepLux
            </span>
            <br />
            <span className="text-gray-900">
              Redéfinissez votre <span className="italic">style</span>
            </span>
          </h1>

          {/* Sous-titre avec animation typewriter */}
          <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed font-light">
            Des sneakers qui allient <span className="font-semibold text-gray-800">design audacieux</span>,
            <span className="font-semibold text-gray-800"> confort premium</span> et 
            <span className="font-semibold text-gray-800"> durabilité exceptionnelle</span>.
          </p>

          {/* CTA Buttons avec hover effects - CORRIGÉ */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link
              to={ROUTES.FEMME}
              className="group relative inline-flex items-center justify-center px-10 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300 focus:ring-opacity-50"
              aria-label="Explorer notre collection de chaussures"
            >
              <span className="flex items-center gap-3">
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

          {/* Features Grid avec animations stagger */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-12">
            {FEATURES.map((feature, index) => (
              <div
                key={index}
                className="group bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-2xl hover:scale-105 hover:border-blue-200 transition-all duration-500 hover:-translate-y-2"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="inline-flex p-3 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl text-blue-600 group-hover:scale-110 transition-transform duration-500 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>

          {/* Stats impressionnantes */}
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 text-center">
            <div className="transform hover:scale-110 transition-transform duration-300">
              <div 
                className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                style={{
                  backgroundSize: "200% auto"
                }}
              >
                50K+
              </div>
              <div className="text-gray-600 text-sm font-medium mt-2">
                Clients Satisfaits
              </div>
            </div>
            <div className="transform hover:scale-110 transition-transform duration-300">
              <div 
                className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                style={{
                  backgroundSize: "200% auto"
                }}
              >
                120+
              </div>
              <div className="text-gray-600 text-sm font-medium mt-2">
                Modèles Exclusifs
              </div>
            </div>
            <div className="transform hover:scale-110 transition-transform duration-300">
              <div 
                className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                style={{
                  backgroundSize: "200% auto"
                }}
              >
                4.9★
              </div>
              <div className="text-gray-600 text-sm font-medium mt-2">
                Avis Clients
              </div>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="mt-20 animate-bounce">
            <div className="w-6 h-10 border-2 border-gray-300 rounded-full mx-auto flex justify-center">
              <div 
                className="w-1 h-3 bg-gray-400 rounded-full mt-2"
                style={{
                  animation: "scroll 2s ease-in-out infinite"
                }}
              />
            </div>
            <p className="text-gray-500 text-sm mt-2">Découvrez plus</p>
          </div>
        </div>
      </main>

      {/* Floating elements */}
      <div className="fixed bottom-8 right-8 z-30 hidden md:block">
        <button 
          className="w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white shadow-2xl hover:scale-110 transition-transform duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300"
          aria-label="Ouvrir le chat d'assistance"
        >
          💬
        </button>
      </div>
    </div>
  );
}
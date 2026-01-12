export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-10 mt-10">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Logo + Description */}
        <div>
          <h2 className="text-2xl font-bold text-white">StepLux</h2>
          <p className="mt-4 text-sm leading-relaxed">
            StepLux — votre boutique spécialisée dans les chaussures tendance et de qualité.
            Style, confort et élégance pour chaque pas.
          </p>
        </div>

        {/* Useful Links */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-3">Liens utiles</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="/" className="hover:text-white transition">Accueil</a></li>
            <li><a href="/femme" className="hover:text-white transition">Femmes</a></li>
            <li><a href="/homme" className="hover:text-white transition">Hommes</a></li>
            <li><a href="/contact" className="hover:text-white transition">Contact</a></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-3">Newsletter</h3>
          <p className="text-sm mb-4">Recevez les dernières tendances et offres exclusives.</p>
          <div className="flex">
            <input
              type="email"
              placeholder="Votre email"
              className="flex-1 px-3 py-2 rounded-l-md bg-gray-800 border border-gray-700 text-sm focus:outline-none"
            />
            <button className="px-4 py-2 bg-blue-600 text-white text-sm rounded-r-md hover:bg-blue-700 transition">
              S'abonner
            </button>
          </div>
        </div>

      </div>

      <div className="border-t border-gray-700 mt-10 pt-5 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} StepLux — Tous droits réservés.
      </div>
    </footer>
  );
}

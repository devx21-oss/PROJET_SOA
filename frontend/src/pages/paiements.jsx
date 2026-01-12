import React, { useState, useEffect, useCallback, useMemo } from "react";
import { api } from "../api/axios";
import { 
  FiEye, 
  FiSearch, 
  FiFilter, 
  FiCreditCard, 
  FiDollarSign, 
  FiCheckCircle, 
  FiXCircle, 
  FiClock,
  FiTrendingUp,
  FiShoppingCart,
  FiUser,
  FiCalendar,
  FiDownload,
  FiRefreshCw
} from "react-icons/fi";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const GestionPaiements = () => {
  const [paiements, setPaiements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statutFilter, setStatutFilter] = useState("");
  const [methodeFilter, setMethodeFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedPaiement, setSelectedPaiement] = useState(null);
  const [currentUserRole, setCurrentUserRole] = useState("admin"); // À récupérer depuis le token
  const [stats, setStats] = useState({
    total: 0,
    reussis: 0,
    enAttente: 0,
    echoues: 0,
    chiffreAffaires: 0
  });

  // Utilisation de useCallback pour mémoriser les fonctions
  const fetchPaiements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const endpoint = currentUserRole === "admin" ? "/payments" : "/payments/mes-paiements";
      
      const res = await api.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setPaiements(res.data);
      calculateStats(res.data);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement des paiements");
      toast.error("Erreur lors du chargement des paiements");
    } finally {
      setLoading(false);
    }
  }, [currentUserRole]);

  useEffect(() => {
    fetchPaiements();
  }, [fetchPaiements]);

  const calculateStats = (data) => {
    const total = data.length;
    const reussis = data.filter(p => p.statut === "réussi").length;
    const enAttente = data.filter(p => p.statut === "en attente").length;
    const echoues = data.filter(p => p.statut === "échoué").length;
    const chiffreAffaires = data
      .filter(p => p.statut === "réussi")
      .reduce((sum, p) => sum + p.montant, 0);

    setStats({
      total,
      reussis,
      enAttente,
      echoues,
      chiffreAffaires
    });
  };

  // Filtrage des paiements
  const filteredPaiements = useMemo(() => {
    return paiements.filter(paiement => {
      const matchesSearch = 
        search === "" ||
        paiement.transactionId?.toLowerCase().includes(search.toLowerCase()) ||
        paiement.user?.nom?.toLowerCase().includes(search.toLowerCase()) ||
        paiement.user?.email?.toLowerCase().includes(search.toLowerCase());

      const matchesStatut = !statutFilter || paiement.statut === statutFilter;
      const matchesMethode = !methodeFilter || paiement.methode === methodeFilter;
      
      const matchesDate = !dateFilter || 
        format(new Date(paiement.createdAt), 'yyyy-MM-dd') === dateFilter;

      return matchesSearch && matchesStatut && matchesMethode && matchesDate;
    });
  }, [paiements, search, statutFilter, methodeFilter, dateFilter]);

  // Simuler un paiement (pour la démo)
  const handleSimulerPaiement = async (orderId) => {
    if (!window.confirm("Simuler le paiement de cette commande ?")) return;
    
    try {
      const token = localStorage.getItem("token");
      await api.post("/payments", {
        orderId,
        methode: "carte"
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success("Paiement simulé avec succès");
      fetchPaiements();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors du paiement");
    }
  };

  // Afficher les détails d'un paiement
  const showDetails = (paiement) => {
    setSelectedPaiement(paiement);
  };

  // Exporter les données (simulation)
  const handleExport = () => {
    const dataStr = JSON.stringify(filteredPaiements, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `paiements-stepLux-${format(new Date(), 'yyyy-MM-dd')}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    toast.success("Export des données lancé");
  };

  // Formater le montant
  const formatMontant = (montant) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(montant);
  };

  // Formater la date
  const formatDate = (dateString) => {
    return format(new Date(dateString), 'dd MMM yyyy HH:mm', { locale: fr });
  };

  // Obtenir la couleur en fonction du statut
  const getStatutColor = (statut) => {
    switch (statut) {
      case "réussi": return "bg-green-100 text-green-800";
      case "en attente": return "bg-yellow-100 text-yellow-800";
      case "échoué": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Obtenir l'icône en fonction du statut
  const getStatutIcon = (statut) => {
    switch (statut) {
      case "réussi": return <FiCheckCircle className="mr-2" />;
      case "en attente": return <FiClock className="mr-2" />;
      case "échoué": return <FiXCircle className="mr-2" />;
      default: return null;
    }
  };

  // Obtenir l'icône en fonction de la méthode
  const getMethodeIcon = (methode) => {
    switch (methode) {
      case "carte": return <FiCreditCard className="mr-2" />;
      case "paypal": return <FiDollarSign className="mr-2" />;
      case "livraison": return <FiShoppingCart className="mr-2" />;
      default: return null;
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <ToastContainer position="top-right" autoClose={3000} />
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Gestion des Paiements</h1>
        <p className="text-gray-600 mt-2">
          {currentUserRole === "admin" 
            ? "Suivez tous les paiements de votre boutique" 
            : "Consultez l'historique de vos paiements"}
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
          <div className="flex items-center">
            <FiCreditCard className="text-blue-500 mr-3" size={24} />
            <div>
              <h3 className="text-sm font-medium text-gray-500">Total paiements</h3>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500">
          <div className="flex items-center">
            <FiCheckCircle className="text-green-500 mr-3" size={24} />
            <div>
              <h3 className="text-sm font-medium text-gray-500">Paiements réussis</h3>
              <p className="text-2xl font-bold">{stats.reussis}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-yellow-500">
          <div className="flex items-center">
            <FiClock className="text-yellow-500 mr-3" size={24} />
            <div>
              <h3 className="text-sm font-medium text-gray-500">En attente</h3>
              <p className="text-2xl font-bold">{stats.enAttente}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-red-500">
          <div className="flex items-center">
            <FiXCircle className="text-red-500 mr-3" size={24} />
            <div>
              <h3 className="text-sm font-medium text-gray-500">Échoués</h3>
              <p className="text-2xl font-bold">{stats.echoues}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-purple-500">
          <div className="flex items-center">
            <FiTrendingUp className="text-purple-500 mr-3" size={24} />
            <div>
              <h3 className="text-sm font-medium text-gray-500">Chiffre d'affaires</h3>
              <p className="text-2xl font-bold">{formatMontant(stats.chiffreAffaires)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
          {/* Barre de recherche */}
          <div className="relative flex-grow">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par ID transaction, nom ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-300 p-2 pl-10 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filtres */}
          <div className="flex flex-wrap gap-2 w-full lg:w-auto">
            <select
              value={statutFilter}
              onChange={(e) => setStatutFilter(e.target.value)}
              className="border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Tous les statuts</option>
              <option value="réussi">Réussis</option>
              <option value="en attente">En attente</option>
              <option value="échoué">Échoués</option>
            </select>

            <select
              value={methodeFilter}
              onChange={(e) => setMethodeFilter(e.target.value)}
              className="border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Toutes les méthodes</option>
              <option value="carte">Carte bancaire</option>
              <option value="paypal">PayPal</option>
              <option value="livraison">Paiement à la livraison</option>
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            <div className="flex gap-2">
              <button 
                onClick={() => {
                  setSearch("");
                  setStatutFilter("");
                  setMethodeFilter("");
                  setDateFilter("");
                }}
                className="flex items-center gap-2 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                <FiRefreshCw /> Réinitialiser
              </button>
              
              {currentUserRole === "admin" && (
                <button 
                  onClick={handleExport}
                  className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <FiDownload /> Exporter
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tableau des paiements */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-2">Chargement des paiements...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">
            {error}
          </div>
        ) : filteredPaiements.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Aucun paiement trouvé
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID Transaction
                    </th>
                    {currentUserRole === "admin" && (
                      <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Client
                      </th>
                    )}
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Montant
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Méthode
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredPaiements.map((paiement) => (
                    <tr key={paiement._id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="font-medium text-gray-900">
                          {paiement.transactionId || "N/A"}
                        </div>
                        <div className="text-xs text-gray-500">
                          Commande: {paiement.order?._id?.substring(0, 8)}...
                        </div>
                      </td>
                      
                      {currentUserRole === "admin" && (
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <FiUser className="text-gray-400 mr-2" />
                            <div>
                              <div className="font-medium">{paiement.user?.nom || "Client"}</div>
                              <div className="text-xs text-gray-500">{paiement.user?.email}</div>
                            </div>
                          </div>
                        </td>
                      )}
                      
                      <td className="py-3 px-4">
                        <div className="font-semibold text-green-600">
                          {formatMontant(paiement.montant)}
                        </div>
                      </td>
                      
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          {getMethodeIcon(paiement.methode)}
                          <span className="capitalize">{paiement.methode}</span>
                        </div>
                      </td>
                      
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatutColor(paiement.statut)}`}>
                          {getStatutIcon(paiement.statut)}
                          {paiement.statut}
                        </span>
                      </td>
                      
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          <FiCalendar className="text-gray-400 mr-2" />
                          <div className="text-sm">
                            {formatDate(paiement.createdAt)}
                          </div>
                        </div>
                      </td>
                      
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => showDetails(paiement)} 
                            className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                          >
                            <FiEye size={14} /> Détails
                          </button>
                          
                          {paiement.statut === "en attente" && currentUserRole === "admin" && (
                            <button 
                              onClick={() => handleSimulerPaiement(paiement.order?._id)}
                              className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                            >
                              Valider
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Résumé */}
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-700">
                  Affichage de <span className="font-medium">{filteredPaiements.length}</span> paiements
                </div>
                <div className="text-sm font-semibold text-gray-900">
                  Total filtré: {formatMontant(
                    filteredPaiements.reduce((sum, p) => sum + p.montant, 0)
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal de détails */}
      {selectedPaiement && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Détails du paiement</h3>
              <button 
                onClick={() => setSelectedPaiement(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiXCircle size={24} />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Colonne gauche - Informations principales */}
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-3">Informations de transaction</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">ID Transaction:</span>
                      <span className="font-medium">{selectedPaiement.transactionId || "N/A"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Montant:</span>
                      <span className="font-semibold text-green-600">
                        {formatMontant(selectedPaiement.montant)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Méthode:</span>
                      <span className="font-medium capitalize">{selectedPaiement.methode}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Statut:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatutColor(selectedPaiement.statut)}`}>
                        {selectedPaiement.statut}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-3">Informations de commande</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">ID Commande:</span>
                      <span className="font-medium">
                        {selectedPaiement.order?._id?.substring(0, 8)}...
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Statut commande:</span>
                      <span className="font-medium">{selectedPaiement.order?.status}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total commande:</span>
                      <span className="font-medium">
                        {formatMontant(selectedPaiement.order?.total || selectedPaiement.montant)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Colonne droite - Dates et utilisateur */}
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-3">Dates</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Créé le:</span>
                      <span className="font-medium">{formatDate(selectedPaiement.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Mis à jour:</span>
                      <span className="font-medium">{formatDate(selectedPaiement.updatedAt)}</span>
                    </div>
                  </div>
                </div>
                
                {currentUserRole === "admin" && selectedPaiement.user && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-700 mb-3">Informations client</h4>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <FiUser className="text-gray-400 mr-2" />
                        <div>
                          <div className="font-medium">{selectedPaiement.user.nom}</div>
                          <div className="text-sm text-gray-500">{selectedPaiement.user.email}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Actions */}
                <div className="space-y-2">
                  {selectedPaiement.statut === "en attente" && currentUserRole === "admin" && (
                    <button
                      onClick={() => {
                        handleSimulerPaiement(selectedPaiement.order?._id);
                        setSelectedPaiement(null);
                      }}
                      className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      Valider ce paiement
                    </button>
                  )}
                  
                  <button
                    onClick={() => setSelectedPaiement(null)}
                    className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Section informations */}
      {currentUserRole === "admin" && (
        <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="font-semibold text-blue-800 mb-2">Informations sur les paiements</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Les paiements "en attente" peuvent être validés manuellement</li>
            <li>• Les paiements "réussis" indiquent que la commande a été confirmée</li>
            <li>• Le chiffre d'affaires correspond à la somme des paiements réussis</li>
            <li>• Vous pouvez exporter les données pour analyse</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default GestionPaiements;
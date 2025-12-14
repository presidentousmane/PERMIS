'use client';
import { useState, useEffect } from 'react';
import { getCurrentUser, getUserData } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import PermissionForm from '@/components/PermissionForm';
import PermissionList from '@/components/PermissionList';
import 'bootstrap-icons/font/bootstrap-icons.css';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshList, setRefreshList] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const router = useRouter();

  useEffect(() => {
    const initAuth = async () => {
      try {
        console.log('🔐 Initializing auth...');
        const currentUser = await getCurrentUser();
        
        if (!currentUser) {
          console.log('❌ No user found, redirecting to login');
          router.push('/login');
          return;
        }

        console.log('✅ User found:', currentUser.uid);
        setUser(currentUser);

        console.log('📊 Fetching user data...');
        const userData = await getUserData(currentUser.uid);
        
        if (!userData) {
          console.error('❌ User data not found');
          setError('Données utilisateur non trouvées. Veuillez vous reconnecter.');
          setLoading(false);
          return;
        }

        console.log('✅ User data loaded:', userData);
        setUserData(userData);
        setLoading(false);
        setTimeout(() => setIsVisible(true), 100);
        
      } catch (error) {
        console.error('❌ Auth initialization error:', error);
        setError('Erreur lors du chargement des données. Veuillez réessayer.');
        setLoading(false);
      }
    };

    initAuth();
  }, [router]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    window.location.reload();
  };

  const handleBackToLogin = () => {
    router.push('/login');
  };

  // Statistiques simulées (à remplacer par vos vraies données)
  const stats = {
    approved: 0,
    pending: 0,
    rejected: 0,
    total: 0
  };

  if (loading) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Chargement...</span>
          </div>
          <p className="text-muted">Chargement de votre espace SICMA...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light">
        <div className="card shadow-lg border-0 rounded-3">
          <div className="card-body text-center p-5">
            <i className="bi bi-exclamation-triangle display-1 text-danger mb-3"></i>
            <h3 className="text-dark mb-3">Erreur de chargement</h3>
            <p className="text-muted mb-4">{error}</p>
            <button 
              className="btn btn-primary btn-lg rounded-3 mb-3"
              onClick={handleRetry}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              Réessayer
            </button>
            <div className="mt-2">
              <button 
                onClick={handleBackToLogin}
                className="btn btn-outline-primary btn-lg rounded-3"
              >
                <i className="bi bi-box-arrow-in-right me-2"></i>
                Retour à la connexion
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user || !userData) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light">
        <div className="card shadow-lg border-0 rounded-3">
          <div className="card-body text-center p-5">
            <i className="bi bi-person-x display-1 text-warning mb-3"></i>
            <h3 className="text-dark mb-3">Session invalide</h3>
            <p className="text-muted mb-4">Votre session a expiré ou est invalide.</p>
            <button 
              onClick={handleBackToLogin}
              className="btn btn-primary btn-lg rounded-3"
            >
              <i className="bi bi-box-arrow-in-right me-2"></i>
              Se reconnecter
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-light" style={{ 
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    }}>
      <Navbar user={user} userData={userData} />
      
      <div className="container-fluid">
        <div className="row">
          {/* Sidebar */}
          <div className="col-lg-2 col-md-3 d-none d-md-block bg-white shadow-sm min-vh-100 p-0">
            <Sidebar activePage="/dashboard" userRole={userData.role} />
          </div>

          {/* Main Content */}
          <div className="col-lg-10 col-md-9 ms-sm-auto px-4 py-4">
            <div className={`fade-in-up ${isVisible ? 'visible' : ''}`}>
              
              {/* Header avec informations utilisateur */}
              <div className="row mb-4">
                <div className="col-12">
                  <div className="card border-0 shadow-sm bg-gradient-primary text-white">
                    <div className="card-body p-4">
                      <div className="row align-items-center">
                        <div className="col-md-8">
                          <div className="d-flex align-items-center">
                            <div className="bg-white bg-opacity-20 rounded-circle p-3 me-4">
                              <i className="bi bi-person-gear fs-1 text-dark"></i>
                            </div>
                            <div>
                              <h1 className="h2 fw-bold mb-1">
                                {userData.role === 'employee' && 'Mon Espace Employé'}
                                {userData.role === 'manager' && 'Espace Manager'}
                                {userData.role === 'rh' && 'Espace Ressources Humaines'}
                              </h1>
                              <p className="mb-0 opacity-90">
                                {userData.role === 'employee' && 'Gérez vos demandes de permission en toute simplicité'}
                                {userData.role === 'manager' && 'Supervisez et validez les demandes de votre équipe'}
                                {userData.role === 'rh' && 'Administrez le système de permissions de l\'entreprise'}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="col-md-4 text-md-end">
                          <div className="d-flex flex-column flex-md-row justify-content-md-end align-items-center gap-3">
                            <span className="badge bg-white text-dark fs-6 p-2 px-3 rounded-pill">
                              <i className="bi bi-building me-2"></i>
                              {userData.service}
                            </span>
                            <span className="badge bg-light text-dark fs-6 p-2 px-3 rounded-pill">
                              <i className="bi bi-person-badge me-2"></i>
                              {userData.role.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation par onglets */}
              <div className="row mb-4">
                <div className="col-12">
                  <div className="card border-0 shadow-sm">
                    <div className="card-body p-3">
                      <ul className="nav nav-pills nav-fill" role="tablist">
                        <li className="nav-item">
                          <button 
                            className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
                            onClick={() => setActiveTab('overview')}
                          >
                            <i className="bi bi-speedometer2 me-2"></i>
                            Vue d'ensemble
                          </button>
                        </li>
                        <li className="nav-item">
                          <button 
                            className={`nav-link ${activeTab === 'requests' ? 'active' : ''}`}
                            onClick={() => setActiveTab('requests')}
                          >
                            <i className="bi bi-list-ul me-2"></i>
                            Mes Demandes
                          </button>
                        </li>
                        <li className="nav-item">
                          <button 
                            className={`nav-link ${activeTab === 'new' ? 'active' : ''}`}
                            onClick={() => setActiveTab('new')}
                          >
                            <i className="bi bi-plus-circle me-2"></i>
                            Nouvelle Demande
                          </button>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contenu des onglets */}
              <div className="row">
                
                {/* Onglet Vue d'ensemble */}
                {activeTab === 'overview' && (
                  <>
                    {/* Cartes de statistiques */}
                    <div className="col-12 mb-4">
                      <div className="row g-3">
                        <div className="col-xl-3 col-md-6">
                          <div className="card border-0 shadow-sm bg-primary text-white h-100">
                            <div className="card-body">
                              <div className="d-flex justify-content-between align-items-start">
                                <div>
                                  <h6 className="card-title text-white-50 mb-2">Solde Congés</h6>
                                  <h2 className="fw-bold mb-0">{userData.solde || 0}</h2>
                                  <small className="opacity-75">jours disponibles</small>
                                </div>
                                <div className="bg-white bg-opacity-20 rounded-circle p-2">
                                  <i className="bi bi-wallet2 fs-4 text-dark"></i>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="col-xl-3 col-md-6">
                          <div className="card border-0 shadow-sm bg-success text-white h-100">
                            <div className="card-body">
                              <div className="d-flex justify-content-between align-items-start">
                                <div>
                                  <h6 className="card-title text-white-50 mb-2">Validées</h6>
                                  <h2 className="fw-bold mb-0">{stats.approved}</h2>
                                  <small className="opacity-75">demandes approuvées</small>
                                </div>
                                <div className="bg-white bg-opacity-20 rounded-circle p-2">
                                  <i className="bi bi-check-circle fs-4 text-dark"></i>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="col-xl-3 col-md-6">
                          <div className="card border-0 shadow-sm bg-warning text-dark h-100">
                            <div className="card-body">
                              <div className="d-flex justify-content-between align-items-start">
                                <div>
                                  <h6 className="card-title mb-2">En Attente</h6>
                                  <h2 className="fw-bold mb-0">{stats.pending}</h2>
                                  <small className="opacity-75">en cours de traitement</small>
                                </div>
                                <div className="bg-dark bg-opacity-10 rounded-circle p-2">
                                  <i className="bi bi-clock fs-4 text-dark"></i>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="col-xl-3 col-md-6">
                          <div className="card border-0 shadow-sm bg-info text-white h-100">
                            <div className="card-body">
                              <div className="d-flex justify-content-between align-items-start">
                                <div>
                                  <h6 className="card-title text-white-50 mb-2">Total</h6>
                                  <h2 className="fw-bold mb-0">{stats.total}</h2>
                                  <small className="opacity-75">demandes soumises</small>
                                </div>
                                <div className="bg-white bg-opacity-20 rounded-circle p-2">
                                  <i className="bi bi-bar-chart fs-4 text-dark"></i>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Graphique et actions rapides */}
                    <div className="col-xl-8 col-lg-7 mb-4">
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-header bg-white border-0 py-3">
                          <h5 className="fw-bold text-dark mb-0">
                            <i className="bi bi-graph-up me-2 text-primary"></i>
                            Activité Récente
                          </h5>
                        </div>
                        <div className="card-body">
                          <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
                            <div className="text-center text-muted">
                              <i className="bi bi-bar-chart display-4 mb-3"></i>
                              <p>Graphique d'activité à venir</p>
                              <small className="text-muted">Intégration des statistiques en cours</small>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions rapides et informations */}
                    <div className="col-xl-4 col-lg-5 mb-4">
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-header bg-white border-0 py-3">
                          <h5 className="fw-bold text-dark mb-0">
                            <i className="bi bi-lightning me-2 text-warning"></i>
                            Actions Rapides
                          </h5>
                        </div>
                        <div className="card-body">
                          <div className="d-grid gap-2">
                            <button 
                              className="btn btn-primary btn-lg rounded-3 py-3"
                              onClick={() => setActiveTab('new')}
                            >
                              <i className="bi bi-plus-circle me-2"></i>
                              Nouvelle Demande
                            </button>
                            <button className="btn btn-outline-primary btn-lg rounded-3 py-3">
                              <i className="bi bi-download me-2"></i>
                              Télécharger Rapport
                            </button>
                            <button className="btn btn-outline-secondary btn-lg rounded-3 py-3">
                              <i className="bi bi-calendar-week me-2"></i>
                              Voir Calendrier
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Dernières demandes */}
                    <div className="col-12 mb-4">
                      <div className="card border-0 shadow-sm">
                        <div className="card-header bg-white border-0 py-3">
                          <div className="d-flex justify-content-between align-items-center">
                            <h5 className="fw-bold text-dark mb-0">
                              <i className="bi bi-clock-history me-2 text-primary"></i>
                              Dernières Demandes
                            </h5>
                            <button 
                              className="btn btn-outline-primary btn-sm rounded-3"
                              onClick={() => setActiveTab('requests')}
                            >
                              Voir tout
                            </button>
                          </div>
                        </div>
                        <div className="card-body p-0">
                          <PermissionList 
                            user={user} 
                            userData={userData}
                            mode={userData.role}
                            key={refreshList}
                            compact={true}
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Onglet Mes Demandes */}
                {activeTab === 'requests' && (
                  <div className="col-12">
                    <div className="card border-0 shadow-sm">
                      <div className="card-header bg-white border-0 py-4">
                        <div className="d-flex justify-content-between align-items-center flex-wrap">
                          <h5 className="fw-bold text-dark mb-0">
                            <i className="bi bi-list-ul me-2 text-primary"></i>
                            Historique Complet des Demandes
                          </h5>
                          <div className="d-flex align-items-center gap-2">
                            <button className="btn btn-outline-primary btn-sm rounded-3">
                              <i className="bi bi-filter me-1"></i>
                              Filtrer
                            </button>
                            <button className="btn btn-outline-secondary btn-sm rounded-3">
                              <i className="bi bi-download me-1"></i>
                              Exporter
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="card-body p-0">
                        <PermissionList 
                          user={user} 
                          userData={userData}
                          mode={userData.role}
                          key={refreshList}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Onglet Nouvelle Demande */}
                {activeTab === 'new' && (
                  <div className="col-12">
                    <div className="row">
                      <div className="col-lg-8">
                        <div className="card border-0 shadow-sm">
                          <div className="card-header bg-white border-0 py-4">
                            <h5 className="fw-bold text-dark mb-0">
                              <i className="bi bi-send-plus me-2 text-primary"></i>
                              Nouvelle Demande de Permission
                            </h5>
                          </div>
                          <div className="card-body">
                            <PermissionForm 
                              user={user} 
                              userData={userData}
                              onSuccess={() => {
                                setRefreshList(prev => prev + 1);
                                setActiveTab('requests');
                              }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="col-lg-4">
                        {/* Informations utiles */}
                        <div className="card border-0 bg-light mb-4">
                          <div className="card-body p-4">
                            <h6 className="fw-bold text-dark mb-3">
                              <i className="bi bi-info-circle text-primary me-2"></i>
                              Informations Importantes
                            </h6>
                            <div className="mb-3">
                              <small className="fw-semibold text-dark d-block">Délai de traitement</small>
                              <small className="text-muted">48h maximum pour la validation</small>
                            </div>
                            <div className="mb-3">
                              <small className="fw-semibold text-dark d-block">Solde disponible</small>
                              <small className="text-muted">{userData.solde || 0} jours restants</small>
                            </div>
                            <div className="mb-3">
                              <small className="fw-semibold text-dark d-block">Contact urgent</small>
                              <small className="text-muted">support@sicma.ci</small>
                            </div>
                          </div>
                        </div>

                        {/* Guide rapide */}
                        <div className="card border-0 shadow-sm">
                          <div className="card-body p-4">
                            <h6 className="fw-bold text-dark mb-3">
                              <i className="bi bi-question-circle text-primary me-2"></i>
                              Comment remplir le formulaire ?
                            </h6>
                            <ol className="small text-muted ps-3">
                              <li className="mb-2">Sélectionnez les dates de début et fin</li>
                              <li className="mb-2">Choisissez le type de permission</li>
                              <li className="mb-2">Rédigez un motif clair et concis</li>
                              <li className="mb-2">Vérifiez vos informations avant envoi</li>
                            </ol>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer du dashboard */}
              <div className="row mt-4">
                <div className="col-12">
                  <div className="card border-0 bg-dark text-white">
                    <div className="card-body py-3">
                      <div className="row align-items-center">
                        <div className="col-md-6">
                          <small className="opacity-75">
                            <i className="bi bi-shield-check me-1"></i>
                            Système sécurisé SICMA - {new Date().getFullYear()}
                          </small>
                        </div>
                        <div className="col-md-6 text-md-end">
                          <small className="opacity-75">
                            Dernière connexion: Aujourd'hui à {new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .fade-in-up {
          opacity: 0;
          transform: translateY(30px);
          transition: all 0.6s ease;
        }
        
        .fade-in-up.visible {
          opacity: 1;
          transform: translateY(0);
        }
        
        .bg-gradient-primary {
          background: linear-gradient(135deg, #007bff 0%, #0056b3 100%);
        }
        
        .hover-lift {
          transition: all 0.3s ease;
        }
        
        .hover-lift:hover {
          transform: translateY(-2px);
        }
        
        .min-vh-100 {
          min-height: 100vh;
        }
        
        .nav-pills .nav-link {
          border-radius: 12px;
          padding: 12px 20px;
          font-weight: 500;
          transition: all 0.3s ease;
        }
        
        .nav-pills .nav-link.active {
          background: linear-gradient(135deg, #007bff 0%, #0056b3 100%);
          box-shadow: 0 4px 15px rgba(0, 123, 255, 0.3);
        }
        
        .nav-pills .nav-link:not(.active) {
          color: #6c757d;
        }
        
        .nav-pills .nav-link:not(.active):hover {
          color: #007bff;
          background-color: #f8f9fa;
        }
        
        @media (max-width: 768px) {
          .px-4 {
            padding-left: 1rem !important;
            padding-right: 1rem !important;
          }
          
          .py-4 {
            padding-top: 1.5rem !important;
            padding-bottom: 1.5rem !important;
          }
          
          .display-4 {
            font-size: 2.5rem !important;
          }
        }
      `}</style>
    </div>
  );
}
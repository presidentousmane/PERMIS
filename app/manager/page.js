'use client';
import { useState, useEffect } from 'react';
import { getCurrentUser, getUserData } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import PermissionList from '@/components/PermissionList';

export default function ManagerPage() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0
  });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
          window.location.href = '/login';
          return;
        }

        const userData = await getUserData(currentUser.uid);
        if (!userData) {
          console.error('Données utilisateur non trouvées');
          window.location.href = '/login';
          return;
        }

        // Vérifier que l'utilisateur est bien un manager
        if (userData.role !== 'manager') {
          window.location.href = '/dashboard';
          return;
        }

        setUser(currentUser);
        setUserData(userData);
        setLoading(false);
        setTimeout(() => setIsVisible(true), 100);
      } catch (error) {
        console.error('Erreur initialisation manager:', error);
        window.location.href = '/login';
      }
    };

    initAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Chargement...</span>
          </div>
          <p className="text-muted">Chargement de l'espace Manager...</p>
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
            <Sidebar activePage="/manager" userRole={userData.role} />
          </div>

          {/* Main Content */}
          <div className="col-lg-10 col-md-9 ms-sm-auto px-4 py-3">
            <div className={`fade-in-up ${isVisible ? 'visible' : ''}`}>
              {/* En-tête Manager */}
              <div className="row mb-4">
                <div className="col-12">
                  <div className="d-flex justify-content-between align-items-center flex-wrap">
                    <div className="mb-3 mb-md-0">
                      <div className="d-flex align-items-center">
                        <div className="bg-success text-white rounded-circle p-3 me-3">
                          <i className="bi bi-person-gear fs-2"></i>
                        </div>
                        <div>
                          <h1 className="fw-bold text-dark mb-1">
                            Espace Manager
                          </h1>
                          <p className="text-muted mb-0">
                            Gestion des demandes de permission de vos équipes
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="text-end">
                      <span className="badge bg-primary fs-6 p-2 px-3 rounded-pill">
                        <i className="bi bi-building me-2"></i>
                        Service: {userData.service}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cartes de statistiques */}
              <div className="row mb-4">
                <div className="col-xl-4 col-md-6 mb-3">
                  <div className="card border-0 shadow-sm hover-lift bg-warning text-dark h-100">
                    <div className="card-body p-4">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <h3 className="fw-bold mb-2" id="pending-count">0</h3>
                          <p className="mb-0 fw-semibold">En attente</p>
                          <small className="opacity-75">Demandes à traiter</small>
                        </div>
                        <div className="bg-white bg-opacity-50 rounded-circle p-3">
                          <i className="bi bi-clock-history fs-1"></i>
                        </div>
                      </div>
                      <div className="progress mt-3 bg-white bg-opacity-50" style={{height: '6px'}}>
                        <div className="progress-bar bg-dark" style={{width: '75%'}}></div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="col-xl-4 col-md-6 mb-3">
                  <div className="card border-0 shadow-sm hover-lift bg-success text-white h-100">
                    <div className="card-body p-4">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <h3 className="fw-bold mb-2" id="approved-count">0</h3>
                          <p className="mb-0 fw-semibold">Validées</p>
                          <small className="opacity-75">Demandes approuvées</small>
                        </div>
                        <div className="bg-white bg-opacity-20 rounded-circle p-3">
                          <i className="bi bi-check-circle fs-1"></i>
                        </div>
                      </div>
                      <div className="progress mt-3 bg-white bg-opacity-20" style={{height: '6px'}}>
                        <div className="progress-bar bg-white" style={{width: '60%'}}></div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="col-xl-4 col-md-6 mb-3">
                  <div className="card border-0 shadow-sm hover-lift bg-danger text-white h-100">
                    <div className="card-body p-4">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <h3 className="fw-bold mb-2" id="rejected-count">0</h3>
                          <p className="mb-0 fw-semibold">Refusées</p>
                          <small className="opacity-75">Demandes rejetées</small>
                        </div>
                        <div className="bg-white bg-opacity-20 rounded-circle p-3">
                          <i className="bi bi-x-circle fs-1"></i>
                        </div>
                      </div>
                      <div className="progress mt-3 bg-white bg-opacity-20" style={{height: '6px'}}>
                        <div className="progress-bar bg-white" style={{width: '25%'}}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions rapides */}
              <div className="row mb-4">
                <div className="col-12">
                  <div className="card border-0 bg-primary text-white shadow-sm">
                    <div className="card-body p-4">
                      <div className="row align-items-center">
                        <div className="col-md-8">
                          <h5 className="fw-bold mb-2">
                            <i className="bi bi-lightning me-2"></i>
                            Actions rapides
                          </h5>
                          <p className="mb-0 opacity-90">
                            Gérez efficacement les demandes de votre équipe
                          </p>
                        </div>
                        <div className="col-md-4 text-md-end">
                          <div className="d-flex flex-wrap gap-2 justify-content-md-end">
                            <button className="btn btn-light btn-sm rounded-pill px-3">
                              <i className="bi bi-download me-1"></i>
                              Exporter
                            </button>
                            <button className="btn btn-outline-light btn-sm rounded-pill px-3">
                              <i className="bi bi-filter me-1"></i>
                              Filtrer
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Liste des demandes à valider */}
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-0 py-4">
                  <div className="d-flex justify-content-between align-items-center flex-wrap">
                    <h5 className="fw-bold text-dark mb-0">
                      <i className="bi bi-list-check me-2 text-primary"></i>
                      Demandes en attente de validation
                    </h5>
                    <div className="d-flex align-items-center">
                      <span className="badge bg-primary rounded-pill px-3 py-2 me-2">
                        <i className="bi bi-bell me-1"></i>
                        Nouvelles demandes
                      </span>
                    </div>
                  </div>
                </div>
                <div className="card-body p-0">
                  <PermissionList 
                    user={user} 
                    userData={userData}
                    mode="manager"
                  />
                </div>
              </div>

              {/* Section informations */}
              <div className="row mt-4">
                <div className="col-md-6">
                  <div className="card border-0 bg-light h-100">
                    <div className="card-body p-4">
                      <h6 className="fw-bold text-dark mb-3">
                        <i className="bi bi-info-circle text-primary me-2"></i>
                        Guide du Manager
                      </h6>
                      <ul className="list-unstyled text-muted mb-0">
                        <li className="mb-2">
                          <i className="bi bi-check-circle text-success me-2"></i>
                          Vérifiez la disponibilité de l'équipe
                        </li>
                        <li className="mb-2">
                          <i className="bi bi-check-circle text-success me-2"></i>
                          Validez sous 48h maximum
                        </li>
                        <li className="mb-2">
                          <i className="bi bi-check-circle text-success me-2"></i>
                          Consultez l'historique des demandes
                        </li>
                        <li className="mb-0">
                          <i className="bi bi-check-circle text-success me-2"></i>
                          Transmettez aux RH après validation
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="card border-0 bg-white shadow-sm h-100">
                    <div className="card-body p-4">
                      <h6 className="fw-bold text-dark mb-3">
                        <i className="bi bi-graph-up text-primary me-2"></i>
                        Performance du mois
                      </h6>
                      <div className="row text-center">
                        <div className="col-4">
                          <div className="text-success">
                            <div className="fw-bold fs-4">48h</div>
                            <small className="text-muted">Temps moyen</small>
                          </div>
                        </div>
                        <div className="col-4">
                          <div className="text-primary">
                            <div className="fw-bold fs-4">95%</div>
                            <small className="text-muted">Taux de réponse</small>
                          </div>
                        </div>
                        <div className="col-4">
                          <div className="text-warning">
                            <div className="fw-bold fs-4">12</div>
                            <small className="text-muted">Demandes traitées</small>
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
        
        .hover-lift {
          transition: all 0.3s ease;
        }
        
        .hover-lift:hover {
          transform: translateY(-5px);
        }
        
        .min-vh-100 {
          min-height: 100vh;
        }
        
        @media (max-width: 768px) {
          .px-4 {
            padding-left: 1rem !important;
            padding-right: 1rem !important;
          }
          
          .py-3 {
            padding-top: 1rem !important;
            padding-bottom: 1rem !important;
          }
        }
      `}</style>
    </div>
  );
}
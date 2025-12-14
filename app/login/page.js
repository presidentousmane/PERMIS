'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getCurrentUser } from '@/lib/auth';
import { useRouter } from 'next/navigation'; // Ajoutez cette importation

export default function Login() {
  const [isVisible, setIsVisible] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true); // État pour suivre la vérification
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log('Checking authentication...');
        const user = await getCurrentUser();

        if (user) {
          console.log('User found, redirecting to dashboard');
          router.push('/dashboard'); // Utilisez router.push au lieu de window.location.href
        } else {
          console.log('No user found, showing login page');
          setIsVisible(true);
        }
      } catch (error) {
        console.error('Auth check error:', error);
        setIsVisible(true);
      } finally {
        setCheckingAuth(false);
      }
    };

    // Délai plus court pour la vérification
    setTimeout(() => {
      checkAuth();
    }, 300);
  }, [router]);

  // Pendant la vérification, montrez un loader
  if (checkingAuth) {
    return (
      <div className="min-vh-100 bg-light d-flex justify-content-center align-items-center">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Vérification...</span>
          </div>
          <p className="text-muted">Vérification de l'authentification...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-light" style={{
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    }}>
      {/* Header */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
        <div className="container">
          <Link href="/" className="navbar-brand d-flex align-items-center text-decoration-none">
            <img src="/logo.jpg" alt="SICMA" height="45" className="me-3" style={{ borderRadius: '6px' }} />
            <div>
              <span className="fw-bold text-dark fs-4">SICMA</span>
              <div className="text-muted small">Société Ivoirienne de Construction du Métro d'Abidjan</div>
            </div>
          </Link>
          <div className="badge bg-primary text-white px-3 py-2 rounded-pill fw-normal">
            PERMIS RH
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-xl-8 col-lg-10">
            <div className={`fade-in-up ${isVisible ? 'visible' : ''}`}>
              {/* Header Card */}
              <div className="text-center mb-5">
                <div className="card border-0 bg-primary text-white shadow-sm rounded-3 mb-4">
                  <div className="card-body py-4">
                    <i className="bi bi-shield-lock display-4 mb-3 d-block"></i>
                    <h1 className="h2 fw-bold mb-2">Connexion SICMA</h1>
                    <p className="mb-0 opacity-90">Accédez à votre espace personnel</p>
                  </div>
                </div>
              </div>

              {/* Choix des espaces */}
              <div className="card shadow-lg border-0 rounded-3 overflow-hidden mb-5">
                <div className="card-header bg-white text-center py-4 border-bottom">
                  <h3 className="fw-bold mb-2 text-dark">Choisissez votre espace</h3>
                  <p className="text-muted mb-0">Sélectionnez votre profil pour vous connecter</p>
                </div>
                <div className="card-body p-4 p-md-5">
                  <div className="row g-4">
                    {/* Connexion Employé */}
                    <div className="col-md-4">
                      <Link
                        href="/login/employee"
                        className="card text-decoration-none h-100 border-0 shadow-sm hover-lift text-center p-4 transition-all"
                        style={{ transition: 'all 0.3s ease' }}
                      >
                        <div className="card-body">
                          <div className="icon-container mb-3">
                            <i className="bi bi-person display-5 text-primary"></i>
                          </div>
                          <h5 className="fw-bold text-dark mb-2">Espace Employé</h5>
                          <p className="text-muted small mb-3">
                            Je soumets mes demandes de permission
                          </p>
                          <span className="badge bg-primary text-white rounded-pill px-3 py-2">
                            Se connecter
                          </span>
                        </div>
                      </Link>
                    </div>

                    {/* Connexion Manager */}
                    <div className="col-md-4">
                      <Link
                        href="/login/manager"
                        className="card text-decoration-none h-100 border-0 shadow-sm hover-lift text-center p-4 transition-all"
                        style={{ transition: 'all 0.3s ease' }}
                      >
                        <div className="card-body">
                          <div className="icon-container mb-3">
                            <i className="bi bi-person-gear display-5 text-success"></i>
                          </div>
                          <h5 className="fw-bold text-dark mb-2">Espace Manager</h5>
                          <p className="text-muted small mb-3">
                            Je valide les demandes de mon équipe
                          </p>
                          <span className="badge bg-success text-white rounded-pill px-3 py-2">
                            Se connecter
                          </span>
                        </div>
                      </Link>
                    </div>

                    {/* Connexion RH */}
                    <div className="col-md-4">
                      <Link
                        href="/login/rh"
                        className="card text-decoration-none h-100 border-0 shadow-sm hover-lift text-center p-4 transition-all"
                        style={{ transition: 'all 0.3s ease' }}
                      >
                        <div className="card-body">
                          <div className="icon-container mb-3">
                            <i className="bi bi-people display-5 text-warning"></i>
                          </div>
                          <h5 className="fw-bold text-dark mb-2">Espace RH</h5>
                          <p className="text-muted small mb-3">
                            Je gère les validations finales
                          </p>
                          <span className="badge bg-warning text-dark rounded-pill px-3 py-2">
                            Se connecter
                          </span>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informations supplémentaires */}
              <div className="row">
                <div className="col-md-6">
                  <div className="card border-0 bg-light rounded-3 h-100">
                    <div className="card-body p-4">
                      <h5 className="fw-bold text-dark mb-3">
                        <i className="bi bi-question-circle text-primary me-2"></i>
                        Besoin d'aide ?
                      </h5>
                      <div className="mb-3">
                        <h6 className="fw-semibold text-dark mb-2">Première connexion ?</h6>
                        <p className="text-muted small mb-0">
                          Utilisez l'email et le mot de passe que vous avez créés lors de votre inscription.
                        </p>
                      </div>
                      <div className="mb-3">
                        <h6 className="fw-semibold text-dark mb-2">Mot de passe oublié ?</h6>
                        <p className="text-muted small mb-0">
                          Contactez le support SICMA pour réinitialiser votre mot de passe.
                        </p>
                      </div>
                      <div className="alert alert-info border-0 rounded-3 mt-3">
                        <div className="d-flex align-items-center">
                          <i className="bi bi-telephone text-primary me-2"></i>
                          <div>
                            <small className="fw-semibold">Support SICMA</small>
                            <br />
                            <small className="text-muted">support@sicma.ci | +225 XX XX XX XX</small>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="card border-0 bg-primary text-white rounded-3 h-100">
                    <div className="card-body p-4">
                      <h5 className="fw-bold mb-3">
                        <i className="bi bi-lightning-charge me-2"></i>
                        Accès rapide
                      </h5>
                      <div className="mb-3">
                        <h6 className="fw-semibold mb-2">Nouveau sur la plateforme ?</h6>
                        <p className="opacity-90 small mb-3">
                          Créez votre compte en fonction de votre rôle dans l'entreprise.
                        </p>
                        <Link href="/" className="btn btn-outline-light btn-sm rounded-pill">
                          <i className="bi bi-person-plus me-1"></i>
                          S'inscrire
                        </Link>
                      </div>
                      <div className="border-top border-white border-opacity-25 pt-3">
                        <h6 className="fw-semibold mb-2">Retour à l'accueil</h6>
                        <Link href="/" className="btn btn-light btn-sm rounded-pill">
                          <i className="bi bi-house me-1"></i>
                          Accueil
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-dark text-white py-4 mt-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6">
              <div className="d-flex align-items-center">
                <img src="/logo.jpg" alt="SICMA" height="35" className="me-3" style={{ borderRadius: '5px' }} />
                <div>
                  <p className="mb-0 fw-semibold">PERMIS RH SICMA</p>
                  <small className="opacity-75">
                    &copy; 2024 SICMA - Société Ivoirienne de Construction du Métro d'Abidjan
                  </small>
                </div>
              </div>
            </div>
            <div className="col-md-6 text-md-end">
              <small className="opacity-75">
                Solution développée pour optimiser votre gestion RH
              </small>
            </div>
          </div>
        </div>
      </footer>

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
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1) !important;
        }
        
        .transition-all {
          transition: all 0.3s ease;
        }
        
        @media (max-width: 768px) {
          .card-body {
            padding: 2rem !important;
          }
          
          .display-5 {
            font-size: 2.5rem !important;
          }
        }
        
        @media (max-width: 576px) {
          .container {
            padding-left: 15px;
            padding-right: 15px;
          }
        }
      `}</style>
    </div>
  );
}
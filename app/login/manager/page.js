'use client';
import { useState, useEffect } from 'react';
import { loginUser, getCurrentUser } from '@/lib/auth';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export default function ManagerLogin() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const searchParams = useSearchParams();
  const successMessage = searchParams.get('message');

  useEffect(() => {
    const checkAuth = async () => {
      const user = await getCurrentUser();
      if (user) {
        window.location.href = '/manager';
      } else {
        setIsVisible(true);
      }
    };
    checkAuth();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await loginUser(formData.email, formData.password);
    
    if (result.success) {
      // Vérifier le rôle de l'utilisateur
      const userData = await getUserData(result.user.uid);
      if (userData && userData.role === 'manager') {
        window.location.href = '/manager';
      } else {
        setError('Ce compte n\'est pas un compte manager. Veuillez utiliser la bonne page de connexion.');
      }
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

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
          <div className="col-xl-5 col-lg-6 col-md-8">
            <div className={`fade-in-up ${isVisible ? 'visible' : ''}`}>
              {/* Header Card */}
              <div className="text-center mb-4">
                <div className="card border-0 bg-success text-white shadow-sm rounded-3 mb-4">
                  <div className="card-body py-4">
                    <i className="bi bi-person-gear display-4 mb-3 d-block"></i>
                    <h1 className="h2 fw-bold mb-2">Espace Manager</h1>
                    <p className="mb-0 opacity-90">Connectez-vous à votre compte manager</p>
                  </div>
                </div>
              </div>

              {/* Formulaire */}
              <div className="card shadow-lg border-0 rounded-3 overflow-hidden">
                <div className="card-body p-4 p-md-5">
                  {successMessage && (
                    <div className="alert alert-success alert-dismissible fade show rounded-3" role="alert">
                      <div className="d-flex align-items-center">
                        <i className="bi bi-check-circle-fill me-2"></i>
                        <div>{successMessage}</div>
                      </div>
                      <button type="button" className="btn-close" onClick={() => {}}></button>
                    </div>
                  )}

                  {error && (
                    <div className="alert alert-danger alert-dismissible fade show rounded-3" role="alert">
                      <div className="d-flex align-items-center">
                        <i className="bi bi-exclamation-triangle-fill me-2"></i>
                        <div>{error}</div>
                      </div>
                      <button type="button" className="btn-close" onClick={() => setError('')}></button>
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <label htmlFor="email" className="form-label fw-semibold text-dark">
                        Email SICMA
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0">
                          <i className="bi bi-envelope text-muted"></i>
                        </span>
                        <input
                          type="email"
                          className="form-control border-start-0"
                          id="email"
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          required
                          placeholder="prenom.nom@sicma.ci"
                        />
                      </div>
                    </div>

                    <div className="mb-4">
                      <label htmlFor="password" className="form-label fw-semibold text-dark">
                        Mot de passe
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0">
                          <i className="bi bi-lock text-muted"></i>
                        </span>
                        <input
                          type="password"
                          className="form-control border-start-0"
                          id="password"
                          value={formData.password}
                          onChange={(e) => setFormData({...formData, password: e.target.value})}
                          required
                          placeholder="Votre mot de passe"
                        />
                      </div>
                      <div className="form-text text-muted text-end">
                        <Link href="/forgot-password" className="text-decoration-none">
                          Mot de passe oublié ?
                        </Link>
                      </div>
                    </div>

                    <div className="d-grid gap-2">
                      <button 
                        type="submit" 
                        className="btn btn-success btn-lg py-3 fw-semibold rounded-3"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Connexion...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-box-arrow-in-right me-2"></i>
                            Se connecter en tant que manager
                          </>
                        )}
                      </button>
                      
                      <Link href="/login" className="btn btn-outline-primary btn-lg py-3 rounded-3">
                        <i className="bi bi-arrow-left me-2"></i>
                        Changer d'espace
                      </Link>
                    </div>
                  </form>

                  <div className="text-center mt-4 pt-3 border-top">
                    <Link href="/" className="text-decoration-none text-muted">
                      <i className="bi bi-house me-1"></i>
                      Retour à l'accueil
                    </Link>
                  </div>
                </div>
              </div>

              {/* Informations Manager */}
              <div className="row mt-4">
                <div className="col-md-6">
                  <div className="card border-0 bg-light rounded-3 h-100">
                    <div className="card-body p-3">
                      <h6 className="fw-semibold mb-2">
                        <i className="bi bi-shield-check text-success me-2"></i>
                        Accès sécurisé
                      </h6>
                      <p className="small text-muted mb-0">
                        Votre session est chiffrée et sécurisée
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="card border-0 bg-light rounded-3 h-100">
                    <div className="card-body p-3">
                      <h6 className="fw-semibold mb-2">
                        <i className="bi bi-headset text-success me-2"></i>
                        Support
                      </h6>
                      <p className="small text-muted mb-0">
                        Assistance technique disponible
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section rôle Manager */}
              <div className="card border-0 bg-primary text-white mt-4 rounded-3">
                <div className="card-body p-4">
                  <h5 className="fw-bold mb-3">
                    <i className="bi bi-diagram-3 me-2"></i>
                    Rôle Manager
                  </h5>
                  <div className="row">
                    <div className="col-6">
                      <ul className="small mb-0 opacity-90">
                        <li>Validation des demandes d'équipe</li>
                        <li>Suivi des congés</li>
                      </ul>
                    </div>
                    <div className="col-6">
                      <ul className="small mb-0 opacity-90">
                        <li>Gestion des plannings</li>
                        <li>Rapports d'activité</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Processus Manager */}
              <div className="card border-0 bg-dark text-white mt-4 rounded-3">
                <div className="card-body p-4">
                  <h5 className="fw-bold mb-3">
                    <i className="bi bi-lightning me-2"></i>
                    Processus de Validation
                  </h5>
                  <div className="row text-center">
                    <div className="col-4">
                      <div className="bg-white bg-opacity-20 rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center" style={{width: '50px', height: '50px'}}>
                        <i className="bi bi-bell fs-6"></i>
                      </div>
                      <small className="opacity-90">Notification</small>
                    </div>
                    <div className="col-4">
                      <div className="bg-white bg-opacity-20 rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center" style={{width: '50px', height: '50px'}}>
                        <i className="bi bi-check-lg fs-6"></i>
                      </div>
                      <small className="opacity-90">Validation</small>
                    </div>
                    <div className="col-4">
                      <div className="bg-white bg-opacity-20 rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center" style={{width: '50px', height: '50px'}}>
                        <i className="bi bi-send fs-6"></i>
                      </div>
                      <small className="opacity-90">Transmission</small>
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
        
        .form-control:focus,
        .form-select:focus {
          border-color: var(--sicma-orange);
          box-shadow: 0 0 0 0.2rem rgba(255, 121, 0, 0.25);
        }
        
        .input-group:focus-within .input-group-text {
          background-color: var(--sicma-orange);
          color: white;
        }
        
        .btn-success {
          background-color: var(--sicma-green) !important;
          border-color: var(--sicma-green) !important;
        }
        
        .btn-success:hover {
          background-color: #00954d !important;
          border-color: #00954d !important;
        }
        
        @media (max-width: 768px) {
          .card-body {
            padding: 2rem !important;
          }
        }
      `}</style>
    </div>
  );
}

// Fonction helper pour récupérer les données utilisateur
async function getUserData(userId) {
  try {
    const response = await fetch('/api/auth/user-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
    return await response.json();
  } catch (error) {
    console.error('Error getting user data:', error);
    return null;
  }
}
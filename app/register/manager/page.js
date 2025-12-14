'use client';
import { useState, useEffect } from 'react';
import { registerUser, getServices } from '@/lib/auth';
import Link from 'next/link';

export default function ManagerRegister() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    service: '',
    role: 'manager',
    managerType: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [services, setServices] = useState([]);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const loadServices = async () => {
      const servicesData = await getServices();
      setServices(servicesData);
      setIsVisible(true);
    };
    loadServices();
  }, []);

  const handleServiceChange = (service) => {
    setFormData({
      ...formData,
      service: service,
      managerType: service // Le type de manager = le service managé
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      setLoading(false);
      return;
    }

    if (!formData.service) {
      setError('Veuillez sélectionner le service que vous managez');
      setLoading(false);
      return;
    }

    const result = await registerUser(formData);
    
    if (result.success) {
      window.location.href = '/login?message=Compte manager créé avec succès! Vous pouvez maintenant vous connecter.';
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
          <div className="col-xl-6 col-lg-8 col-md-10">
            <div className={`fade-in-up ${isVisible ? 'visible' : ''}`}>
              {/* Header Card */}
              <div className="text-center mb-4">
                <div className="card border-0 bg-success text-white shadow-sm rounded-3 mb-4">
                  <div className="card-body py-4">
                    <i className="bi bi-person-gear display-4 mb-3 d-block"></i>
                    <h1 className="h2 fw-bold mb-2">Inscription Manager</h1>
                    <p className="mb-0 opacity-90">Créez votre compte manager SICMA</p>
                  </div>
                </div>
              </div>

              {/* Formulaire */}
              <div className="card shadow-lg border-0 rounded-3 overflow-hidden">
                <div className="card-body p-4 p-md-5">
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
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label htmlFor="name" className="form-label fw-semibold text-dark">
                          Nom complet *
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0">
                            <i className="bi bi-person text-muted"></i>
                          </span>
                          <input
                            type="text"
                            className="form-control border-start-0"
                            id="name"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            required
                            placeholder="Jean Kouassi"
                          />
                        </div>
                      </div>
                      
                      <div className="col-md-6 mb-3">
                        <label htmlFor="email" className="form-label fw-semibold text-dark">
                          Email SICMA *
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
                    </div>

                    <div className="mb-4">
                      <label htmlFor="service" className="form-label fw-semibold text-dark">
                        Service managé *
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0">
                          <i className="bi bi-diagram-3 text-muted"></i>
                        </span>
                        <select
                          className="form-select border-start-0"
                          id="service"
                          value={formData.service}
                          onChange={(e) => handleServiceChange(e.target.value)}
                          required
                        >
                          <option value="">Sélectionnez le service que vous managez</option>
                          {Object.entries(services).map(([key, service]) => (
                            <option key={key} value={key}>
                              {service.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-text text-muted">
                        <i className="bi bi-info-circle me-1"></i>
                        Vous recevrez les demandes de permission des employés de ce service
                      </div>
                    </div>

                    {formData.service && services[formData.service] && (
                      <div className="alert alert-info border-0 rounded-3">
                        <div className="d-flex align-items-center">
                          <i className="bi bi-info-circle-fill me-2 fs-5"></i>
                          <div>
                            <strong>Rôle confirmé :</strong> Vous serez le{' '}
                            <span className="fw-bold text-success">Manager {services[formData.service]?.name}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label htmlFor="password" className="form-label fw-semibold text-dark">
                          Mot de passe *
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
                            placeholder="Minimum 6 caractères"
                            minLength="6"
                          />
                        </div>
                      </div>
                      
                      <div className="col-md-6 mb-4">
                        <label htmlFor="confirmPassword" className="form-label fw-semibold text-dark">
                          Confirmation *
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0">
                            <i className="bi bi-lock-fill text-muted"></i>
                          </span>
                          <input
                            type="password"
                            className="form-control border-start-0"
                            id="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                            required
                            placeholder="Retapez votre mot de passe"
                          />
                        </div>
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
                            Création du compte...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-person-gear me-2"></i>
                            Créer mon compte manager
                          </>
                        )}
                      </button>
                      
                      <Link href="/login" className="btn btn-outline-primary btn-lg py-3 rounded-3">
                        <i className="bi bi-box-arrow-in-right me-2"></i>
                        Déjà un compte ? Se connecter
                      </Link>
                    </div>
                  </form>

                  <div className="text-center mt-4 pt-3 border-top">
                    <Link href="/" className="text-decoration-none text-muted">
                      <i className="bi bi-arrow-left me-1"></i>
                      Retour à l'accueil
                    </Link>
                  </div>
                </div>
              </div>

              {/* Informations manager */}
              <div className="row mt-4">
                <div className="col-md-6">
                  <div className="card border-0 bg-light rounded-3 h-100">
                    <div className="card-body p-3">
                      <h6 className="fw-semibold mb-2">
                        <i className="bi bi-check-circle text-success me-2"></i>
                        Responsabilités
                      </h6>
                      <ul className="small text-muted mb-0 ps-3">
                        <li>Validation des demandes</li>
                        <li>Gestion de votre équipe</li>
                        <li>Suivi des congés</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="card border-0 bg-light rounded-3 h-100">
                    <div className="card-body p-3">
                      <h6 className="fw-semibold mb-2">
                        <i className="bi bi-graph-up text-success me-2"></i>
                        Avantages
                      </h6>
                      <ul className="small text-muted mb-0 ps-3">
                        <li>Tableau de bord complet</li>
                        <li>Notifications en temps réel</li>
                        <li>Rapports automatiques</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Process manager */}
              <div className="card border-0 bg-primary text-white mt-4 rounded-3">
                <div className="card-body p-4">
                  <h5 className="fw-bold mb-3">
                    <i className="bi bi-play-circle me-2"></i>
                    Votre processus de validation
                  </h5>
                  <div className="row text-center">
                    <div className="col-4">
                      <div className="bg-white bg-opacity-20 rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center" style={{width: '60px', height: '60px'}}>
                        <i className="bi bi-bell fs-5"></i>
                      </div>
                      <small>Notification</small>
                    </div>
                    <div className="col-4">
                      <div className="bg-white bg-opacity-20 rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center" style={{width: '60px', height: '60px'}}>
                        <i className="bi bi-clipboard-check fs-5"></i>
                      </div>
                      <small>Validation</small>
                    </div>
                    <div className="col-4">
                      <div className="bg-white bg-opacity-20 rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center" style={{width: '60px', height: '60px'}}>
                        <i className="bi bi-send-check fs-5"></i>
                      </div>
                      <small>Transmission RH</small>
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
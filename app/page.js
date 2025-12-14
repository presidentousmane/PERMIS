'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getCurrentUser } from '@/lib/auth';

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const user = await getCurrentUser();
      if (user) {
        window.location.href = '/dashboard';
      } else {
        setLoading(false);
        setIsVisible(true);
      }
    };
    
    setTimeout(() => {
      checkAuth();
    }, 100);
  }, []);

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

  return (
    <div className="min-vh-100 bg-light" style={{ 
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    }}>
      {/* Header */}
      <nav className={`navbar navbar-expand-lg navbar-light bg-white shadow-sm fixed-top transition-all ${isVisible ? 'opacity-100' : 'opacity-0'}`} style={{ transition: 'opacity 0.5s ease' }}>
        <div className="container">
          <div className="navbar-brand d-flex align-items-center">
            <div className="d-flex align-items-center">
              <img src="/logo.jpg" alt="SICMA" height="50" className="me-3" style={{ borderRadius: '8px' }} />
              <div>
                <span className="fw-bold text-dark fs-4">SICMA</span>
                <div className="text-muted small">Société Ivoirienne de Construction du Métro d'Abidjan</div>
              </div>
            </div>
            <div className="badge bg-primary text-white ms-3 px-3 py-2 rounded-pill fw-normal">
              PERMIS RH
            </div>
          </div>
          
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className="collapse navbar-collapse" id="navbarNav">
            <div className="navbar-nav ms-auto">
              <Link href="/login" className="btn btn-primary btn-sm px-4 rounded-pill ms-2">
                <i className="bi bi-box-arrow-in-right me-2"></i>
                Connexion
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="pt-5" style={{ paddingTop: '100px' }}>
        <div className="container">
          <div className="row align-items-center min-vh-80 py-5">
            <div className="col-lg-6 mb-5 mb-lg-0">
              <div className={`fade-in-up ${isVisible ? 'visible' : ''}`}>
                <div className="d-flex align-items-center mb-4">
                  <span className="badge bg-primary text-white fs-6 p-2 px-3 me-3 rounded-pill">
                    <i className="bi bi-patch-check-fill me-2"></i>
                    Solution Officielle
                  </span>
                  <span className="text-muted">SICMA ENTERPRISE</span>
                </div>
                
                <h1 className="display-4 fw-bold mb-4 text-dark">
                  Gestion Intelligente
                  <span className="text-primary d-block">des Autorisations</span>
                </h1>
                
                <p className="lead mb-4 text-muted fs-5" style={{ lineHeight: '1.6' }}>
                  La plateforme numérique exclusive de <strong className="text-primary">SICMA</strong> 
                  pour une gestion simplifiée, sécurisée et professionnelle des permissions du personnel.
                </p>

                <div className="d-flex flex-wrap gap-3 mb-4">
                  {[
                    { icon: 'bi-shield-check', text: 'Sécurisé' },
                    { icon: 'bi-lightning-charge', text: 'Rapide' },
                    { icon: 'bi-graph-up', text: 'Efficient' }
                  ].map((item, index) => (
                    <div key={index} className="d-flex align-items-center text-muted">
                      <i className={`bi ${item.icon} text-primary me-2`}></i>
                      <small>{item.text}</small>
                    </div>
                  ))}
                </div>
              </div>

              {/* Choix du rôle - Version améliorée */}
              <div className="row g-3 mb-5">
                {[
                  {
                    role: 'employee',
                    icon: 'bi-person',
                    title: 'Espace Employé',
                    description: 'Soumettez vos demandes de permission',
                    badgeColor: 'bg-primary'
                  },
                  {
                    role: 'manager',
                    icon: 'bi-person-gear',
                    title: 'Espace Manager',
                    description: 'Validez les demandes de votre équipe',
                    badgeColor: 'bg-success'
                  },
                  {
                    role: 'rh',
                    icon: 'bi-people',
                    title: 'Espace RH',
                    description: 'Gérez les validations finales et soldes',
                    badgeColor: 'bg-warning text-dark'
                  }
                ].map((item, index) => (
                  <div key={index} className="col-md-4 col-sm-6">
                    <Link 
                      href={`/register/${item.role}`} 
                      className="card h-100 border-0 shadow-sm hover-lift text-decoration-none transition-all"
                      style={{ transition: 'all 0.3s ease' }}
                    >
                      <div className="card-body text-center p-4">
                        <div className="icon-container mb-3">
                          <i className={`bi ${item.icon} display-6 text-primary`}></i>
                        </div>
                        <h6 className="fw-bold mb-2 text-dark">{item.title}</h6>
                        <p className="text-muted small mb-3">{item.description}</p>
                        <span className={`badge ${item.badgeColor} rounded-pill px-3 py-2`}>
                          <i className="bi bi-plus-circle me-1"></i>
                          Créer un compte
                        </span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>

              <div className="text-center text-lg-start">
                <p className="text-muted mb-3">
                  Déjà membre de la famille SICMA ?
                </p>
                <Link href="/login" className="btn btn-outline-primary btn-lg px-5 rounded-pill">
                  <i className="bi bi-box-arrow-in-right me-2"></i>
                  Accéder à mon espace
                </Link>
              </div>
            </div>
            
            {/* Process Section */}
            <div className="col-lg-6">
              <div className={`fade-in-up delay-1 ${isVisible ? 'visible' : ''}`}>
                <div className="card shadow-lg border-0 rounded-3 overflow-hidden">
                  <div className="card-header bg-primary text-white text-center py-4">
                    <i className="bi bi-diagram-3 display-4 mb-3"></i>
                    <h3 className="fw-bold mb-2">Processus de Validation</h3>
                    <p className="mb-0 opacity-90">Flux de travail optimisé et sécurisé</p>
                  </div>
                  
                  <div className="card-body p-4">
                    <div className="process-steps">
                      {[
                        {
                          step: 1,
                          title: "Soumission par l'Employé",
                          description: "L'employé soumet sa demande via l'interface intuitive avec suivi en temps réel",
                          color: 'primary'
                        },
                        {
                          step: 2,
                          title: "Validation Manager",
                          description: "Le manager reçoit une notification et valide la demande selon les règles métier",
                          color: 'success'
                        },
                        {
                          step: 3,
                          title: "Approbation RH",
                          description: "Les RH donnent l'accord final et génèrent automatiquement l'autorisation PDF",
                          color: 'warning'
                        }
                      ].map((step, index) => (
                        <div key={index} className="step d-flex align-items-start mb-4 p-3 rounded-3 border hover-glow">
                          <div className="step-icon-wrapper me-3 flex-shrink-0">
                            <div className={`step-icon rounded-circle d-flex align-items-center justify-content-center bg-${step.color} text-white`} 
                                 style={{width: '50px', height: '50px'}}>
                              <span className="fw-bold fs-5">{step.step}</span>
                            </div>
                          </div>
                          <div className="flex-grow-1">
                            <h6 className="mb-2 fw-semibold text-dark d-flex align-items-center">
                              {step.title}
                              <i className={`bi bi-${step.step === 1 ? 'send-check' : step.step === 2 ? 'clipboard-check' : 'award'} text-${step.color} ms-2`}></i>
                            </h6>
                            <p className="text-muted small mb-0" style={{lineHeight: '1.5'}}>
                              {step.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Stats */}
                    <div className="row text-center mt-4 pt-3 border-top">
                      {[
                        { value: '✓ 100%', label: 'Digital' },
                        { value: '⚡ 5min', label: 'Traitement' },
                        { value: '📊 0 Erreur', label: 'Précision' }
                      ].map((stat, index) => (
                        <div key={index} className="col-4">
                          <div className="text-primary fw-bold fs-4">{stat.value}</div>
                          <small className="text-muted">{stat.label}</small>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-5 bg-white">
        <div className="container">
          <div className="row text-center mb-5">
            <div className="col-lg-8 mx-auto">
              <h2 className="fw-bold mb-3 text-dark">Pourquoi choisir PERMIS RH ?</h2>
              <p className="text-muted">Une solution complète adaptée aux besoins de votre entreprise</p>
            </div>
          </div>
          
          <div className="row g-4">
            {[
              {
                icon: 'bi-graph-up-arrow',
                title: 'Gain de temps',
                description: 'Réduction de 70% du temps de traitement des demandes'
              },
              {
                icon: 'bi-shield-check',
                title: 'Sécurité renforcée',
                description: 'Données chiffrées et accès sécurisés par rôles'
              },
              {
                icon: 'bi-bell',
                title: 'Notifications intelligentes',
                description: 'Alertes en temps réel pour chaque étape du processus'
              },
              {
                icon: 'bi-file-pdf',
                title: 'Génération automatique',
                description: 'PDF professionnels générés automatiquement'
              },
              {
                icon: 'bi-mobile',
                title: 'Responsive design',
                description: 'Accessible sur tous vos appareils'
              },
              {
                icon: 'bi-cloud-check',
                title: 'Sauvegarde cloud',
                description: 'Vos données sont sauvegardées et sécurisées'
              }
            ].map((feature, index) => (
              <div key={index} className="col-md-6 col-lg-4">
                <div className="card border-0 h-100 text-center shadow-sm hover-lift bg-light">
                  <div className="card-body p-4">
                    <div className="feature-icon mb-3">
                      <i className={`bi ${feature.icon} display-5 text-primary`}></i>
                    </div>
                    <h5 className="fw-semibold mb-3 text-dark">{feature.title}</h5>
                    <p className="text-muted small">{feature.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-dark text-white py-4">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6 mb-3 mb-md-0">
              <div className="d-flex align-items-center">
                <img src="/logo.jpg" alt="SICMA" height="40" className="me-3" style={{ borderRadius: '6px' }} />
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
                Solution développée avec ❤️ pour optimiser votre gestion RH
              </small>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        .min-vh-80 {
          min-height: 80vh;
        }
        
        .hover-lift {
          transition: all 0.3s ease;
        }
        
        .hover-lift:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1) !important;
        }
        
        .hover-glow {
          transition: all 0.3s ease;
        }
        
        .hover-glow:hover {
          background: rgba(0, 123, 255, 0.05);
          border-color: rgba(0, 123, 255, 0.2) !important;
        }
        
        .transition-all {
          transition: all 0.3s ease;
        }
        
        .fade-in-up {
          opacity: 0;
          transform: translateY(30px);
          transition: all 0.6s ease;
        }
        
        .fade-in-up.visible {
          opacity: 1;
          transform: translateY(0);
        }
        
        .fade-in-up.delay-1 {
          transition-delay: 0.2s;
        }
        
        .step-icon {
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        .floating {
          animation: float 3s ease-in-out infinite;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          .display-4 {
            font-size: 2rem;
          }
          
          .min-vh-80 {
            min-height: auto;
            padding: 2rem 0;
          }
        }
      `}</style>
    </div>
  );
}
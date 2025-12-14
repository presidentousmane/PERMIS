'use client';
import { useState, useEffect } from 'react';
import { getCurrentUser, getUserData } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import PermissionList from '@/components/PermissionList';

export default function RHPage() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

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

        // Vérifier que l'utilisateur est bien RH
        if (userData.role !== 'rh') {
          window.location.href = '/dashboard';
          return;
        }

        setUser(currentUser);
        setUserData(userData);
        setLoading(false);
      } catch (error) {
        console.error('Erreur initialisation RH:', error);
        window.location.href = '/login';
      }
    };

    initAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center bg-sicma-gradient">
        <div className="text-center text-white">
          <div className="spinner-border text-sicma-secondary mb-3" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
          <p>Chargement de l'espace RH...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100" style={{ backgroundColor: 'var(--sicma-gray)' }}>
      <Navbar user={user} userData={userData} />
      <div className="d-flex">
        <Sidebar activePage="/rh" userRole={userData.role} />
        <div className="flex-grow-1 p-4">
          {/* En-tête RH */}
          <div className="row mb-4">
            <div className="col-12">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h1 className="text-sicma-primary fw-bold">
                    <i className="bi bi-people-fill me-2"></i>
                    Espace Ressources Humaines
                  </h1>
                  <p className="text-muted">
                    Validation finale des demandes de permission - Gestion globale
                  </p>
                </div>
                <div className="text-end">
                  <span className="badge bg-sicma-secondary text-sicma-primary fs-6 p-2">
                    Administration RH
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Statistiques globales */}
          <div className="row mb-4">
            <div className="col-md-3">
              <div className="card bg-primary text-white">
                <div className="card-body text-center">
                  <i className="bi bi-send-check fs-1 mb-2"></i>
                  <h3 className="fw-bold">0</h3>
                  <p className="mb-0">Total demandes</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-info text-white">
                <div className="card-body text-center">
                  <i className="bi bi-clock fs-1 mb-2"></i>
                  <h3 className="fw-bold">0</h3>
                  <p className="mb-0">En attente RH</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-success text-white">
                <div className="card-body text-center">
                  <i className="bi bi-check-all fs-1 mb-2"></i>
                  <h3 className="fw-bold">0</h3>
                  <p className="mb-0">Validées RH</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-warning text-dark">
                <div className="card-body text-center">
                  <i className="bi bi-graph-up fs-1 mb-2"></i>
                  <h3 className="fw-bold">85%</h3>
                  <p className="mb-0">Taux validation</p>
                </div>
              </div>
            </div>
          </div>

          {/* Demandes à valider par les RH */}
          <div className="card shadow-sm mb-4">
            <div className="card-header bg-sicma-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-clipboard-check me-2"></i>
                Demandes validées par les managers - En attente RH
              </h5>
            </div>
            <div className="card-body">
              <PermissionList 
                user={user} 
                userData={userData}
                mode="rh"
              />
            </div>
          </div>

          {/* Vue globale de toutes les demandes */}
          <div className="card shadow-sm">
            <div className="card-header bg-sicma-secondary text-sicma-primary">
              <h5 className="mb-0">
                <i className="bi bi-eye me-2"></i>
                Vue globale de toutes les demandes
              </h5>
            </div>
            <div className="card-body">
              <PermissionList 
                user={user} 
                userData={userData}
                mode="rh-all"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
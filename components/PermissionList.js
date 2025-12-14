'use client';
import { useState, useEffect } from 'react';
import { ref, onValue, off, update, get, child } from 'firebase/database';
import { database } from '@/lib/firebase';
import { getStatusBadge, formatDate } from '@/lib/utils';

export default function PermissionList({ user, userData, mode = 'employee' }) {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState({});

  useEffect(() => {
    const permissionsRef = ref(database, 'permissions');

    const unsubscribe = onValue(permissionsRef, async (snapshot) => {
      const data = snapshot.val();
      const permissionsArray = [];

      // Récupérer tous les utilisateurs pour afficher les noms
      if (mode === 'manager' || mode === 'rh' || mode === 'rh-all') {
        const usersSnapshot = await get(ref(database, 'users'));
        if (usersSnapshot.exists()) {
          setUsers(usersSnapshot.val());
        }
      }

      for (let id in data) {
        const permission = { id, ...data[id] };

        // Filtrer selon le mode
        if (mode === 'employee' && permission.userId === user.uid) {
          permissionsArray.push(permission);
        } else if (mode === 'manager' && permission.status === 'en_attente_manager') {
          // Le manager voit les demandes en attente de sa validation
          permissionsArray.push(permission);
        } else if (mode === 'rh' && permission.status === 'validée_manager') {
          // Le RH voit les demandes validées par les managers
          permissionsArray.push(permission);
        } else if (mode === 'rh-all') {
          // Le RH voit toutes les demandes
          permissionsArray.push(permission);
        }
      }

      // Trier par date de création (plus récent en premier)
      permissionsArray.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setPermissions(permissionsArray);
      setLoading(false);

      // Mettre à jour les compteurs statistiques
      updateStats(permissionsArray);
    });

    return () => off(permissionsRef, 'value', unsubscribe);
  }, [user, mode]);

  const updateStats = (permissionsArray) => {
    if (mode === 'manager') {
      const pending = permissionsArray.filter(p => p.status === 'en_attente_manager').length;
      const approved = permissionsArray.filter(p => p.status === 'validée_manager').length;
      const rejected = permissionsArray.filter(p => p.status === 'refusée').length;

      // Mettre à jour l'interface
      const pendingEl = document.getElementById('pending-count');
      const approvedEl = document.getElementById('approved-count');
      const rejectedEl = document.getElementById('rejected-count');

      if (pendingEl) pendingEl.textContent = pending;
      if (approvedEl) approvedEl.textContent = approved;
      if (rejectedEl) rejectedEl.textContent = rejected;
    }
  };

  // Remplacer handleStatusUpdate :
  const handleStatusUpdate = async (permissionId, newStatus) => {
    try {
      const updates = {};
      updates[`permissions/${permissionId}/status`] = newStatus;

      const { notificationWorkflows } = await import('@/lib/notifications');
      const permission = permissions.find(p => p.id === permissionId);

      if (newStatus === 'validée_manager') {
        await notificationWorkflows.managerDecision(permission, permission.userId, userData, 'approved');
      }
      else if (newStatus === 'refusée') {
        await notificationWorkflows.managerDecision(permission, permission.userId, userData, 'rejected');
      }
      else if (newStatus === 'validée_rh') {
        // Décrémenter le solde si nécessaire
        if (permission.type === 'non_exceptionnelle') {
          const userRef = ref(database, `users/${permission.userId}`);
          const userSnapshot = await get(userRef);
          if (userSnapshot.exists()) {
            const employeeData = userSnapshot.val();
            const newSolde = Math.max(0, (employeeData.solde || 0) - permission.duration);
            updates[`users/${permission.userId}/solde`] = newSolde;
          }
        }

        await notificationWorkflows.rhDecision(permission, permission.userId, permission.managerId, userData, 'approved');
      }

      await update(ref(database), updates);

    } catch (error) {
      console.error('Error updating status:', error);
      alert('Erreur lors de la mise à jour: ' + error.message);
    }
  };

  const getUserName = (userId) => {
    return users[userId]?.name || 'Utilisateur inconnu';
  };

  const getUserService = (userId) => {
    return users[userId]?.service || 'Non spécifié';
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-sicma-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
        <p className="text-muted mt-2">Chargement des demandes...</p>
      </div>
    );
  }

  return (
    <div>
      {permissions.length === 0 ? (
        <div className="text-center text-muted py-5">
          <i className="bi bi-inbox display-4 d-block mb-3"></i>
          <h5>Aucune demande trouvée</h5>
          <p>
            {mode === 'manager' && "Aucune demande en attente de validation"}
            {mode === 'rh' && "Aucune demande en attente de validation RH"}
            {mode === 'employee' && "Vous n'avez aucune demande de permission"}
            {mode === 'rh-all' && "Aucune demande dans le système"}
          </p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead className="table-dark">
              <tr>
                {(mode === 'manager' || mode === 'rh' || mode === 'rh-all') && <th>Employé</th>}
                {(mode === 'manager' || mode === 'rh' || mode === 'rh-all') && <th>Service</th>}
                <th>Type</th>
                <th>Motif</th>
                <th>Période</th>
                <th>Durée</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {permissions.map((permission) => {
                const statusConfig = getStatusBadge(permission.status);
                return (
                  <tr key={permission.id}>
                    {(mode === 'manager' || mode === 'rh' || mode === 'rh-all') && (
                      <td>
                        <strong>{getUserName(permission.userId)}</strong>
                        <br />
                        <small className="text-muted">{permission.userEmail}</small>
                      </td>
                    )}
                    {(mode === 'manager' || mode === 'rh' || mode === 'rh-all') && (
                      <td>{getUserService(permission.userId)}</td>
                    )}
                    <td>
                      <span className={`badge ${permission.type === 'exceptionnelle' ? 'bg-warning text-dark' : 'bg-info'}`}>
                        {permission.type === 'exceptionnelle' ? 'Exceptionnelle' : 'Normale'}
                      </span>
                    </td>
                    <td>
                      <div style={{ maxWidth: '200px' }}>
                        {permission.motif}
                      </div>
                    </td>
                    <td>
                      <small>
                        {formatDate(permission.startDate)}<br />
                        au {formatDate(permission.endDate)}
                      </small>
                    </td>
                    <td>
                      <span className="badge bg-secondary">{permission.duration} jour(s)</span>
                    </td>
                    <td>
                      <span className={`badge ${statusConfig.class}`}>
                        {statusConfig.text}
                      </span>
                    </td>
                    <td>
                      {/* Actions pour le Manager */}
                      {mode === 'manager' && permission.status === 'en_attente_manager' && (
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-success"
                            onClick={() => handleStatusUpdate(permission.id, 'validée_manager')}
                            title="Valider la demande"
                          >
                            <i className="bi bi-check-lg"></i> Valider
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleStatusUpdate(permission.id, 'refusée')}
                            title="Refuser la demande"
                          >
                            <i className="bi bi-x-lg"></i> Refuser
                          </button>
                        </div>
                      )}

                      {/* Actions pour le RH */}
                      {mode === 'rh' && permission.status === 'validée_manager' && (
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-success"
                            onClick={() => handleStatusUpdate(permission.id, 'validée_rh')}
                            title="Validation finale RH"
                          >
                            <i className="bi bi-check-all"></i> Valider RH
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleStatusUpdate(permission.id, 'refusée')}
                            title="Refuser la demande"
                          >
                            <i className="bi bi-x-lg"></i> Refuser
                          </button>
                        </div>
                      )}

                      {/* Aucune action possible */}
                      {((mode === 'manager' && permission.status !== 'en_attente_manager') ||
                        (mode === 'rh' && permission.status !== 'validée_manager') ||
                        mode === 'employee' || mode === 'rh-all') && (
                          <span className="text-muted small">Aucune action</span>
                        )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
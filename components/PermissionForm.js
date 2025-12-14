'use client';
import { useState } from 'react';
import { ref, push, set } from 'firebase/database';
import { database } from '@/lib/firebase';
import { calculateDuration } from '@/lib/utils';

export default function PermissionForm({ user, userData, onSuccess }) {
  const [formData, setFormData] = useState({
    type: 'non_exceptionnelle',
    motif: '',
    startDate: '',
    endDate: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const duration = calculateDuration(formData.startDate, formData.endDate);

      // Validation des règles métier
      if (duration > 2) {
        setError('La durée maximale est de 2 jours consécutifs');
        setLoading(false);
        return;
      }

      if (formData.type === 'non_exceptionnelle' && duration > userData.solde) {
        setError('Solde insuffisant pour cette demande');
        setLoading(false);
        return;
      }

      const permissionRef = push(ref(database, 'permissions'));
      const permissionData = {
        id: permissionRef.key,
        userId: user.uid,
        userName: userData.name,
        userService: userData.service,
        managerId: userData.managerId,
        type: formData.type,
        motif: formData.motif,
        startDate: formData.startDate,
        endDate: formData.endDate,
        duration: duration,
        status: 'en_attente_manager',
        createdAt: new Date().toISOString()
      };

      // Créer la permission dans Firebase
      await set(permissionRef, permissionData);

      // Envoyer la notification APRÈS la création
      const { notificationWorkflows } = await import('@/lib/notifications');
      await notificationWorkflows.newPermissionRequest(permissionData, userData, userData.managerId);

      // Créer une notification pour le manager
      if (userData.managerId) {
        const notificationRef = push(ref(database, `notifications/${userData.managerId}`));
        await set(notificationRef, {
          type: 'new_permission',
          permissionId: permissionRef.key,
          userId: user.uid,
          userName: userData.name,
          message: `Nouvelle demande de permission de ${userData.name}`,
          createdAt: new Date().toISOString(),
          read: false
        });
      }

      setFormData({ type: 'non_exceptionnelle', motif: '', startDate: '', endDate: '' });
      onSuccess?.();

    } catch (error) {
      setError('Erreur lors de la création de la demande: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header bg-primary text-white">
        <h5 className="mb-0">Nouvelle demande de permission</h5>
      </div>
      <div className="card-body">
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Type de permission</label>
            <select
              className="form-select"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              required
            >
              <option value="non_exceptionnelle">Non exceptionnelle</option>
              <option value="exceptionnelle">Exceptionnelle</option>
            </select>
            <div className="form-text">
              {formData.type === 'exceptionnelle'
                ? "Ne déduit pas du solde annuel"
                : "Déduit du solde annuel"}
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Motif</label>
            <textarea
              className="form-control"
              value={formData.motif}
              onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
              required
              rows="3"
            />
          </div>

          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label">Date de début</label>
              <input
                type="date"
                className="form-control"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Date de fin</label>
              <input
                type="date"
                className="form-control"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                required
              />
            </div>
          </div>

          {formData.startDate && formData.endDate && (
            <div className="alert alert-info">
              Durée calculée: {calculateDuration(formData.startDate, formData.endDate)} jour(s)
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Création...' : 'Soumettre la demande'}
          </button>
        </form>
      </div>
    </div>
  );
}
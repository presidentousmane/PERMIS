'use client';
import { useState, useEffect } from 'react';
import { getCurrentUser, getUserData } from '@/lib/auth';
import { getNotifications, markAllAsRead, archiveAllRead } from '@/lib/notifications';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

export default function NotificationsPage() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [stats, setStats] = useState({ total: 0, unread: 0 });

  useEffect(() => {
    const initAuth = async () => {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        window.location.href = '/login';
        return;
      }

      const userData = await getUserData(currentUser.uid);
      setUser(currentUser);
      setUserData(userData);
      loadNotifications(currentUser.uid);
    };

    initAuth();
  }, []);

  const loadNotifications = async (userId, filter = 'all') => {
    setLoading(true);
    
    const options = {
      includeArchived: false,
      onlyUnread: filter === 'unread',
      onlyActionRequired: filter === 'action_required'
    };

    const result = await getNotifications(userId, options);
    setNotifications(result.notifications);
    setStats({ total: result.total, unread: result.notifications.filter(n => !n.read).length });
    setLoading(false);
  };

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    loadNotifications(user.uid, filter);
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead(user.uid);
    loadNotifications(user.uid, activeFilter);
  };

  const handleArchiveAllRead = async () => {
    await archiveAllRead(user.uid);
    loadNotifications(user.uid, activeFilter);
  };

  if (!user || !userData) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center bg-sicma-gradient">
        <div className="spinner-border text-sicma-secondary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100" style={{ backgroundColor: 'var(--sicma-gray)' }}>
      <Navbar user={user} userData={userData} />
      <div className="d-flex">
        <Sidebar activePage="/notifications" userRole={userData.role} />
        <div className="flex-grow-1 p-4">
          <div className="container-fluid">
            {/* En-tête */}
            <div className="row mb-4">
              <div className="col-12">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h1 className="text-sicma-primary fw-bold">
                      <i className="bi bi-bell-fill me-2"></i>
                      Mes Notifications
                    </h1>
                    <p className="text-muted">
                      Gérez toutes vos notifications SICMA
                    </p>
                  </div>
                  <div className="text-end">
                    <div className="btn-group">
                      <button 
                        className="btn btn-outline-primary"
                        onClick={handleMarkAllAsRead}
                        disabled={stats.unread === 0}
                      >
                        <i className="bi bi-check-all me-1"></i>
                        Tout marquer comme lu
                      </button>
                      <button 
                        className="btn btn-outline-secondary"
                        onClick={handleArchiveAllRead}
                      >
                        <i className="bi bi-archive me-1"></i>
                        Archiver les lues
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Filtres */}
            <div className="row mb-4">
              <div className="col-12">
                <div className="card">
                  <div className="card-body">
                    <div className="btn-group w-100">
                      {[
                        { key: 'all', label: 'Toutes', icon: 'bi-list-ul' },
                        { key: 'unread', label: 'Non lues', icon: 'bi-envelope' },
                        { key: 'action_required', label: 'Action requise', icon: 'bi-exclamation-triangle' }
                      ].map(filter => (
                        <button
                          key={filter.key}
                          className={`btn ${activeFilter === filter.key ? 'btn-sicma-primary' : 'btn-outline-primary'}`}
                          onClick={() => handleFilterChange(filter.key)}
                        >
                          <i className={`${filter.icon} me-2`}></i>
                          {filter.label}
                          {filter.key === 'unread' && stats.unread > 0 && (
                            <span className="badge bg-danger ms-2">{stats.unread}</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Liste des notifications */}
            <div className="row">
              <div className="col-12">
                <div className="card">
                  <div className="card-body p-0">
                    {loading ? (
                      <div className="text-center py-5">
                        <div className="spinner-border text-sicma-primary" role="status">
                          <span className="visually-hidden">Chargement...</span>
                        </div>
                        <p className="text-muted mt-2">Chargement des notifications...</p>
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="text-center py-5">
                        <i className="bi bi-bell-slash display-1 text-muted mb-3"></i>
                        <h4 className="text-muted">Aucune notification</h4>
                        <p className="text-muted">
                          {activeFilter !== 'all' 
                            ? `Aucune notification ${activeFilter.replace('_', ' ')}` 
                            : 'Vous êtes à jour ! Aucune notification pour le moment.'
                          }
                        </p>
                      </div>
                    ) : (
                      <div className="list-group list-group-flush">
                        {notifications.map(notification => (
                          <NotificationItem 
                            key={notification.id} 
                            notification={notification} 
                            onUpdate={() => loadNotifications(user.uid, activeFilter)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Composant de notification individuelle
function NotificationItem({ notification, onUpdate }) {
  const [isRead, setIsRead] = useState(notification.read);
  
  const handleMarkAsRead = async () => {
    const { markNotificationAsRead } = await import('@/lib/notifications');
    await markNotificationAsRead(notification.userId, notification.id);
    setIsRead(true);
    onUpdate();
  };

  const handleArchive = async () => {
    const { archiveNotification } = await import('@/lib/notifications');
    await archiveNotification(notification.userId, notification.id);
    onUpdate();
  };

  const formatTime = (timestamp) => {
    // Même fonction que précédemment...
    return new Date(timestamp).toLocaleDateString('fr-FR');
  };

  return (
    <div className={`list-group-item ${!isRead ? 'bg-light' : ''}`}>
      <div className="d-flex align-items-start">
        <div className="me-3 fs-4">
          {notification.icon}
        </div>
        <div className="flex-grow-1">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <h6 className="mb-0">{notification.title}</h6>
            <small className="text-muted">{formatTime(notification.createdAt)}</small>
          </div>
          <p className="mb-2">{notification.message}</p>
          {notification.dates && (
            <p className="text-muted small mb-2">
              <i className="bi bi-calendar me-1"></i>
              {notification.dates}
            </p>
          )}
          <div className="d-flex gap-2">
            {notification.link && (
              <a href={notification.link} className="btn btn-sm btn-primary">
                Voir les détails
              </a>
            )}
            {!isRead && (
              <button className="btn btn-sm btn-outline-success" onClick={handleMarkAsRead}>
                Marquer comme lu
              </button>
            )}
            <button className="btn btn-sm btn-outline-secondary" onClick={handleArchive}>
              Archiver
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
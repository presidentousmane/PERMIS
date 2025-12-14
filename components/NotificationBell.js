'use client';
import { useState, useEffect, useRef } from 'react';
import { ref, onValue, off, query, orderByChild } from 'firebase/database';
import { database } from '@/lib/firebase';
import { 
  markNotificationAsRead, 
  markAllAsRead, 
  archiveNotification,
  archiveAllRead,
  listenToNotificationStats,
  NOTIFICATION_TYPES 
} from '@/lib/notifications';

export default function NotificationBell({ userData }) {
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({ unread: 0, highPriority: 0, actionRequired: 0 });
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Fermer le dropdown en cliquant à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!userData?.uid) return;

    // Écouter les statistiques en temps réel
    const unsubscribeStats = listenToNotificationStats(userData.uid, setStats);

    // Écouter les notifications non archivées
    const notificationsRef = query(
      ref(database, `notifications/${userData.uid}`),
      orderByChild('archived')
    );
    
    const unsubscribeNotifications = onValue(notificationsRef, (snapshot) => {
      const data = snapshot.val();
      const notificationsArray = [];

      if (data) {
        Object.entries(data)
          .sort(([,a], [,b]) => new Date(b.createdAt) - new Date(a.createdAt))
          .forEach(([id, notification]) => {
            if (!notification.archived) {
              notificationsArray.push({ id, ...notification });
            }
          });
      }

      setNotifications(notificationsArray);
      setLoading(false);
    });

    return () => {
      unsubscribeStats();
      off(notificationsRef, 'value', unsubscribeNotifications);
    };
  }, [userData]);

  const handleMarkAsRead = async (notificationId) => {
    await markNotificationAsRead(userData.uid, notificationId);
  };

  const handleMarkAllAsRead = async () => {
    setLoading(true);
    await markAllAsRead(userData.uid);
    setLoading(false);
  };

  const handleArchive = async (notificationId) => {
    await archiveNotification(userData.uid, notificationId);
  };

  const handleArchiveAllRead = async () => {
    setLoading(true);
    await archiveAllRead(userData.uid);
    setLoading(false);
  };

  const getFilteredNotifications = () => {
    switch (activeFilter) {
      case 'unread':
        return notifications.filter(notif => !notif.read);
      case 'action_required':
        return notifications.filter(notif => notif.actionRequired && !notif.read);
      case 'high_priority':
        return notifications.filter(notif => 
          (notif.priority === 'high' || notif.priority === 'critical') && !notif.read
        );
      default:
        return notifications;
    }
  };

  const getNotificationIcon = (type) => {
    return NOTIFICATION_TYPES[type]?.icon || '🔔';
  };

  const getNotificationColor = (type) => {
    const colors = {
      primary: 'border-left-primary',
      success: 'border-left-success',
      danger: 'border-left-danger',
      warning: 'border-left-warning',
      info: 'border-left-info'
    };
    return colors[NOTIFICATION_TYPES[type]?.color] || 'border-left-secondary';
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      critical: <span className="badge bg-danger ms-2">CRITIQUE</span>,
      high: <span className="badge bg-warning ms-2">HAUTE</span>,
      medium: <span className="badge bg-info ms-2">MOYENNE</span>,
      low: <span className="badge bg-secondary ms-2">BASSE</span>
    };
    return badges[priority] || null;
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now - time;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'À l\'instant';
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (hours < 24) return `Il y a ${hours} h`;
    if (days < 7) return `Il y a ${days} j`;
    
    return time.toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'short',
      year: 'numeric'
    });
  };

  const filteredNotifications = getFilteredNotifications();

  return (
    <div className="dropdown me-3" ref={dropdownRef}>
      <button 
        className="btn btn-outline-light position-relative"
        onClick={() => setShowDropdown(!showDropdown)}
        aria-label="Notifications"
        disabled={loading}
      >
        <i className={`bi bi-bell-fill ${loading ? 'opacity-50' : ''}`}></i>
        {stats.unread > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {stats.unread > 99 ? '99+' : stats.unread}
          </span>
        )}
      </button>
      
      {showDropdown && (
        <div className="dropdown-menu show dropdown-menu-end" style={{ 
          width: '450px', 
          maxHeight: '600px', 
          overflow: 'hidden'
        }}>
          {/* En-tête avec filtres */}
          <div className="dropdown-header bg-sicma-primary text-white">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div>
                <i className="bi bi-bell-fill me-2"></i>
                <strong>Notifications</strong>
                {stats.unread > 0 && (
                  <span className="badge bg-warning ms-2">{stats.unread} non lues</span>
                )}
              </div>
              <div className="dropdown">
                <button 
                  className="btn btn-sm btn-outline-light dropdown-toggle"
                  data-bs-toggle="dropdown"
                >
                  <i className="bi bi-funnel"></i>
                </button>
                <div className="dropdown-menu dropdown-menu-end">
                  <button 
                    className={`dropdown-item ${activeFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('all')}
                  >
                    Toutes
                  </button>
                  <button 
                    className={`dropdown-item ${activeFilter === 'unread' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('unread')}
                  >
                    Non lues
                  </button>
                  <button 
                    className={`dropdown-item ${activeFilter === 'action_required' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('action_required')}
                  >
                    Action requise
                  </button>
                  <button 
                    className={`dropdown-item ${activeFilter === 'high_priority' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('high_priority')}
                  >
                    Haute priorité
                  </button>
                </div>
              </div>
            </div>
            
            {stats.actionRequired > 0 && (
              <div className="d-flex justify-content-between align-items-center">
                <small>
                  <i className="bi bi-exclamation-triangle me-1"></i>
                  {stats.actionRequired} action(s) requise(s)
                </small>
                <div>
                  <button 
                    className="btn btn-sm btn-outline-light me-1"
                    onClick={handleMarkAllAsRead}
                    disabled={loading}
                  >
                    <i className="bi bi-check-all me-1"></i>
                    Tout lire
                  </button>
                  <button 
                    className="btn btn-sm btn-outline-light"
                    onClick={handleArchiveAllRead}
                    disabled={loading}
                  >
                    <i className="bi bi-archive me-1"></i>
                    Archiver lues
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* Liste des notifications */}
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {filteredNotifications.length === 0 ? (
              <div className="dropdown-item-text text-center py-5 text-muted">
                <i className="bi bi-bell-slash display-6 d-block mb-2"></i>
                <h6>Aucune notification</h6>
                <small className="d-block">
                  {activeFilter !== 'all' ? `Aucune notification ${activeFilter.replace('_', ' ')}` : 'Vous êtes à jour !'}
                </small>
              </div>
            ) : (
              filteredNotifications.map(notification => (
                <div 
                  key={notification.id} 
                  className={`dropdown-item border-start border-3 ${getNotificationColor(notification.type)} ${!notification.read ? 'bg-light' : ''}`}
                >
                  <div className="d-flex align-items-start">
                    <div className="me-3 fs-5 flex-shrink-0">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-start mb-1">
                        <h6 className="mb-0 text-sicma-primary">
                          {notification.title}
                          {getPriorityBadge(notification.priority)}
                        </h6>
                        <small className="text-muted">
                          {formatTime(notification.createdAt)}
                        </small>
                      </div>
                      
                      <p className="mb-2 small">{notification.message}</p>
                      
                      {notification.dates && (
                        <div className="mb-2">
                          <small className="text-muted">
                            <i className="bi bi-calendar me-1"></i>
                            {notification.dates}
                          </small>
                        </div>
                      )}
                      
                      {notification.actionRequired && !notification.read && (
                        <div className="mb-2">
                          <span className="badge bg-warning text-dark">
                            <i className="bi bi-exclamation-triangle me-1"></i>
                            Action requise
                          </span>
                        </div>
                      )}

                      <div className="d-flex gap-2 mt-2">
                        {notification.link && (
                          <a 
                            href={notification.link} 
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleMarkAsRead(notification.id)}
                          >
                            <i className="bi bi-eye me-1"></i>
                            Voir
                          </a>
                        )}
                        
                        {!notification.read ? (
                          <button 
                            className="btn btn-sm btn-outline-success"
                            onClick={() => handleMarkAsRead(notification.id)}
                            title="Marquer comme lu"
                          >
                            <i className="bi bi-check"></i>
                          </button>
                        ) : (
                          <button 
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => handleArchive(notification.id)}
                            title="Archiver"
                          >
                            <i className="bi bi-archive"></i>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          {/* Pied de page */}
          <div className="dropdown-footer text-center p-3 border-top bg-light">
            <a 
              href="/notifications" 
              className="btn btn-sm btn-sicma-primary"
              onClick={() => setShowDropdown(false)}
            >
              <i className="bi bi-list-ul me-1"></i>
              Voir toutes les notifications
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
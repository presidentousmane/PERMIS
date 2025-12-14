import { ref, set, push, get, update, query, orderByChild, onValue, off } from 'firebase/database';
import { database } from './firebase';

// Types de notifications avec configuration détaillée
export const NOTIFICATION_TYPES = {
  NEW_PERMISSION: {
    type: 'new_permission',
    title: 'Nouvelle demande de permission',
    icon: '📋',
    color: 'primary',
    priority: 'high',
    autoExpire: false
  },
  MANAGER_APPROVED: {
    type: 'manager_approved',
    title: 'Demande validée par votre manager',
    icon: '✅',
    color: 'success',
    priority: 'medium',
    autoExpire: true
  },
  MANAGER_REJECTED: {
    type: 'manager_rejected',
    title: 'Demande refusée par votre manager',
    icon: '❌',
    color: 'danger',
    priority: 'high',
    autoExpire: false
  },
  RH_APPROVAL_REQUIRED: {
    type: 'rh_approval_required',
    title: 'Validation RH requise',
    icon: '👔',
    color: 'warning',
    priority: 'high',
    autoExpire: false
  },
  RH_APPROVED: {
    type: 'rh_approved',
    title: 'Demande validée par les RH',
    icon: '🎉',
    color: 'success',
    priority: 'medium',
    autoExpire: true
  },
  RH_REJECTED: {
    type: 'rh_rejected',
    title: 'Demande refusée par les RH',
    icon: '🚫',
    color: 'danger',
    priority: 'high',
    autoExpire: false
  },
  PERMISSION_EXPIRING: {
    type: 'permission_expiring',
    title: 'Permission en cours',
    icon: '⏰',
    color: 'info',
    priority: 'low',
    autoExpire: true
  },
  SOLDE_UPDATED: {
    type: 'solde_updated',
    title: 'Solde mis à jour',
    icon: '💰',
    color: 'info',
    priority: 'low',
    autoExpire: true
  },
  SYSTEM_ALERT: {
    type: 'system_alert',
    title: 'Alerte système',
    icon: '🚨',
    color: 'danger',
    priority: 'critical',
    autoExpire: false
  }
};

// Créer une notification avancée
export const createAdvancedNotification = async (userId, notificationConfig, data = {}) => {
  try {
    const notificationRef = push(ref(database, `notifications/${userId}`));
    
    const notification = {
      id: notificationRef.key,
      ...notificationConfig,
      ...data,
      read: false,
      archived: false,
      createdAt: new Date().toISOString(),
      expiresAt: notificationConfig.autoExpire ? 
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() : null // 7 jours
    };

    await set(notificationRef, notification);
    
    // Mettre à jour les statistiques
    await updateNotificationStats(userId);
    
    return { 
      success: true, 
      notificationId: notificationRef.key,
      notification 
    };
  } catch (error) {
    console.error('Error creating advanced notification:', error);
    return { success: false, error: error.message };
  }
};

// Notifications spécifiques au workflow
export const notificationWorkflows = {
  // Nouvelle demande de permission
  newPermissionRequest: async (permission, employee, managerId) => {
    const notificationData = {
      permissionId: permission.id,
      employeeName: employee.name,
      employeeId: employee.uid,
      dates: `${permission.startDate} au ${permission.endDate}`,
      duration: permission.duration,
      motif: permission.motif,
      link: '/manager',
      actionRequired: true
    };

    return await createAdvancedNotification(
      managerId, 
      NOTIFICATION_TYPES.NEW_PERMISSION,
      notificationData
    );
  },

  // Décision du manager
  managerDecision: async (permission, employeeId, manager, decision) => {
    const notificationData = {
      permissionId: permission.id,
      managerName: manager.name,
      dates: `${permission.startDate} au ${permission.endDate}`,
      link: '/dashboard',
      actionRequired: false
    };

    const type = decision === 'approved' ? 
      NOTIFICATION_TYPES.MANAGER_APPROVED : 
      NOTIFICATION_TYPES.MANAGER_REJECTED;

    // Notifier l'employé
    await createAdvancedNotification(employeeId, type, notificationData);

    // Si approuvé, notifier les RH
    if (decision === 'approved') {
      await notificationWorkflows.rhApprovalRequired(permission, employeeId, manager);
    }
  },

  // Demande de validation RH
  rhApprovalRequired: async (permission, employeeId, manager) => {
    // Trouver tous les RH
    const usersSnapshot = await get(ref(database, 'users'));
    if (!usersSnapshot.exists()) return;

    const users = usersSnapshot.val();
    const rhUsers = Object.values(users).filter(user => user.role === 'rh');
    const employee = users[employeeId];

    const notificationData = {
      permissionId: permission.id,
      employeeName: employee.name,
      managerName: manager.name,
      dates: `${permission.startDate} au ${permission.endDate}`,
      motif: permission.motif,
      link: '/rh',
      actionRequired: true
    };

    for (const rhUser of rhUsers) {
      await createAdvancedNotification(
        rhUser.uid, 
        NOTIFICATION_TYPES.RH_APPROVAL_REQUIRED,
        notificationData
      );
    }
  },

  // Décision RH
  rhDecision: async (permission, employeeId, managerId, rhUser, decision) => {
    const notificationData = {
      permissionId: permission.id,
      rhName: rhUser.name,
      dates: `${permission.startDate} au ${permission.endDate}`,
      link: '/dashboard',
      actionRequired: false
    };

    const type = decision === 'approved' ? 
      NOTIFICATION_TYPES.RH_APPROVED : 
      NOTIFICATION_TYPES.RH_REJECTED;

    // Notifier l'employé
    await createAdvancedNotification(employeeId, type, notificationData);

    // Notifier le manager
    await createAdvancedNotification(managerId, type, notificationData);

    // Notifier les autres RH
    const usersSnapshot = await get(ref(database, 'users'));
    if (usersSnapshot.exists()) {
      const users = usersSnapshot.val();
      const otherRHUsers = Object.values(users).filter(
        user => user.role === 'rh' && user.uid !== rhUser.uid
      );

      for (const rh of otherRHUsers) {
        await createAdvancedNotification(
          rh.uid, 
          type,
          { ...notificationData, message: `Votre collègue ${rhUser.name} a traité cette demande` }
        );
      }
    }

    // Si validée et non exceptionnelle, notifier la mise à jour du solde
    if (decision === 'approved' && permission.type === 'non_exceptionnelle') {
      await notificationWorkflows.soldeUpdated(employeeId, permission.duration);
    }
  },

  // Mise à jour du solde
  soldeUpdated: async (employeeId, daysUsed) => {
    const userSnapshot = await get(ref(database, `users/${employeeId}`));
    if (!userSnapshot.exists()) return;

    const user = userSnapshot.val();
    const notificationData = {
      daysUsed,
      newSolde: user.solde - daysUsed,
      link: '/dashboard'
    };

    await createAdvancedNotification(
      employeeId,
      NOTIFICATION_TYPES.SOLDE_UPDATED,
      notificationData
    );
  },

  // Notification de permission en cours
  permissionExpiring: async (permission, employeeId) => {
    const notificationData = {
      permissionId: permission.id,
      dates: `${permission.startDate} au ${permission.endDate}`,
      link: '/dashboard'
    };

    await createAdvancedNotification(
      employeeId,
      NOTIFICATION_TYPES.PERMISSION_EXPIRING,
      notificationData
    );
  }
};

// Gestion des statistiques de notifications
export const updateNotificationStats = async (userId) => {
  try {
    const notificationsRef = ref(database, `notifications/${userId}`);
    const snapshot = await get(notificationsRef);
    
    if (!snapshot.exists()) {
      await set(ref(database, `notificationStats/${userId}`), {
        total: 0,
        unread: 0,
        highPriority: 0,
        actionRequired: 0,
        lastUpdated: new Date().toISOString()
      });
      return;
    }

    const notifications = snapshot.val();
    let total = 0;
    let unread = 0;
    let highPriority = 0;
    let actionRequired = 0;

    Object.values(notifications).forEach(notification => {
      if (notification.archived) return;
      
      total++;
      if (!notification.read) unread++;
      if (notification.priority === 'high' || notification.priority === 'critical') highPriority++;
      if (notification.actionRequired) actionRequired++;
    });

    await set(ref(database, `notificationStats/${userId}`), {
      total,
      unread,
      highPriority,
      actionRequired,
      lastUpdated: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error updating notification stats:', error);
  }
};

// Écouter les changements de statistiques en temps réel
export const listenToNotificationStats = (userId, callback) => {
  const statsRef = ref(database, `notificationStats/${userId}`);
  
  const unsubscribe = onValue(statsRef, (snapshot) => {
    const stats = snapshot.exists() ? snapshot.val() : {
      total: 0,
      unread: 0,
      highPriority: 0,
      actionRequired: 0
    };
    callback(stats);
  });

  return unsubscribe;
};

// Gestion avancée des notifications
export const markNotificationAsRead = async (userId, notificationId) => {
  try {
    await update(ref(database, `notifications/${userId}/${notificationId}`), {
      read: true,
      readAt: new Date().toISOString()
    });
    
    await updateNotificationStats(userId);
    return { success: true };
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return { success: false, error: error.message };
  }
};

export const markAllAsRead = async (userId) => {
  try {
    const notificationsRef = ref(database, `notifications/${userId}`);
    const snapshot = await get(notificationsRef);
    
    if (!snapshot.exists()) return { success: true };

    const updates = {};
    const now = new Date().toISOString();
    
    Object.keys(snapshot.val()).forEach(notificationId => {
      const notification = snapshot.val()[notificationId];
      if (!notification.read && !notification.archived) {
        updates[`notifications/${userId}/${notificationId}/read`] = true;
        updates[`notifications/${userId}/${notificationId}/readAt`] = now;
      }
    });

    if (Object.keys(updates).length > 0) {
      await update(ref(database), updates);
      await updateNotificationStats(userId);
    }

    return { success: true };
  } catch (error) {
    console.error('Error marking all as read:', error);
    return { success: false, error: error.message };
  }
};

export const archiveNotification = async (userId, notificationId) => {
  try {
    await update(ref(database, `notifications/${userId}/${notificationId}`), {
      archived: true,
      archivedAt: new Date().toISOString()
    });
    
    await updateNotificationStats(userId);
    return { success: true };
  } catch (error) {
    console.error('Error archiving notification:', error);
    return { success: false, error: error.message };
  }
};

export const archiveAllRead = async (userId) => {
  try {
    const notificationsRef = ref(database, `notifications/${userId}`);
    const snapshot = await get(notificationsRef);
    
    if (!snapshot.exists()) return { success: true };

    const updates = {};
    const now = new Date().toISOString();
    
    Object.keys(snapshot.val()).forEach(notificationId => {
      const notification = snapshot.val()[notificationId];
      if (notification.read && !notification.archived) {
        updates[`notifications/${userId}/${notificationId}/archived`] = true;
        updates[`notifications/${userId}/${notificationId}/archivedAt`] = now;
      }
    });

    if (Object.keys(updates).length > 0) {
      await update(ref(database), updates);
      await updateNotificationStats(userId);
    }

    return { success: true };
  } catch (error) {
    console.error('Error archiving all read:', error);
    return { success: false, error: error.message };
  }
};

// Récupérer les notifications avec pagination
export const getNotifications = async (userId, options = {}) => {
  try {
    const { 
      limit = 50, 
      offset = 0, 
      includeArchived = false,
      onlyUnread = false,
      onlyActionRequired = false 
    } = options;

    const notificationsRef = ref(database, `notifications/${userId}`);
    const snapshot = await get(notificationsRef);
    
    if (!snapshot.exists()) return { notifications: [], total: 0 };

    let notifications = [];
    
    Object.entries(snapshot.val()).forEach(([id, notification]) => {
      // Filtrer selon les options
      if (!includeArchived && notification.archived) return;
      if (onlyUnread && notification.read) return;
      if (onlyActionRequired && !notification.actionRequired) return;
      
      notifications.push({ id, ...notification });
    });

    // Trier par date de création (plus récent en premier)
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = notifications.length;
    
    // Appliquer la pagination
    notifications = notifications.slice(offset, offset + limit);

    return { notifications, total };
  } catch (error) {
    console.error('Error getting notifications:', error);
    return { notifications: [], total: 0 };
  }
};

// Service de nettoyage automatique (à exécuter périodiquement)
export const cleanupExpiredNotifications = async () => {
  try {
    const usersSnapshot = await get(ref(database, 'users'));
    if (!usersSnapshot.exists()) return;

    const users = usersSnapshot.val();
    const now = new Date();
    const cleanupDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 jours

    for (const userId of Object.keys(users)) {
      const notificationsRef = ref(database, `notifications/${userId}`);
      const notificationsSnapshot = await get(notificationsRef);
      
      if (!notificationsSnapshot.exists()) continue;

      const updates = {};
      
      Object.entries(notificationsSnapshot.val()).forEach(([notificationId, notification]) => {
        const notificationDate = new Date(notification.createdAt);
        
        // Archiver les notifications expirées ou très anciennes
        if ((notification.expiresAt && new Date(notification.expiresAt) < now) ||
            notificationDate < cleanupDate) {
          updates[`notifications/${userId}/${notificationId}/archived`] = true;
          updates[`notifications/${userId}/${notificationId}/archivedAt`] = now.toISOString();
        }
      });

      if (Object.keys(updates).length > 0) {
        await update(ref(database), updates);
        await updateNotificationStats(userId);
      }
    }

    console.log('Cleanup des notifications expirées terminé');
  } catch (error) {
    console.error('Error in notification cleanup:', error);
  }
};
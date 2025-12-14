import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { ref, set, get, child, query, orderByChild, equalTo } from 'firebase/database';
import { auth, database } from './firebase';

export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: userCredential.user };
  } catch (error) {
    let errorMessage = 'Erreur de connexion';
    
    switch (error.code) {
      case 'auth/invalid-email':
        errorMessage = 'Email invalide';
        break;
      case 'auth/user-disabled':
        errorMessage = 'Ce compte a été désactivé';
        break;
      case 'auth/user-not-found':
        errorMessage = 'Aucun compte trouvé avec cet email';
        break;
      case 'auth/wrong-password':
        errorMessage = 'Mot de passe incorrect';
        break;
      case 'auth/too-many-requests':
        errorMessage = 'Trop de tentatives. Veuillez réessayer plus tard';
        break;
      default:
        errorMessage = error.message;
    }
    
    return { success: false, error: errorMessage };
  }
};

export const registerUser = async (userData) => {
  try {
    const { email, password, name, service, role } = userData;
    
    if (!name || !email || !password || !service) {
      return { success: false, error: 'Tous les champs sont obligatoires' };
    }

    if (password.length < 6) {
      return { success: false, error: 'Le mot de passe doit contenir au moins 6 caractères' };
    }

    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Pour les employés, trouver le manager de leur service
    let managerId = '';
    if (role === 'employee') {
      managerId = await findManagerForService(service);
    }

    // Pour les managers, ils n'ont pas de manager (sauf si on veut une hiérarchie)
    const userProfile = {
      uid: user.uid,
      name: name,
      email: email,
      role: role,
      service: service,
      managerId: managerId,
      managerType: userData.managerType || '', // Pour les managers
      solde: role === 'employee' ? 6 : 0, // Augmenté à 6 jours pour les employés
      createdAt: new Date().toISOString()
    };

    await set(ref(database, 'users/' + user.uid), userProfile);

    return { success: true, user };
  } catch (error) {
    let errorMessage = "Erreur lors de l'inscription";
    
    switch (error.code) {
      case 'auth/email-already-in-use':
        errorMessage = 'Un compte existe déjà avec cet email';
        break;
      case 'auth/invalid-email':
        errorMessage = 'Email invalide';
        break;
      case 'auth/operation-not-allowed':
        errorMessage = 'Opération non autorisée';
        break;
      case 'auth/weak-password':
        errorMessage = 'Le mot de passe est trop faible';
        break;
      default:
        errorMessage = error.message;
    }
    
    return { success: false, error: errorMessage };
  }
};

// Fonction CRITIQUE : Créer des données utilisateur par défaut
export const createDefaultUserData = async (userId, email) => {
  try {
    if (!userId) {
      console.error('❌ No user ID provided for default data');
      return null;
    }
    
    const userRef = ref(database, 'users/' + userId);
    const snapshot = await get(userRef);
    
    // Si les données n'existent pas, les créer
    if (!snapshot.exists()) {
      console.log('🆕 Creating default user data for:', userId);
      
      const defaultUserData = {
        uid: userId,
        email: email || 'user@example.com',
        name: email ? email.split('@')[0] : 'Utilisateur', // Utiliser la partie avant @ comme nom
        role: 'employee', // Rôle par défaut
        service: 'Informatique', // Service par défaut
        solde: 6, // Solde par défaut augmenté
        managerId: '', // À remplir plus tard
        createdAt: new Date().toISOString()
      };
      
      await set(userRef, defaultUserData);
      console.log('✅ Default user data created successfully');
      return defaultUserData;
    }
    
    console.log('✅ User data already exists');
    return snapshot.val();
  } catch (error) {
    console.error('❌ Error creating default user data:', error);
    return null;
  }
};

// Trouver le manager pour un service donné
const findManagerForService = async (service) => {
  try {
    const usersRef = ref(database, 'users');
    const snapshot = await get(usersRef);
    
    if (snapshot.exists()) {
      const users = snapshot.val();
      
      // Chercher un manager pour le service
      for (let userId in users) {
        const user = users[userId];
        if (user.role === 'manager' && user.service === service) {
          return userId;
        }
      }
    }
    
    return ''; // Aucun manager trouvé
  } catch (error) {
    console.error('Error finding manager:', error);
    return '';
  }
};

// Récupérer les managers d'un service spécifique
export const getManagerForService = async (service) => {
  try {
    const usersRef = ref(database, 'users');
    const snapshot = await get(usersRef);
    
    if (snapshot.exists()) {
      const users = snapshot.val();
      
      for (let userId in users) {
        const user = users[userId];
        if (user.role === 'manager' && user.service === service) {
          return user;
        }
      }
    }
    
    return null;
  } catch (error) {
    console.error('Error getting manager for service:', error);
    return null;
  }
};

// Récupérer tous les employés d'un manager
export const getEmployeesForManager = async (managerId) => {
  try {
    const usersRef = ref(database, 'users');
    const snapshot = await get(usersRef);
    
    const employees = [];
    if (snapshot.exists()) {
      const users = snapshot.val();
      
      for (let userId in users) {
        const user = users[userId];
        if (user.role === 'employee' && user.managerId === managerId) {
          employees.push(user);
        }
      }
    }
    
    return employees;
  } catch (error) {
    console.error('Error getting employees for manager:', error);
    return [];
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    console.error('Logout error:', error);
    return { success: false, error: error.message };
  }
};

// Fonction getCurrentUser corrigée
export const getCurrentUser = () => {
  return new Promise((resolve) => {
    if (!auth) {
      console.error('❌ Firebase auth not initialized');
      resolve(null);
      return;
    }

    // Vérifier d'abord l'état actuel immédiatement
    const currentUser = auth.currentUser;
    if (currentUser) {
      console.log('✅ Current user found immediately:', currentUser.uid);
      resolve(currentUser);
      return;
    }

    console.log('🔍 No immediate user, listening for auth state changes...');
    
    // Si pas d'utilisateur actuel, écouter les changements
    const unsubscribe = onAuthStateChanged(auth, 
      (user) => {
        console.log('🔄 Auth state changed, user:', user ? user.uid : 'null');
        unsubscribe();
        resolve(user);
      },
      (error) => {
        console.error('❌ Auth state error:', error);
        unsubscribe();
        resolve(null);
      }
    );

    // Timeout de sécurité pour éviter les blocages
    setTimeout(() => {
      console.log('⏰ Auth state timeout reached');
      unsubscribe();
      resolve(null);
    }, 3000); // Réduit à 3 secondes
  });
};

// Fonction getUserData corrigée avec création automatique
export const getUserData = async (userId) => {
  try {
    if (!userId) {
      console.error('❌ No user ID provided');
      return null;
    }
    
    console.log('📊 Fetching user data for:', userId);
    const userRef = ref(database, 'users/' + userId);
    const snapshot = await get(userRef);
    
    if (snapshot.exists()) {
      const userData = snapshot.val();
      console.log('✅ User data found:', userData);
      return userData;
    } else {
      console.log('📝 No user data found, creating default data...');
      
      // Récupérer l'email de l'utilisateur authentifié
      const currentUser = auth.currentUser;
      if (currentUser && currentUser.uid === userId) {
        const defaultData = await createDefaultUserData(userId, currentUser.email);
        return defaultData;
      } else {
        // Si on ne peut pas récupérer l'email, créer avec des valeurs par défaut
        const defaultData = await createDefaultUserData(userId, 'user@example.com');
        return defaultData;
      }
    }
  } catch (error) {
    console.error('❌ Error getting user data:', error);
    return null;
  }
};

// Fonction pour mettre à jour les données utilisateur
export const updateUserData = async (userId, updates) => {
  try {
    if (!userId) {
      console.error('❌ No user ID provided for update');
      return { success: false, error: 'ID utilisateur manquant' };
    }

    const userRef = ref(database, 'users/' + userId);
    const snapshot = await get(userRef);
    
    if (!snapshot.exists()) {
      console.error('❌ User not found for update:', userId);
      return { success: false, error: 'Utilisateur non trouvé' };
    }

    const currentData = snapshot.val();
    const updatedData = {
      ...currentData,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    await set(userRef, updatedData);
    console.log('✅ User data updated successfully for:', userId);
    return { success: true, user: updatedData };
  } catch (error) {
    console.error('❌ Error updating user data:', error);
    return { success: false, error: error.message };
  }
};

export const getServices = async () => {
  try {
    // Services prédéfinis pour SICMA
    const services = {
      "Informatique": {
        "name": "Service Informatique",
        "description": "Gestion du parc informatique et support technique",
        "managerTitle": "Responsable NTIC"
      },
      "Ressources Humaines": {
        "name": "Ressources Humaines", 
        "description": "Gestion du personnel et administration",
        "managerTitle": "Responsable RH"
      },
      "Comptabilité": {
        "name": "Comptabilité",
        "description": "Gestion financière et comptable",
        "managerTitle": "Responsable Comptabilité"
      },
      "Direction": {
        "name": "Direction Générale",
        "description": "Direction de l'entreprise",
        "managerTitle": "Directeur Général"
      },
      "Commercial": {
        "name": "Service Commercial",
        "description": "Ventes et relation client",
        "managerTitle": "Responsable Commercial"
      },
      "Production": {
        "name": "Service Production",
        "description": "Fabrication et opérations",
        "managerTitle": "Responsable Production"
      },
      "Logistique": {
        "name": "Service Logistique",
        "description": "Transport et supply chain",
        "managerTitle": "Responsable Logistique"
      },
      "Marketing": {
        "name": "Service Marketing",
        "description": "Communication et promotion",
        "managerTitle": "Responsable Marketing"
      },
      "Recherche et Développement": {
        "name": "R&D",
        "description": "Innovation et développement produits",
        "managerTitle": "Responsable R&D"
      },
      "Maintenance": {
        "name": "Service Maintenance",
        "description": "Entretien et réparation des équipements",
        "managerTitle": "Responsable Maintenance"
      },
      "Qualité": {
        "name": "Service Qualité",
        "description": "Contrôle qualité et normes",
        "managerTitle": "Responsable Qualité"
      }
    };

    return services;
  } catch (error) {
    console.error('Error getting services:', error);
    return {};
  }
};

// Fonction utilitaire pour vérifier si un utilisateur existe
export const checkUserExists = async (userId) => {
  try {
    if (!userId) return false;
    
    const userRef = ref(database, 'users/' + userId);
    const snapshot = await get(userRef);
    return snapshot.exists();
  } catch (error) {
    console.error('Error checking user existence:', error);
    return false;
  }
};
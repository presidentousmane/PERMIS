'use client';
import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import NotificationBell from './NotificationBell';

export default function Navbar({ user, userData }) {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(setCurrentUser);
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container-fluid">
        <a className="navbar-brand fw-bold" href="/dashboard">
          <img src="/logo.jpg" alt="SICMA" height="40" className="me-2" />
          PERMIS RH
        </a>
        
        <div className="d-flex align-items-center">
          {currentUser && (
            <>
              <NotificationBell userData={userData} />
              <div className="dropdown">
                <button className="btn btn-outline-light dropdown-toggle" type="button" data-bs-toggle="dropdown">
                  {userData?.name || currentUser.email}
                </button>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li><span className="dropdown-item-text small">
                    Rôle: {userData?.role || 'Non défini'}
                  </span></li>
                  {userData?.role === 'employee' && (
                    <li><span className="dropdown-item-text small">
                      Solde: {userData?.solde || 0} jours
                    </span></li>
                  )}
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item" onClick={handleLogout}>
                      Déconnexion
                    </button>
                  </li>
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
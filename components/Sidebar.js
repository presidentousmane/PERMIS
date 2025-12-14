'use client';
export default function Sidebar({ activePage, userRole }) {
  const menuItems = [
    { href: '/dashboard', label: 'Tableau de bord', icon: '📊', roles: ['employee', 'manager', 'rh'] },
    { href: '/manager', label: 'Gestion Manager', icon: '👔', roles: ['manager'] },
    { href: '/rh', label: 'Gestion RH', icon: '📋', roles: ['rh'] },
  ];

  const filteredItems = menuItems.filter(item => 
    item.roles.includes(userRole)
  );

  return (
    <div className="bg-light border-end" style={{width: '250px', minHeight: 'calc(100vh - 76px)'}}>
      <div className="p-3">
        <ul className="nav nav-pills flex-column">
          {filteredItems.map((item) => (
            <li key={item.href} className="nav-item">
              <a 
                href={item.href}
                className={`nav-link ${activePage === item.href ? 'active' : 'text-dark'}`}
              >
                <span className="me-2">{item.icon}</span>
                {item.label}
            </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
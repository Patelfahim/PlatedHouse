import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const links = [
  { label: 'Profile', to: '/account/profile', icon: 'person' },
  { label: 'My Orders', to: '/account/orders', icon: 'local_shipping' },
  { label: 'Addresses', to: '/account/addresses', icon: 'home_pin' },
  { label: 'Bespoke Requests', to: '/account/bespoke', icon: 'draw' },
  { label: 'Loyalty Points', to: '/account/loyalty', icon: 'stars' },
];

export default function AccountLayout() {
  const { user } = useAuth();

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
      <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-lg">My Account</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter">
        <aside className="md:col-span-1">
          <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-md">
            <div className="flex items-center gap-3 mb-unit-md pb-unit-md border-b border-outline-variant/30">
              <div className="w-11 h-11 rounded-full shiny-gold-gradient flex items-center justify-center text-white font-label-md">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="font-label-md text-label-md text-on-surface truncate">{user?.name}</p>
                <p className="font-body-md text-xs text-on-surface-variant truncate">{user?.email}</p>
              </div>
            </div>
            <nav className="flex flex-col gap-1">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2.5 rounded-lg font-label-md text-label-md transition-colors ${
                      isActive ? 'bg-primary-container/20 text-primary' : 'text-on-surface-variant hover:bg-surface-container-low'
                    }`
                  }
                >
                  <span className="material-symbols-outlined text-lg">{link.icon}</span>
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>

        <div className="md:col-span-3">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

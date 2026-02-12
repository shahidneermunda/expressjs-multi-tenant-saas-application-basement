import React from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';

// Import pages
import MasterLogin from './Pages/MasterLogin.jsx';
import MasterDashboard from './Pages/MasterDashboard.jsx';
import MasterUsers from './Pages/MasterUsers.jsx';
import TenantLogin from './Pages/Tenant/TenantLogin.jsx';
import TenantDashboard from './Pages/Tenant/TenantDashboard.jsx';
import Users from './Pages/Tenant/Users.jsx';

createInertiaApp({
  resolve: (name) => {
    const pages = {
      MasterLogin,
      MasterDashboard,
      MasterUsers,
      TenantLogin,
      TenantDashboard,
      Users,
      // Add other pages here as you create them
      // Dashboard: () => import('./Pages/Dashboard'),
    };
    
    if (pages[name]) {
      return pages[name];
    }
    
    throw new Error(`Page not found: ${name}`);
  },
  setup({ el, App, props }) {
    if (!el) {
      throw new Error('Root element not found');
    }
    const root = createRoot(el);
    root.render(<App {...props} />);
  },
});

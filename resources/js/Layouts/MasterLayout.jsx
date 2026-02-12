import React, { useState, useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';

export default function MasterLayout({ user, children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [openSubmenus, setOpenSubmenus] = useState({});
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const userMenuRef = useRef(null);
  const loadingStartTimeRef = useRef(null);
  const loadingTimeoutRef = useRef(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };

    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserMenuOpen]);

  const handleLogout = () => {
    router.post('/master/logout');
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const toggleSubmenu = (index) => {
    setOpenSubmenus((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  // Get current pathname
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

  // Check if a menu item is active
  const isMenuItemActive = (item) => {
    if (!item.href) return false;
    
    // Exact match
    if (currentPath === item.href) return true;
    
    // Check if current path starts with item href (for parent items with submenus)
    if (item.submenu && currentPath.startsWith(item.href)) {
      return true;
    }
    
    // Check submenu items
    if (item.submenu) {
      return item.submenu.some(subItem => subItem.href === currentPath);
    }
    
    return false;
  };

  // Check if a submenu item is active
  const isSubmenuItemActive = (href) => {
    return currentPath === href;
  };

  const menuItems = [
    { 
      label: 'Dashboard', 
      icon: '📊', 
      href: '/master/dashboard'
    },
    { 
      label: 'Tenants', 
      icon: '🏢',
      href: '/master/tenants'
    },
    { 
      label: 'Users', 
      icon: '👥',
      href: '/master/users'
    },
    { 
      label: 'Settings', 
      icon: '⚙️',
      href: '/master/settings',
      submenu: [
        { label: 'General', href: '/master/settings/general' },
        { label: 'Security', href: '/master/settings/security' },
        { label: 'Notifications', href: '/master/settings/notifications' },
        { label: 'Integrations', href: '/master/settings/integrations' },
      ]
    },
    { 
      label: 'Reports', 
      icon: '📈',
      href: '/master/reports',
      submenu: [
        { label: 'Overview', href: '/master/reports' },
        { label: 'Analytics', href: '/master/reports/analytics' },
        { label: 'Export Data', href: '/master/reports/export' },
      ]
    },
  ];

  // Get current page title based on active menu item
  const getCurrentPageTitle = () => {
    // First check submenu items (more specific)
    for (const item of menuItems) {
      if (item.submenu) {
        const activeSubItem = item.submenu.find(subItem => subItem.href === currentPath);
        if (activeSubItem) {
          return activeSubItem.label;
        }
      }
    }
    
    // Then check main menu items
    for (const item of menuItems) {
      if (item.href === currentPath) {
        return item.label;
      }
    }
    
    // Default title
    return 'Master Dashboard';
  };

  // Auto-open submenus when a submenu item is active
  useEffect(() => {
    const path = typeof window !== 'undefined' ? window.location.pathname : '';
    const newOpenSubmenus = {};
    
    menuItems.forEach((item, index) => {
      if (item.submenu) {
        const hasActiveSubmenu = item.submenu.some(subItem => subItem.href === path);
        if (hasActiveSubmenu) {
          newOpenSubmenus[index] = true;
        }
      }
    });
    
    if (Object.keys(newOpenSubmenus).length > 0) {
      setOpenSubmenus(newOpenSubmenus);
    }
  }, []);


  return (
    <>
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .nav-item:hover {
          background: linear-gradient(90deg, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%) !important;
          color: #ffffff !important;
          transform: translateX(4px);
        }
        .submenu-item:hover {
          background-color: rgba(59, 130, 246, 0.15) !important;
          color: #ffffff !important;
          transform: translateX(8px);
        }
        .logout-button:hover {
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(220, 38, 38, 0.4);
        }
        .menu-button:hover {
          background-color: #f3f4f6 !important;
          border-radius: 8px;
          transform: scale(1.05);
        }
        .close-button:hover {
          background-color: rgba(255, 255, 255, 0.1) !important;
          border-radius: 8px;
          transform: rotate(90deg);
        }
        .action-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          border-color: #3b82f6;
        }
        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.15);
        }
        .stat-icon {
          transition: transform 0.2s;
        }
        .stat-card:hover .stat-icon {
          transform: scale(1.1);
        }
        .activity-item:hover {
          background-color: #f9fafb;
        }
        .btn-primary:hover {
          background-color: #2563eb !important;
        }
        .btn-secondary:hover {
          background-color: #f9fafb !important;
          border-color: #d1d5db;
        }
        .user-menu-trigger {
          cursor: pointer;
        }
        .user-menu-trigger:hover {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 51, 234, 0.1) 100%) !important;
          border-color: rgba(59, 130, 246, 0.2) !important;
        }
        .dropdown-item {
          transition: all 0.2s ease;
        }
        .dropdown-item:hover {
          background-color: #f3f4f6 !important;
          color: #111827 !important;
        }
        .dropdown-item-logout:hover {
          background-color: #fee2e2 !important;
          color: #dc2626 !important;
        }
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        .loading-spinner {
          animation: spin 1s linear infinite;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .loading-overlay {
          animation: fadeIn 0.2s ease-in;
        }
      `}</style>
      {/* Loading Spinner Overlay - Disabled */}
      {/* {isLoading && (
        <div style={styles.loadingOverlay} className="loading-overlay">
          <div style={styles.loadingSpinnerContainer}>
            <div style={styles.loadingSpinner} className="loading-spinner">
              <svg
                width="50"
                height="50"
                viewBox="0 0 50 50"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  cx="25"
                  cy="25"
                  r="20"
                  stroke="rgba(59, 130, 246, 0.3)"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="25"
                  cy="25"
                  r="20"
                  stroke="#3b82f6"
                  strokeWidth="4"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray="31.416"
                  strokeDashoffset="23.562"
                />
              </svg>
            </div>
            <div style={styles.loadingText}>Loading...</div>
          </div>
        </div>
      )} */}
      <div style={styles.container}>
        {/* Mobile Overlay */}
      {isSidebarOpen && isMobile && (
        <div
          style={styles.overlay}
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          ...styles.sidebar,
          transform: isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
        }}
      >
        <div style={styles.sidebarHeader}>
          <h2 style={styles.sidebarTitle}>Master Panel</h2>
          {isMobile && (
            <button
              onClick={toggleSidebar}
              style={styles.closeButton}
              className="close-button"
              aria-label="Close menu"
            >
              ✕
            </button>
          )}
        </div>

        <nav style={styles.nav}>
          {menuItems.map((item, index) => {
            const isActive = isMenuItemActive(item);
            return (
              <div key={index} style={styles.menuItemWrapper}>
                <a
                  href={item.href || '#'}
                  className="nav-item"
                  style={{
                    ...styles.navItem,
                    ...(isActive ? styles.navItemActive : {}),
                  }}
                  onClick={(e) => {
                    if (item.submenu) {
                      e.preventDefault();
                      toggleSubmenu(index);
                    } else {
                      if (isMobile) setIsSidebarOpen(false);
                    }
                  }}
                >
                  <div style={styles.navItemContent}>
                    <span style={styles.navIcon}>{item.icon}</span>
                    <span style={styles.navLabel}>{item.label}</span>
                  </div>
                  {item.submenu && (
                    <span 
                      style={{
                        ...styles.submenuArrow,
                        transform: openSubmenus[index] ? 'rotate(180deg)' : 'rotate(0deg)',
                      }}
                    >
                      ▼
                    </span>
                  )}
                </a>
                {item.submenu && (
                  <div
                    style={{
                      ...styles.submenu,
                      maxHeight: openSubmenus[index] ? `${item.submenu.length * 36}px` : '0',
                      opacity: openSubmenus[index] ? 1 : 0,
                    }}
                  >
                    {item.submenu.map((subItem, subIndex) => {
                      const isSubActive = isSubmenuItemActive(subItem.href);
                      return (
                        <a
                          key={subIndex}
                          href={subItem.href || '#'}
                          className="submenu-item"
                          style={{
                            ...styles.submenuItem,
                            ...(isSubActive ? styles.submenuItemActive : {}),
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            if (isMobile) setIsSidebarOpen(false);
                          }}
                        >
                          <span style={styles.submenuDot}>•</span>
                          <span style={styles.submenuLabel}>{subItem.label}</span>
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div
        style={{
          ...styles.main,
          marginLeft: !isMobile && isSidebarOpen ? '240px' : '0',
        }}
      >
        {/* Top Header */}
        <header style={styles.header}>
          <button
            onClick={toggleSidebar}
            style={{
              ...styles.menuButton,
              display: isMobile ? 'flex' : 'none',
            }}
            className="menu-button"
            aria-label="Toggle menu"
          >
            ☰
          </button>
          <div style={styles.headerContent}>
            <h1 style={styles.headerTitle}>{getCurrentPageTitle()}</h1>
            <div style={styles.headerRight} ref={userMenuRef}>
              <div 
                style={styles.headerUserInfo}
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="user-menu-trigger"
              >
                <div style={styles.headerUserAvatar}>
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div style={styles.headerUserDetails}>
                  <div style={styles.headerUserName}>{user?.name || 'User'}</div>
                  <div style={styles.headerUserEmail}>{user?.email || ''}</div>
                </div>
                <span style={{
                  ...styles.dropdownArrow,
                  transform: isUserMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                }}>
                  ▼
                </span>
              </div>
              
              {isUserMenuOpen && (
                <div style={styles.userDropdown}>
                  <div style={styles.dropdownHeader}>
                    <div style={styles.dropdownUserName}>{user?.name || 'User'}</div>
                    <div style={styles.dropdownUserEmail}>{user?.email || ''}</div>
                  </div>
                  <div style={styles.dropdownDivider}></div>
                  <a
                    href="/master/profile"
                    style={styles.dropdownItem}
                    className="dropdown-item"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsUserMenuOpen(false);
                      if (isMobile) setIsSidebarOpen(false);
                    }}
                  >
                    <span style={styles.dropdownIcon}>👤</span>
                    <span>Profile Settings</span>
                  </a>
                  <a
                    href="/master/settings"
                    style={styles.dropdownItem}
                    className="dropdown-item"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsUserMenuOpen(false);
                      if (isMobile) setIsSidebarOpen(false);
                    }}
                  >
                    <span style={styles.dropdownIcon}>⚙️</span>
                    <span>Account Settings</span>
                  </a>
                  <div style={styles.dropdownDivider}></div>
                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      handleLogout();
                    }}
                    style={styles.dropdownItem}
                    className="dropdown-item dropdown-item-logout"
                  >
                    <span style={styles.dropdownIcon}>🚪</span>
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main style={styles.content}>{children}</main>
      </div>
    </div>
    </>
  );
}

const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f3f4f6',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 998,
  },
  sidebar: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '240px',
    height: '100vh',
    background: 'linear-gradient(180deg, #111827 0%, #1f2937 100%)',
    color: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 999,
    transition: 'transform 0.3s ease-in-out',
    boxShadow: '4px 0 20px rgba(0, 0, 0, 0.3)',
    borderRight: '1px solid rgba(255, 255, 255, 0.1)',
  },
  sidebarHeader: {
    padding: '14px 16px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 51, 234, 0.1) 100%)',
  },
  sidebarTitle: {
    fontSize: '18px',
    fontWeight: '800',
    margin: 0,
    background: 'linear-gradient(135deg, #3b82f6 0%, #9333ea 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    letterSpacing: '0.3px',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    color: '#ffffff',
    fontSize: '24px',
    cursor: 'pointer',
    padding: '0',
    width: '30px',
    height: '30px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nav: {
    flex: 1,
    padding: '8px 4px',
    overflowY: 'auto',
    overflowX: 'hidden',
  },
  menuItemWrapper: {
    marginBottom: '2px',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    color: '#d1d5db',
    textDecoration: 'none',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
    borderRadius: '8px',
    margin: '0 4px',
    position: 'relative',
    overflow: 'hidden',
  },
  navItemContent: {
    display: 'flex',
    alignItems: 'center',
    flex: 1,
  },
  navItemHover: {
    backgroundColor: '#374151',
    color: '#ffffff',
  },
  navItemActive: {
    background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(147, 51, 234, 0.15) 100%)',
    color: '#ffffff',
    borderLeft: '4px solid #3b82f6',
    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)',
    fontWeight: '600',
  },
  navIcon: {
    fontSize: '18px',
    marginRight: '10px',
    width: '20px',
    textAlign: 'center',
    filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))',
  },
  navLabel: {
    fontSize: '14px',
    fontWeight: '500',
    letterSpacing: '0.2px',
  },
  submenuArrow: {
    fontSize: '10px',
    color: '#9ca3af',
    transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    marginLeft: '6px',
  },
  submenu: {
    overflow: 'hidden',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    marginLeft: '12px',
    marginTop: '2px',
    borderLeft: '2px solid rgba(59, 130, 246, 0.3)',
    paddingLeft: '6px',
  },
  submenuItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 12px',
    color: '#9ca3af',
    textDecoration: 'none',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
    borderRadius: '6px',
    marginBottom: '1px',
    fontSize: '13px',
  },
  submenuItemActive: {
    background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(147, 51, 234, 0.15) 100%)',
    color: '#ffffff',
    fontWeight: '600',
  },
  submenuDot: {
    fontSize: '8px',
    marginRight: '12px',
    color: '#6b7280',
    transition: 'all 0.2s',
  },
  submenuLabel: {
    fontSize: '14px',
    fontWeight: '400',
    letterSpacing: '0.2px',
  },
  sidebarFooter: {
    padding: '20px',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    background: 'linear-gradient(180deg, rgba(31, 41, 55, 0.5) 0%, rgba(17, 24, 39, 0.8) 100%)',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '16px',
  },
  userAvatar: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #3b82f6 0%, #9333ea 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: '700',
    marginRight: '12px',
    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)',
    border: '2px solid rgba(255, 255, 255, 0.2)',
  },
  userDetails: {
    flex: 1,
    minWidth: 0,
  },
  userName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#ffffff',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  userEmail: {
    fontSize: '12px',
    color: '#9ca3af',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  logoutButton: {
    width: '100%',
    padding: '12px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#ffffff',
    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
    letterSpacing: '0.3px',
  },
  logoutButtonHover: {
    backgroundColor: '#dc2626',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    transition: 'margin-left 0.3s ease-in-out',
  },
  header: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e5e7eb',
    padding: '12px 20px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  menuButton: {
    background: 'none',
    border: 'none',
    fontSize: '20px',
    cursor: 'pointer',
    padding: '6px',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#374151',
  },
  headerContent: {
    flex: 1,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#111827',
    margin: 0,
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    position: 'relative',
  },
  headerUserInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '6px 12px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(147, 51, 234, 0.05) 100%)',
    border: '1px solid rgba(59, 130, 246, 0.1)',
    transition: 'all 0.2s ease',
  },
  dropdownArrow: {
    fontSize: '9px',
    color: '#6b7280',
    transition: 'transform 0.3s ease',
    marginLeft: '6px',
  },
  headerUserAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #3b82f6 0%, #9333ea 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: '700',
    color: '#ffffff',
    boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
    border: '2px solid rgba(255, 255, 255, 0.2)',
  },
  headerUserDetails: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  headerUserName: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#111827',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    lineHeight: '1.3',
  },
  headerUserEmail: {
    fontSize: '11px',
    color: '#6b7280',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    lineHeight: '1.3',
  },
  userDropdown: {
    position: 'absolute',
    top: 'calc(100% + 6px)',
    right: 0,
    minWidth: '220px',
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15), 0 4px 10px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb',
    zIndex: 1000,
    overflow: 'hidden',
    animation: 'slideDown 0.2s ease-out',
  },
  dropdownHeader: {
    padding: '12px',
    backgroundColor: '#f9fafb',
    borderBottom: '1px solid #e5e7eb',
  },
  dropdownUserName: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#111827',
    marginBottom: '2px',
  },
  dropdownUserEmail: {
    fontSize: '11px',
    color: '#6b7280',
  },
  dropdownDivider: {
    height: '1px',
    backgroundColor: '#e5e7eb',
    margin: '6px 0',
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    fontSize: '13px',
    color: '#374151',
    textDecoration: 'none',
    border: 'none',
    background: 'none',
    width: '100%',
    textAlign: 'left',
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.2s ease',
  },
  dropdownIcon: {
    fontSize: '14px',
    width: '18px',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: '12px',
    overflowY: 'auto',
    backgroundColor: '#f9fafb',
  },
  loadingOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    backdropFilter: 'blur(2px)',
  },
  loadingSpinnerContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
  loadingSpinner: {
    width: '50px',
    height: '50px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#3b82f6',
    letterSpacing: '0.5px',
  },
};

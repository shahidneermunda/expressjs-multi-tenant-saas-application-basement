import React from 'react';
import MasterLayout from '../Layouts/MasterLayout';

export default function MasterDashboard({ user }) {
  // Add responsive styles
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @media (max-width: 768px) {
        .dashboard-content {
          padding: 12px !important;
        }
        .stats-grid {
          grid-template-columns: repeat(2, 1fr) !important;
          gap: 8px !important;
        }
        .main-grid {
          grid-template-columns: 1fr !important;
        }
        .bottom-grid {
          grid-template-columns: 1fr !important;
        }
        .page-header {
          flex-direction: column !important;
        }
        .header-actions {
          width: 100%;
          display: flex;
          gap: 8px;
        }
        .header-actions button {
          flex: 1;
        }
      }
      @media (max-width: 480px) {
        .stats-grid {
          grid-template-columns: 1fr !important;
        }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);
  // Mock data for ERP dashboard - replace with real data from props
  const stats = {
    totalTenants: 24,
    activeTenants: 18,
    totalUsers: 342,
    activeUsers: 298,
    monthlyRevenue: 125000,
    pendingTasks: 12,
    systemHealth: 98,
  };

  const recentActivities = [
    { id: 1, type: 'tenant', action: 'New tenant registered', name: 'Acme Corp', time: '2 mins ago', status: 'success' },
    { id: 2, type: 'user', action: 'User login', name: 'John Doe', time: '15 mins ago', status: 'info' },
    { id: 3, type: 'system', action: 'System backup completed', name: 'Database', time: '1 hour ago', status: 'success' },
    { id: 4, type: 'tenant', action: 'Tenant suspended', name: 'XYZ Ltd', time: '2 hours ago', status: 'warning' },
    { id: 5, type: 'user', action: 'Password reset', name: 'Jane Smith', time: '3 hours ago', status: 'info' },
  ];

  const StatCard = ({ icon, label, value, change, color }) => (
    <div style={{ ...styles.statCard, borderLeft: `4px solid ${color}` }} className="stat-card">
      <div style={styles.statContent}>
        <div style={styles.statIcon} className="stat-icon">{icon}</div>
        <div style={styles.statInfo}>
          <div style={styles.statValue}>{value}</div>
          <div style={styles.statLabel}>{label}</div>
          {change && (
            <div style={{ ...styles.statChange, color: change > 0 ? '#10b981' : '#ef4444' }}>
              {change > 0 ? '↑' : '↓'} {Math.abs(change)}%
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <MasterLayout user={user}>
      <div style={styles.content} className="dashboard-content">
        {/* Page Header */}
        <div style={styles.pageHeader} className="page-header">
          <div>
            <h1 style={styles.pageTitle}>Dashboard Overview</h1>
            <p style={styles.pageSubtitle}>Welcome back, {user?.name || 'User'}</p>
          </div>
          <div style={styles.headerActions} className="header-actions">
            <button style={styles.btnSecondary} className="btn-secondary">Export Report</button>
            <button style={styles.btnPrimary} className="btn-primary">+ New Tenant</button>
          </div>
        </div>

        {/* Stats Grid */}
        <div style={styles.statsGrid} className="stats-grid">
          <StatCard
            icon="🏢"
            label="Total Tenants"
            value={stats.totalTenants}
            change={5}
            color="#3b82f6"
          />
          <StatCard
            icon="✅"
            label="Active Tenants"
            value={stats.activeTenants}
            change={2}
            color="#10b981"
          />
          <StatCard
            icon="👥"
            label="Total Users"
            value={stats.totalUsers}
            change={8}
            color="#8b5cf6"
          />
          <StatCard
            icon="💰"
            label="Monthly Revenue"
            value={`$${(stats.monthlyRevenue / 1000).toFixed(0)}K`}
            change={12}
            color="#f59e0b"
          />
          <StatCard
            icon="📋"
            label="Pending Tasks"
            value={stats.pendingTasks}
            change={-3}
            color="#ef4444"
          />
          <StatCard
            icon="💚"
            label="System Health"
            value={`${stats.systemHealth}%`}
            color="#10b981"
          />
        </div>

        {/* Main Content Grid */}
        <div style={styles.mainGrid} className="main-grid">
          {/* Recent Activity */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <h2 style={styles.cardTitle}>Recent Activity</h2>
              <a href="#" style={styles.cardLink}>View All</a>
            </div>
            <div style={styles.activityList}>
              {recentActivities.map((activity) => (
                <div key={activity.id} style={styles.activityItem} className="activity-item">
                  <div style={styles.activityIcon}>
                    {activity.type === 'tenant' && '🏢'}
                    {activity.type === 'user' && '👤'}
                    {activity.type === 'system' && '⚙️'}
                  </div>
                  <div style={styles.activityContent}>
                    <div style={styles.activityText}>
                      <span style={styles.activityAction}>{activity.action}</span>
                      <span style={styles.activityName}>{activity.name}</span>
                    </div>
                    <div style={styles.activityMeta}>
                      <span style={{
                        ...styles.activityBadge,
                        backgroundColor: activity.status === 'success' ? '#d1fae5' : 
                                        activity.status === 'warning' ? '#fef3c7' : '#dbeafe',
                        color: activity.status === 'success' ? '#065f46' : 
                               activity.status === 'warning' ? '#92400e' : '#1e40af',
                      }}>
                        {activity.status}
                      </span>
                      <span style={styles.activityTime}>{activity.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <h2 style={styles.cardTitle}>Quick Actions</h2>
            </div>
            <div style={styles.actionsGrid}>
              <button style={styles.actionBtn} className="action-card">
                <span style={styles.actionIcon}>🏢</span>
                <div style={styles.actionContent}>
                  <div style={styles.actionTitle}>Manage Tenants</div>
                  <div style={styles.actionDesc}>View all tenants</div>
                </div>
                <span style={styles.actionArrow}>→</span>
              </button>
              <button style={styles.actionBtn} className="action-card">
                <span style={styles.actionIcon}>👥</span>
                <div style={styles.actionContent}>
                  <div style={styles.actionTitle}>User Management</div>
                  <div style={styles.actionDesc}>Manage users</div>
                </div>
                <span style={styles.actionArrow}>→</span>
              </button>
              <button style={styles.actionBtn} className="action-card">
                <span style={styles.actionIcon}>⚙️</span>
                <div style={styles.actionContent}>
                  <div style={styles.actionTitle}>System Settings</div>
                  <div style={styles.actionDesc}>Configure system</div>
                </div>
                <span style={styles.actionArrow}>→</span>
              </button>
              <button style={styles.actionBtn} className="action-card">
                <span style={styles.actionIcon}>📊</span>
                <div style={styles.actionContent}>
                  <div style={styles.actionTitle}>Analytics</div>
                  <div style={styles.actionDesc}>View reports</div>
                </div>
                <span style={styles.actionArrow}>→</span>
              </button>
            </div>
          </div>
        </div>

        {/* System Status & User Info */}
        <div style={styles.bottomGrid} className="bottom-grid">
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <h2 style={styles.cardTitle}>System Status</h2>
            </div>
            <div style={styles.statusList}>
              <div style={styles.statusItem}>
                <div style={styles.statusIndicator}></div>
                <div style={styles.statusInfo}>
                  <div style={styles.statusLabel}>Database</div>
                  <div style={styles.statusValue}>Operational</div>
                </div>
                <div style={styles.statusBadge}>99.9%</div>
              </div>
              <div style={styles.statusItem}>
                <div style={{ ...styles.statusIndicator, backgroundColor: '#10b981' }}></div>
                <div style={styles.statusInfo}>
                  <div style={styles.statusLabel}>API Services</div>
                  <div style={styles.statusValue}>All Running</div>
                </div>
                <div style={styles.statusBadge}>100%</div>
              </div>
              <div style={styles.statusItem}>
                <div style={{ ...styles.statusIndicator, backgroundColor: '#f59e0b' }}></div>
                <div style={styles.statusInfo}>
                  <div style={styles.statusLabel}>Storage</div>
                  <div style={styles.statusValue}>78% Used</div>
                </div>
                <div style={styles.statusBadge}>22% Free</div>
              </div>
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <h2 style={styles.cardTitle}>Account Information</h2>
            </div>
            <div style={styles.accountInfo}>
              <div style={styles.accountItem}>
                <span style={styles.accountLabel}>Name:</span>
                <span style={styles.accountValue}>{user?.name || 'N/A'}</span>
              </div>
              <div style={styles.accountItem}>
                <span style={styles.accountLabel}>Email:</span>
                <span style={styles.accountValue}>{user?.email || 'N/A'}</span>
              </div>
              <div style={styles.accountItem}>
                <span style={styles.accountLabel}>User ID:</span>
                <span style={styles.accountValue}>#{user?.id || 'N/A'}</span>
              </div>
              <div style={styles.accountItem}>
                <span style={styles.accountLabel}>Role:</span>
                <span style={styles.accountValue}>Master Admin</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MasterLayout>
  );
}

const styles = {
  content: {
    padding: '16px 20px',
    maxWidth: '1400px',
    margin: '0 auto',
    width: '100%',
  },
  pageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  pageTitle: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#111827',
    margin: '0 0 4px 0',
  },
  pageSubtitle: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
  },
  headerActions: {
    display: 'flex',
    gap: '12px',
  },
  btnPrimary: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#ffffff',
    backgroundColor: '#3b82f6',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  btnSecondary: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '12px',
    marginBottom: '16px',
  },
  statCard: {
    backgroundColor: '#ffffff',
    borderRadius: '6px',
    padding: '14px',
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    transition: 'all 0.2s',
  },
  statContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  statIcon: {
    fontSize: '28px',
    width: '44px',
    height: '44px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: '6px',
  },
  statInfo: {
    flex: 1,
    minWidth: 0,
  },
  statValue: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#111827',
    lineHeight: '1.2',
    marginBottom: '2px',
  },
  statLabel: {
    fontSize: '12px',
    color: '#6b7280',
    fontWeight: '500',
  },
  statChange: {
    fontSize: '12px',
    fontWeight: '600',
    marginTop: '4px',
  },
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '16px',
    marginBottom: '16px',
  },
  bottomGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '16px',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '6px',
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    padding: '16px',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
    paddingBottom: '10px',
    borderBottom: '1px solid #e5e7eb',
  },
  cardTitle: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#111827',
    margin: 0,
  },
  cardLink: {
    fontSize: '13px',
    color: '#3b82f6',
    textDecoration: 'none',
    fontWeight: '500',
  },
  activityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  activityItem: {
    display: 'flex',
    gap: '10px',
    padding: '10px',
    borderRadius: '6px',
    transition: 'background-color 0.2s',
  },
  activityIcon: {
    fontSize: '20px',
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: '6px',
    flexShrink: 0,
  },
  activityContent: {
    flex: 1,
    minWidth: 0,
  },
  activityText: {
    display: 'flex',
    gap: '8px',
    marginBottom: '6px',
    flexWrap: 'wrap',
  },
  activityAction: {
    fontSize: '13px',
    color: '#111827',
    fontWeight: '500',
  },
  activityName: {
    fontSize: '13px',
    color: '#6b7280',
  },
  activityMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  },
  activityBadge: {
    fontSize: '11px',
    fontWeight: '600',
    padding: '2px 8px',
    borderRadius: '4px',
    textTransform: 'uppercase',
  },
  activityTime: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '12px',
  },
  actionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px',
    backgroundColor: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    textAlign: 'left',
    width: '100%',
  },
  actionIcon: {
    fontSize: '24px',
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderRadius: '6px',
    flexShrink: 0,
  },
  actionContent: {
    flex: 1,
    minWidth: 0,
  },
  actionTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#111827',
    marginBottom: '2px',
  },
  actionDesc: {
    fontSize: '12px',
    color: '#6b7280',
  },
  actionArrow: {
    fontSize: '18px',
    color: '#9ca3af',
    flexShrink: 0,
  },
  statusList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  statusItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    backgroundColor: '#f9fafb',
    borderRadius: '6px',
  },
  statusIndicator: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    backgroundColor: '#3b82f6',
    flexShrink: 0,
  },
  statusInfo: {
    flex: 1,
    minWidth: 0,
  },
  statusLabel: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#111827',
    marginBottom: '2px',
  },
  statusValue: {
    fontSize: '12px',
    color: '#6b7280',
  },
  statusBadge: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#3b82f6',
    backgroundColor: '#dbeafe',
    padding: '4px 10px',
    borderRadius: '4px',
  },
  accountInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  accountItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 0',
    borderBottom: '1px solid #f3f4f6',
  },
  accountLabel: {
    fontSize: '13px',
    fontWeight: '500',
    color: '#6b7280',
  },
  accountValue: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#111827',
  },
};

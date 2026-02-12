import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import MasterLayout from '../Layouts/MasterLayout';

export default function MasterUsers({ 
  user,
  users = [], 
  pagination = {}, 
  filters = {},
  errors = {},
  editingUser = null,
  showCreateModal = false,
  showEditModal = false,
  formData = {}
}) {
  const [search, setSearch] = useState(filters.search || '');
  const [sortBy, setSortBy] = useState(filters.sortBy || 'createdAt');
  const [sortOrder, setSortOrder] = useState(filters.sortOrder || 'DESC');
  const [createForm, setCreateForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'admin',
    isActive: true
  });
  const [editForm, setEditForm] = useState({
    email: editingUser?.email || '',
    password: '',
    firstName: editingUser?.firstName || '',
    lastName: editingUser?.lastName || '',
    role: editingUser?.role || 'admin',
    isActive: editingUser?.isActive ?? true
  });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(showCreateModal);
  const [isEditModalOpen, setIsEditModalOpen] = useState(showEditModal);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (editingUser) {
      setEditForm({
        email: editingUser.email || '',
        password: '',
        firstName: editingUser.firstName || '',
        lastName: editingUser.lastName || '',
        role: editingUser.role || 'admin',
        isActive: editingUser.isActive ?? true
      });
    }
  }, [editingUser]);

  const handleSearch = (e) => {
    e.preventDefault();
    setIsLoading(true);
    router.get('/master/users', {
      page: 1,
      search,
      sortBy,
      sortOrder
    }, {
      preserveState: true,
      preserveScroll: true,
      onFinish: () => setIsLoading(false)
    });
  };

  const handlePageChange = (page) => {
    setIsLoading(true);
    router.get('/master/users', {
      page,
      search,
      sortBy,
      sortOrder
    }, {
      preserveState: true,
      preserveScroll: true,
      onFinish: () => setIsLoading(false)
    });
  };

  const handleSort = (column) => {
    const newSortOrder = sortBy === column && sortOrder === 'ASC' ? 'DESC' : 'ASC';
    setSortBy(column);
    setSortOrder(newSortOrder);
    setIsLoading(true);
    router.get('/master/users', {
      page: 1,
      search,
      sortBy: column,
      sortOrder: newSortOrder
    }, {
      preserveState: true,
      preserveScroll: true,
      onFinish: () => setIsLoading(false)
    });
  };

  const handleCreate = (e) => {
    e.preventDefault();
    setIsLoading(true);
    router.post('/master/users', createForm, {
      onSuccess: () => {
        setIsCreateModalOpen(false);
        setCreateForm({
          email: '',
          password: '',
          firstName: '',
          lastName: '',
          role: 'admin',
          isActive: true
        });
      },
      onFinish: () => setIsLoading(false)
    });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!editingUser || !editingUser.id) {
      console.error('Editing user or user ID is missing');
      return;
    }
    setIsLoading(true);
    router.put(`/master/users/${editingUser.id}`, editForm, {
      onSuccess: () => {
        setIsEditModalOpen(false);
        setDeleteConfirm(null);
      },
      onFinish: () => setIsLoading(false)
    });
  };

  const handleDelete = (id) => {
    setIsLoading(true);
    router.delete(`/master/users/${id}`, {
      onSuccess: () => {
        setDeleteConfirm(null);
      },
      onFinish: () => setIsLoading(false)
    });
  };

  const openEditModal = (user) => {
    setIsLoading(true);
    router.get(`/master/users/${user.id}/edit`, {
      page: pagination.page || 1,
      search,
      sortBy,
      sortOrder
    }, {
      preserveState: true,
      preserveScroll: true,
      onFinish: () => setIsLoading(false)
    });
    setIsEditModalOpen(true);
  };

  return (
    <MasterLayout user={user}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      {isLoading && (
        <div style={styles.loadingOverlay}>
          <div style={styles.spinnerContainer}>
            <div style={styles.spinner}></div>
            <p style={styles.loadingText}>Loading...</p>
          </div>
        </div>
      )}
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Master Users Management</h1>
            <p style={styles.subtitle}>Manage master admin users</p>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            style={styles.addButton}
          >
            + Add User
          </button>
        </div>

        {/* Search and Filters */}
        <div style={styles.filters}>
          <form onSubmit={handleSearch} style={styles.searchForm}>
            <input
              type="text"
              placeholder="Search by email, first name, or last name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
            />
            <button type="submit" style={styles.searchButton}>
              Search
            </button>
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setIsLoading(true);
                  router.get('/master/users', { page: 1, sortBy, sortOrder }, {
                    onFinish: () => setIsLoading(false)
                  });
                }}
                style={styles.clearButton}
              >
                Clear
              </button>
            )}
          </form>
        </div>

        {/* Users Table */}
        <div style={styles.tableContainer}>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th} onClick={() => handleSort('firstName')}>
                    Name {sortBy === 'firstName' && (sortOrder === 'ASC' ? '↑' : '↓')}
                  </th>
                  <th style={styles.th} onClick={() => handleSort('email')}>
                    Email {sortBy === 'email' && (sortOrder === 'ASC' ? '↑' : '↓')}
                  </th>
                  <th style={styles.th} onClick={() => handleSort('role')}>
                    Role {sortBy === 'role' && (sortOrder === 'ASC' ? '↑' : '↓')}
                  </th>
                  <th style={styles.th} onClick={() => handleSort('isActive')}>
                    Status {sortBy === 'isActive' && (sortOrder === 'ASC' ? '↑' : '↓')}
                  </th>
                  <th style={styles.th} onClick={() => handleSort('createdAt')}>
                    Created {sortBy === 'createdAt' && (sortOrder === 'ASC' ? '↑' : '↓')}
                  </th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={styles.noData}>
                      No users found
                    </td>
                  </tr>
                ) : (
                  users.map((userItem) => (
                    <tr key={userItem.id} style={styles.tr}>
                      <td style={styles.td}>
                        {userItem.firstName} {userItem.lastName}
                      </td>
                      <td style={styles.td}>{userItem.email}</td>
                      <td style={styles.td}>
                        <span style={styles.badge}>{userItem.role}</span>
                      </td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.statusBadge,
                            backgroundColor: userItem.isActive ? '#10b981' : '#ef4444'
                          }}
                        >
                          {userItem.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {new Date(userItem.createdAt).toLocaleDateString()}
                      </td>
                      <td style={styles.td}>
                        <div style={styles.actions}>
                          <button
                            onClick={() => openEditModal(userItem)}
                            style={styles.editButton}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(userItem)}
                            style={styles.deleteButton}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div style={styles.pagination}>
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={!pagination.hasPrevPage}
                style={{
                  ...styles.pageButton,
                  opacity: pagination.hasPrevPage ? 1 : 0.5,
                  cursor: pagination.hasPrevPage ? 'pointer' : 'not-allowed'
                }}
              >
                Previous
              </button>
              <span style={styles.pageInfo}>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={!pagination.hasNextPage}
                style={{
                  ...styles.pageButton,
                  opacity: pagination.hasNextPage ? 1 : 0.5,
                  cursor: pagination.hasNextPage ? 'pointer' : 'not-allowed'
                }}
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* Create Modal */}
        {isCreateModalOpen && (
          <div style={styles.modalOverlay} onClick={() => setIsCreateModalOpen(false)}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>Add New Master User</h2>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  style={styles.closeButton}
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleCreate} style={styles.form}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Email *</label>
                  <input
                    type="email"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    style={styles.input}
                    required
                  />
                  {errors.email && <span style={styles.error}>{errors.email}</span>}
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Password *</label>
                  <input
                    type="password"
                    value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                    style={styles.input}
                    required
                  />
                  {errors.password && <span style={styles.error}>{errors.password}</span>}
                </div>
                <div style={styles.formRow}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>First Name *</label>
                    <input
                      type="text"
                      value={createForm.firstName}
                      onChange={(e) => setCreateForm({ ...createForm, firstName: e.target.value })}
                      style={styles.input}
                      required
                    />
                    {errors.firstName && <span style={styles.error}>{errors.firstName}</span>}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Last Name *</label>
                    <input
                      type="text"
                      value={createForm.lastName}
                      onChange={(e) => setCreateForm({ ...createForm, lastName: e.target.value })}
                      style={styles.input}
                      required
                    />
                    {errors.lastName && <span style={styles.error}>{errors.lastName}</span>}
                  </div>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Role</label>
                  <select
                    value={createForm.role}
                    onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                    style={styles.select}
                  >
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                    <option value="manager">Manager</option>
                  </select>
                  {errors.role && <span style={styles.error}>{errors.role}</span>}
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={createForm.isActive}
                      onChange={(e) => setCreateForm({ ...createForm, isActive: e.target.checked })}
                      style={styles.checkbox}
                    />
                    Active
                  </label>
                </div>
                {errors.message && <span style={styles.error}>{errors.message}</span>}
                <div style={styles.modalActions}>
                  <button type="button" onClick={() => setIsCreateModalOpen(false)} style={styles.cancelButton}>
                    Cancel
                  </button>
                  <button type="submit" style={styles.submitButton}>
                    Create User
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {isEditModalOpen && editingUser && (
          <div style={styles.modalOverlay} onClick={() => setIsEditModalOpen(false)}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>Edit Master User</h2>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  style={styles.closeButton}
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleUpdate} style={styles.form}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Email *</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    style={styles.input}
                    required
                  />
                  {errors.email && <span style={styles.error}>{errors.email}</span>}
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Password (leave blank to keep current)</label>
                  <input
                    type="password"
                    value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                    style={styles.input}
                  />
                  {errors.password && <span style={styles.error}>{errors.password}</span>}
                </div>
                <div style={styles.formRow}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>First Name *</label>
                    <input
                      type="text"
                      value={editForm.firstName}
                      onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                      style={styles.input}
                      required
                    />
                    {errors.firstName && <span style={styles.error}>{errors.firstName}</span>}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Last Name *</label>
                    <input
                      type="text"
                      value={editForm.lastName}
                      onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                      style={styles.input}
                      required
                    />
                    {errors.lastName && <span style={styles.error}>{errors.lastName}</span>}
                  </div>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Role</label>
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                    style={styles.select}
                  >
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                    <option value="manager">Manager</option>
                  </select>
                  {errors.role && <span style={styles.error}>{errors.role}</span>}
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={editForm.isActive}
                      onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                      style={styles.checkbox}
                    />
                    Active
                  </label>
                </div>
                {errors.message && <span style={styles.error}>{errors.message}</span>}
                <div style={styles.modalActions}>
                  <button type="button" onClick={() => setIsEditModalOpen(false)} style={styles.cancelButton}>
                    Cancel
                  </button>
                  <button type="submit" style={styles.submitButton}>
                    Update User
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div style={styles.modalOverlay} onClick={() => setDeleteConfirm(null)}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>Confirm Delete</h2>
                <button
                  onClick={() => setDeleteConfirm(null)}
                  style={styles.closeButton}
                >
                  ×
                </button>
              </div>
              <div style={styles.modalBody}>
                <p>Are you sure you want to delete user <strong>{deleteConfirm.email}</strong>?</p>
                <p style={styles.warningText}>This action cannot be undone.</p>
              </div>
              <div style={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setDeleteConfirm(null)}
                  style={styles.cancelButton}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm.id)}
                  style={styles.deleteConfirmButton}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MasterLayout>
  );
}

const styles = {
  container: {
    padding: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    padding: '20px',
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
    flexWrap: 'wrap',
    gap: '16px'
  },
  title: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#111827',
    margin: '0 0 8px 0',
  },
  subtitle: {
    fontSize: '16px',
    color: '#6b7280',
    margin: '0',
  },
  addButton: {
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
  filters: {
    marginBottom: '20px',
    padding: '20px',
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
  },
  searchForm: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  searchInput: {
    flex: '1',
    minWidth: '200px',
    padding: '10px',
    fontSize: '14px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
  },
  searchButton: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#ffffff',
    backgroundColor: '#3b82f6',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  clearButton: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  tableContainer: {
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    padding: '12px 16px',
    textAlign: 'left',
    backgroundColor: '#f9fafb',
    borderBottom: '2px solid #e5e7eb',
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
    cursor: 'pointer',
    userSelect: 'none',
  },
  tr: {
    borderBottom: '1px solid #e5e7eb',
    transition: 'background-color 0.2s',
  },
  td: {
    padding: '12px 16px',
    fontSize: '14px',
    color: '#111827',
  },
  noData: {
    padding: '40px',
    textAlign: 'center',
    color: '#6b7280',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 12px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#3b82f6',
    backgroundColor: '#dbeafe',
    borderRadius: '12px',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '4px 12px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#ffffff',
    borderRadius: '12px',
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  editButton: {
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#3b82f6',
    backgroundColor: '#dbeafe',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  deleteButton: {
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#ef4444',
    backgroundColor: '#fee2e2',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '16px',
    padding: '20px',
    borderTop: '1px solid #e5e7eb',
  },
  pageButton: {
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#3b82f6',
    backgroundColor: '#ffffff',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  pageInfo: {
    fontSize: '14px',
    color: '#6b7280',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  modal: {
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    width: '100%',
    maxWidth: '500px',
    maxHeight: '90vh',
    overflow: 'auto',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px',
    borderBottom: '1px solid #e5e7eb',
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#111827',
    margin: 0,
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    color: '#6b7280',
    cursor: 'pointer',
    padding: 0,
    width: '30px',
    height: '30px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    padding: '20px',
  },
  warningText: {
    color: '#ef4444',
    fontSize: '14px',
    marginTop: '10px',
  },
  form: {
    padding: '20px',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  formGroup: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '500',
    color: '#374151',
    marginBottom: '6px',
  },
  input: {
    width: '100%',
    padding: '10px',
    fontSize: '14px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    boxSizing: 'border-box',
  },
  select: {
    width: '100%',
    padding: '10px',
    fontSize: '14px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    boxSizing: 'border-box',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#374151',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
  },
  error: {
    display: 'block',
    fontSize: '12px',
    color: '#ef4444',
    marginTop: '4px',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    padding: '20px',
    borderTop: '1px solid #e5e7eb',
  },
  cancelButton: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  submitButton: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#ffffff',
    backgroundColor: '#3b82f6',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  deleteConfirmButton: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#ffffff',
    backgroundColor: '#ef4444',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  loadingOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  spinnerContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #f3f4f6',
    borderTop: '4px solid #3b82f6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: '500',
    margin: 0,
  },
};

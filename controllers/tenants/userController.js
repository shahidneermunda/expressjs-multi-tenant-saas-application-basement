const TenantUserService = require('../../services/tenantUserService');
const TenantUserInterface = require('../../interfaces/tenantUserInterface');

class UserController {
  /**
   * Get paginated list of users
   */
  async index(req, res) {
    try {
      const service = new TenantUserService(req.db);
      const {
        page = 1,
        limit = 10,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'DESC'
      } = req.query;

      const result = await service.getUsers({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        sortBy,
        sortOrder
      });

      // Always render the Inertia page
      return res.inertia('Users', {
        users: result.data,
        pagination: result.pagination,
        filters: { search, sortBy, sortOrder },
        errors: {}
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      return res.inertia('Users', {
        users: [],
        pagination: { total: 0, page: 1, limit: 10, totalPages: 0, hasNextPage: false, hasPrevPage: false },
        filters: { search: '', sortBy: 'createdAt', sortOrder: 'DESC' },
        errors: { message: error.message }
      });
    }
  }

  /**
   * Show user creation form
   */
  async create(req, res) {
    res.inertia('Users', {
      showCreateModal: true
    });
  }

  /**
   * Store a new user
   */
  async store(req, res) {
    try {
      const service = new TenantUserService(req.db);
      
      // Validate and sanitize data
      const sanitized = TenantUserInterface.sanitize(req.body);
      const validation = TenantUserInterface.validateCreate(sanitized);

      if (!validation.isValid) {
        return res.inertia('Users', {
          errors: validation.errors,
          formData: req.body
        });
      }

      const user = await service.createUser(sanitized);

      // Redirect back to users list with current filters
      const { search = '', sortBy = 'createdAt', sortOrder = 'DESC' } = req.query;
      res.redirect(`/users?search=${encodeURIComponent(search)}&sortBy=${sortBy}&sortOrder=${sortOrder}`);
    } catch (error) {
      console.error('Error creating user:', error);
      return res.inertia('Users', {
        errors: { message: error.message },
        formData: req.body
      });
    }
  }

  /**
   * Show user edit form
   */
  async edit(req, res) {
    try {
      const service = new TenantUserService(req.db);
      const user = await service.getUserById(req.params.id);

      res.inertia('Users', {
        editingUser: user,
        showEditModal: true
      });
    } catch (error) {
      console.error('Error fetching user:', error);
      res.redirect('/users');
    }
  }

  /**
   * Update user
   */
  async update(req, res) {
    try {
      const service = new TenantUserService(req.db);
      
      // Validate and sanitize data
      const sanitized = TenantUserInterface.sanitize(req.body);
      const validation = TenantUserInterface.validateUpdate(sanitized);

      if (!validation.isValid) {
        const user = await service.getUserById(req.params.id);
        return res.inertia('Users', {
          errors: validation.errors,
          editingUser: user,
          showEditModal: true,
          formData: req.body
        });
      }

      await service.updateUser(req.params.id, sanitized);

      // Redirect back to users list with current filters
      const { search = '', sortBy = 'createdAt', sortOrder = 'DESC' } = req.query;
      res.redirect(`/users?search=${encodeURIComponent(search)}&sortBy=${sortBy}&sortOrder=${sortOrder}`);
    } catch (error) {
      console.error('Error updating user:', error);
      const user = await service.getUserById(req.params.id).catch(() => null);
      return res.inertia('Users', {
        errors: { message: error.message },
        editingUser: user,
        showEditModal: true,
        formData: req.body
      });
    }
  }

  /**
   * Delete user
   */
  async destroy(req, res) {
    try {
      const service = new TenantUserService(req.db);
      await service.deleteUser(req.params.id);

      // Redirect back to users list with current filters
      const { search = '', sortBy = 'createdAt', sortOrder = 'DESC' } = req.query;
      res.redirect(`/users?search=${encodeURIComponent(search)}&sortBy=${sortBy}&sortOrder=${sortOrder}`);
    } catch (error) {
      console.error('Error deleting user:', error);
      return res.inertia('Users', {
        errors: { message: error.message }
      });
    }
  }
}

module.exports = new UserController();

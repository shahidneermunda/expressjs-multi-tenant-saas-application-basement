const MasterUserService = require('../../services/masterUserService');
const MasterUserInterface = require('../../interfaces/masterUserInterface');

class MasterUserController {
  /**
   * Get paginated list of users
   */
  async index(req, res) {
    try {
      const service = new MasterUserService();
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
      return res.inertia('MasterUsers', {
        users: result.data,
        pagination: result.pagination,
        filters: { search, sortBy, sortOrder },
        errors: {}
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      return res.inertia('MasterUsers', {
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
    try {
      const service = new MasterUserService();
      
      // Get current filters from query or use defaults
      const {
        page = 1,
        limit = 10,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'DESC'
      } = req.query;

      // Fetch users list to preserve table state
      const result = await service.getUsers({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        sortBy,
        sortOrder
      });

      res.inertia('MasterUsers', {
        users: result.data,
        pagination: result.pagination,
        filters: { search, sortBy, sortOrder },
        showCreateModal: true,
        errors: {}
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      res.inertia('MasterUsers', {
        users: [],
        pagination: { total: 0, page: 1, limit: 10, totalPages: 0, hasNextPage: false, hasPrevPage: false },
        filters: { search: '', sortBy: 'createdAt', sortOrder: 'DESC' },
        showCreateModal: true,
        errors: { message: error.message }
      });
    }
  }

  /**
   * Store a new user
   */
  async store(req, res) {
    try {
      const service = new MasterUserService();
      
      // Validate and sanitize data
      const sanitized = MasterUserInterface.sanitize(req.body);
      const validation = MasterUserInterface.validateCreate(sanitized);

      if (!validation.isValid) {
        // Get current filters from query or use defaults
        const {
          page = 1,
          limit = 10,
          search = '',
          sortBy = 'createdAt',
          sortOrder = 'DESC'
        } = req.query;

        // Fetch users list to preserve table state
        const result = await service.getUsers({
          page: parseInt(page),
          limit: parseInt(limit),
          search,
          sortBy,
          sortOrder
        });

        return res.inertia('MasterUsers', {
          users: result.data,
          pagination: result.pagination,
          filters: { search, sortBy, sortOrder },
          errors: validation.errors,
          formData: req.body
        });
      }

      const user = await service.createUser(sanitized);

      // Get current filters from query or use defaults
      const {
        page = 1,
        limit = 10,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'DESC'
      } = req.query;

      // Fetch users list and render directly (avoid redirect to prevent method preservation)
      const result = await service.getUsers({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        sortBy,
        sortOrder
      });

      return res.inertia('MasterUsers', {
        users: result.data,
        pagination: result.pagination,
        filters: { search, sortBy, sortOrder },
        errors: {}
      });
    } catch (error) {
      console.error('Error creating user:', error);
      
      // Get current filters from query or use defaults
      const {
        page = 1,
        limit = 10,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'DESC'
      } = req.query;

      // Fetch users list to preserve table state
      const result = await service.getUsers({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        sortBy,
        sortOrder
      });

      return res.inertia('MasterUsers', {
        users: result.data,
        pagination: result.pagination,
        filters: { search, sortBy, sortOrder },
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
      const service = new MasterUserService();
      const user = await service.getUserById(req.params.id);

      // Get current filters from query or use defaults
      const {
        page = 1,
        limit = 10,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'DESC'
      } = req.query;

      // Fetch users list to preserve table state
      const result = await service.getUsers({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        sortBy,
        sortOrder
      });

      res.inertia('MasterUsers', {
        users: result.data,
        pagination: result.pagination,
        filters: { search, sortBy, sortOrder },
        editingUser: user,
        showEditModal: true,
        errors: {}
      });
    } catch (error) {
      console.error('Error fetching user:', error);
      res.redirect('/master/users');
    }
  }

  /**
   * Update user
   */
  async update(req, res) {
    try {
      const service = new MasterUserService();
      
      // Validate and sanitize data
      const sanitized = MasterUserInterface.sanitize(req.body);
      const validation = MasterUserInterface.validateUpdate(sanitized);

      if (!validation.isValid) {
        const user = await service.getUserById(req.params.id);
        
        // Get current filters from query or use defaults
        const {
          page = 1,
          limit = 10,
          search = '',
          sortBy = 'createdAt',
          sortOrder = 'DESC'
        } = req.query;

        // Fetch users list to preserve table state
        const result = await service.getUsers({
          page: parseInt(page),
          limit: parseInt(limit),
          search,
          sortBy,
          sortOrder
        });

        return res.inertia('MasterUsers', {
          users: result.data,
          pagination: result.pagination,
          filters: { search, sortBy, sortOrder },
          errors: validation.errors,
          editingUser: user,
          showEditModal: true,
          formData: req.body
        });
      }

      await service.updateUser(req.params.id, sanitized);

      // Get current filters from query or use defaults
      const {
        page = 1,
        limit = 10,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'DESC'
      } = req.query;

      // Fetch users list and render directly (avoid redirect to prevent method preservation)
      const result = await service.getUsers({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        sortBy,
        sortOrder
      });

      return res.inertia('MasterUsers', {
        users: result.data,
        pagination: result.pagination,
        filters: { search, sortBy, sortOrder },
        errors: {}
      });
    } catch (error) {
      console.error('Error updating user:', error);
      const service = new MasterUserService();
      const user = await service.getUserById(req.params.id).catch(() => null);
      
      // Get current filters from query or use defaults
      const {
        page = 1,
        limit = 10,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'DESC'
      } = req.query;

      // Fetch users list to preserve table state
      const result = await service.getUsers({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        sortBy,
        sortOrder
      });

      return res.inertia('MasterUsers', {
        users: result.data,
        pagination: result.pagination,
        filters: { search, sortBy, sortOrder },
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
      const service = new MasterUserService();
      await service.deleteUser(req.params.id);

      // Get current filters from query or use defaults
      const {
        page = 1,
        limit = 10,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'DESC'
      } = req.query;

      // Fetch users list and render directly (avoid redirect to prevent method preservation)
      const result = await service.getUsers({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        sortBy,
        sortOrder
      });

      return res.inertia('MasterUsers', {
        users: result.data,
        pagination: result.pagination,
        filters: { search, sortBy, sortOrder },
        errors: {}
      });
    } catch (error) {
      console.error('Error deleting user:', error);
      
      // Get current filters from query or use defaults
      const {
        page = 1,
        limit = 10,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'DESC'
      } = req.query;

      // Fetch users list to preserve table state
      const service = new MasterUserService();
      const result = await service.getUsers({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        sortBy,
        sortOrder
      });

      return res.inertia('MasterUsers', {
        users: result.data,
        pagination: result.pagination,
        filters: { search, sortBy, sortOrder },
        errors: { message: error.message }
      });
    }
  }
}

module.exports = new MasterUserController();

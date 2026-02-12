class TenantUserRepository {
  constructor(db) {
    this.db = db;
    this.model = db.TenantUser;
  }

  /**
   * Find all users with pagination
   */
  async findAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      where = {}
    } = options;

    const offset = (page - 1) * limit;
    const { Op } = this.db.sequelize;
    const searchWhere = {};

    if (search) {
      searchWhere[Op.or] = [
        { email: { [Op.like]: `%${search}%` } },
        { firstName: { [Op.like]: `%${search}%` } },
        { lastName: { [Op.like]: `%${search}%` } }
      ];
    }

    const finalWhere = search ? { ...where, ...searchWhere } : where;

    const { count, rows } = await this.model.findAndCountAll({
      where: finalWhere,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder]],
      attributes: { exclude: ['password'] } // Exclude password from results
    });

    return {
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
        hasNextPage: page < Math.ceil(count / limit),
        hasPrevPage: page > 1
      }
    };
  }

  /**
   * Find user by ID
   */
  async findById(id) {
    return await this.model.findByPk(id, {
      attributes: { exclude: ['password'] }
    });
  }

  /**
   * Find user by email
   */
  async findByEmail(email) {
    return await this.model.findOne({
      where: { email },
      attributes: { exclude: ['password'] }
    });
  }

  /**
   * Create a new user
   */
  async create(userData) {
    const user = await this.model.create(userData);
    return await this.findById(user.id);
  }

  /**
   * Update user by ID
   */
  async update(id, userData) {
    await this.model.update(userData, {
      where: { id }
    });
    return await this.findById(id);
  }

  /**
   * Delete user by ID
   */
  async delete(id) {
    return await this.model.destroy({
      where: { id }
    });
  }

  /**
   * Check if email exists
   */
  async emailExists(email, excludeId = null) {
    const { Op } = this.db.sequelize;
    const where = { email };
    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }
    const user = await this.model.findOne({ where });
    return !!user;
  }
}

module.exports = TenantUserRepository;

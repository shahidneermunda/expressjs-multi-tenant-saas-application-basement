const db = require('../models');

class MasterUserRepository {
  constructor() {
    this.model = db.User;
    this.sequelize = db.sequelize;
    this.Sequelize = db.Sequelize;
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
    const { Op } = this.Sequelize;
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
  async create(userData, options = {}) {
    const user = await this.model.create(userData, {
      transaction: options.transaction
    });
    // Return user data without password without extra query
    const userJson = user.toJSON();
    delete userJson.password;
    return userJson;
  }

  /**
   * Update user by ID
   */
  async update(id, userData, options = {}) {
    const [affectedRows] = await this.model.update(userData, {
      where: { id },
      transaction: options.transaction
    });
    
    // Fetch updated user only if update was successful
    if (affectedRows > 0) {
      return await this.findById(id);
    }
    return null;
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
  async emailExists(email, excludeId = null, options = {}) {
    const { Op } = this.Sequelize;
    const where = { email };
    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }
    const user = await this.model.findOne({ 
      where,
      transaction: options.transaction
    });
    return !!user;
  }
}

module.exports = MasterUserRepository;

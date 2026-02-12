const bcrypt = require('bcryptjs');
const TenantUserRepository = require('../repositories/tenantUserRepository');

class TenantUserService {
  constructor(db) {
    this.repository = new TenantUserRepository(db);
    this.db = db;
  }

  /**
   * Get paginated list of users
   */
  async getUsers(options = {}) {
    try {
      return await this.repository.findAll(options);
    } catch (error) {
      throw new Error(`Failed to fetch users: ${error.message}`);
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(id) {
    try {
      const user = await this.repository.findById(id);
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    } catch (error) {
      throw new Error(`Failed to fetch user: ${error.message}`);
    }
  }

  /**
   * Create a new user
   */
  async createUser(userData) {
    try {
      // Check if email already exists
      const emailExists = await this.repository.emailExists(userData.email);
      if (emailExists) {
        throw new Error('Email already exists');
      }

      // Hash password if provided
      if (userData.password) {
        userData.password = await bcrypt.hash(userData.password, 10);
      }

      return await this.repository.create(userData);
    } catch (error) {
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }

  /**
   * Update user
   */
  async updateUser(id, userData) {
    try {
      // Check if user exists
      const existingUser = await this.repository.findById(id);
      if (!existingUser) {
        throw new Error('User not found');
      }

      // Check if email is being changed and if it already exists
      if (userData.email && userData.email !== existingUser.email) {
        const emailExists = await this.repository.emailExists(userData.email, id);
        if (emailExists) {
          throw new Error('Email already exists');
        }
      }

      // Hash password if provided
      if (userData.password) {
        userData.password = await bcrypt.hash(userData.password, 10);
      } else {
        // Remove password from update if not provided
        delete userData.password;
      }

      return await this.repository.update(id, userData);
    } catch (error) {
      throw new Error(`Failed to update user: ${error.message}`);
    }
  }

  /**
   * Delete user
   */
  async deleteUser(id) {
    try {
      // Check if user exists
      const existingUser = await this.repository.findById(id);
      if (!existingUser) {
        throw new Error('User not found');
      }

      await this.repository.delete(id);
      return { success: true };
    } catch (error) {
      throw new Error(`Failed to delete user: ${error.message}`);
    }
  }
}

module.exports = TenantUserService;

const bcrypt = require('bcryptjs');
const MasterUserRepository = require('../repositories/masterUserRepository');

class MasterUserService {
  constructor() {
    this.repository = new MasterUserRepository();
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
      // Use transaction for atomicity
      const transaction = await this.repository.sequelize.transaction();
      
      try {
        // Check if email already exists
        const emailExists = await this.repository.emailExists(userData.email, null, { transaction });
        if (emailExists) {
          await transaction.rollback();
          throw new Error('Email already exists');
        }

        // Hash password if provided (use lower rounds for better performance in dev)
        if (userData.password) {
          const rounds = process.env.NODE_ENV === 'production' ? 10 : 8;
          userData.password = await bcrypt.hash(userData.password, rounds);
        }

        const user = await this.repository.create(userData, { transaction });
        await transaction.commit();
        return user;
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    } catch (error) {
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }

  /**
   * Update user
   */
  async updateUser(id, userData) {
    try {
      // Use transaction for atomicity
      const transaction = await this.repository.sequelize.transaction();
      
      try {
        // Check if user exists
        const existingUser = await this.repository.findById(id);
        if (!existingUser) {
          await transaction.rollback();
          throw new Error('User not found');
        }

        // Check if email is being changed and if it already exists
        if (userData.email && userData.email !== existingUser.email) {
          const emailExists = await this.repository.emailExists(userData.email, id, { transaction });
          if (emailExists) {
            await transaction.rollback();
            throw new Error('Email already exists');
          }
        }

        // Hash password if provided (use lower rounds for better performance in dev)
        if (userData.password) {
          const rounds = process.env.NODE_ENV === 'production' ? 10 : 8;
          userData.password = await bcrypt.hash(userData.password, rounds);
        } else {
          // Remove password from update if not provided
          delete userData.password;
        }

        const user = await this.repository.update(id, userData, { transaction });
        await transaction.commit();
        return user;
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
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

module.exports = MasterUserService;

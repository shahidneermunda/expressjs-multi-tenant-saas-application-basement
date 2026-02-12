class MasterUserInterface {
  /**
   * Validate user data for creation
   */
  static validateCreate(data) {
    const errors = {};

    // Email validation
    if (!data.email || !data.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.email = 'Email is invalid';
    }

    // Password validation
    if (!data.password || !data.password.trim()) {
      errors.password = 'Password is required';
    } else if (data.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    // First name validation
    if (!data.firstName || !data.firstName.trim()) {
      errors.firstName = 'First name is required';
    }

    // Last name validation
    if (!data.lastName || !data.lastName.trim()) {
      errors.lastName = 'Last name is required';
    }

    // Role validation
    if (data.role && !['admin', 'super_admin', 'manager'].includes(data.role)) {
      errors.role = 'Role must be one of: admin, super_admin, manager';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Validate user data for update
   */
  static validateUpdate(data) {
    const errors = {};

    // Email validation (optional on update)
    if (data.email !== undefined) {
      if (!data.email || !data.email.trim()) {
        errors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        errors.email = 'Email is invalid';
      }
    }

    // Password validation (optional on update)
    if (data.password !== undefined && data.password !== '') {
      if (data.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
      }
    }

    // First name validation (optional on update)
    if (data.firstName !== undefined && (!data.firstName || !data.firstName.trim())) {
      errors.firstName = 'First name is required';
    }

    // Last name validation (optional on update)
    if (data.lastName !== undefined && (!data.lastName || !data.lastName.trim())) {
      errors.lastName = 'Last name is required';
    }

    // Role validation
    if (data.role && !['admin', 'super_admin', 'manager'].includes(data.role)) {
      errors.role = 'Role must be one of: admin, super_admin, manager';
    }

    // isActive validation
    if (data.isActive !== undefined && typeof data.isActive !== 'boolean') {
      errors.isActive = 'isActive must be a boolean';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Sanitize user data
   */
  static sanitize(data) {
    const sanitized = {};

    if (data.email) sanitized.email = data.email.trim().toLowerCase();
    if (data.firstName) sanitized.firstName = data.firstName.trim();
    if (data.lastName) sanitized.lastName = data.lastName.trim();
    if (data.password) sanitized.password = data.password;
    if (data.role) sanitized.role = data.role;
    if (data.isActive !== undefined) sanitized.isActive = data.isActive;

    return sanitized;
  }
}

module.exports = MasterUserInterface;

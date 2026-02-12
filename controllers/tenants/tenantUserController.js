const bcrypt = require('bcryptjs');

class TenantUserController {
  /**
   * Show the login form
   */
  showLogin(req, res) {
    // If already logged in, redirect to dashboard
    if (req.session.tenantUserId) {
      return res.redirect('/dashboard');
    }
    res.inertia('TenantLogin', {
      tenantName: req.db.slug || 'Tenant'
    });
  }

  /**
   * Handle login submission
   */
  async login(req, res) {
    const { email, password } = req.body;

    try {
      // Find user in tenant database
      const user = await req.db.TenantUser.findOne({ where: { email } });

      if (!user) {
        return res.inertia('TenantLogin', {
          errors: { message: 'Invalid email or password' },
          tenantName: req.db.slug || 'Tenant'
        });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.inertia('TenantLogin', {
          errors: { message: 'Your account has been deactivated. Please contact support.' },
          tenantName: req.db.slug || 'Tenant'
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);

      if (!isValidPassword) {
        return res.inertia('TenantLogin', {
          errors: { message: 'Invalid email or password' },
          tenantName: req.db.slug || 'Tenant'
        });
      }

      // Set session
      req.session.tenantUserId = user.id;
      req.session.tenantUserEmail = user.email;
      req.session.tenantUserName = `${user.firstName} ${user.lastName}`;
      req.session.tenantUserRole = user.role;
      req.session.tenantSlug = req.db.slug;

      // Redirect to tenant dashboard
      res.redirect('/dashboard');
    } catch (error) {
      console.error('Tenant login error:', error);
      return res.inertia('TenantLogin', {
        errors: { message: 'An error occurred during login. Please try again.' },
        tenantName: req.db.slug || 'Tenant'
      });
    }
  }

  /**
   * Handle logout
   */
  logout(req, res) {
    req.session.destroy((err) => {
      if (err) {
        console.error('Logout error:', err);
      }
      // Redirect to tenant login (will be handled by identifyTenant middleware)
      res.redirect('/login');
    });
  }

  /**
   * Show tenant dashboard
   */
  async dashboard(req, res) {
    // Get user info from session or fetch from DB
    const user = await req.db.TenantUser.findByPk(req.session.tenantUserId);
    
    res.inertia('TenantDashboard', {
      user: {
        id: req.session.tenantUserId,
        email: req.session.tenantUserEmail,
        name: req.session.tenantUserName,
        role: req.session.tenantUserRole
      },
      tenantName: req.db.slug || 'Tenant',
      userDetails: user ? {
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      } : null
    });
  }
}

module.exports = new TenantUserController();

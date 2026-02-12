const bcrypt = require('bcryptjs');
const { User } = require('../models'); // Master DB models

class MasterController {
  /**
   * Show the login form
   */
  showLogin(req, res) {
    // If already logged in, redirect to dashboard
    if (req.session.masterUserId) {
      return res.redirect('/master/dashboard');
    }
    res.inertia('MasterLogin');
  }

  /**
   * Handle login submission
   */
  async login(req, res) {
    const { email, password } = req.body;

    try {
      // Find user in master database
      const user = await User.findOne({ where: { email } });

      if (!user) {
        return res.inertia('MasterLogin', {
          errors: { message: 'Invalid email or password' }
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);

      if (!isValidPassword) {
        return res.inertia('MasterLogin', {
          errors: { message: 'Invalid email or password' }
        });
      }

      // Set session
      req.session.masterUserId = user.id;
      req.session.masterUserEmail = user.email;
      req.session.masterUserName = `${user.firstName} ${user.lastName}`;

      // Redirect to master dashboard
      res.redirect('/master/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      return res.inertia('MasterLogin', {
        errors: { message: 'An error occurred during login. Please try again.' }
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
      res.redirect('/master/login');
    });
  }

  /**
   * Show master dashboard
   */
  dashboard(req, res) {
    res.inertia('MasterDashboard', {
      user: {
        id: req.session.masterUserId,
        email: req.session.masterUserEmail,
        name: req.session.masterUserName
      }
    });
  }
}

module.exports = new MasterController();

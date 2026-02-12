// middleware/requireTenantAuth.js
module.exports = (req, res, next) => {
  // Check if user is authenticated for tenant
  if (!req.session.tenantUserId) {
    // Redirect to tenant login
    return res.redirect('/login');
  }
  
  // Verify tenant slug matches session
  if (req.db.slug && req.session.tenantSlug !== req.db.slug) {
    // Tenant mismatch - destroy session and redirect
    req.session.destroy(() => {
      res.redirect('/login');
    });
    return;
  }
  
  next();
};

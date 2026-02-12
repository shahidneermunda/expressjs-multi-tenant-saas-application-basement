class TenantController {
  /**
   * Show tenant dashboard
   */
  async dashboard(req, res) {
    // Use the tenant-specific DB attached by middleware
    const users = await req.db.User.findAll();

    // Render React component 'Dashboard' with props
    res.inertia('Dashboard', { 
      users,
      tenantName: req.db.slug 
    });
  }
}

module.exports = new TenantController();

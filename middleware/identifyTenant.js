// middleware/identifyTenant.js
const { Tenant } = require('../models'); // From Master DB
const { getTenantConnection } = require('../lib/tenantManager');

module.exports = async (req, res, next) => {
  try {
    // Skip tenant identification for master routes
    if (req.path.startsWith('/master')) {
      return next();
    }
    
    let slug = null;
    
    // First, try to get slug from host header
    const host = req.headers.host;
    if (host) {
      // Handle different host formats:
      // - apple.localhost:3000 -> apple
      // - apple.localhost -> apple
      // - localhost:3000 -> try session fallback
      const hostParts = host.split(':')[0].split('.');
      if (hostParts.length > 1 && hostParts[0] !== 'localhost' && hostParts[0] !== '127') {
        slug = hostParts[0];
      }
    }
    
    // Fallback to session tenant slug if host parsing fails
    if (!slug && req.session && req.session.tenantSlug) {
      slug = req.session.tenantSlug;
    }
    
    if (!slug) {
      return res.status(404).send("Tenant not found");
    }

    const tenant = await Tenant.findOne({ where: { slug } });
    
    if (!tenant) {
      return res.status(404).send("Tenant not found");
    }

    // Attach the specific tenant's DB to the request object
    req.db = await getTenantConnection(tenant);
    
    // Ensure session has tenant slug for future requests
    if (req.session && !req.session.tenantSlug) {
      req.session.tenantSlug = tenant.slug;
    }
    
    next();
  } catch (error) {
    console.error('Error identifying tenant:', error);
    return res.status(500).send("Error identifying tenant");
  }
};
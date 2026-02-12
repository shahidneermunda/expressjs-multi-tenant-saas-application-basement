const express = require('express');
const router = express.Router();
const tenantController = require('../controllers/tenants/tenantController');
const tenantUserController = require('../controllers/tenants/tenantUserController');
const userController = require('../controllers/tenants/userController');
const requireTenantAuth = require('../middleware/requireTenantAuth');

// Public routes (no authentication required)
router.get('/login', tenantUserController.showLogin.bind(tenantUserController));
router.post('/login', tenantUserController.login.bind(tenantUserController));
router.post('/logout', tenantUserController.logout.bind(tenantUserController));

// Protected routes (authentication required)
router.get('/dashboard', requireTenantAuth, tenantUserController.dashboard.bind(tenantUserController));

// User management routes (authentication required)
router.get('/users', requireTenantAuth, userController.index.bind(userController));
router.get('/users/create', requireTenantAuth, userController.create.bind(userController));
router.post('/users', requireTenantAuth, userController.store.bind(userController));
router.get('/users/:id/edit', requireTenantAuth, userController.edit.bind(userController));
router.put('/users/:id', requireTenantAuth, userController.update.bind(userController));
router.delete('/users/:id', requireTenantAuth, userController.destroy.bind(userController));

// Legacy route (keep for backward compatibility)
router.get('/dashboard/legacy', tenantController.dashboard.bind(tenantController));

module.exports = router;

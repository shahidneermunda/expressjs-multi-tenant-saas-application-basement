const express = require('express');
const router = express.Router();
const masterController = require('../controllers/masterController');
const masterUserController = require('../controllers/master/userController');
const requireMasterAuth = require('../middleware/requireMasterAuth');

// Public routes
router.get('/login', masterController.showLogin.bind(masterController));
router.post('/login', masterController.login.bind(masterController));
router.post('/logout', masterController.logout.bind(masterController));

// Protected routes
router.get('/dashboard', requireMasterAuth, masterController.dashboard.bind(masterController));

// Master user management routes (authentication required)
router.get('/users', requireMasterAuth, masterUserController.index.bind(masterUserController));
router.get('/users/create', requireMasterAuth, masterUserController.create.bind(masterUserController));
router.post('/users', requireMasterAuth, masterUserController.store.bind(masterUserController));
router.get('/users/:id/edit', requireMasterAuth, masterUserController.edit.bind(masterUserController));
router.put('/users/:id', requireMasterAuth, masterUserController.update.bind(masterUserController));
router.delete('/users/:id', requireMasterAuth, masterUserController.destroy.bind(masterUserController));

module.exports = router;

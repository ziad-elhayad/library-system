const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', dashboardController.getDashboard);
router.get('/search', dashboardController.search);
router.get('/reports/:type', dashboardController.getReports);

module.exports = router;

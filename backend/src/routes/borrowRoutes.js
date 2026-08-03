const express = require('express');
const borrowController = require('../controllers/borrowController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { borrowSchema, returnSchema } = require('../utils/validators');

const router = express.Router();

// GET /api/borrowings
router.get('/borrowings', authenticate, borrowController.getAll);
// POST /api/borrow
router.post('/borrow', authenticate, validate(borrowSchema), borrowController.borrow);
// POST /api/return
router.post('/return', authenticate, validate(returnSchema), borrowController.returnBook);

module.exports = router;

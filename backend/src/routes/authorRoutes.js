const express = require('express');
const authorController = require('../controllers/authorController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { authorSchema } = require('../utils/validators');

const router = express.Router();

router.use(authenticate);

router.get('/', authorController.getAll);
router.get('/:id', authorController.getById);
router.post('/', validate(authorSchema), authorController.create);
router.put('/:id', validate(authorSchema), authorController.update);
router.delete('/:id', authorController.remove);

module.exports = router;

const express = require('express');
const memberController = require('../controllers/memberController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { memberSchema } = require('../utils/validators');

const router = express.Router();

router.use(authenticate);

router.get('/', memberController.getAll);
router.get('/:id', memberController.getById);
router.post('/', validate(memberSchema), memberController.create);
router.put('/:id', validate(memberSchema), memberController.update);
router.delete('/:id', memberController.remove);

module.exports = router;

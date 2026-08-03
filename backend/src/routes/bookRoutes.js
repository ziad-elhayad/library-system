const express = require('express');
const bookController = require('../controllers/bookController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { bookSchema } = require('../utils/validators');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(authenticate);

router.get('/categories/list', bookController.getCategories);
router.get('/', bookController.getAll);
router.get('/:id', bookController.getById);
router.post('/', upload.single('coverImage'), validate(bookSchema), bookController.create);
router.put('/:id', upload.single('coverImage'), validate(bookSchema), bookController.update);
router.delete('/:id', bookController.remove);

module.exports = router;

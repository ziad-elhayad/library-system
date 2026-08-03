const bookService = require('../services/bookService');
const { success } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const result = await bookService.getAll(req.query);
    return success(res, result);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const book = await bookService.getById(req.params.id);
    return success(res, book);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const coverImage = req.file ? `/uploads/${req.file.filename}` : null;
    const book = await bookService.create(req.validated, coverImage);
    return success(res, book, 'Book created successfully', 201);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const coverImage = req.file ? `/uploads/${req.file.filename}` : null;
    const book = await bookService.update(req.params.id, req.validated, coverImage);
    return success(res, book, 'Book updated successfully');
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await bookService.remove(req.params.id);
    return success(res, null, 'Book deleted successfully');
  } catch (err) {
    next(err);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await bookService.getCategories();
    return success(res, categories);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove, getCategories };

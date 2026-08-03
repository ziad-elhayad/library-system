const authorService = require('../services/authorService');
const { success } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const result = await authorService.getAll(req.query);
    return success(res, result);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const author = await authorService.getById(req.params.id);
    return success(res, author);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const author = await authorService.create(req.validated);
    return success(res, author, 'Author created successfully', 201);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const author = await authorService.update(req.params.id, req.validated);
    return success(res, author, 'Author updated successfully');
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await authorService.remove(req.params.id);
    return success(res, null, 'Author deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };

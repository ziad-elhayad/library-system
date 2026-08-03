const borrowService = require('../services/borrowService');
const { success } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const result = await borrowService.getAll(req.query);
    return success(res, result);
  } catch (err) {
    next(err);
  }
};

const borrow = async (req, res, next) => {
  try {
    const borrowing = await borrowService.borrow(req.validated);
    return success(res, borrowing, 'Book borrowed successfully', 201);
  } catch (err) {
    next(err);
  }
};

const returnBook = async (req, res, next) => {
  try {
    const borrowing = await borrowService.returnBook(req.validated.borrowingId);
    return success(res, borrowing, 'Book returned successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, borrow, returnBook };

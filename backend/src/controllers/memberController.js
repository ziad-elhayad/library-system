const memberService = require('../services/memberService');
const { success } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const result = await memberService.getAll(req.query);
    return success(res, result);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const member = await memberService.getById(req.params.id);
    return success(res, member);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const member = await memberService.create(req.validated);
    return success(res, member, 'Member created successfully', 201);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const member = await memberService.update(req.params.id, req.validated);
    return success(res, member, 'Member updated successfully');
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await memberService.remove(req.params.id);
    return success(res, null, 'Member deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };

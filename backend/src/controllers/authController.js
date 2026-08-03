const authService = require('../services/authService');
const { success } = require('../utils/response');

const login = async (req, res, next) => {
  try {
    const { email, password } = req.validated;
    const result = await authService.login(email, password);
    return success(res, result, 'Login successful');
  } catch (err) {
    next(err);
  }
};

const me = async (req, res, next) => {
  try {
    const profile = await authService.getProfile(req.admin.id);
    return success(res, profile, 'Profile retrieved');
  } catch (err) {
    next(err);
  }
};

module.exports = { login, me };

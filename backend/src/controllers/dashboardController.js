const dashboardService = require('../services/dashboardService');
const { success } = require('../utils/response');

const getDashboard = async (req, res, next) => {
  try {
    const [stats, activity, borrowChart, categoryDistribution] = await Promise.all([
      dashboardService.getStats(),
      dashboardService.getRecentActivity(),
      dashboardService.getBorrowChart(),
      dashboardService.getCategoryDistribution(),
    ]);

    return success(res, {
      stats,
      ...activity,
      borrowChart,
      categoryDistribution,
    });
  } catch (err) {
    next(err);
  }
};

const getReports = async (req, res, next) => {
  try {
    const { type } = req.params;
    const data = await dashboardService.getReports(type);
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

const search = async (req, res, next) => {
  try {
    const { q } = req.query;
    const data = await dashboardService.globalSearch(q);
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboard, getReports, search };

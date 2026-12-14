import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Returns UTC midnight for today so tasks due on the current calendar date
 * are not marked overdue prematurely.
 */
const getStartOfTodayUTC = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

/**
 * @desc    Get aggregated dashboard statistics from MongoDB
 * @route   GET /api/dashboard/stats
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  const startOfToday = getStartOfTodayUTC();

  const [
    totalTasks,
    statusAggregation,
    priorityAggregation,
    overdueTasks,
    recentTasks,
    upcomingDeadlines,
    developers,
  ] = await Promise.all([
    Task.countDocuments(),
    Task.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Task.countDocuments({
      status: { $ne: 'Completed' },
      dueDate: { $ne: null, $lt: startOfToday },
    }),
    Task.find().sort({ createdAt: -1 }).limit(5),
    Task.find({
      status: { $ne: 'Completed' },
      dueDate: { $ne: null, $gte: startOfToday },
    })
      .sort({ dueDate: 1 })
      .limit(5),
    Task.distinct('assignedTo'),
  ]);

  const statusDistribution = Object.fromEntries(TASK_STATUSES.map((s) => [s, 0]));
  for (const item of statusAggregation) {
    if (item._id in statusDistribution) {
      statusDistribution[item._id] = item.count;
    }
  }

  const priorityDistribution = Object.fromEntries(TASK_PRIORITIES.map((p) => [p, 0]));
  for (const item of priorityAggregation) {
    if (item._id in priorityDistribution) {
      priorityDistribution[item._id] = item.count;
    }
  }

  const pendingTasks = statusDistribution['To Do'];
  const inProgressTasks = statusDistribution['In Progress'];
  const reviewTasks = statusDistribution['Review'];
  const completedTasks = statusDistribution['Completed'];
  const completionPercentage = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  res.status(200).json({
    success: true,
    data: {
      totalTasks,
      pendingTasks,
      inProgressTasks,
      reviewTasks,
      completedTasks,
      overdueTasks,
      completionPercentage,
      statusDistribution,
      priorityDistribution,
      recentTasks,
      upcomingDeadlines,
      developers: developers.filter(Boolean).sort((a, b) => a.localeCompare(b)),
    },
  });
});

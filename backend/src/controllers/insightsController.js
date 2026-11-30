import Task from '../models/Task.js';
import Activity from '../models/Activity.js';
import Project from '../models/Project.js';

function dayStart(value = new Date()) {
  const date = new Date(value);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

export async function dashboard(req, res) {
  const now = new Date();
  const today = dayStart(now);
  const tomorrow = new Date(today);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const weekStart = new Date(today);
  weekStart.setUTCDate(weekStart.getUTCDate() - 6);
  const [tasks, projects, activity, completedActivity] = await Promise.all([
    Task.find({ user: req.user.id }).populate('project', 'name color').sort({ dueDate: 1, createdAt: -1 }),
    Project.find({ user: req.user.id }).sort({ updatedAt: -1 }).limit(5),
    Activity.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(8),
    Activity.find({ user: req.user.id, message: /^Completed /, createdAt: { $gte: new Date(today.getTime() - 365 * 86400000) } }).select('createdAt')
  ]);
  const active = tasks.filter((task) => task.status !== 'Completed');
  const completed = tasks.filter((task) => task.status === 'Completed');
  const todayTasks = tasks.filter((task) => task.dueDate && task.dueDate >= today && task.dueDate < tomorrow && task.status !== 'Completed');
  const overdue = active.filter((task) => task.dueDate && task.dueDate < today);
  const completionDays = new Set(completedActivity.map((item) => item.createdAt.toISOString().slice(0, 10)));
  const todayKey = today.toISOString().slice(0, 10);
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const streakCursor = new Date(completionDays.has(todayKey) ? today : yesterday);
  let streakDays = 0;
  while (completionDays.has(streakCursor.toISOString().slice(0, 10))) {
    streakDays += 1;
    streakCursor.setUTCDate(streakCursor.getUTCDate() - 1);
  }
  const weekly = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setUTCDate(date.getUTCDate() + index);
    const next = new Date(date);
    next.setUTCDate(next.getUTCDate() + 1);
    return { day: date.toLocaleDateString('en', { weekday: 'short', timeZone: 'UTC' }), date: date.toISOString().slice(0, 10), completed: tasks.filter((task) => task.status === 'Completed' && task.updatedAt >= date && task.updatedAt < next).length };
  });
  res.json({
    stats: { total: tasks.length, completed: completed.length, pending: tasks.filter((task) => task.status === 'To Do').length, inProgress: tasks.filter((task) => task.status === 'In Progress').length, overdue: overdue.length, completion: tasks.length ? Math.round(completed.length / tasks.length * 100) : 0, streakDays },
    todayTasks, upcomingTasks: active.filter((task) => task.dueDate >= tomorrow).slice(0, 5), overdueTasks: overdue.slice(0, 5),
    weekly,     projects: projects.map((project) => {
      const projectTasks = tasks.filter((task) => task.project?._id.toString() === project._id.toString());
      const completedCount = projectTasks.filter((task) => task.status === 'Completed').length;
      return { ...project.toObject(), taskCount: projectTasks.length, completedCount, progress: projectTasks.length ? Math.round(completedCount / projectTasks.length * 100) : 0 };
    }), activity
  });
}

export async function analytics(req, res) {
  const tasks = await Task.find({ user: req.user.id }).populate('project', 'name color');
  const byStatus = ['To Do', 'In Progress', 'In Review', 'Completed'].map((status) => ({ name: status, value: tasks.filter((task) => task.status === status).length }));
  const byPriority = ['Low', 'Medium', 'High', 'Urgent'].map((priority) => ({ name: priority, value: tasks.filter((task) => task.priority === priority).length }));
  const now = new Date();
  const weekly = Array.from({ length: 7 }, (_, index) => {
    const date = dayStart(now);
    date.setUTCDate(date.getUTCDate() - (6 - index));
    const next = new Date(date);
    next.setUTCDate(next.getUTCDate() + 1);
    return { day: date.toLocaleDateString('en', { weekday: 'short', timeZone: 'UTC' }), completed: tasks.filter((task) => task.status === 'Completed' && task.updatedAt >= date && task.updatedAt < next).length };
  });
  const projects = await Project.find({ user: req.user.id }).lean();
  const projectProgress = projects.map((project) => {
    const projectTasks = tasks.filter((task) => task.project?._id.toString() === project._id.toString());
    const completed = projectTasks.filter((task) => task.status === 'Completed').length;
    return { name: project.name, progress: projectTasks.length ? Math.round(completed / projectTasks.length * 100) : 0, total: projectTasks.length, completed };
  });
  const today = dayStart(now);
  res.json({
    byStatus, byPriority, weekly, projects: projectProgress,
    totals: { total: tasks.length, completed: tasks.filter((task) => task.status === 'Completed').length, pending: tasks.filter((task) => task.status !== 'Completed').length, overdue: tasks.filter((task) => task.status !== 'Completed' && task.dueDate && task.dueDate < today).length }
  });
}

export async function activity(req, res) {
  const items = await Activity.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(30);
  res.json({ activity: items });
}

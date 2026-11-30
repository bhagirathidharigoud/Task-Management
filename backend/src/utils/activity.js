import Activity from '../models/Activity.js';

export async function recordActivity(userId, taskId, message) {
  await Activity.create({ user: userId, task: taskId, message });
}

import Project from '../models/Project.js';
import Task from '../models/Task.js';

const fields = ['name', 'description', 'color', 'icon', 'startDate', 'deadline', 'status'];

export async function listProjects(req, res) {
  const projects = await Project.aggregate([
    { $match: { user: req.user._id } },
    { $lookup: { from: 'tasks', let: { projectId: '$_id', ownerId: '$user' }, pipeline: [
      { $match: { $expr: { $and: [{ $eq: ['$project', '$$projectId'] }, { $eq: ['$user', '$$ownerId'] }] } } },
      { $group: { _id: null, total: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } } } }
    ], as: 'taskStats' } },
    { $addFields: { taskCount: { $ifNull: [{ $arrayElemAt: ['$taskStats.total', 0] }, 0] }, completedCount: { $ifNull: [{ $arrayElemAt: ['$taskStats.completed', 0] }, 0] } } },
    { $project: { taskStats: 0 } },
    { $sort: { updatedAt: -1 } }
  ]);
  res.json({ projects: projects.map((project) => ({ ...project, progress: project.taskCount ? Math.round((project.completedCount / project.taskCount) * 100) : 0 })) });
}

export async function createProject(req, res) {
  if (typeof req.body.name !== 'string' || !req.body.name.trim()) return res.status(400).json({ message: 'Project name is required' });
  const body = Object.fromEntries(fields.filter((key) => key in req.body).map((key) => [key, req.body[key]]));
  const project = await Project.create({ ...body, user: req.user.id });
  res.status(201).json({ project });
}

export async function updateProject(req, res) {
  const updates = Object.fromEntries(fields.filter((key) => key in req.body).map((key) => [key, req.body[key]]));
  if (updates.name !== undefined && (typeof updates.name !== 'string' || !updates.name.trim())) return res.status(400).json({ message: 'Project name cannot be empty' });
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json({ project });
}

export async function deleteProject(req, res) {
  const project = await Project.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!project) return res.status(404).json({ message: 'Project not found' });
  await Task.updateMany({ user: req.user.id, project: project._id }, { $set: { project: null } });
  res.json({ message: 'Project deleted; associated tasks were kept' });
}

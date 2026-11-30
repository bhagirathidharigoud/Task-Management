import mongoose from 'mongoose';
import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { recordActivity } from '../utils/activity.js';

const fields = ['title', 'description', 'priority', 'status', 'dueDate', 'project', 'tags', 'subtasks'];
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function validateProject(projectId, userId) {
  if (projectId && !(await Project.exists({ _id: projectId, user: userId }))) {
    const error = new Error('Project not found');
    error.status = 404;
    throw error;
  }
}

export async function listTasks(req, res) {
  const filter = { user: req.user.id };
  if (req.query.status) {
    if (!['To Do', 'In Progress', 'In Review', 'Completed'].includes(req.query.status)) return res.status(400).json({ message: 'Invalid task status filter' });
    filter.status = req.query.status;
  }
  if (req.query.priority) {
    if (!['Low', 'Medium', 'High', 'Urgent'].includes(req.query.priority)) return res.status(400).json({ message: 'Invalid priority filter' });
    filter.priority = req.query.priority;
  }
  if (req.query.project) {
    if (!mongoose.isValidObjectId(req.query.project)) return res.status(400).json({ message: 'Invalid project filter' });
    filter.project = req.query.project;
  }
  if (req.query.tag) filter.tags = req.query.tag;
  if (req.query.from || req.query.to) {
    filter.dueDate = {};
    if (req.query.from) {
      const from = new Date(req.query.from);
      if (Number.isNaN(from.getTime())) return res.status(400).json({ message: 'Invalid start date filter' });
      filter.dueDate.$gte = from;
    }
    if (req.query.to) {
      const to = new Date(req.query.to);
      if (Number.isNaN(to.getTime())) return res.status(400).json({ message: 'Invalid end date filter' });
      filter.dueDate.$lte = to;
    }
  }
  if (req.query.search) {
    if (req.query.search.length > 100) return res.status(400).json({ message: 'Search must be 100 characters or fewer' });
    const search = escapeRegex(req.query.search);
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } }
    ];
  }
  const tasks = await Task.find(filter).populate('project', 'name color').sort({ dueDate: 1, createdAt: -1 });
  res.json({ tasks });
}

export async function createTask(req, res) {
  const body = Object.fromEntries(fields.filter((key) => key in req.body).map((key) => [key, req.body[key]]));
  if (typeof body.title !== 'string' || !body.title.trim()) return res.status(400).json({ message: 'Task title is required' });
  await validateProject(body.project, req.user.id);
  const task = await Task.create({ ...body, user: req.user.id });
  await recordActivity(req.user.id, task.id, `Created “${task.title}”`);
  res.status(201).json({ task: await task.populate('project', 'name color') });
}

export async function updateTask(req, res) {
  const updates = Object.fromEntries(fields.filter((key) => key in req.body).map((key) => [key, req.body[key]]));
  if (updates.title !== undefined && (typeof updates.title !== 'string' || !updates.title.trim())) return res.status(400).json({ message: 'Task title cannot be empty' });
  if ('project' in updates) await validateProject(updates.project, req.user.id);
  const previous = await Task.findOne({ _id: req.params.id, user: req.user.id });
  if (!previous) return res.status(404).json({ message: 'Task not found' });
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: updates },
    { new: true, runValidators: true }
  ).populate('project', 'name color');
  if (updates.status === 'Completed' && previous.status !== 'Completed') await recordActivity(req.user.id, task.id, `Completed “${task.title}”`);
  res.json({ task });
}

export async function deleteTask(req, res) {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  await recordActivity(req.user.id, task.id, `Deleted “${task.title}”`);
  res.json({ message: 'Task deleted' });
}

export async function getTask(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid task identifier' });
  const task = await Task.findOne({ _id: req.params.id, user: req.user.id }).populate('project', 'name color');
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json({ task });
}

import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, trim: true, maxlength: 3000, default: '' },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
    status: { type: String, enum: ['To Do', 'In Progress', 'In Review', 'Completed'], default: 'To Do' },
    dueDate: { type: Date, default: null },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
    tags: { type: [String], default: [] },
    subtasks: {
      type: [{ title: { type: String, required: true, trim: true }, completed: { type: Boolean, default: false } }],
      default: []
    }
  },
  { timestamps: true }
);

taskSchema.index({ user: 1, status: 1, dueDate: 1 });
export default mongoose.model('Task', taskSchema);

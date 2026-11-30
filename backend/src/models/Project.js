import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    color: { type: String, enum: ['peach', 'mint', 'lavender', 'blue', 'yellow', 'rose'], default: 'lavender' },
    icon: { type: String, trim: true, maxlength: 30, default: 'folder' },
    startDate: { type: Date, default: null },
    deadline: { type: Date, default: null },
    status: { type: String, enum: ['Planning', 'Active', 'On hold', 'Completed'], default: 'Active' }
  },
  { timestamps: true }
);

projectSchema.index({ user: 1, name: 1 });
export default mongoose.model('Project', projectSchema);

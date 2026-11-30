import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
    message: { type: String, required: true, maxlength: 220 }
  },
  { timestamps: true }
);

export default mongoose.model('Activity', activitySchema);

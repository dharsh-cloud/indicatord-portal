import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  maintenanceMode: {
    type: Boolean,
    default: false
  },
  emailNotifications: {
    type: Boolean,
    default: true
  },
  pointValues: {
    researchPaper: { type: Number, default: 10 },
    patent: { type: Number, default: 20 },
    project: { type: Number, default: 5 },
    certificate: { type: Number, default: 8 }
  },
  submissionDeadline: {
    type: Date
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Settings', settingsSchema);

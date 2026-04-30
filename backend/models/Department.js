import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  totalScore: {
    type: Number,
    default: 0
  },
  totalPapers: {
    type: Number,
    default: 0
  },
  totalPatents: {
    type: Number,
    default: 0
  },
  totalProjects: {
    type: Number,
    default: 0
  },
  totalGrants: {
    type: Number,
    default: 0
  }
});

departmentSchema.statics.updateStats = async function(name, type, score) {
  let update = { $inc: { totalScore: score } };
  if (type === 'Research Paper') update.$inc.totalPapers = 1;
  else if (type === 'Patent') update.$inc.totalPatents = 1;
  else if (type === 'Project') update.$inc.totalProjects = 1;
  else if (type === 'Certificate') update.$inc.totalGrants = 1;
  else if (type === 'Grant') update.$inc.totalGrants = score;

  return await this.findOneAndUpdate(
    { name: name.trim().toUpperCase() }, 
    update, 
    { new: true, upsert: true }
  );
};

export default mongoose.model('Department', departmentSchema);

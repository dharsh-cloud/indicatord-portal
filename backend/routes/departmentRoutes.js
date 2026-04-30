import express from 'express';
const router = express.Router();
import Department from '../models/Department.js';
import User from '../models/User.js';
import Submission from '../models/Submission.js';
import Grant from '../models/Grant.js';
import { protect } from '../middleware/authMiddleware.js';
import { admin } from '../middleware/roleMiddleware.js';

router.get('/', async (req, res) => {
  try {
    const defaults = [
      'COMPUTER SCIENCE',
      'INFORMATION TECHNOLOGY',
      'MECHANICAL',
      'ELECTRICAL',
      'CIVIL',
      'BIOTECHNOLOGY'
    ];

    // Ensure defaults exist
    for (const name of defaults) {
      await Department.findOneAndUpdate(
        { name },
        { $setOnInsert: { name, totalScore: 0, totalPapers: 0, totalPatents: 0, totalProjects: 0, totalGrants: 0 } },
        { upsert: true }
      );
    }

    const users = await User.find();
    const userIds = users.map(u => u._id.toString());
    const departments = await Department.find().sort({ name: 1 });
    
    // Fetch all submissions and populate studentId to get current department
    const allSubmissions = await Submission.find({}).populate('studentId');
    
    // Fetch all grants and populate studentId
    const allGrants = await Grant.find({}).populate('studentId');
    
    // Only count submissions from existing users
    const activeSubmissions = allSubmissions.filter(s => s.studentId);
    const approvedSubmissions = activeSubmissions.filter(s => s.status === 'Approved');
    
    // Only count grants from existing users
    const activeGrants = allGrants.filter(g => g.studentId);

    const departmentsWithStats = departments.map(dept => {
      const deptNameUpper = dept.name?.trim().toUpperCase();
      
      const deptSubmissions = activeSubmissions.filter(s => 
        s.studentId.department?.trim().toUpperCase() === deptNameUpper
      );
      const deptApproved = approvedSubmissions.filter(s => 
        s.studentId.department?.trim().toUpperCase() === deptNameUpper
      );
      const deptGrants = activeGrants.filter(g => 
        g.studentId.department?.trim().toUpperCase() === deptNameUpper
      );
      
      const submissionScore = deptApproved.reduce((acc, s) => acc + (s.score || 0), 0);
      const grantScore = deptGrants.reduce((acc, g) => acc + (g.amount || 0), 0);
      
      return {
        ...dept._doc,
        totalScore: submissionScore + grantScore,
        totalProjects: deptSubmissions.filter(s => s.type === 'Project').length,
        totalPatents: deptSubmissions.filter(s => s.type === 'Patent').length,
        totalPapers: deptSubmissions.filter(s => s.type === 'Research Paper').length,
        totalGrants: grantScore
      };
    });

    // Sort by score
    const sortedDepts = [...departmentsWithStats].sort((a, b) => b.totalScore - a.totalScore);

    res.json(sortedDepts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, admin, async (req, res) => {
  try {
    const { name } = req.body;
    await Department.create({ name: name?.trim().toUpperCase() });
    res.status(201).json({ message: 'Department created successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

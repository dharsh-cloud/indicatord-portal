import Department from '../models/Department.js';
import User from '../models/User.js';
import Submission from '../models/Submission.js';
import Grant from '../models/Grant.js';

export const getInstitutionalAnalytics = async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    const users = await User.find();
    
    // Fetch all submissions and populate studentId to get current department
    const allSubmissions = await Submission.find({}).populate('studentId');
    
    // Only count submissions from existing users
    const activeSubmissions = allSubmissions.filter(s => s.studentId);
    const approvedSubmissions = activeSubmissions.filter(s => s.status === 'Approved');
    
    const allGrants = await Grant.find().populate('studentId');
    const grants = allGrants.filter(g => g.studentId);

    // Calculate dynamic scores per department based on user's CURRENT department
    const deptStats = departments.map(d => {
      const deptSubmissions = approvedSubmissions.filter(s => 
        s.studentId.department?.trim().toUpperCase() === d.name?.trim().toUpperCase()
      );
      const deptGrants = grants.filter(g => 
        g.studentId.department?.trim().toUpperCase() === d.name?.trim().toUpperCase()
      );
      const submissionScore = deptSubmissions.reduce((acc, s) => acc + (s.score || 0), 0);
      const grantScore = deptGrants.reduce((acc, g) => acc + (g.amount || 0), 0);
      
      return {
        ...d.toObject(),
        totalScore: submissionScore + grantScore,
        submissionCount: deptSubmissions.length
      };
    });

    // Sort by score for rankings
    const departmentRankings = [...deptStats].sort((a, b) => b.totalScore - a.totalScore);

    const stats = {
      totalUsers: users.length,
      totalSubmissions: activeSubmissions.length,
      totalApproved: approvedSubmissions.length,
      totalPapers: approvedSubmissions.filter(s => s.type === 'Research Paper').length,
      totalPatents: approvedSubmissions.filter(s => s.type === 'Patent').length,
      totalProjects: approvedSubmissions.filter(s => s.type === 'Project').length,
      totalGrants: grants.reduce((acc, g) => acc + g.amount, 0),
      totalScore: approvedSubmissions.reduce((acc, s) => acc + (s.score || 0), 0) + grants.reduce((acc, g) => acc + g.amount, 0),
      departmentRankings,
      departmentDistribution: deptStats.map(d => ({
        name: d.name,
        score: d.totalScore,
        count: d.totalScore // Use score for distribution to reflect grants
      })),
      grantHistory: [
        { date: '2023', amount: 500000 },
        { date: '2024', amount: 1000000 },
        { date: '2025', amount: 2000000 },
        { date: '2026', amount: grants.reduce((acc, g) => acc + g.amount, 0) }
      ]
    };

    res.json(stats);
  } catch (error) {
    console.error('getInstitutionalAnalytics Error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getDepartmentAnalytics = async (req, res) => {
  try {
    const departmentName = req.user.department?.trim();
    if (!departmentName) {
      return res.status(400).json({ message: 'User department not found' });
    }

    const users = await User.find({ 
      department: { $regex: new RegExp(`^${departmentName}$`, 'i') } 
    });
    const userIds = users.map(u => u._id);
    const userIdStrs = users.map(u => u._id.toString());
    
    const submissions = await Submission.find({ 
      studentId: { $in: userIds }
    }).populate('studentId');
    
    // Filter submissions to ensure they belong to the department based on user's CURRENT department
    const deptSubmissions = submissions.filter(s => 
      s.studentId?.department?.trim().toUpperCase() === departmentName.toUpperCase()
    );
    
    console.log(`[getDepartmentAnalytics] User: ${req.user.email}, Dept: ${departmentName}`);
    console.log(`[getDepartmentAnalytics] Found ${deptSubmissions.length} submissions for active users in department ${departmentName}`);
    
    const grants = await Grant.find({ 
      studentId: { $in: userIds }
    }).populate('studentId');
    const department = await Department.findOne({ 
      name: { $regex: new RegExp(`^${departmentName}$`, 'i') } 
    });

    // Calculate personal score for students (Submissions + Grants)
    let personalScore = 0;
    if (req.user.role === 'STUDENT') {
      const studentSubmissions = deptSubmissions.filter(s => 
        s.studentId?._id.toString() === req.user._id.toString() && s.status === 'Approved'
      );
      const studentGrants = grants.filter(g => 
        g.studentId?._id.toString() === req.user._id.toString()
      );
      const submissionScore = studentSubmissions.reduce((acc, s) => acc + (s.score || 0), 0);
      const grantScore = studentGrants.reduce((acc, g) => acc + (g.amount || 0), 0);
      personalScore = submissionScore + grantScore;
    }

    // Fallback: Calculate department score from submissions + grants if Department record is missing or has lower score
    const submissionDeptScore = deptSubmissions
      .filter(s => s.status === 'Approved')
      .reduce((acc, s) => acc + (s.score || 0), 0);
    
    const grantDeptScore = grants.reduce((acc, g) => acc + (g.amount || 0), 0);
    
    const calculatedDeptScore = submissionDeptScore + grantDeptScore;

    const stats = {
      totalStudents: users.filter(u => u.role === 'STUDENT').length,
      totalSubmissions: deptSubmissions.length,
      totalApproved: deptSubmissions.filter(s => s.status === 'Approved').length,
      totalPending: deptSubmissions.filter(s => s.status === 'Pending').length,
      totalScore: calculatedDeptScore,
      departmentScore: calculatedDeptScore,
      personalScore,
      recentSubmissions: deptSubmissions.sort((a, b) => b.createdAt - a.createdAt).slice(0, 5),
      grantFunding: grants.reduce((acc, g) => acc + g.amount, 0)
    };

    res.json(stats);
  } catch (error) {
    console.error('getDepartmentAnalytics Error:', error);
    res.status(500).json({ message: error.message });
  }
};

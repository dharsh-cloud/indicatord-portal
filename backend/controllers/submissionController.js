import Submission from '../models/Submission.js';
import Department from '../models/Department.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import Settings from '../models/Settings.js';
import { sendSubmissionNotification } from '../services/emailService.js';

export const createSubmission = async (req, res) => {
  const { title, description, type } = req.body;
  const fileURL = req.file ? `/uploads/${req.file.filename}` : '';

  try {
    const settings = await Settings.findOne();
    if (settings?.maintenanceMode) {
      return res.status(503).json({ message: 'Submissions are temporarily disabled for maintenance.' });
    }

    if (settings?.submissionDeadline && new Date() > new Date(settings.submissionDeadline)) {
      return res.status(403).json({ message: 'The submission deadline has passed.' });
    }

    const submission = await Submission.create({
      title,
      description,
      type,
      fileURL,
      studentId: req.user._id,
      department: req.user.department?.trim().toUpperCase()
    });

    // Notify Admin and Faculty
    try {
      const admin = await User.findOne({ role: 'ADMIN' });
      if (admin) {
        await sendSubmissionNotification(admin.email, req.user.name, title);
        await Notification.create({
          userId: admin._id,
          title: 'New Submission',
          message: `${req.user.name} from ${req.user.department} submitted a new ${type.toLowerCase()}.`,
          type: 'INFO'
        });
      }

      const faculty = await User.find({ role: 'FACULTY', department: req.user.department });
      for (const f of faculty) {
        await Notification.create({
          userId: f._id,
          title: 'New Department Submission',
          message: `${req.user.name} submitted a new ${type.toLowerCase()} for review.`,
          type: 'INFO'
        });
      }
    } catch (notifyErr) {
      console.error('Failed to send notifications:', notifyErr);
    }

    res.status(201).json({ id: submission._id, message: 'Submission created successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStudentSubmissions = async (req, res) => {
  try {
    const userId = req.user._id;
    const userIdStr = req.user.id;
    
    const submissions = await Submission.find({ 
      $or: [
        { studentId: userId },
        { studentId: userIdStr }
      ]
    }).sort({ createdAt: -1 });
    
    res.json(submissions);
  } catch (error) {
    console.error('[getStudentSubmissions] Error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getDepartmentSubmissions = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'FACULTY') {
      if (req.user.department) {
        // Filter by faculty's department (case-insensitive)
        query = { department: { $regex: new RegExp(`^${req.user.department.trim()}$`, 'i') } };
      } else {
        console.warn(`[getDepartmentSubmissions] Faculty ${req.user.email} has no department set. Returning all submissions.`);
      }
    }
    
    const submissions = await Submission.find(query)
      .populate('studentId', 'name department')
      .sort({ createdAt: -1 });
    
    console.log(`[getDepartmentSubmissions] User: ${req.user.email}, Role: ${req.user.role}, Dept: ${req.user.department}`);
    console.log(`[getDepartmentSubmissions] Found ${submissions.length} submissions for query:`, query);
    
    const mappedSubmissions = submissions.map(s => ({
      ...s._doc,
      id: s._id,
      studentName: s.studentId?.name || 'Unknown Student',
      studentDept: s.studentId?.department || s.department || 'N/A'
    }));
    
    res.json(mappedSubmissions);
  } catch (error) {
    console.error('[getDepartmentSubmissions] Error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const reviewSubmission = async (req, res) => {
  const { id } = req.params;
  const { status, feedback } = req.body;

  try {
    const submission = await Submission.findById(id);
    if (!submission) return res.status(404).json({ message: 'Submission not found' });

    // Only allow Faculty to review submissions
    // This follows the requirement: "change the access to faculty"
    if (req.user.role !== 'FACULTY') {
      return res.status(403).json({ message: 'Only faculty members can review submissions' });
    }

    let score = 0;
    if (status === 'Approved') {
      const settings = await Settings.findOne();
      const points = settings?.pointValues || {
        researchPaper: 10,
        patent: 20,
        project: 5,
        certificate: 8
      };

      const typeMap = {
        'Research Paper': 'researchPaper',
        'Patent': 'patent',
        'Project': 'project',
        'Certificate': 'certificate'
      };

      const pointKey = typeMap[submission.type];
      score = points[pointKey] || 0;
      
      // Update department stats - this is the "reflection" for admin
      await Department.updateStats(submission.department, submission.type, score);
    }

    submission.status = status;
    submission.reviewedBy = req.user.id;
    submission.feedback = feedback;
    submission.score = score;
    await submission.save();
    
    // Notify student
    await Notification.create({
      userId: submission.studentId,
      title: `Submission ${status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()}`,
      message: `Your submission "${submission.title}" has been ${status.toLowerCase()} by faculty.`,
      type: status === 'VERIFIED' ? 'SUCCESS' : status === 'REJECTED' ? 'ERROR' : 'INFO'
    });

    res.json({ message: `Submission ${status.toLowerCase()} successfully` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllSubmissions = async (req, res) => {
  try {
    // Admin Dashboard: Show ALL submissions in the list so admin can see what is pending,
    // but analytics will still only reflect verified data.
    const submissions = await Submission.find({})
      .populate('studentId', 'name department')
      .sort({ createdAt: -1 });
    
    const mappedSubmissions = submissions.map(s => ({
      ...s._doc,
      studentName: s.studentId?.name,
      studentDept: s.department || s.studentId?.department
    }));
    
    res.json(mappedSubmissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

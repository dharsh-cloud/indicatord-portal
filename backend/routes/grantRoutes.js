import express from 'express';
const router = express.Router();
import Grant from '../models/Grant.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import { protect } from '../middleware/authMiddleware.js';
import { faculty, student, admin } from '../middleware/roleMiddleware.js';

router.post('/', protect, async (req, res) => {
  try {
    if (req.user.role !== 'FACULTY' && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const { title, amount, studentId, description } = req.body;
    const grantAmount = Number(amount);
    const grant = await Grant.create({ title, amount: grantAmount, studentId, facultyId: req.user.id, description });
    
    // Update department stats
    const student = await User.findById(studentId);
    if (student && student.department) {
      await Department.updateStats(student.department, 'Grant', grantAmount);
    }
    
    // Notify student
    await Notification.create({
      userId: studentId,
      title: 'Grant Assigned',
      message: `You have been assigned a new grant: "${title}" for ${amount} pts.`,
      type: 'SUCCESS'
    });

    res.status(201).json({ message: 'Grant assigned successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/all', protect, async (req, res) => {
  try {
    let query = {};
    // Admin can see all, Faculty can see all to match admin functionality
    if (req.user.role !== 'ADMIN' && req.user.role !== 'FACULTY') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const grants = await Grant.find(query)
      .populate('studentId', 'name department')
      .populate('facultyId', 'name')
      .sort({ createdAt: -1 });
    
    const mappedGrants = grants.map(g => ({
      ...g._doc,
      studentName: g.studentId?.name,
      studentDepartment: g.studentId?.department,
      facultyName: g.facultyId?.name
    }));
    
    res.json(mappedGrants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/student', protect, student, async (req, res) => {
  try {
    const grants = await Grant.find({ studentId: req.user.id })
      .populate('facultyId', 'name')
      .sort({ createdAt: -1 });
    
    const mappedGrants = grants.map(g => ({
      ...g._doc,
      facultyName: g.facultyId?.name
    }));
    
    res.json(mappedGrants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const grant = await Grant.findById(req.params.id);
    if (!grant) {
      return res.status(404).json({ message: 'Grant not found' });
    }

    if (req.user.role !== 'ADMIN' && grant.facultyId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this grant' });
    }

    await Grant.findByIdAndDelete(req.params.id);
    
    // Update department stats (decrement)
    const student = await User.findById(grant.studentId);
    if (student && student.department) {
      await Department.updateStats(student.department, 'Grant', -grant.amount);
    }

    res.json({ message: 'Grant deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

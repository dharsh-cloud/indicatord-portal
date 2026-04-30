import express from 'express';
import { createSubmission, getStudentSubmissions, getDepartmentSubmissions, reviewSubmission, getAllSubmissions } from '../controllers/submissionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { faculty, student, admin } from '../middleware/roleMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/', protect, student, upload.single('file'), createSubmission);
router.get('/student', protect, student, getStudentSubmissions);
router.get('/department', protect, faculty, getDepartmentSubmissions);
router.get('/all', protect, admin, getAllSubmissions);
router.put('/:id/review', protect, faculty, reviewSubmission);

router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const Submission = (await import('../models/Submission.js')).default;
    await Submission.findByIdAndDelete(req.params.id);
    res.json({ message: 'Submission deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

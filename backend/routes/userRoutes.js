import express from 'express';
const router = express.Router();
import User from '../models/User.js';
import { protect } from '../middleware/authMiddleware.js';
import { admin } from '../middleware/roleMiddleware.js';

router.get('/', protect, async (req, res) => {
  try {
    if (req.user.role === 'ADMIN' || req.user.role === 'FACULTY') {
      const query = req.user.role === 'ADMIN' ? {} : { role: 'STUDENT' };
      const users = await User.find(query, '-password');
      return res.json(users);
    } else {
      return res.status(403).json({ message: 'Not authorized' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', protect, admin, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

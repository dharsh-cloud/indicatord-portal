import express from 'express';
const router = express.Router();
import { getInstitutionalAnalytics, getDepartmentAnalytics } from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';
import { admin, faculty } from '../middleware/roleMiddleware.js';

router.get('/institutional', protect, admin, getInstitutionalAnalytics);
router.get('/department', protect, getDepartmentAnalytics);

export default router;

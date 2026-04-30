import express from 'express';
const router = express.Router();
import { 
  registerUser, 
  loginUser, 
  getCurrentUser, 
  changePassword,
  enable2FA,
  verify2FA,
  disable2FA
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getCurrentUser);
router.put('/change-password', protect, changePassword);

// 2FA Routes
router.post('/2fa/enable', protect, enable2FA);
router.post('/2fa/verify', verify2FA);
router.post('/2fa/disable', protect, disable2FA);

export default router;

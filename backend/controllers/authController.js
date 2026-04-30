import bcrypt from 'bcryptjs';
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

const registerUser = async (req, res) => {
  const { name, email, password, role, department } = req.body;

  try {
    if (role === 'ADMIN') {
      return res.status(403).json({ message: 'Registration as Admin is not allowed' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      department: department?.trim().toUpperCase()
    });

    if (user) {
      res.status(201).json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const trimmedEmail = email?.trim().toLowerCase();
  console.log(`Login attempt for: ${trimmedEmail}`);

  try {
    // Master Admin Bypass - Ensure we handle potential whitespace or quotes from env
    const masterEmail = (process.env.VITE_ADMIN_EMAIL || 'admin@innovation.edu').replace(/['"]/g, '').trim().toLowerCase();
    const masterPass = (process.env.VITE_ADMIN_PASSWORD || 'admin123').replace(/['"]/g, '').trim();

    console.log(`Comparing against Master: ${masterEmail}`);
    
    if (trimmedEmail === masterEmail && password === masterPass) {
      console.log('Master Admin Bypass Triggered');
      let user = await User.findOne({ email: trimmedEmail });
      if (!user) {
        console.log('Admin user not found in DB, creating...');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        user = await User.create({
          name: 'System Admin',
          email: trimmedEmail,
          password: hashedPassword,
          role: 'ADMIN',
          department: 'ADMINISTRATION'
        });
      } else {
        // Ensure the password in DB matches the master password for future standard logins
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          console.log('Updating Admin password in DB to match Master Password');
          const salt = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash(password, salt);
          user.password = hashedPassword;
          await user.save();
        }
      }
      
      return res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        token: generateToken(user._id),
      });
    }

    const user = await User.findOne({ email: trimmedEmail });

    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      console.log(`User found. Password match: ${isMatch}`);
      
      if (isMatch) {
        // Check if 2FA is enabled
        if (user.twoFactorEnabled) {
          return res.json({
            id: user._id,
            twoFactorRequired: true,
            message: '2FA token required'
          });
        }

        // Normalize department if it exists but is not uppercase
        if (user.department && user.department !== user.department.toUpperCase()) {
          user.department = user.department.trim().toUpperCase();
          await user.save();
        }

        return res.json({
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          token: generateToken(user._id),
        });
      }
    }

    console.log('Login failed: Invalid credentials');
    res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: error.message });
  }
};

const enable2FA = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const secret = speakeasy.generateSecret({
      name: `InnovationPortal:${user.email}`,
    });

    user.twoFactorSecret = secret.base32;
    await user.save();

    const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url);

    res.json({
      secret: secret.base32,
      qrCode: qrCodeUrl,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const verify2FA = async (req, res) => {
  const { token, userId } = req.body;
  const trimmedToken = token?.trim();
  const id = userId || req.user?.id;

  try {
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: trimmedToken,
      window: 1, // Allow 1 window (30s) of drift
    });

    if (verified) {
      if (!user.twoFactorEnabled) {
        user.twoFactorEnabled = true;
        await user.save();
      }

      return res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid 2FA token' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const disable2FA = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    await user.save();

    res.json({ message: '2FA disabled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        twoFactorEnabled: user.twoFactorEnabled,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect current password' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { 
  registerUser, 
  loginUser, 
  getCurrentUser, 
  changePassword,
  enable2FA,
  verify2FA,
  disable2FA
};

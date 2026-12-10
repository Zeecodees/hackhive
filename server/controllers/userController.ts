import { Request, Response } from 'express';
import { User } from '../models/User.js';
import {
  hashPassword,
  isHashedPassword,
  sanitizeUser,
  verifyPassword,
} from '../utils/crypto.js';

// Login Student User (Strictly for students; never auto-creates users, rejects admin credentials)
export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter both email and password',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 1. Do not authenticate admin emails through the student login endpoint
    const envAdminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    if (
      normalizedEmail === 'admin' ||
      normalizedEmail === 'admin@hackhive.edu' ||
      normalizedEmail === 'admin@hackhive.com' ||
      (envAdminEmail && normalizedEmail === envAdminEmail)
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email and password.',
      });
    }

    // 2. Query existing user
    const user = await User.findOne({
      email: normalizedEmail,
    });

    // 3. User must already exist - NEVER auto-create accounts on login
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Account not found. Please sign up first.',
      });
    }

    // 4. Do not authenticate accounts with admin role through student login
    if (user.role === 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email and password.',
      });
    }

    // 5. Check if user is blocked
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Your student account has been suspended by an administrator.',
      });
    }

    // 6. Validate password (supports scrypt hash and upgrades legacy plaintext records)
    if (!verifyPassword(password, user.password)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Password does not match.',
      });
    }

    if (!isHashedPassword(user.password)) {
      user.password = hashPassword(password);
      await user.save();
    }

    // 7. Successful student login (never return password hash)
    return res.json({
      success: true,
      message: 'Student login successful',
      user: sanitizeUser(user),
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Login failed',
    });
  }
};

// Signup Student User (Strictly creates student accounts only)
export const signupUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const envAdminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();

    // Prevent reserving or creating accounts with administrator email patterns
    if (
      normalizedEmail === 'admin' ||
      normalizedEmail === 'admin@hackhive.edu' ||
      normalizedEmail === 'admin@hackhive.com' ||
      normalizedEmail.startsWith('admin@') ||
      (envAdminEmail && normalizedEmail === envAdminEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: 'This email address is reserved for system administrators. Please use your student email.',
      });
    }

    const existing = await User.findOne({
      email: normalizedEmail,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered. Please login.',
      });
    }

    // Strictly enforce role: 'student' and hash password with scrypt
    const newUser = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hashPassword(password),
      role: 'student',
      skills: ['JavaScript', 'HTML/CSS', 'ReactJS', 'Node.js', 'MongoDB'],
    });

    const savedUser = await newUser.save();

    return res.status(201).json({
      success: true,
      message: 'Student account created successfully',
      user: sanitizeUser(savedUser),
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Signup failed',
    });
  }
};

// Get all users
export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server Error',
    });
  }
};

// Get single user
export const getUserById = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found',
      });
    }

    return res.json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server Error',
    });
  }
};

// Update profile
export const updateUserProfile = async (req: Request, res: Response) => {
  try {
    const {
      name,
      bio,
      skills,
      github,
      portfolio,
      profilePicture,
    } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found',
      });
    }

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (profilePicture) user.profilePicture = profilePicture;
    if (github !== undefined) user.github = github;
    if (portfolio !== undefined) user.portfolio = portfolio;

    if (skills) {
      user.skills = Array.isArray(skills)
        ? skills
        : skills.split(',').map((s: string) => s.trim());
    }

    const updatedUser = await user.save();

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      data: sanitizeUser(updatedUser),
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update profile',
    });
  }
};

// Toggle Block / Unblock User
export const toggleBlockUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    user.isBlocked = !user.isBlocked;

    const updatedUser = await user.save();

    return res.json({
      success: true,
      message: `User ${
        updatedUser.isBlocked ? 'blocked' : 'unblocked'
      } successfully`,
      data: sanitizeUser(updatedUser),
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update user block status',
    });
  }
};

// Delete User
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.json({
      success: true,
      message: 'User deleted successfully',
      id: req.params.id,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete user',
    });
  }
};

// Create Admin Account
export const createAdmin = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const hashedPassword = hashPassword(password);

    const existing = await User.findOne({
      email: normalizedEmail,
    });

    if (existing) {
      existing.role = 'admin';
      existing.name = name;
      existing.password = hashedPassword;

      await existing.save();

      return res.json({
        success: true,
        message: 'Existing account upgraded to admin',
        user: sanitizeUser(existing),
      });
    }

    const admin = new User({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'admin',
      bio: 'HackHive Administrator',
      skills: ['Administration', 'Hackathons', 'Management'],
    });

    const savedAdmin = await admin.save();

    return res.status(201).json({
      success: true,
      message: 'Admin account created successfully',
      user: sanitizeUser(savedAdmin),
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create admin',
    });
  }
};

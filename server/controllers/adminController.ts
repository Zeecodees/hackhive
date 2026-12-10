import { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { User } from '../models/User.js';
import { Hackathon } from '../models/Hackathon.js';
import { Announcement } from '../models/Announcement.js';
import { HackathonRegistration } from '../models/HackathonRegistration.js';

// Dedicated Admin Login (Strictly for administrators; validates credentials securely on backend)
export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;
    const identifier = (email || username || '').trim().toLowerCase();

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'Please enter both email and password' });
    }

    // 1. Validate against built-in admin credentials
    const isBuiltInAdmin =
      identifier === 'admin@hackhive.com' ||
      identifier === 'admin@hackhive.edu' ||
      identifier === 'admin';

    if (isBuiltInAdmin) {
      if (password === 'admin123') {
        return res.json({
          success: true,
          message: 'Admin authentication successful',
          adminToken: 'admin_session_token_hackhive_2026',
          admin: {
            username: 'admin',
            name: 'HackHive System Admin',
            email: 'admin@hackhive.com',
            role: 'admin'
          }
        });
      } else {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials. Password does not match.'
        });
      }
    }

    // 2. Validate against any database accounts with explicit role === 'admin'
    const dbAdmin = await User.findOne({
      $or: [
        { email: identifier },
        { name: identifier }
      ],
      role: 'admin'
    });

    if (dbAdmin) {
      if (dbAdmin.password === password) {
        return res.json({
          success: true,
          message: 'Admin authentication successful',
          adminToken: 'admin_session_token_hackhive_2026',
          admin: {
            username: dbAdmin.name,
            name: dbAdmin.name,
            email: dbAdmin.email,
            role: 'admin'
          }
        });
      } else {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials. Password does not match.'
        });
      }
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid credentials. Administrator account not found.'
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Admin login failed' });
  }
};

// Admin Dashboard Stats
export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalHackathons = await Hackathon.countDocuments();
    const totalAnnouncements = await Announcement.countDocuments();
    const totalRegistrations = await HackathonRegistration.countDocuments();
    const pendingRegistrations = await HackathonRegistration.countDocuments({ status: 'Pending' });
    const approvedRegistrations = await HackathonRegistration.countDocuments({ status: 'Approved' });
    const rejectedRegistrations = await HackathonRegistration.countDocuments({ status: 'Rejected' });

    // Calculate total teams based on real registrations or estimated
    const hackathons = await Hackathon.find();
    const totalHackathonCount = hackathons.reduce((acc, h) => acc + (h.registeredUsersCount || 0), 0);
    const totalTeams = totalRegistrations > 0 ? totalRegistrations : Math.max(Math.ceil(totalHackathonCount / 3), hackathons.length * 2);

    return res.json({
      success: true,
      data: {
        totalUsers,
        totalHackathons,
        totalTeams,
        totalRegistrations,
        pendingRegistrations,
        approvedRegistrations,
        rejectedRegistrations,
        totalAnnouncements,
        systemStatus: 'Online',
        databaseEngine: 'MongoDB Atlas'
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch admin stats' });
  }
};

// Get All Hackathon Registrations with filters & search
export const getRegistrations = async (req: Request, res: Response) => {
  try {
    const { search, hackathonId, status } = req.query;
    const query: any = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (hackathonId && hackathonId !== 'all') {
      query.hackathonId = hackathonId;
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { teamName: searchRegex },
        { teamLeaderName: searchRegex },
        { teamLeaderEmail: searchRegex },
        { college: searchRegex },
        { hackathonTitle: searchRegex }
      ];
    }

    const registrations = await HackathonRegistration.find(query)
      .populate('hackathonId', 'title date prize banner difficulty organizer')
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch registrations' });
  }
};

// Get Registration Statistics (Total, Pending, Approved, Rejected, and Breakdown by Hackathon)
export const getRegistrationStats = async (req: Request, res: Response) => {
  try {
    const total = await HackathonRegistration.countDocuments();
    const pending = await HackathonRegistration.countDocuments({ status: 'Pending' });
    const approved = await HackathonRegistration.countDocuments({ status: 'Approved' });
    const rejected = await HackathonRegistration.countDocuments({ status: 'Rejected' });

    // Breakdown per hackathon
    const byHackathon = await HackathonRegistration.aggregate([
      {
        $group: {
          _id: '$hackathonId',
          hackathonTitle: { $first: '$hackathonTitle' },
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } }
        }
      },
      { $sort: { total: -1 } }
    ]);

    return res.json({
      success: true,
      data: {
        total,
        pending,
        approved,
        rejected,
        byHackathon
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch registration stats' });
  }
};

// Get single registration by ID
export const getRegistrationById = async (req: Request, res: Response) => {
  try {
    const registration = await HackathonRegistration.findById(req.params.id)
      .populate('hackathonId', 'title date prize banner difficulty organizer description')
      .populate('userId', 'name email role');

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    return res.json({
      success: true,
      data: registration
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch registration details' });
  }
};

// Update Registration Status (Pending, Approved, Rejected)
export const updateRegistrationStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Approved', 'Rejected'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Status must be one of: Pending, Approved, Rejected'
      });
    }

    const registration = await HackathonRegistration.findById(req.params.id);
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    registration.status = status;
    const updated = await registration.save();

    return res.json({
      success: true,
      message: `Registration status updated to ${status}`,
      data: updated
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update registration status' });
  }
};

// Download Updated Project ZIP
export const downloadProjectZip = (req: Request, res: Response) => {
  const zipPath = path.join(process.cwd(), 'hackhive-updated.zip');
  if (fs.existsSync(zipPath)) {
    res.download(zipPath, 'hackhive-updated.zip');
  } else {
    res.status(404).json({ success: false, message: 'ZIP archive file not found' });
  }
};

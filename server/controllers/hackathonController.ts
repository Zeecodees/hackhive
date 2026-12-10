import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Hackathon } from '../models/Hackathon.js';
import { HackathonRegistration } from '../models/HackathonRegistration.js';
import { User } from '../models/User.js';

// Get all hackathons with optional search and difficulty filters
export const getHackathons = async (req: Request, res: Response) => {
  try {
    const { search, difficulty } = req.query;
    let query: any = {};

    if (search) {
      const searchRegex = new RegExp(search as string, 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { organizer: searchRegex },
        { tags: searchRegex }
      ];
    }

    if (difficulty && difficulty !== 'All') {
      query.difficulty = difficulty;
    }

    const hackathons = await Hackathon.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: hackathons.length, data: hackathons });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// Get single hackathon by ID
export const getHackathonById = async (req: Request, res: Response) => {
  try {
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found' });
    }
    res.json({ success: true, data: hackathon });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// Create new hackathon (CRUD)
export const createHackathon = async (req: Request, res: Response) => {
  try {
    const { title, description, banner, prize, date, teamSize, difficulty, organizer, tags } = req.body;

    if (!title || !description || !prize || !date) {
      return res.status(400).json({ success: false, message: 'Title, description, prize, and date are required' });
    }

    const defaultBanner = banner && banner.trim() ? banner : 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=800';

    const newHackathon = new Hackathon({
      title,
      description,
      banner: defaultBanner,
      prize,
      date,
      teamSize: teamSize || '1-4 Members',
      difficulty: difficulty || 'All Levels',
      organizer: organizer || 'HackHive Host',
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map((t: string) => t.trim()) : ['Tech', 'Coding'])
    });

    const saved = await newHackathon.save();
    res.status(201).json({ success: true, message: 'Hackathon created successfully', data: saved });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to create hackathon' });
  }
};

// Update hackathon (CRUD)
export const updateHackathon = async (req: Request, res: Response) => {
  try {
    const { title, description, banner, prize, date, teamSize, difficulty, organizer, tags } = req.body;

    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found' });
    }

    if (title) hackathon.title = title;
    if (description) hackathon.description = description;
    if (banner) hackathon.banner = banner;
    if (prize) hackathon.prize = prize;
    if (date) hackathon.date = date;
    if (teamSize) hackathon.teamSize = teamSize;
    if (difficulty) hackathon.difficulty = difficulty;
    if (organizer) hackathon.organizer = organizer;
    if (tags) {
      hackathon.tags = Array.isArray(tags) ? tags : tags.split(',').map((t: string) => t.trim());
    }

    const updated = await hackathon.save();
    res.json({ success: true, message: 'Hackathon updated successfully', data: updated });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update hackathon' });
  }
};

// Delete hackathon (CRUD)
export const deleteHackathon = async (req: Request, res: Response) => {
  try {
    const deleted = await Hackathon.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Hackathon not found' });
    }
    res.json({ success: true, message: 'Hackathon deleted successfully', id: req.params.id });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to delete hackathon' });
  }
};

// Register for hackathon with team details
export const registerHackathon = async (req: Request, res: Response) => {
  try {
    const hackathonId = req.params.id;
    const {
      userId,
      teamName,
      teamLeaderName,
      teamLeaderEmail,
      college,
      teamSize,
      teammates,
      projectDescription
    } = req.body;

    const hackathon = await Hackathon.findById(hackathonId);
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found' });
    }

    if (!teamName || !teamLeaderName || !teamLeaderEmail || !college) {
      return res.status(400).json({
        success: false,
        message: 'Team name, team leader name, email, and college are required.'
      });
    }

    // Check for duplicate registration by leader userId or teamLeaderEmail
    const duplicateQuery: any = {
      hackathonId,
      $or: [
        { teamLeaderEmail: teamLeaderEmail.toLowerCase().trim() }
      ]
    };
    if (userId) {
      duplicateQuery.$or.push({ userId });
    }

    const existingRegistration = await HackathonRegistration.findOne(duplicateQuery);
    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        message: 'A registration for this hackathon already exists for this team leader or user account.',
        data: existingRegistration
      });
    }

    // Format teammates
    const formattedTeammates = Array.isArray(teammates)
      ? teammates
          .filter((t: any) => t && t.name && t.name.trim() !== '')
          .map((t: any) => ({
            name: t.name.trim(),
            email: (t.email || '').toLowerCase().trim()
          }))
      : [];

    const registration = new HackathonRegistration({
      hackathonId,
      userId: userId || null,
      hackathonTitle: hackathon.title,
      teamName: teamName.trim(),
      teamLeaderName: teamLeaderName.trim(),
      teamLeaderEmail: teamLeaderEmail.toLowerCase().trim(),
      college: college.trim(),
      teamSize: Number(teamSize) || (formattedTeammates.length + 1),
      teammates: formattedTeammates,
      projectDescription: projectDescription ? projectDescription.trim() : '',
      status: 'Pending'
    });

    const savedRegistration = await registration.save();

    // Increment hackathon registered count
    hackathon.registeredUsersCount = (hackathon.registeredUsersCount || 0) + 1;
    await hackathon.save();

    // If registered by an authenticated student user, update user profile
    if (userId) {
      await User.findByIdAndUpdate(userId, {
        $addToSet: { registeredHackathons: hackathon._id }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Registration submitted successfully! Your application is pending review.',
      data: savedRegistration
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already registered for this hackathon.'
      });
    }
    res.status(500).json({ success: false, message: error.message || 'Registration failed' });
  }
};

// Check student registration for specific hackathon
export const getMyRegistration = async (req: Request, res: Response) => {
  try {
    const hackathonId = req.params.id;
    const { userId, email } = req.query;

    if (!userId && !email) {
      return res.json({ success: true, registered: false, registration: null });
    }

    const conditions: any[] = [];
    if (userId && mongoose.Types.ObjectId.isValid(userId as string)) {
      conditions.push({ userId: new mongoose.Types.ObjectId(userId as string) });
    }
    if (email) {
      conditions.push({ teamLeaderEmail: (email as string).toLowerCase().trim() });
    }

    if (conditions.length === 0) {
      return res.json({ success: true, registered: false, registration: null });
    }

    const registration = await HackathonRegistration.findOne({
      hackathonId,
      $or: conditions
    });

    if (!registration) {
      return res.json({ success: true, registered: false, registration: null });
    }

    return res.json({ success: true, registered: true, registration });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to check registration status' });
  }
};


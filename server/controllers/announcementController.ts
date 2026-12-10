import { Request, Response } from 'express';
import { Announcement } from '../models/Announcement.js';

// Get all announcements
export const getAnnouncements = async (req: Request, res: Response) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.json({ success: true, count: announcements.length, data: announcements });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch announcements' });
  }
};

// Create an announcement
export const createAnnouncement = async (req: Request, res: Response) => {
  try {
    const { title, content, category, isImportant } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const todayStr = new Date().toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric'
    });

    const announcement = new Announcement({
      title,
      content,
      category: category || 'Notice',
      date: todayStr,
      isImportant: isImportant || false
    });

    const saved = await announcement.save();
    res.status(201).json({ success: true, message: 'Announcement created successfully', data: saved });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to create announcement' });
  }
};

// Update an announcement
export const updateAnnouncement = async (req: Request, res: Response) => {
  try {
    const { title, content, category, isImportant } = req.body;

    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    if (title) announcement.title = title;
    if (content) announcement.content = content;
    if (category) announcement.category = category;
    if (isImportant !== undefined) announcement.isImportant = isImportant;

    const updated = await announcement.save();
    res.json({ success: true, message: 'Announcement updated successfully', data: updated });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update announcement' });
  }
};

// Delete an announcement
export const deleteAnnouncement = async (req: Request, res: Response) => {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }
    res.json({ success: true, message: 'Announcement deleted successfully', id: req.params.id });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to delete announcement' });
  }
};

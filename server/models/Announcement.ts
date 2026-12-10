import mongoose, { Document, Model } from 'mongoose';

export interface IAnnouncement extends Document {
  title: string;
  content: string;
  category?: string;
  date?: string;
  isImportant?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const announcementSchema = new mongoose.Schema<IAnnouncement>(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    category: { type: String, default: 'Notice' },
    date: { type: String },
    isImportant: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Announcement: Model<IAnnouncement> = 
  (mongoose.models.Announcement as Model<IAnnouncement>) || 
  mongoose.model<IAnnouncement>('Announcement', announcementSchema);

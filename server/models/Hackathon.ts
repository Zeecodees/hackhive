import mongoose, { Document, Model } from 'mongoose';

export interface IHackathon extends Document {
  title: string;
  description: string;
  banner: string;
  prize: string;
  date: string;
  teamSize: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  organizer: string;
  tags: string[];
  registeredUsersCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const hackathonSchema = new mongoose.Schema<IHackathon>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    banner: { type: String, required: true },
    prize: { type: String, required: true },
    date: { type: String, required: true },
    teamSize: { type: String, required: true },
    difficulty: { 
      type: String, 
      enum: ['Beginner', 'Intermediate', 'Advanced', 'All Levels'],
      default: 'All Levels'
    },
    organizer: { type: String, default: 'HackHive Community' },
    tags: [{ type: String }],
    registeredUsersCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const Hackathon: Model<IHackathon> = 
  (mongoose.models.Hackathon as Model<IHackathon>) || mongoose.model<IHackathon>('Hackathon', hackathonSchema);


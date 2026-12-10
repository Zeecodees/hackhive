import mongoose, { Document, Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: 'student' | 'admin';
  isBlocked: boolean;
  profilePicture?: string;
  bio?: string;
  skills?: string[];
  github?: string;
  portfolio?: string;
  registeredHackathons?: mongoose.Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}

const userSchema = new mongoose.Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },

    isBlocked: {
      type: Boolean,
      default: false,
    },

    profilePicture: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    },

    bio: {
      type: String,
      default:
        'Full-stack developer passionate about building cool projects and competing in hackathons.',
    },

    skills: [{ type: String }],

    github: {
      type: String,
      default: 'https://github.com',
    },

    portfolio: {
      type: String,
      default: 'https://portfolio.dev',
    },

    registeredHackathons: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hackathon',
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const User: Model<IUser> =
  (mongoose.models.User as Model<IUser>) ||
  mongoose.model<IUser>('User', userSchema);
import mongoose, { Document, Model, Schema } from 'mongoose';

export interface ITeammate {
  name: string;
  email: string;
}

export interface IHackathonRegistration extends Document {
  hackathonId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  hackathonTitle?: string;
  teamName: string;
  teamLeaderName: string;
  teamLeaderEmail: string;
  college: string;
  teamSize: number;
  teammates: ITeammate[];
  projectDescription?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: Date;
  updatedAt: Date;
}

const teammateSchema = new Schema<ITeammate>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true }
  },
  { _id: false }
);

const hackathonRegistrationSchema = new Schema<IHackathonRegistration>(
  {
    hackathonId: {
      type: Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: true,
      index: true
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      index: true
    },
    hackathonTitle: {
      type: String,
      trim: true
    },
    teamName: {
      type: String,
      required: true,
      trim: true
    },
    teamLeaderName: {
      type: String,
      required: true,
      trim: true
    },
    teamLeaderEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    college: {
      type: String,
      required: true,
      trim: true
    },
    teamSize: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    teammates: {
      type: [teammateSchema],
      default: []
    },
    projectDescription: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Compound unique index to strictly prevent duplicate registrations for the same hackathon by the same user or email
hackathonRegistrationSchema.index({ hackathonId: 1, userId: 1 }, { unique: true, sparse: true });
hackathonRegistrationSchema.index({ hackathonId: 1, teamLeaderEmail: 1 }, { unique: true });

export const HackathonRegistration: Model<IHackathonRegistration> =
  (mongoose.models.HackathonRegistration as Model<IHackathonRegistration>) ||
  mongoose.model<IHackathonRegistration>('HackathonRegistration', hackathonRegistrationSchema);

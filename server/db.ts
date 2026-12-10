import mongoose from 'mongoose';
import { Hackathon } from './models/Hackathon.js';
import { User } from './models/User.js';
import { Announcement } from './models/Announcement.js';
import { initialHackathons, initialUsers, initialAnnouncements } from './seedData.js';
import { hashPassword } from './utils/crypto.js';

let isSeeding = false;

export async function connectDB() {
  const hasUri = !!(process.env.MONGODB_URI && process.env.MONGODB_URI.trim());
  console.log(`[MongoDB Atlas] Checking configuration: MONGODB_URI is present = ${hasUri}`);

  if (!hasUri) {
    throw new Error('MONGODB_URI is not configured. Please add your MongoDB Atlas connection string to .env');
  }

  const mongoUri = process.env.MONGODB_URI!.trim();

  try {
    console.log('[MongoDB Atlas] Connecting to MongoDB Atlas cluster...');
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
    
    const dbName = mongoose.connection.name || mongoose.connection.db?.databaseName || 'default';
    const readyState = mongoose.connection.readyState;
    console.log(`[MongoDB Atlas] Connected successfully! Database Name: "${dbName}", Connection ReadyState: ${readyState} (1 = connected)`);

    // Run seed check
    await seedDatabaseIfNeeded();
  } catch (error: any) {
    console.error('====================================================');
    console.error('[MongoDB Atlas] Connection Error: Failed to connect to MongoDB Atlas cluster.');
    console.error(error?.message || error);
    console.error('====================================================');
    throw error;
  }
}

export async function seedDatabaseIfNeeded() {
  if (isSeeding) {
    console.log('[MongoDB Atlas Seed] Seed operation already in progress, skipping concurrent call.');
    return;
  }

  if (mongoose.connection.readyState !== 1) {
    console.log(`[MongoDB Atlas Seed] Connection not ready (readyState: ${mongoose.connection.readyState}). Skipping seed.`);
    return;
  }

  isSeeding = true;
  console.log('====================================================');
  console.log('[MongoDB Atlas Seed] Starting Database Seed Check...');
  console.log(`[MongoDB Atlas Seed] Active Database: "${mongoose.connection.name || mongoose.connection.db?.databaseName}" | ReadyState: ${mongoose.connection.readyState}`);

  try {
    // 1. Hackathons Collection
    const hackathonsBefore = await Hackathon.countDocuments();
    console.log(`[MongoDB Atlas Seed] Hackathons Count BEFORE: ${hackathonsBefore}`);
    if (hackathonsBefore === 0) {
      console.log(`[MongoDB Atlas Seed] Seeding ${initialHackathons.length} initial Hackathons...`);
      try {
        const insertedHackathons = await Hackathon.insertMany(initialHackathons, { ordered: false });
        console.log(`[MongoDB Atlas Seed] Hackathons insert SUCCESS: inserted ${insertedHackathons.length} records.`);
      } catch (err: any) {
        console.error('[MongoDB Atlas Seed] Hackathons insert FAILED:', err?.message || err);
      }
    } else {
      console.log('[MongoDB Atlas Seed] Hackathons collection is already populated. Keeping existing records.');
    }
    const hackathonsAfter = await Hackathon.countDocuments();
    console.log(`[MongoDB Atlas Seed] Hackathons Count AFTER: ${hackathonsAfter}`);

    // 2. Users Collection
    const usersBefore = await User.countDocuments();
    console.log(`[MongoDB Atlas Seed] Users Count BEFORE: ${usersBefore}`);
    if (usersBefore === 0) {
      console.log(`[MongoDB Atlas Seed] Seeding ${initialUsers.length} initial User profiles...`);
      try {
        const usersToInsert = initialUsers.map((u) => ({
          ...u,
          password: hashPassword(u.password),
        }));
        const insertedUsers = await User.insertMany(usersToInsert, { ordered: false });
        console.log(`[MongoDB Atlas Seed] Users insert SUCCESS: inserted ${insertedUsers.length} records.`);
      } catch (err: any) {
        console.error('[MongoDB Atlas Seed] Users insert FAILED:', err?.message || err);
      }
    } else {
      console.log('[MongoDB Atlas Seed] Users collection is already populated. Keeping existing records.');
    }
    const usersAfter = await User.countDocuments();
    console.log(`[MongoDB Atlas Seed] Users Count AFTER: ${usersAfter}`);

    // 3. Announcements Collection
    const announcementsBefore = await Announcement.countDocuments();
    console.log(`[MongoDB Atlas Seed] Announcements Count BEFORE: ${announcementsBefore}`);
    if (announcementsBefore === 0) {
      console.log(`[MongoDB Atlas Seed] Seeding ${initialAnnouncements.length} initial Announcements...`);
      try {
        const insertedAnnouncements = await Announcement.insertMany(initialAnnouncements, { ordered: false });
        console.log(`[MongoDB Atlas Seed] Announcements insert SUCCESS: inserted ${insertedAnnouncements.length} records.`);
      } catch (err: any) {
        console.error('[MongoDB Atlas Seed] Announcements insert FAILED:', err?.message || err);
      }
    } else {
      console.log('[MongoDB Atlas Seed] Announcements collection is already populated. Keeping existing records.');
    }
    const announcementsAfter = await Announcement.countDocuments();
    console.log(`[MongoDB Atlas Seed] Announcements Count AFTER: ${announcementsAfter}`);

    console.log('====================================================');
    console.log('[MongoDB Atlas Seed] Final Summary:');
    console.log(` - Hackathons in DB: ${hackathonsAfter}`);
    console.log(` - Users in DB: ${usersAfter}`);
    console.log(` - Announcements in DB: ${announcementsAfter}`);
    console.log('====================================================');
  } catch (err: any) {
    console.error('[MongoDB Atlas Seed] Unexpected error during seed process:', err?.message || err);
  } finally {
    isSeeding = false;
  }
}




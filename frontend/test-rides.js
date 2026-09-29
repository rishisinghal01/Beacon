import mongoose from 'mongoose';
import connectDb from './src/lib/db.js';
import Ride from './src/models/ride.model.js';

async function check() {
  await connectDb();
  const rides = await Ride.find({}).sort({createdAt: -1}).limit(2);
  console.log("Recent Rides:", JSON.stringify(rides, null, 2));
  process.exit(0);
}
check();

import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const mongdodb_url = process.env.MONGODB_URL || "mongodb://localhost:27017/beacon";

async function dropIndex() {
  try {
    await mongoose.connect(mongdodb_url);
    console.log("Connected to MongoDB");
    const db = mongoose.connection.db;
    const result = await db.collection('users').dropIndex('username_1');
    console.log("Index dropped successfully:", result);
  } catch (err) {
    if (err.code === 27) {
      console.log("Index does not exist, nothing to do.");
    } else {
      console.error("Error dropping index:", err);
    }
  }
  process.exit(0);
}
dropIndex();

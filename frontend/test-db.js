import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const mongdodb_url = process.env.MONGODB_URL || "mongodb://localhost:27017/beacon";

async function test() {
  await mongoose.connect(mongdodb_url);
  console.log("Connected to MongoDB");

  const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    role: { type: String, default: "user", enum: ["user", "partner", "admin"] },
    isEmailVerified: { type: Boolean, default: false },
    otp: { type: String },
    otpExpires: { type: Date },
    partnerOnboardingStep: { type: Number, max: 8, min: 0, default: 0 },
    mobileNumber: { type: String },
    videoKycStatus: { type: String, enum: ["pending", "completed", "failed"], default: "pending" },
    lastLocation: { lat: Number, lng: Number },
    isOnline: { type: Boolean, default: false },
  }, { timestamps: true });

  const User = mongoose.models.User || mongoose.model("User", userSchema);

  try {
    let dbuser = await User.findOne({ email: "rishisingal001@gmail.com" });
    if (!dbuser) {
      console.log("User not found, creating...");
      dbuser = await User.create({
        name: "Rishi",
        email: "rishisingal001@gmail.com",
      });
      console.log("User created:", dbuser);
    } else {
      console.log("User found:", dbuser);
    }
  } catch (err) {
    console.error("DB Error:", err);
  }
  process.exit(0);
}
test();

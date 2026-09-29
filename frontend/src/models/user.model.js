import mongoose from "mongoose";
const userSchema = new mongoose.Schema(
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
    },
    role: {
      type: String,
      default: "user",
      enum: ["user", "partner", "admin"],
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    otp: {
      type: String,
    },
    otpExpires: {
      type: Date,
    },
    partnerOnboardingStep: {
      type: Number,
      max: 8,
      min: 0,
      default: 0,
    },
    mobileNumber: {
      type: String,
    },
    videoKycStatus: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    lastLocation: {
      lat: Number,
      lng: Number,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;

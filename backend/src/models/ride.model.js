import mongoose, { Schema } from "mongoose";

const rideSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    partner: { type: Schema.Types.ObjectId, ref: "User" },
    vehicleType: { type: String, required: true },
    pickup: {
      address: { type: String, required: true },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    drop: {
      address: { type: String, required: true },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    fare: { type: Number, required: true },
    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "ongoing",
        "rejected",
        "completed",
        "cancelled",
      ],
      default: "pending",
    },
    driverLocation: {
      lat: { type: Number },
      lng: { type: Number },
    },
    paymentMode: { type: String, enum: ["Cash", "Online"], default: "Cash" },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Completed", "Failed"],
      default: "Pending",
    },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    adminCommission: { type: Number, default: 0 },
    partnerEarnings: { type: Number, default: 0 },
    otp: { type: String },
  },
  { timestamps: true },
);

const Ride = mongoose.models.Ride || mongoose.model("Ride", rideSchema);

export default Ride;

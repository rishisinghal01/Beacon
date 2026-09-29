import { NextResponse } from "next/server";
import connectDb from "@/lib/db";
import Ride from "@/models/ride.model";
import { auth } from "@/auth";
import mongoose from "mongoose";

export async function POST(req) {
  try {
    const session = await auth();
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await req.json();
    const {
      vehicleType,
      partnerId,
      pickup,
      drop,
      fare,
      paymentMode,
      paymentStatus,
      razorpayOrderId,
      razorpayPaymentId,
    } = body;

    if (!vehicleType || !pickup || !drop || !fare) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 },
      );
    }

    await connectDb();

    // Generate a 4-digit OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    let assignedPartner = partnerId;
    if (assignedPartner && !mongoose.Types.ObjectId.isValid(assignedPartner)) {
      assignedPartner = null; // Ignore dummy partner IDs
    }

    // Fix for when admin is logged in (session sharing during demo)
    let finalUserId = session.user.id;
    if (finalUserId === "admin-system" || !mongoose.Types.ObjectId.isValid(finalUserId)) {
      finalUserId = new mongoose.Types.ObjectId().toString(); // Create dummy ID for admin testing
    }

    const newRide = await Ride.create({
      user: finalUserId,
      partner: assignedPartner || null,
      vehicleType,
      pickup,
      drop,
      fare,
      status: "pending",
      paymentMode: paymentMode || "Cash",
      paymentStatus: paymentStatus || "Pending",
      razorpayOrderId: razorpayOrderId || null,
      razorpayPaymentId: razorpayPaymentId || null,
      otp,
    });

    return NextResponse.json({ success: true, data: newRide }, { status: 201 });
  } catch (error) {
    console.error("Error requesting ride:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Server error" },
      { status: 500 },
    );
  }
}

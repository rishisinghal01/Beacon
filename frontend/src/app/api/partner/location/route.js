import { NextResponse } from "next/server";
import connectDb from "@/lib/db";
import User from "@/models/user.model";
import { auth } from "@/auth";

export async function POST(req) {
  try {
    const session = await auth();
    if (!session || !session.user || session.user.role !== "partner") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { lat, lng, isOnline } = body;

    await connectDb();

    const updateData = { isOnline };
    if (lat && lng) {
      updateData.lastLocation = { lat, lng };
    }

    await User.findByIdAndUpdate(session.user.id, updateData);

    return NextResponse.json({ success: true, message: "Location updated" });
  } catch (error) {
    console.error("Location update error:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}

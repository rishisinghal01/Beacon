import { NextResponse } from "next/server";
import connectDb from "@/lib/db";
import Vehicle from "@/models/vehicle.model";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const vehicleType = searchParams.get("vehicleType");

    if (!vehicleType) {
      return NextResponse.json(
        { success: false, message: "Vehicle type is required" },
        { status: 400 },
      );
    }

    await connectDb();

    const pickupLat = parseFloat(searchParams.get("lat"));
    const pickupLng = parseFloat(searchParams.get("lng"));

    // Find all vehicles of the requested type
    const vehicles = await Vehicle.find({ type: vehicleType }).populate(
      "owner",
      "name _id role partnerOnboardingStep isOnline lastLocation",
    );

    // Haversine formula to calculate distance in km
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371;
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    // Filter and map to the required response structure
    const availablePartners = vehicles
      .filter((v) => {
        if (!v.owner || v.owner.role !== "partner" || v.owner.partnerOnboardingStep < 8) return false;
        
        // Geospatial Check (Option 2 implementation)
        if (!v.owner.isOnline || !v.owner.lastLocation) return false;
        if (!pickupLat || !pickupLng) return true; // fallback if no coords provided

        const distance = calculateDistance(
          pickupLat, pickupLng,
          v.owner.lastLocation.lat, v.owner.lastLocation.lng
        );

        if (distance > 15) return false;
        
        return true;
      })
      .map((v) => ({
        _id: v.owner._id,
        name: v.owner.name,
        vehicle: {
          vehicleName: v.vehicleModel,
          vehicleNumber: v.number,
        },
      }));

    if (availablePartners.length === 0) {
      return NextResponse.json({
        success: true,
        data: [],
      });
    }

    return NextResponse.json({ success: true, data: availablePartners });
  } catch (error) {
    console.error("Error fetching available rides:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 },
    );
  }
}

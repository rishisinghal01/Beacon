import express from "express";
import { evaluateFlag } from "../services/evaluation.service.js";
import Ride from "../models/ride.model.js";
import Vehicle from "../models/vehicle.model.js";

const router = express.Router();

// Mock User ID for demo
const DEMO_USER_ID = "6abbde0065cf9ab2405f450a"; 

router.post("/rides/request", async (req, res) => {
  try {
    const { pickup, dropoff, vehicleType } = req.body;
    
    // DEMONSTRATION OF BEACON IMPLEMENTATION IN AN APPLICATION
    // We check the feature flag for the current user
    const aiMatchmakingContext = {
      userId: req.user?.id || DEMO_USER_ID,
      environment: "production"
    };

    const isAiMatchmakingEnabled = await evaluateFlag(
      "ai-matchmaking", 
      aiMatchmakingContext
    );

    let matchStrategy = "standard-proximity";
    let estimatedTime = "15 mins";

    if (isAiMatchmakingEnabled) {
      matchStrategy = "ai-predictive-routing";
      estimatedTime = "5 mins"; // AI finds closer partners faster
    }

    // Example logic using the flag
    const newRide = await Ride.create({
      userId: aiMatchmakingContext.userId,
      pickupLocation: pickup || "Default Pickup",
      dropoffLocation: dropoff || "Default Dropoff",
      status: "pending",
      vehicleType: vehicleType || "auto",
      matchStrategyUsed: matchStrategy // saved to DB to prove it worked
    });

    res.status(201).json({
      success: true,
      message: "Ride requested successfully",
      data: {
        rideId: newRide._id,
        matchStrategy,
        estimatedTime,
        aiEnabled: isAiMatchmakingEnabled
      }
    });

  } catch (err) {
    console.error("Drivio Ride Request Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/vehicles/pricing", async (req, res) => {
    try {
      // Another feature flag demo: Surge Pricing
      const surgeContext = {
        userId: req.user?.id || DEMO_USER_ID,
        environment: "production"
      };
      const surgeEnabled = await evaluateFlag("surge-pricing", surgeContext);
      
      let multiplier = surgeEnabled ? 1.5 : 1.0;
      
      const prices = {
        bike: 50 * multiplier,
        auto: 80 * multiplier,
        car: 150 * multiplier
      };
  
      res.status(200).json({
        success: true,
        prices,
        surgeActive: surgeEnabled
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
});

export default router;

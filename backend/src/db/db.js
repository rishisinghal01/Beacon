import mongoose from "mongoose";
import dotenv from "dotenv";
import config from "../config/config.js";

async function connectDB() {
 
  try {
    await mongoose.connect(config.mongoURI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error);
   ;
  }
}

export default connectDB;
import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./src/models/user.model.js";
import Project from "./src/models/project.model.js";
import Environment from "./src/models/environment.model.js";

dotenv.config();

async function seed() {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/beacon");
    
    // Seed User
    let user = await User.findOne({ email: "demo@flagforge.com" });
    if (!user) {
        user = await User.create({
            username: "demouser",
            name: "Demo User",
            email: "demo@flagforge.com",
            password: "password123" // In a real app this is hashed, but for seed it's ok
        });
    }

    // Seed Project
    let project = await Project.findOne({ key: "default-project" });
    if (!project) {
        project = await Project.create({
            name: "Default Project",
            key: "default-project",
            owner: user._id,
            members: [{ userId: user._id, role: "OWNER" }]
        });
    }

    // Seed Environment
    let env = await Environment.findOne({ projectId: project._id, key: "production" });
    if (!env) {
        env = await Environment.create({
            projectId: project._id,
            name: "Production",
            key: "production",
            sdkKeys: ["demo-sdk-key-123"]
        });
    }

    console.log("Seed complete:");
    console.log(`USER_ID=${user._id}`);
    console.log(`PROJECT_ID=${project._id}`);
    
    process.exit(0);
}

seed();

import Environment from "../models/environment.model.js";
import crypto from "crypto";

export const createEnvironment = async (req, res) => {
  try {
    const { projectId, name, key } = req.body;
    
    // Generate a default SDK key for this environment
    const sdkKey = `env_${key}_${crypto.randomBytes(16).toString("hex")}`;
    
    const environment = await Environment.create({
      projectId,
      name,
      key,
      sdkKeys: [sdkKey]
    });
    res.status(201).json(environment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getEnvironments = async (req, res) => {
  try {
    const { projectId } = req.query;
    if (!projectId) return res.status(400).json({ error: "projectId query param is required" });
    
    const environments = await Environment.find({ projectId }).sort({ createdAt: 1 });
    res.status(200).json(environments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getEnvironmentById = async (req, res) => {
  try {
    const environment = await Environment.findById(req.params.id);
    if (!environment) return res.status(404).json({ error: "Environment not found" });
    res.status(200).json(environment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateEnvironment = async (req, res) => {
  try {
    const { name } = req.body;
    const environment = await Environment.findByIdAndUpdate(
      req.params.id,
      { name },
      { new: true, runValidators: true }
    );
    if (!environment) return res.status(404).json({ error: "Environment not found" });
    res.status(200).json(environment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteEnvironment = async (req, res) => {
  try {
    const environment = await Environment.findByIdAndDelete(req.params.id);
    if (!environment) return res.status(404).json({ error: "Environment not found" });
    res.status(200).json({ message: "Environment deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

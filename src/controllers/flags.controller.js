import Flag from "../models/flag.model.js";
import { evaluateFlag } from "../services/evaluation.service.js";

export const createFlag = async (req, res) => {
  try {
    const { projectId, key, name, description, environments } = req.body;
    const flag = await Flag.create({
      projectId,
      key,
      name,
      description,
      environments,
      createdBy: req.userId
    });
    res.status(201).json(flag);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getFlags = async (req, res) => {
  try {
    // If a projectId is provided in query, filter by it
    const filter = req.query.projectId ? { projectId: req.query.projectId } : {};
    const flags = await Flag.find(filter).sort({ createdAt: -1 });
    res.status(200).json(flags);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateFlag = async (req, res) => {
  try {
    const { key, name, description, environments } = req.body;
    const flag = await Flag.findByIdAndUpdate(
      req.params.id, 
      { key, name, description, environments }, 
      { new: true, runValidators: true }
    );
    res.status(200).json(flag);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteFlag = async (req, res) => {
  try {
    await Flag.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Evaluate flags for a user context
export const evaluateFlags = async (req, res) => {
  try {
    // Usually passed as POST body for complex context, supporting query for backwards compatibility
    const contextStr = req.query.context || req.body.context;
    let context = {};
    if (contextStr && typeof contextStr === "string") {
      context = JSON.parse(contextStr);
    } else if (contextStr && typeof contextStr === "object") {
      context = contextStr;
    } else if (req.query.userId) {
      context = { key: req.query.userId }; // Backwards compatibility
    }

    if (!context.key) return res.status(400).json({ error: "context.key (or userId) is required" });
    
    const environmentKey = req.query.environment || req.body.environment || "production";
    // We should filter by projectId as well in a real SDK request
    const projectId = req.query.projectId || req.body.projectId;
    const filter = projectId ? { projectId } : {};
    
    const flags = await Flag.find(filter);
    const evaluated = {};
    
    for (const flag of flags) {
      evaluated[flag.key] = await evaluateFlag(flag, context, environmentKey);
    }
    
    res.status(200).json(evaluated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

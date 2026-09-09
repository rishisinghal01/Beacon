import Flag from "../models/flag.model.js";
import { getHashPercentage } from "../utils/hash.js";

export const createFlag = async (req, res) => {
  try {
    const { name, description, isEnabled, rolloutPercentage } = req.body;
    const flag = await Flag.create({
      name,
      description,
      isEnabled,
      rolloutPercentage
    });
    res.status(201).json(flag);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getFlags = async (req, res) => {
  try {
    const flags = await Flag.find().sort({ createdAt: -1 });
    res.status(200).json(flags);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateFlag = async (req, res) => {
  try {
    const { name, description, isEnabled, rolloutPercentage } = req.body;
    const flag = await Flag.findByIdAndUpdate(
      req.params.id, 
      { name, description, isEnabled, rolloutPercentage }, 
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

// Evaluate flags for a user
export const evaluateFlags = async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: "userId query param required" });
    
    const flags = await Flag.find();
    const evaluated = {};
    
    flags.forEach(flag => {
      if (!flag.isEnabled) {
        evaluated[flag.name] = false;
      } else {
        const hashVal = getHashPercentage(`${flag.name}-${userId}`);
        evaluated[flag.name] = hashVal < flag.rolloutPercentage;
      }
    });
    
    res.status(200).json(evaluated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

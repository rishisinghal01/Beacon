import Segment from "../models/segment.model.js";

export const createSegment = async (req, res) => {
  try {
    const { projectId, name, key, description, rules } = req.body;
    const segment = await Segment.create({
      projectId,
      name,
      key,
      description,
      rules
    });
    res.status(201).json(segment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getSegments = async (req, res) => {
  try {
    const { projectId } = req.query;
    if (!projectId) return res.status(400).json({ error: "projectId query param is required" });
    
    const segments = await Segment.find({ projectId }).sort({ createdAt: -1 });
    res.status(200).json(segments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getSegmentById = async (req, res) => {
  try {
    const segment = await Segment.findById(req.params.id);
    if (!segment) return res.status(404).json({ error: "Segment not found" });
    res.status(200).json(segment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateSegment = async (req, res) => {
  try {
    const { name, description, rules } = req.body;
    const segment = await Segment.findByIdAndUpdate(
      req.params.id,
      { name, description, rules },
      { new: true, runValidators: true }
    );
    if (!segment) return res.status(404).json({ error: "Segment not found" });
    res.status(200).json(segment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteSegment = async (req, res) => {
  try {
    const segment = await Segment.findByIdAndDelete(req.params.id);
    if (!segment) return res.status(404).json({ error: "Segment not found" });
    res.status(200).json({ message: "Segment deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

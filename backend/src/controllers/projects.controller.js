import Project from "../models/project.model.js";

export const createProject = async (req, res) => {
  try {
    const { name, key } = req.body;
    const project = await Project.create({
      name,
      key,
      owner: req.userId,
      members: [{ userId: req.userId, role: "OWNER" }]
    });
    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getProjects = async (req, res) => {
  try {
    // Return projects where user is owner or member
    const projects = await Project.find({
      $or: [
        { owner: req.userId },
        { "members.userId": req.userId }
      ]
    }).sort({ createdAt: -1 });
    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.status(200).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { name } = req.body; // usually only name is editable, key is fixed
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId }, // Only owner can update for now
      { name },
      { new: true, runValidators: true }
    );
    if (!project) return res.status(404).json({ error: "Project not found or unauthorized" });
    res.status(200).json(project);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!project) return res.status(404).json({ error: "Project not found or unauthorized" });
    res.status(200).json({ message: "Project deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

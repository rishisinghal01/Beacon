import Flag from "../models/flag.model.js";
import AuditLog from "../models/audit.model.js";
import { evaluateFlag } from "../services/evaluation.service.js";
import { publishFlagUpdate } from "../services/pubsub.service.js";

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

    await AuditLog.create({
      action: 'CREATE_FLAG',
      flagId: flag._id,
      userId: req.userId,
      changes: { new: flag },
      ipAddress: req.ip
    });

    res.status(201).json(flag);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getFlags = async (req, res) => {
  try {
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
    
    const oldFlag = await Flag.findById(req.params.id);
    if (!oldFlag) return res.status(404).json({ error: "Flag not found" });

    const flag = await Flag.findByIdAndUpdate(
      req.params.id, 
      { key, name, description, environments }, 
      { new: true, runValidators: true }
    );

    await AuditLog.create({
      action: 'UPDATE_FLAG',
      flagId: flag._id,
      userId: req.userId,
      changes: { old: oldFlag, new: flag },
      ipAddress: req.ip
    });

    // Notify all SDKs via SSE that this flag changed
    await publishFlagUpdate(flag.projectId, 'all', flag.key);

    res.status(200).json(flag);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteFlag = async (req, res) => {
  try {
    const flag = await Flag.findByIdAndDelete(req.params.id);
    if (!flag) return res.status(404).json({ error: "Flag not found" });

    await AuditLog.create({
      action: 'DELETE_FLAG',
      flagId: req.params.id,
      userId: req.userId,
      changes: { old: flag },
      ipAddress: req.ip
    });

    // Notify clients of deletion
    await publishFlagUpdate(flag.projectId, 'all', flag.key);

    res.status(200).json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const evaluateFlags = async (req, res) => {
  try {
    const contextStr = req.query.context || req.body?.context;
    let context = {};
    if (contextStr && typeof contextStr === "string") {
      context = JSON.parse(contextStr);
    } else if (contextStr && typeof contextStr === "object") {
      context = contextStr;
    } else if (req.query.userId) {
      context = { key: req.query.userId }; // Backwards compatibility
    }

    if (!context.key) return res.status(400).json({ error: "context.key (or userId) is required" });
    
    const environmentKey = req.query.environment || req.body?.environment || "production";
    const projectId = req.query.projectId || req.body?.projectId;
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

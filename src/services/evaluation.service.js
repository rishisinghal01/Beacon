import Segment from "../models/segment.model.js";
import { getHashPercentage } from "../utils/hash.js";

/**
 * Evaluates a single rule (either attribute-based or segment-based)
 */
const evaluateRule = async (rule, context) => {
  if (rule.segmentId) {
    const segment = await Segment.findById(rule.segmentId);
    if (!segment) return false;

    // A user must match ALL rules in a segment to be considered IN the segment
    for (const segRule of segment.rules) {
      if (!evaluateCondition(segRule, context)) {
        return false;
      }
    }
    return true;
  } else if (rule.attribute) {
    return evaluateCondition(rule, context);
  }
  
  return false;
};

/**
 * Evaluates a single condition based on operator
 */
const evaluateCondition = (condition, context) => {
  const { attribute, operator, value } = condition;
  const contextValue = context[attribute];

  if (contextValue === undefined) return false;

  switch (operator) {
    case "equals":
      return String(contextValue) === String(value);
    case "contains":
      return String(contextValue).includes(String(value));
    case "in":
      if (Array.isArray(value)) {
        return value.includes(contextValue);
      }
      return false;
    default:
      return false;
  }
};

/**
 * Core evaluation engine to determine a flag's state for a given context.
 * Precedence:
 * 1. Global Enable/Disable
 * 2. Explicit targets
 * 3. Targeting Rules (Segments / Attributes)
 * 4. Percentage Rollout
 * 5. Default Value
 */
export const evaluateFlag = async (flag, context, environmentKey) => {
  if (!flag || !flag.environments) return false;

  const envConfig = flag.environments.get(environmentKey);
  if (!envConfig) return false; // Fallback

  // 1. Is flag enabled globally for this environment?
  if (!envConfig.enabled) {
    return false;
  }

  // 2. Explicit user target?
  if (context.key && envConfig.explicitTargets && envConfig.explicitTargets.has(context.key)) {
    return envConfig.explicitTargets.get(context.key);
  }

  // 3. Segment / attribute rules match?
  if (envConfig.rules && envConfig.rules.length > 0) {
    for (const rule of envConfig.rules) {
      const isMatch = await evaluateRule(rule, context);
      if (isMatch) {
        return rule.action;
      }
    }
  }

  // 4. Percentage rollout configured?
  if (envConfig.rolloutPercentage > 0 && context.key) {
    // Generate a unique deterministic hash key
    const hashKey = `${flag.projectId}:${environmentKey}:${flag.key}:${context.key}`;
    // getHashPercentage returns 0-9999
    const hashVal = getHashPercentage(hashKey, 10000);
    // threshold logic: rollout of 25.50% means 2550
    const threshold = envConfig.rolloutPercentage * 100;
    
    return hashVal < threshold;
  }

  // 5. Default variation
  return envConfig.defaultValue || false;
};

import Segment from "../models/segment.model.js";
import { getHashPercentage } from "../utils/hash.js";

/**
 * Evaluates a single rule (either attribute-based or segment-based)
 */
const evaluateRule = async (rule, context) => {
  if (rule.segmentId) {
    const segment = await Segment.findById(rule.segmentId);
    if (!segment) return false;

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
  if (!flag) return false;

  // Backwards compatibility for legacy flags without environments
  if (!flag.environments || flag.environments.size === 0) {
    return flag.isEnabled || false;
  }

  const envConfig = flag.environments.get(environmentKey);
  if (!envConfig) {
    return flag.isEnabled || false; // Fallback
  }

  if (!envConfig.enabled) {
    return false;
  }

  if (context.key && envConfig.explicitTargets && envConfig.explicitTargets.has(context.key)) {
    return envConfig.explicitTargets.get(context.key);
  }

  if (envConfig.rules && envConfig.rules.length > 0) {
    for (const rule of envConfig.rules) {
      const isMatch = await evaluateRule(rule, context);
      if (isMatch) {
        return rule.action;
      }
    }
  }

  if (envConfig.rolloutPercentage > 0 && context.key) {
    const hashKey = `${flag.projectId}:${environmentKey}:${flag.key}:${context.key}`;
    const hashVal = getHashPercentage(hashKey, 10000);
    const threshold = envConfig.rolloutPercentage * 100;
    
    return hashVal < threshold;
  }

  // If enabled is true, but no rollout or rules were specified/matched, 
  // treat it as a global ON switch (100% rollout)
  return true;
};

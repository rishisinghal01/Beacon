import crypto from "crypto";

// Returns a deterministic number between 0 and 99 based on string input
export const getHashPercentage = (key) => {
  const hash = crypto.createHash("md5").update(key).digest("hex");
  // take first 8 characters and parse as hex
  const intVal = parseInt(hash.substring(0, 8), 16);
  return intVal % 100;
};

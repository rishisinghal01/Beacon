import crypto from "crypto";

// Returns a deterministic number based on string input and modulo
export const getHashPercentage = (key, modulo = 100) => {
  const hash = crypto.createHash("md5").update(key).digest("hex");
  // take first 8 characters and parse as hex
  const intVal = parseInt(hash.substring(0, 8), 16);
  return intVal % modulo;
};

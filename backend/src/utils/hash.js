import crypto from "crypto";

export const getHashPercentage = (key, modulo = 100) => {
  const hash = crypto.createHash("md5").update(key).digest("hex");
  const intVal = parseInt(hash.substring(0, 8), 16);
  return intVal % modulo;
};

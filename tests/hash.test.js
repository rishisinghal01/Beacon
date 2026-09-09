import { describe, it, expect } from "vitest";
import { getHashPercentage } from "../src/utils/hash.js";

describe("Hash Logic", () => {
  it("should return a deterministic value for the same input", () => {
    const key1 = "project1:production:new-checkout:user-123";
    const val1 = getHashPercentage(key1, 10000);
    const val2 = getHashPercentage(key1, 10000);
    
    expect(val1).toBe(val2);
  });

  it("should return different values for different users", () => {
    const val1 = getHashPercentage("proj:prod:flag:userA", 10000);
    const val2 = getHashPercentage("proj:prod:flag:userB", 10000);
    
    expect(val1).not.toBe(val2);
  });

  it("should stay within the modulo boundary", () => {
    const val = getHashPercentage("test-key", 100);
    expect(val).toBeGreaterThanOrEqual(0);
    expect(val).toBeLessThan(100);
    
    const valLarge = getHashPercentage("test-key-2", 10000);
    expect(valLarge).toBeGreaterThanOrEqual(0);
    expect(valLarge).toBeLessThan(10000);
  });
});

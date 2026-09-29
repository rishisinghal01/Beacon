"use client";
import React, { createContext, useContext, useEffect, useState } from "react";

const FlagContext = createContext({
  flags: {},
  loading: true,
  isFlagEnabled: () => false,
});

export const useFlags = () => useContext(FlagContext);

export const FlagProvider = ({ children }) => {
  const [flags, setFlags] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Initial Fetch of all flags
    const fetchFlags = async () => {
      try {
        const contextParam = encodeURIComponent(JSON.stringify({ key: "system" }));
        const res = await fetch(`http://localhost:3000/api/flags/evaluate?environment=production&context=${contextParam}`);
        const data = await res.json();
        
        if (data && !data.error) {
          setFlags(data);
        }
      } catch (err) {
        console.error("Failed to fetch initial flags:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFlags();

    // 2. Connect to SSE for Real-time Updates (The "Wow" Factor!)
    const eventSource = new EventSource("http://localhost:3000/api/sdk/stream");

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.flagKey) {
          console.log(`🚀 FLAG UPDATE RECEIVED for: ${data.flagKey}. Fetching latest states...`);
          fetchFlags();
        }
      } catch (e) {
        // Handle non-JSON messages (like the connection success message)
      }
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const isFlagEnabled = (flagKey) => {
    return !!flags[flagKey];
  };

  return (
    <FlagContext.Provider value={{ flags, loading, isFlagEnabled }}>
      {children}
    </FlagContext.Provider>
  );
};

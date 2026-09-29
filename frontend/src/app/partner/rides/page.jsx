"use client";
import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import axios from "axios";
import { MapPin, Navigation, Power } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSocket } from "@/components/SocketProvider";
import Sidebar from "@/components/Sidebar";
import { useFlags } from "@/components/FlagProvider";

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

export default function PartnerDashboard() {
  const [requests, setRequests] = useState([]);
  const [isLive, setIsLive] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const router = useRouter();
  const { socket } = useSocket();
  const { isFlagEnabled } = useFlags();
  const isDarkUi = isFlagEnabled("new-partner-ui");

  // Get Partner's current GPS location on mount
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => console.error("Geolocation error:", error),
        { enableHighAccuracy: true },
      );
    }
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await axios.get(`/api/partner/rides?t=${Date.now()}`);
      if (res.data.success) {
        setRequests(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch ride requests", error);
    }
  };

  useEffect(() => {
    if (isLive) {
      fetchRequests();
      if (socket) {
        // When a new ride is requested globally, fetch the updated list
        socket.on("newRideRequest", fetchRequests);
        return () => {
          socket.off("newRideRequest", fetchRequests);
        };
      }
    }
  }, [isLive, socket]);

  // Update real-time location to the backend
  useEffect(() => {
    const updateLocation = async () => {
      try {
        if (isLive) {
          const lat = currentLocation ? currentLocation.lat : 28.6139; // Default Delhi if missing
          const lng = currentLocation ? currentLocation.lng : 77.2090;

          await axios.post("/api/partner/location", {
            lat,
            lng,
            isOnline: true,
          });
        } else {
          await axios.post("/api/partner/location", {
            isOnline: false,
          });
        }
      } catch (err) {
        console.error("Failed to update location to DB", err);
      }
    };
    updateLocation();
  }, [isLive, currentLocation]);

  const handleResponse = async (rideId, status) => {
    try {
      const res = await axios.post(`/api/rides/${rideId}/status`, { status });
      if (res.data.success) {
        if (status === "accepted") {
          if (socket) socket.emit("rideStatusUpdated", { rideId, status });
          router.push(`/partner/ride/${rideId}`);
        } else {
          setRequests((prev) => prev.filter((r) => r._id !== rideId));
        }
      }
    } catch (error) {
      console.error(`Failed to ${status} ride`, error);
      alert("Action failed, please try again.");
    }
  };

  const activeRequest = requests.length > 0 ? requests[0] : null;

  return (
    <div className="h-screen w-full md:max-w-md md:mx-auto md:border-x md:shadow-2xl relative bg-gray-100 flex flex-col overflow-hidden font-sans">
      <Sidebar role="partner" />

      {/* MAP BACKGROUND */}
      <div className="absolute inset-0 z-0">
        <Map
          pickupLat={
            activeRequest ? activeRequest.pickup.lat : currentLocation?.lat
          }
          pickupLng={
            activeRequest ? activeRequest.pickup.lng : currentLocation?.lng
          }
          dropLat={activeRequest?.drop?.lat}
          dropLng={activeRequest?.drop?.lng}
          partnerLat={currentLocation?.lat}
          partnerLng={currentLocation?.lng}
          onMapClick={(latlng) => {
            setCurrentLocation({ lat: latlng.lat, lng: latlng.lng });
            alert("Demo Location Set! Go Online to receive rides here.");
          }}
        />
      </div>

      {/* TOP STATUS BAR */}
      <div className="absolute top-0 w-full z-10 flex justify-center p-6">
        <div
          className={`px-6 py-3 rounded-full shadow-lg font-bold text-sm tracking-widest uppercase transition-all duration-300 flex items-center gap-2
            ${isLive ? "bg-green-500 text-white" : "bg-white text-gray-400"}`}
        >
          <div
            className={`w-2 h-2 rounded-full ${isLive ? "bg-white animate-pulse" : "bg-gray-300"}`}
          ></div>
          {isLive ? "Online" : "Offline"}
        </div>
      </div>

      {/* BOTTOM SHEET CONTROLS */}
      <div className={`absolute bottom-0 w-full rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-6 z-[1000] transition-all duration-500 ${isDarkUi ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
        <div className={`w-12 h-1 rounded-full mx-auto mb-6 ${isDarkUi ? 'bg-gray-700' : 'bg-gray-200'}`}></div>

        {!isLive ? (
          <div className="flex flex-col items-center pb-6">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 ${isDarkUi ? 'bg-gray-800' : 'bg-gray-50'}`}>
              <Power size={32} className={isDarkUi ? 'text-gray-500' : 'text-gray-300'} />
            </div>
            <h2 className="text-2xl font-bold mb-2">
              You are offline
            </h2>
            <p className={`text-sm mb-8 ${isDarkUi ? 'text-gray-400' : 'text-gray-500'}`}>
              Go online to start receiving ride requests
            </p>
            <button
              onClick={() => setIsLive(true)}
              className={`w-full py-4 rounded-xl font-bold text-lg transition shadow-lg ${isDarkUi ? 'bg-white text-black hover:bg-gray-200' : 'bg-black text-white hover:bg-gray-800'}`}
            >
              GO LIVE
            </button>
          </div>
        ) : !activeRequest ? (
          <div className="flex flex-col items-center pb-6">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 relative ${isDarkUi ? 'bg-green-900/30' : 'bg-green-50'}`}>
              <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-20"></div>
              <Navigation size={32} className="text-green-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">
              Finding Riders...
            </h2>
            <p className={`text-sm mb-8 ${isDarkUi ? 'text-gray-400' : 'text-gray-500'}`}>
              Stay in active areas to get more requests
            </p>
            <button
              onClick={() => setIsLive(false)}
              className={`w-full py-4 rounded-xl font-bold text-lg transition ${isDarkUi ? 'bg-gray-800 text-red-400 hover:bg-gray-700' : 'bg-gray-100 text-red-500 hover:bg-gray-200'}`}
            >
              GO OFFLINE
            </button>
          </div>
        ) : (
          <div className="pb-4 animate-in slide-in-from-bottom-4">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-[10px] font-bold text-green-500 uppercase tracking-widest mb-1">
                  New Request
                </p>
                <h2 className="text-2xl font-bold">
                  ₹ {activeRequest.fare}
                </h2>
              </div>
              <div className="text-right">
                <p className={`text-sm font-bold ${isDarkUi ? 'text-gray-200' : 'text-gray-700'}`}>
                  {Math.round(activeRequest.fare / 15)} km
                </p>
                <p className={`text-[10px] font-bold uppercase ${isDarkUi ? 'text-gray-500' : 'text-gray-400'}`}>
                  Est. Distance
                </p>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div className={`flex items-start gap-3 p-3 rounded-xl border ${isDarkUi ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
                <MapPin size={18} className={`mt-0.5 shrink-0 ${isDarkUi ? 'text-gray-300' : 'text-black'}`} />
                <div>
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkUi ? 'text-gray-500' : 'text-gray-400'}`}>
                    Pickup
                  </p>
                  <p className="text-sm font-medium mt-1 line-clamp-1">
                    {activeRequest.pickup.address}
                  </p>
                </div>
              </div>
              <div className={`flex items-start gap-3 p-3 rounded-xl border ${isDarkUi ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
                <Navigation size={18} className={`mt-0.5 shrink-0 ${isDarkUi ? 'text-gray-300' : 'text-black'}`} />
                <div>
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkUi ? 'text-gray-500' : 'text-gray-400'}`}>
                    Drop
                  </p>
                  <p className="text-sm font-medium mt-1 line-clamp-1">
                    {activeRequest.drop.address}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleResponse(activeRequest._id, "rejected")}
                className={`flex-1 py-4 rounded-xl font-bold transition ${isDarkUi ? 'text-gray-300 bg-gray-800 hover:bg-gray-700' : 'text-gray-700 bg-gray-100 hover:bg-gray-200'}`}
              >
                Reject
              </button>
              <button
                onClick={() => handleResponse(activeRequest._id, "accepted")}
                className={`flex-[2] py-4 rounded-xl font-bold transition shadow-lg relative overflow-hidden ${isDarkUi ? 'text-black bg-white hover:bg-gray-200' : 'text-white bg-black hover:bg-gray-800'}`}
              >
                <div className={`absolute inset-0 opacity-20 w-12 animate-[slide_1.5s_infinite_ease-in-out] -skew-x-12 ${isDarkUi ? 'bg-black' : 'bg-white'}`}></div>
                Accept Ride
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, ShieldAlert, Power, Users, Search, Plus, Trash2, Activity, Zap, CheckCircle2, ArrowLeft } from 'lucide-react';

import { useSelector } from 'react-redux';

import { useSession } from 'next-auth/react';

const API_URL = 'http://localhost:3000/api/flags';

export default function Dashboard() {
  const { userData } = useSelector((state) => state.user);
  const { data: session } = useSession();
  const [flags, setFlags] = useState([]);
  const [newFlagName, setNewFlagName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFlags();
  }, []);

  const fetchFlags = async () => {
    try {
      const res = await axios.get(API_URL);
      setFlags(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching flags', err);
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newFlagName.trim()) return;
    try {
      const payload = {
        projectId: "6abbde0065cf9ab2405f450b", // Hardcoded seed project for demo
        key: newFlagName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: newFlagName,
        description: "New feature flag created by user.",
        environments: {
          production: { enabled: false, rolloutPercentage: 0 }
        }
      };
      await axios.post(API_URL, payload);
      setNewFlagName('');
      fetchFlags();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggle = async (id, currentFlag) => {
    try {
      const prodEnv = currentFlag.environments?.production || { enabled: false, rolloutPercentage: 0 };
      const newEnabled = !prodEnv.enabled;
      
      const payload = {
        ...currentFlag,
        environments: {
          ...currentFlag.environments,
          production: { ...prodEnv, enabled: newEnabled }
        }
      };
      
      setFlags(flags.map(f => f._id === id ? payload : f));
      await axios.put(`${API_URL}/${id}`, payload);
    } catch (err) {
      console.error(err);
      fetchFlags();
    }
  };

  const handleRolloutChange = async (id, currentFlag, rolloutPercentage) => {
    try {
      const prodEnv = currentFlag.environments?.production || { enabled: false, rolloutPercentage: 0 };
      
      const payload = {
        ...currentFlag,
        environments: {
          ...currentFlag.environments,
          production: { ...prodEnv, rolloutPercentage: Number(rolloutPercentage) }
        }
      };

      setFlags(flags.map(f => f._id === id ? payload : f));
      await axios.put(`${API_URL}/${id}`, payload);
    } catch (err) {
      console.error(err);
      fetchFlags();
    }
  };

  const handleDelete = async (id) => {
    try {
      setFlags(flags.filter(f => f._id !== id));
      await axios.delete(`${API_URL}/${id}`);
    } catch (err) {
      console.error(err);
      fetchFlags();
    }
  };

  const filteredFlags = flags.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const activeFlagsCount = flags.filter(f => f.environments?.production?.enabled).length;

  const isAdmin = (userData && userData.role === 'admin') || (session && session?.user?.role === 'admin');

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-slate-200">
          <ShieldAlert size={64} className="mx-auto text-red-500 mb-6" />
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Access Denied</h2>
          <p className="text-slate-500 mt-3 font-medium">Only administrators can access the Beacon Dashboard.</p>
          <p className="text-sm text-slate-400 mt-2">Please login with an admin account.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex overflow-hidden">
      
      {/* Sidebar - Clean, Professional White Theme */}
      <aside className="w-72 border-r border-slate-200 bg-white hidden md:flex flex-col shadow-[1px_0_10px_rgba(0,0,0,0.02)] z-10">
        <div className="p-8 border-b border-slate-100">
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-600/20">
              <ShieldAlert size={20} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
              FlagForge
            </h1>
          </motion.div>
        </div>

        <div className="px-4 py-8 flex-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-4 px-4">Workspace</div>
          <nav className="space-y-1.5">
            <a href="#" className="flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-xl font-semibold transition-all">
              <Settings size={18} />
              <span>Flags Dashboard</span>
            </a>
            <a href="/admin" className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-xl font-semibold transition-all mt-4 border border-transparent hover:border-slate-200">
              <ArrowLeft size={18} />
              <span>Back to Drivio Admin</span>
            </a>
          </nav>
        </div>

        <div className="p-6 border-t border-slate-100">
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
            <div className="flex items-center gap-3 mb-1">
              <CheckCircle2 size={18} className="text-emerald-500" />
              <h4 className="font-semibold text-slate-800 text-sm">System Healthy</h4>
            </div>
            <p className="text-xs text-slate-500 pl-7">Connected to MongoDB</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto bg-[#fafcff]">
        <header className="px-8 md:px-12 pt-12 pb-8 max-w-6xl w-full mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">Feature Flags</h2>
            <p className="text-slate-500 text-sm flex items-center gap-2 font-medium">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              {activeFlagsCount} flags currently active in production
            </p>
          </motion.div>

          <motion.form 
            initial={{ opacity: 0, x: 10 }} 
            animate={{ opacity: 1, x: 0 }}
            onSubmit={handleCreate} 
            className="flex items-center gap-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all"
          >
            <div className="pl-3">
              <Plus size={18} className="text-slate-400" />
            </div>
            <input 
              type="text" 
              placeholder="Enter new flag key..." 
              className="bg-transparent text-slate-800 px-2 py-2 w-56 focus:outline-none placeholder:text-slate-400 text-sm font-medium"
              value={newFlagName}
              onChange={(e) => setNewFlagName(e.target.value)}
            />
            <button 
              type="submit" 
              disabled={!newFlagName.trim()}
              className="bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:hover:bg-slate-900 text-white px-5 py-2 rounded-lg font-medium transition-colors text-sm"
            >
              Create
            </button>
          </motion.form>
        </header>

        <div className="px-8 md:px-12 pb-16 max-w-6xl w-full mx-auto flex-1">
          {/* Search bar */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 relative"
          >
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search size={18} className="text-slate-400" />
            </div>
            <input 
              type="text" 
              placeholder="Search flags..." 
              className="w-full bg-white text-slate-800 pl-11 pr-4 py-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all placeholder:text-slate-400 shadow-[0_2px_10px_rgba(0,0,0,0.02)]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </motion.div>

          {/* Flags List */}
          {loading ? (
            <div className="flex justify-center items-center py-32">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-b-transparent border-blue-600"></div>
            </div>
          ) : (
            <div className="grid gap-4">
              <AnimatePresence>
                {filteredFlags.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300"
                  >
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-slate-100">
                      <Settings size={28} className="text-slate-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-700 mb-2">No flags found</h3>
                    <p className="text-slate-500 text-sm">Create a new feature flag to start managing rollouts.</p>
                  </motion.div>
                ) : filteredFlags.map((flag) => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                    key={flag._id} 
                    className="group bg-white rounded-xl border border-slate-200 p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:border-slate-300 transition-all relative overflow-hidden"
                  >
                    {/* Active indicator bar */}
                    <div className={`absolute left-0 top-0 bottom-0 w-1 transition-colors ${flag.environments?.production?.enabled ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                    
                    <div className="flex-1 md:pl-2">
                      <div className="flex items-center gap-3 mb-1.5">
                        <h3 className="text-lg font-bold text-slate-800">{flag.name}</h3>
                        <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold ${flag.environments?.production?.enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {flag.environments?.production?.enabled ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                      <p className="text-slate-500 text-sm font-medium">{flag.description}</p>
                    </div>
                    
                    <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-8 w-full md:w-auto">
                      
                      {/* Rollout slider area */}
                      <div className="flex flex-col w-full md:w-56 bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="flex justify-between items-center mb-3">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                            <Users size={12} className="text-blue-500" />
                            Rollout
                          </label>
                          <span className="text-xs font-bold text-slate-700 bg-white px-2 py-1 rounded-md border border-slate-200 shadow-sm">{flag.environments?.production?.rolloutPercentage || 0}%</span>
                        </div>
                        <div className="relative flex items-center h-4">
                          <input 
                            type="range" 
                            min="0" 
                            max="100" 
                            value={flag.environments?.production?.rolloutPercentage || 0}
                            onChange={(e) => handleRolloutChange(flag._id, flag, e.target.value)}
                            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 hover:accent-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all relative z-10"
                          />
                          {/* Custom track fill (optional, relying on accent color mostly) */}
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex items-center gap-3 md:border-l border-slate-200 md:pl-6 justify-end">
                        <button 
                          onClick={() => handleToggle(flag._id, flag)}
                          className={`relative p-3 rounded-xl transition-all duration-200 flex items-center justify-center ${
                            flag.environments?.production?.enabled 
                              ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200 shadow-sm' 
                              : 'bg-white hover:bg-slate-50 text-slate-400 border border-slate-200 shadow-sm'
                          }`}
                          title={flag.environments?.production?.enabled ? "Disable flag" : "Enable flag"}
                        >
                          <Power size={20} />
                        </button>
                        <button 
                          onClick={() => handleDelete(flag._id)}
                          className="p-3 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-all opacity-0 group-hover:opacity-100"
                          title="Delete flag"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

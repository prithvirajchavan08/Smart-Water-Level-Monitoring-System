import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, Cpu, Cloud, Bell, LogOut, Waves } from 'lucide-react';
import { SidebarTab } from '../types';

interface SidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export default function Sidebar({ activeTab, onTabChange, isMobileOpen, setIsMobileOpen }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard' as SidebarTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'cloud' as SidebarTab, label: 'Cloud Status', icon: Cloud },
    { id: 'alerts' as SidebarTab, label: 'Alerts', icon: Bell },
  ];

  const handleTabClick = (id: SidebarTab) => {
    onTabChange(id);
    setIsMobileOpen(false);
  };

  const currentYear = new Date().getFullYear();

  return (
    <>
      {/* Desktop Sidebar (Left side) */}
      <aside className="hidden lg:flex flex-col w-64 h-screen glass-panel shrink-0 select-none sticky top-0 border-r border-slate-800">
        
        {/* Brand Header */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/15">
            <Waves className="w-5.5 h-5.5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white uppercase leading-none font-display">AquaSense</h1>
            <span className="text-[10px] font-semibold text-cyan-400 font-mono">IoT LEVEL MONITOR</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-2" id="desktop-sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 relative group truncate ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/45'
                }`}
              >
                {/* Active Indicator Background */}
                {isActive && (
                  <motion.div
                    layoutId="active-indicator"
                    className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 border-l-[3px] border-cyan-400 rounded-r-xl"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <Icon className={`w-5 h-5 relative z-10 transition-transform group-hover:scale-105 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Developed by Sarvesha Ingale Sidebar Credential */}
        <div className="p-6 border-t border-slate-800/80 bg-slate-950/20">
          <div className="text-[11px] font-medium text-slate-500 font-sans tracking-wide">
            Designed & Developed by:
          </div>
          <div className="text-xs font-bold text-slate-300 mt-1 font-display">
            Sarvesha Ingale
          </div>
          <div className="text-[9px] font-mono text-cyan-500/80 mt-1">
            v1.1.0 • ESP32 Smart IoT
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar overlay background drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Mobile Drawer (Sliding Menu) */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="lg:hidden fixed inset-y-0 left-0 w-72 z-50 bg-slate-950/95 border-r border-slate-800 flex flex-col"
          >
            {/* Drawer Header */}
            <div className="p-6 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center">
                  <Waves className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xs font-bold text-white uppercase leading-none font-display">AquaSense</h1>
                  <span className="text-[10px] text-cyan-400 font-mono">IoT Monitor</span>
                </div>
              </div>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-850 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Mobile Nav Links */}
            <nav className="flex-1 px-4 py-8 space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabClick(item.id)}
                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-300 relative ${
                      isActive ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    {isActive && (
                      <div className="absolute inset-0 bg-cyan-500/10 border-l-[3px] border-cyan-400 rounded-r-xl" />
                    )}
                    <Icon className={`w-5 h-5 relative z-10 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Mobile Footer Drawer Info */}
            <div className="p-6 border-t border-slate-800 bg-slate-900/10">
              <span className="block text-[10px] text-slate-500 font-mono">DEVELOPED BY</span>
              <span className="block text-xs font-bold text-slate-300 mt-0.5 font-display">Sarvesha Ingale</span>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

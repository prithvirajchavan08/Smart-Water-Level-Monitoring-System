import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Percent, 
  Activity, 
  Clock, 
  Server, 
  Volume2, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  Settings, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles,
  Search,
  ExternalLink
} from 'lucide-react';
import { TelemetryData, TankStatusType } from '../types';
import WaterTank from './WaterTank';

interface DashboardViewProps {
  telemetry: TelemetryData;
  tankStatus: TankStatusType;
  channelId: string;
  setChannelId: (id: string) => void;
  readApiKey: string;
  setReadApiKey: (key: string) => void;
  onRefresh: () => void;
  isFetching: boolean;
  isSimulated: boolean;
  setIsSimulated: (sim: boolean) => void;
  simulationPct: number;
  setSimulationPct: (pct: number) => void;
  relayActive: boolean;
  setRelayActive: (active: boolean) => void;
  addAlert: (type: 'warning' | 'info' | 'success', message: string, floatType: 'low' | 'full' | 'info') => void;
}

export default function DashboardView({
  telemetry,
  tankStatus,
  channelId,
  setChannelId,
  readApiKey,
  setReadApiKey,
  onRefresh,
  isFetching,
  isSimulated,
  setIsSimulated,
  simulationPct,
  setSimulationPct,
  relayActive,
  setRelayActive,
  addAlert,
}: DashboardViewProps) {
  const [localChannelId, setLocalChannelId] = useState(channelId);
  const [localApiKey, setLocalApiKey] = useState(readApiKey);
  const [showConfig, setShowConfig] = useState(false);

  const handleSubmitChannel = (e: React.FormEvent) => {
    e.preventDefault();
    setChannelId(localChannelId.trim());
    setReadApiKey(localApiKey.trim());
    // Give a small delay and trigger refresh of live data
    setTimeout(() => {
      onRefresh();
    }, 100);
  };

  // Determine status card details
  const getStatusCardDetails = () => {
    switch (tankStatus) {
      case 'low':
        return {
          title: 'LOW WATER LEVEL',
          textColor: 'text-rose-400',
          borderColor: 'border-rose-500/35',
          bg: 'bg-rose-500/10',
          desc: 'Primary reservoir running low. Trigger input refill pumps.',
          indicator: 'bg-rose-500',
        };
      case 'full':
        return {
          title: 'TANK FULL',
          textColor: 'text-emerald-400',
          borderColor: 'border-emerald-500/35',
          bg: 'bg-emerald-500/10',
          desc: 'Water level at maximum capacity. Prevent overflow.',
          indicator: 'bg-emerald-500',
        };
      case 'normal':
      default:
        return {
          title: 'NORMAL PRESSURE',
          textColor: 'text-cyan-400',
          borderColor: 'border-cyan-500/35',
          bg: 'bg-cyan-500/10',
          desc: 'Water system operates in stable optimal ranges.',
          indicator: 'bg-cyan-500',
        };
    }
  };

  const statusDetails = getStatusCardDetails();

  return (
    <div className="space-y-6" id="dashboard-view-wrapper">
      
      {/* Top Welcome Title & Connection Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[10px] sm:text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase">
            IOT WATER TELEMETRY PORTAL
          </span>
          <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white font-display mt-0.5">
            Smart Water Level Monitor
          </h2>
        </div>

        {/* Global Action / Connectivity buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Simulation Toggle */}
          <button
            onClick={() => setIsSimulated(!isSimulated)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold font-mono border transition-all duration-300 ${
              isSimulated
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 shadow-md shadow-amber-500/5'
                : 'bg-slate-800/80 border-slate-700/85 text-slate-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isSimulated ? 'MODE: SIMULATOR' : 'MODE: LIVE CLOUD'}</span>
          </button>

          {/* Refresh Action */}
          <button
            onClick={onRefresh}
            disabled={isFetching}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold font-sans tracking-wide bg-slate-800/80 border border-slate-700/85 text-slate-300 hover:text-white hover:bg-slate-700/60 transition-all cursor-pointer ${
              isFetching ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh Feed</span>
          </button>

          {/* Quick Config Button */}
          <button
            onClick={() => setShowConfig(!showConfig)}
            className="w-8.5 h-8.5 rounded-full bg-slate-800/80 border border-slate-700/80 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
            title="Channel settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cloud Channel Configuration Collapse Panel */}
      {showConfig && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl glass-card border border-slate-800 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-display">ThingSpeak API Settings</h3>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-900/60 px-2 py-0.5 rounded-md">Config Portal</span>
          </div>
          <form onSubmit={handleSubmitChannel} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-400">ThingSpeak Channel ID</label>
                <div className="relative">
                  <input
                    type="text"
                    value={localChannelId}
                    onChange={(e) => setLocalChannelId(e.target.value)}
                    placeholder="Enter Channel ID (e.g., 12397)"
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-semibold font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                  <Search className="absolute right-3.5 top-3 w-4 h-4 text-slate-600" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-400">ThingSpeak Read API Key (Locks Private Channels)</label>
                <div className="relative">
                  <input
                    type="text"
                    value={localApiKey}
                    onChange={(e) => setLocalApiKey(e.target.value)}
                    placeholder="Enter Read API Key if Channel is Private"
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-semibold font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                  <Search className="absolute right-3.5 top-3 w-4 h-4 text-slate-600" />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="bg-cyan-600 text-white rounded-xl px-6 py-2.5 text-sm font-bold font-sans hover:bg-cyan-500 transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                Connect Live Channel
              </button>
            </div>
          </form>
          <p className="text-[11px] text-slate-400">
            💡 Connecting to a live channel will fetch real-time NodeMCU/ESP32 water percentage readings dynamically. Connecting with a custom private Channel is fully supported using your Read API Key!
          </p>
        </motion.div>
      )}

      {/* Overflow Severe Alert Message Banner */}
      {telemetry.waterPercentage >= 90 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: [1, 0.85, 1], scale: 1 }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="p-5 rounded-2xl bg-rose-950/75 border-2 border-rose-500 shadow-[0_0_24px_rgba(244,63,94,0.4)] space-y-3 relative overflow-hidden"
          id="overflow-emergency-alert-banner"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-start gap-4">
            <div className="p-3 bg-rose-600 rounded-xl text-white shadow-lg animate-pulse">
              <AlertTriangle className="w-6 h-6" />
            </div>
            
            <div className="space-y-1 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-xs font-black tracking-widest text-white uppercase font-mono bg-rose-600 px-2.5 py-0.5 rounded-md">
                  ⚠️ WATER OVERFLOW WARNING
                </h3>
                <span className="text-rose-400 font-mono text-[11px] font-bold tracking-wider led-blink">
                  CRITICAL HIGH ALARM ACTIVATED
                </span>
              </div>
              
              <h4 className="text-base font-extrabold text-white font-display mt-2">
                Reservoir Exceeding Maximum Allowed Limits: {telemetry.waterPercentage}% Full
              </h4>
              
              <p className="text-xs text-rose-200/90 leading-relaxed max-w-4xl">
                The water level inside the reservoir has breached the critical threshold, holding <strong>{telemetry.waterVolumeLitres.toLocaleString()} Liters</strong>, leaving only {telemetry.sensorDistanceCm} cm separation distance from the HC-SR04 ultrasound sensor. You must immediately shut down your inflow pumps to prevent water spillage, motor damage, or structural hazard!
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Cloud vs Simulation Quick Alert Indicator */}
      {isSimulated && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex items-center justify-between text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-65"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            <span>
              <strong>Simulator Mode is Active:</strong> Play with the level glider below to test the automated blinking threshold alerts, filling wave states, and color indicators instantly!
            </span>
          </div>
          
          <button 
            onClick={() => setIsSimulated(false)}
            className="underline font-bold hover:text-white cursor-pointer px-2 py-1 bg-amber-600/20 rounded-md transition-all whitespace-nowrap"
          >
            Switch to Live Cloud
          </button>
        </div>
      )}

      {/* main grid layouts: Left (telemetries cards & ThingSpeak chart frame), Right (Water tank animation panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns (occupies 2 cols on lg) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Telemetries card grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Live Water Level Percentage Card */}
            <div className="rounded-2xl glass-card p-5 relative overflow-hidden flex flex-col justify-between h-44 group glass-card-hover transition-all duration-300">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase font-mono">Live Water Level</span>
                  <p className="text-3xl font-extrabold text-white font-display mt-1">
                    {telemetry.waterPercentage}%
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                  <Percent className="w-5 h-5" />
                </div>
              </div>

              {/* Graphical mini sparkline background */}
              <div className="h-6 w-full relative">
                <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/10 to-transparent bottom-0" />
                <div className="h-0.5 bg-cyan-400/30 w-full absolute bottom-1 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-cyan-400 transition-all duration-1000" 
                    style={{ width: `${telemetry.waterPercentage}%` }} 
                  />
                </div>
              </div>

              <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 z-10 select-none">
                <span className={`inline-block w-1.5 h-1.5 rounded-full ${isSimulated ? 'bg-amber-400' : 'bg-cyan-400 animate-pulse'}`} />
                <span>
                  {isSimulated ? 'Simulated values active' : 'Live sensor streaming feed'}
                </span>
              </div>
            </div>

            {/* Tank status card */}
            <div className={`rounded-2xl glass-card p-5 border ${statusDetails.borderColor} relative overflow-hidden flex flex-col justify-between h-44 group glass-card-hover transition-all duration-300`}>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase font-mono">Resevoir Status</span>
                  <p className={`text-xl font-black font-display tracking-tight mt-1 ${statusDetails.textColor}`}>
                    {statusDetails.title}
                  </p>
                </div>
                <div className={`w-10 h-10 rounded-xl ${statusDetails.bg} flex items-center justify-center ${statusDetails.textColor}`}>
                  <Activity className="w-5 h-5" />
                </div>
              </div>

              <p className="text-xs text-slate-400 line-clamp-2 max-w-sm">
                {statusDetails.desc}
              </p>

              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                <div className={`w-2 h-2 rounded-full ${statusDetails.indicator}`} />
                <span>Range condition criteria: <strong>{tankStatus.toUpperCase()}</strong></span>
              </div>
            </div>

            {/* WiFi Connector & Last Cloud update card */}
            <div className="rounded-2xl glass-card p-5 relative overflow-hidden flex flex-col justify-between h-44 group glass-card-hover transition-all duration-300">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase font-mono">Connection Health</span>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    {telemetry.isSimulated ? (
                      <Wifi className="w-5 h-5 text-amber-400" />
                    ) : (
                      <Wifi className="w-5 h-5 text-cyan-400 animate-pulse" />
                    )}
                    <span className="text-base font-extrabold text-white font-display">
                      {telemetry.isSimulated ? 'IoT Emulated' : 'Cloud Connected'}
                    </span>
                  </div>
                </div>
                <div className={`w-10 h-10 rounded-xl ${telemetry.isSimulated ? 'bg-amber-500/10 text-amber-400' : 'bg-green-500/10 text-green-400'} flex items-center justify-center`}>
                  <Server className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-[10px] font-bold font-mono text-slate-500 uppercase">THINGSPEAK CHANNEL ID:</span>
                <span className="block text-sm font-bold font-mono text-slate-300">
                  {channelId}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Signal Status: Excellent</span>
                <span>RSSI: -53dBm</span>
              </div>
            </div>

            {/* Last updated & auto refresh indicator card */}
            <div className="rounded-2xl glass-card p-5 relative overflow-hidden flex flex-col justify-between h-44 group glass-card-hover transition-all duration-300">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase font-mono">Last Cloud Sync</span>
                  <p className="text-base font-extrabold text-white font-display mt-2 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span className="whitespace-nowrap">{telemetry.lastUpdated || 'No update yet'}</span>
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                  <RefreshCw className="w-5 h-5 rotate-12" />
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-[10px] font-bold font-mono text-slate-500 uppercase">SYS REFRESH POLLING PERIOD:</span>
                <div className="flex items-center gap-1 text-xs font-semibold text-slate-300">
                  <span>Every 5 Seconds</span>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 led-blink" />
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Status: Refreshing in 5s</span>
                <span className="text-[10px] uppercase font-bold text-cyan-400 font-sans tracking-wide">Stable AutoPilot</span>
              </div>
            </div>

            {/* Flow Control Relay Module Card */}
            <div className={`sm:col-span-2 rounded-2xl p-6 border transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
              relayActive 
                ? 'bg-rose-950/20 border-rose-500/35 shadow-[0_4px_24px_rgba(244,63,94,0.06)]' 
                : 'bg-emerald-950/10 border-emerald-500/20 shadow-[0_4px_24px_rgba(16,185,129,0.04)]'
            }`} id="relay-control-card">
              {/* Back lighting ambience */}
              <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl pointer-events-none transition-all duration-500 ${
                relayActive ? 'bg-rose-500/10' : 'bg-emerald-500/10'
              }`} />

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
                <div className="space-y-1.5 max-w-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black tracking-widest uppercase font-mono bg-slate-900 border border-slate-800 px-2.5 py-0.5 rounded text-slate-400">
                      GPIO PORT: D2 (RELAY_PIN)
                    </span>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2 py-0.5 rounded-full ${
                      relayActive 
                        ? 'bg-rose-500/10 text-rose-400' 
                        : 'bg-emerald-500/10 text-emerald-400'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${relayActive ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'}`} />
                      {relayActive ? 'RELAY ACTIVE (FLOW STOPPED)' : 'RELAY INACTIVE (FLOW OPEN)'}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-black tracking-tight text-white font-display">
                    Water Flow Control (Relay Overrider)
                  </h3>
                  
                  <p className="text-xs text-slate-400 leading-relaxed">
                    This module interrupts physical current delivery to the primary electronic inflow valve solenoid. Turn this relay <strong className="text-white">ON</strong> to trigger emergency safety shutdown and manually stop all inflow water immediately.
                  </p>
                </div>

                {/* Switch Module */}
                <div className="flex flex-col items-center justify-center gap-2 self-start md:self-auto shrink-0 bg-slate-950/60 border border-slate-900 px-5 py-4 rounded-2xl w-full md:w-auto">
                  <span className="text-[10px] font-black font-mono text-slate-500 uppercase tracking-widest">
                    Manual Override
                  </span>
                  
                  <div className="flex items-center gap-3 mt-1">
                    <span className={`text-xs font-bold font-mono ${!relayActive ? 'text-emerald-400' : 'text-slate-500'}`}>
                      OFF
                    </span>

                    <button
                      onClick={() => {
                        const newState = !relayActive;
                        setRelayActive(newState);
                        if (newState) {
                          addAlert(
                            'warning', 
                            'ESP32 Manual Override: Flow Control Relay ACTIVATED. Inflow valve shut down. Water flow stopped!', 
                            'info'
                          );
                        } else {
                          addAlert(
                            'success', 
                            'ESP32 Manual Override: Flow Control Relay DEACTIVATED. Solenoid valve re-opened. Flow restarted.', 
                            'info'
                          );
                        }
                      }}
                      className={`w-14 h-7 rounded-full transition-colors relative cursor-pointer outline-none ${
                        relayActive ? 'bg-rose-600' : 'bg-slate-700'
                      }`}
                      aria-label="Toggle flow relay solenoid override"
                    >
                      <motion.div 
                        className="w-5 h-5 rounded-full bg-white absolute top-1"
                        animate={{ x: relayActive ? 32 : 4 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    </button>

                    <span className={`text-xs font-bold font-mono ${relayActive ? 'text-rose-400' : 'text-slate-500'}`}>
                      ON
                    </span>
                  </div>
                  
                  <span className="text-[9px] text-slate-400 font-mono mt-1 text-center font-semibold text-rose-400">
                    {relayActive ? '⚠️ OVERRIDE ENGAGED' : '✓ Normal Operations'}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Real-time ThingSpeak Graph iframe Embed Section */}
          <div className="rounded-2xl glass-card p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase font-mono">LIVE CLOUD OSCILLOSCOPE</span>
                <h3 className="text-base font-extrabold text-white font-display">Real-time ThingSpeak Chart</h3>
              </div>
              <div className="flex items-center gap-2">
                <a 
                  href={`https://thingspeak.com/channels/${channelId}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[11px] font-bold font-sans text-cyan-400 hover:text-cyan-300 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl transition-all"
                >
                  <span>Channel Page</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Embedding live iframe chart */}
            <div className="relative w-full aspect-video md:h-80 border-t border-slate-800/80 rounded-xl overflow-hidden shadow-inner bg-slate-950/50">
              <iframe 
                key={`${channelId}-${isSimulated ? 'sim' : 'live'}-${readApiKey}`}
                className="w-full h-full border-0 rounded-xl absolute inset-0 z-10"
                src={`https://thingspeak.com/channels/${channelId}/charts/1?bgcolor=%230a0f1d&color=%2306b6d4&dynamic=true&results=15&type=line&update=15${readApiKey ? `&api_key=${readApiKey}` : ''}`}
                title="ThingSpeak Field1 Water Level Telemetry Graph"
              />
              {/* Backing explanation if using simulated and/or no channel id configured */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 space-y-2 pointer-events-none">
                <span className="text-slate-700 text-xs font-mono select-none">ThingSpeak Sandbox Backing Layer</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 text-center font-mono">
              Chart embeds with standard REST queries to channel: <code className="text-cyan-400 hover:underline">{channelId}</code>. Note that ThingSpeak API limits live updates to once every 15 seconds.
            </p>
          </div>

          {/* Alarm Configuration Settings / Threshold Explanation */}
          <div className="rounded-2xl glass-card p-5 space-y-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase font-mono">INTELLIGENT CRON DECISIONS</span>
              <h3 className="text-sm font-bold text-white font-display">Logic Threshold Specifications</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-sans text-xs">
              <div className="flex flex-col p-3 rounded-xl bg-rose-500/5 border border-rose-500/10">
                <span className="font-bold text-rose-400 font-display">🔴 LOW WATER ALARM</span>
                <span className="mt-1 text-slate-400">Triggered between <strong>0% and 20%</strong></span>
                <p className="mt-2 text-[11px] text-slate-400 italic">Dispatches immediate safety warnings for pump safeguards, preventing motor burnout.</p>
              </div>
              <div className="flex flex-col p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/10">
                <span className="font-bold text-cyan-400 font-display">🔵 OPTIMAL RUNNING</span>
                <span className="mt-1 text-slate-400">Maintained between <strong>20% and 80%</strong></span>
                <p className="mt-2 text-[11px] text-slate-400 italic">Continuous flow rate range where tank operations run without warning interventions.</p>
              </div>
              <div className="flex flex-col p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                <span className="font-bold text-emerald-400 font-display">🟢 PRESSURE TANK FULL</span>
                <span className="mt-1 text-slate-400">Triggered between <strong>80% and 100%</strong></span>
                <p className="mt-2 text-[11px] text-slate-400 italic">Stops input valves automatically. Blinks rapid strobe if water climbs above 90% threshold.</p>
              </div>
            </div>
          </div>

        </div>

        {/* Right Columns (occupies 1 col on lg) for water tank visualization */}
        <div className="space-y-6">
          
          {/* Main Visual node */}
          <WaterTank 
            percentage={telemetry.waterPercentage}
            status={tankStatus}
            sensorDistance={telemetry.sensorDistanceCm}
            volume={telemetry.waterVolumeLitres}
          />

          {/* Simulator state glider control drawer */}
          {isSimulated && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-5 rounded-2xl border border-amber-500/20 bg-gradient-to-br from-slate-900/60 to-slate-950/70 space-y-4"
              id="simulator-controls"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 font-mono flex items-center gap-1">
                  💡 Level Control Glider
                </span>
                <span className="text-[10px] font-mono text-slate-500">Test Scenarios</span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                  <span>Simulate Level:</span>
                  <span className="text-amber-400 font-mono font-bold text-sm bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
                    {simulationPct}%
                  </span>
                </div>
                
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={simulationPct}
                  onChange={(e) => setSimulationPct(Number(e.target.value))}
                  className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setSimulationPct(12)}
                    className="truncate px-2 py-1 bg-slate-800 hover:bg-rose-900/40 text-slate-300 text-[10px] rounded-lg border border-slate-700/50 hover:text-rose-400 transition"
                  >
                    Low (12%)
                  </button>
                  <button
                    onClick={() => setSimulationPct(55)}
                    className="truncate px-2 py-1 bg-slate-800 hover:bg-cyan-900/40 text-slate-300 text-[10px] rounded-lg border border-slate-700/50 hover:text-cyan-400 transition"
                  >
                    Mid (55%)
                  </button>
                  <button
                    onClick={() => setSimulationPct(95)}
                    className="truncate px-2 py-1 bg-slate-800 hover:bg-emerald-900/40 text-slate-300 text-[10px] rounded-lg border border-slate-700/50 hover:text-emerald-400 transition"
                  >
                    Critical (95%)
                  </button>
                </div>
              </div>

              <p className="text-[9px] text-slate-400 leading-normal bg-slate-950/60 p-2 rounded-lg border border-slate-900">
                Adjusting the slide updates standard ESP32 telemetry mock buffers instantly to simulate alerts of low/high.
              </p>
            </motion.div>
          )}

        </div>

      </div>

    </div>
  );
}

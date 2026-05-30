import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Waves, Info, BellRing, Volume2, ShieldAlert } from 'lucide-react';
import { TelemetryData, TankStatusType, AlertLog, SidebarTab } from './types';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import CloudStatusView from './components/CloudStatusView';
import AlertsView from './components/AlertsView';
import PopupAlertElement, { FloatingAlert } from './components/PopupAlertElement';

// Default standard public channel on ThingSpeak for initial view (e.g. 12397 is a popular open channel)
const DEFAULT_CHANNEL_ID = '12397';

export default function App() {
  const [channelId, setChannelId] = useState<string>(() => {
    return localStorage.getItem('aqua_channel_id') || DEFAULT_CHANNEL_ID;
  });
  const [readApiKey, setReadApiKey] = useState<string>(() => {
    return localStorage.getItem('aqua_read_api_key') || '';
  });
  
  // App navigation state
  const [activeTab, setActiveTab] = useState<SidebarTab>('dashboard');
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Connection & polling mode choices
  const [isSimulated, setIsSimulated] = useState<boolean>(() => {
    const savedSim = localStorage.getItem('aqua_is_simulated');
    return savedSim !== null ? savedSim === 'true' : true;
  });
  const [simulationPct, setSimulationPct] = useState<number>(65); // Initial simulation percentage

  const [relayActive, setRelayActive] = useState<boolean>(() => {
    return localStorage.getItem('aqua_relay_active') === 'true';
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('aqua_channel_id', channelId);
  }, [channelId]);

  useEffect(() => {
    localStorage.setItem('aqua_read_api_key', readApiKey);
  }, [readApiKey]);

  useEffect(() => {
    localStorage.setItem('aqua_is_simulated', String(isSimulated));
  }, [isSimulated]);

  useEffect(() => {
    localStorage.setItem('aqua_relay_active', String(relayActive));
  }, [relayActive]);

  // Telemetry properties
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    waterPercentage: 65,
    lastUpdated: '19:38:00 - Pending Sync',
    timestamp: new Date(),
    isSimulated: true,
    channelName: 'Vessel Reservoir Tank 01',
    fieldLabel: 'Water Level %',
    sensorDistanceCm: 140.0,
    waterVolumeLitres: 3250
  });

  // UI States
  const [isFetching, setIsFetching] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Alerts systems states
  const [alertLogs, setAlertLogs] = useState<AlertLog[]>([
    {
      id: 'welcome-log',
      type: 'info',
      message: 'AquaSense IoT smart status monitor booted, channel initialized.',
      timestamp: new Date(),
      read: false
    }
  ]);
  const [popupAlerts, setPopupAlerts] = useState<FloatingAlert[]>([]);

  // State Transition cache refs to avoid duplicated spam signals
  const previousStateRef = useRef<TankStatusType | null>(null);
  const hasTriggered90AlertRef = useRef<boolean>(false);

  // Synthesis engine for custom auditory beeps on alarm triggers
  const playChime = useCallback((type: 'info' | 'warning' | 'success') => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'warning') {
        // Warning: Urgent sliding synthesizer chime
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === 'success') {
        // Success: Ascending dual bell tones
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.12); // E5
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else {
        // Info: Short soft bubble chirp
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.12);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch (error) {
      console.warn("Audio synthesizer construct was suspended by modern browser security regulations until first user interaction", error);
    }
  }, [soundEnabled]);

  // Create notifications and alert helper
  const addAlert = useCallback((type: 'warning' | 'info' | 'success', message: string, floatType: 'low' | 'full' | 'info') => {
    const alertId = `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    
    // Add to historical console logs
    setAlertLogs((prev) => [
      ...prev,
      {
        id: alertId,
        type,
        message,
        timestamp: new Date(),
        read: false
      }
    ]);

    // Push floating popups block
    setPopupAlerts((prev) => [
      ...prev,
      { id: alertId, type: floatType, message }
    ]);

    // Play corresponding chime sound
    playChime(type);

    // Auto dismiss popups after 5 seconds
    setTimeout(() => {
      setPopupAlerts((prev) => prev.filter(a => a.id !== alertId));
    }, 5500);
  }, [playChime]);

  // Dismiss floating alert item
  const handleDismissAlert = (id: string) => {
    setPopupAlerts((prev) => prev.filter(al => al.id !== id));
  };

  // Clear alert logs history database
  const handleClearLogs = () => {
    setAlertLogs([]);
    addAlert('info', 'Historic alarm datalogs wiped clean.', 'info');
  };

  // Toggle log as read
  const handleToggleReadLog = (id: string) => {
    setAlertLogs((prev) => prev.map(log => log.id === id ? { ...log, read: !log.read } : log));
  };

  // Compute status category boundaries based on percentage
  const getTankStatus = (pct: number): TankStatusType => {
    if (pct <= 20) return 'low';
    if (pct >= 80) return 'full';
    return 'normal';
  };

  // Primary data polling orchestrator (ThingSpeak or simulation)
  const fetchTelemetry = useCallback(async () => {
    setIsFetching(true);

    if (isSimulated) {
      // Simulation mode math
      // Add slight micro fluctuations to simulate realistic sensor reading noise
      const noise = (Math.random() - 0.5) * 0.8;
      let rawPct = simulationPct + noise;
      rawPct = Math.max(0, Math.min(100, Math.round(rawPct)));

      const simulatedDistance = 400 * (1 - (rawPct / 100)); // scale from 0 - 400cm height
      const simulatedVol = 5000 * (rawPct / 100); // reservoir capacity: 5000L

      const now = new Date();
      const updatedStr = now.toLocaleTimeString();

      setTelemetry({
        waterPercentage: rawPct,
        lastUpdated: updatedStr,
        timestamp: now,
        isSimulated: true,
        channelName: 'Simulated Water Reservoir',
        fieldLabel: 'Simulated Percentage',
        sensorDistanceCm: Math.round(simulatedDistance * 10) / 10,
        waterVolumeLitres: Math.round(simulatedVol)
      });

      setIsFetching(false);
      return;
    }

    // Live Cloud Mode
    try {
      const url = `https://api.thingspeak.com/channels/${channelId}/fields/1/last.json${readApiKey ? `?api_key=${readApiKey}` : ''}`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`ThingSpeak API Error, Status Code: ${res.status}`);
      }
      const data = await res.json();

      if (data === -1 || data === null || (data.field1 === undefined && data.created_at === undefined)) {
        throw new Error("Invalid response or incorrect Read API Key");
      }

      // Extrapolate and parse field1 percentage
      const rawVal = data.field1;
      let parsedPct = parseFloat(rawVal);

      if (isNaN(parsedPct)) {
        throw new Error("ThingSpeak channel Field1 did not yield a numeric float/integer");
      }

      // Clamp percentage checks
      parsedPct = Math.max(0, Math.min(100, Math.round(parsedPct)));

      const distanceVal = 400 * (1 - (parsedPct / 100));
      const volumeVal = 5000 * (parsedPct / 100);

      const timestampDate = data.created_at ? new Date(data.created_at) : new Date();
      const updatedString = timestampDate.toLocaleTimeString();

      setTelemetry({
        waterPercentage: parsedPct,
        uncleanedValue: rawVal,
        lastUpdated: updatedString,
        timestamp: timestampDate,
        isSimulated: false,
        channelName: `Live NodeMCU Channel: ${channelId}`,
        fieldLabel: 'Real Percentage',
        sensorDistanceCm: Math.round(distanceVal * 10) / 10,
        waterVolumeLitres: Math.round(volumeVal)
      });

    } catch (err: any) {
      console.error("Live fetch sequence failed: ", err);
      // Auto fallback to simulation to keep the app working offline inside preview iframe
      setIsSimulated(true);
      // Synchronize slider back
      setSimulationPct(65);
      addAlert(
        'warning', 
        `Cloud Connection Timeout: ${err.message || 'Server down'}. Reverting back to local sandbox simulator mode to maintain preview safety.`, 
        'low'
      );
    } finally {
      setIsFetching(false);
    }
  }, [isSimulated, simulationPct, channelId, readApiKey, addAlert]);

  // Execute polling loop on interval or settings triggers
  useEffect(() => {
    // Initial fetch on mount / dependencies change
    fetchTelemetry();

    // Setup 5-seconds polling auto-refresh
    const intervalId = setInterval(() => {
      fetchTelemetry();
    }, 5000);

    return () => clearInterval(intervalId);
  }, [fetchTelemetry]);

  // Handle state translation alerts (Alert on state transformations)
  useEffect(() => {
    const currentPct = telemetry.waterPercentage;
    const currentStatus = getTankStatus(currentPct);

    // Trigger explicit warning alert when water level reaches/exceeds 90%
    if (currentPct >= 90) {
      if (!hasTriggered90AlertRef.current) {
        addAlert(
          'warning',
          `⚠️ CRITICAL ALERT: Reservoir water level has reached ${currentPct}%! Emergency overflow risk is active. Shut down all open input valves now!`,
          'full'
        );
        hasTriggered90AlertRef.current = true;
      }
    } else {
      // Allow retriggering when level drops below 90%
      hasTriggered90AlertRef.current = false;
    }

    if (previousStateRef.current !== null && previousStateRef.current !== currentStatus) {
      // Transition occurred!
      if (currentStatus === 'low') {
        addAlert(
          'warning', 
          `Critical Alert: Reservoir water levels are low (${currentPct}%). Please initiate input supply pumps!`, 
          'low'
        );
      } else if (currentStatus === 'full') {
        addAlert(
          'success', 
          `System alert: Reservoir capacity is fully completed (${currentPct}%). Prevent valve spill flooding!`, 
          'full'
        );
      } else if (currentStatus === 'normal' && previousStateRef.current !== 'normal') {
        addAlert(
          'info', 
          `Status Normal: system levels stabilized. Water percentage normalized to optimal range: ${currentPct}%.`, 
          'info'
        );
      }
    }

    // Cache current state ref
    previousStateRef.current = currentStatus;
  }, [telemetry.waterPercentage, addAlert]);

  const tankStatusValue = getTankStatus(telemetry.waterPercentage);

  return (
    <div className="flex min-h-screen bg-[#04060b] text-slate-100 font-sans antialiased overflow-x-hidden relative">
      
      {/* Background visual ambience layout */}
      <div className="absolute top-0 left-0 w-full h-[600px] bg-[radial-gradient(circle_at_50%_0%,#1e293b,transparent)] pointer-events-none" />
      <div className="absolute top-1/4 right-[10%] w-[350px] h-[350px] rounded-full blur-[140px] bg-blue-500/10 pointer-events-none" />
      <div className="absolute bottom-10 left-[5%] w-[300px] h-[300px] rounded-full blur-[120px] bg-slate-800/10 pointer-events-none" />

      {/* Sidebar (Responsive Layout) */}
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main Interactive Screen Segment */}
      <div className="flex-1 flex flex-col min-h-screen relative z-10 w-full">
        
        {/* Header App bar component (Mobile responsive) */}
        <header className="flex h-16 items-center justify-between px-6 border-b border-slate-800/80 bg-slate-950/45 backdrop-blur-md sticky top-0 z-30 lg:px-8">
          
          {/* Logo element for mobile */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              aria-label="Toggle menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                <Waves className="w-4 h-4" />
              </div>
              <span className="text-sm font-black tracking-tight text-white uppercase font-display">AquaSense</span>
            </div>
          </div>

          {/* Right quick connection indicator summary bar */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 font-mono bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800">
              <span className={`inline-block w-2 h-2 rounded-full ${tankStatusValue === 'low' ? 'bg-rose-500' : tankStatusValue === 'full' ? 'bg-emerald-500' : 'bg-cyan-500'} led-blink`} />
              <span>Pressure Status: <strong className="text-white">{tankStatusValue.toUpperCase()}</strong></span>
            </div>
            
            {/* Audio Signal State Indicator */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                soundEnabled 
                  ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20' 
                  : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
              }`}
              title={soundEnabled ? "Disable warning sound notifications" : "Enable warning sound notifications"}
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

        </header>

        {/* Core Navigation Panels Switch Frame */}
        <main className="flex-1 p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35 }}
              className="outline-none"
            >
              {activeTab === 'dashboard' && (
                <DashboardView 
                  telemetry={telemetry}
                  tankStatus={tankStatusValue}
                  channelId={channelId}
                  setChannelId={setChannelId}
                  readApiKey={readApiKey}
                  setReadApiKey={setReadApiKey}
                  onRefresh={fetchTelemetry}
                  isFetching={isFetching}
                  isSimulated={isSimulated}
                  setIsSimulated={setIsSimulated}
                  simulationPct={simulationPct}
                  setSimulationPct={setSimulationPct}
                  relayActive={relayActive}
                  setRelayActive={setRelayActive}
                  addAlert={addAlert}
                />
              )}

              {activeTab === 'cloud' && (
                <CloudStatusView 
                  telemetry={telemetry}
                  channelId={channelId}
                  setChannelId={setChannelId}
                  isFetching={isFetching}
                  onRefresh={fetchTelemetry}
                />
              )}

              {activeTab === 'alerts' && (
                <AlertsView 
                  logs={alertLogs}
                  onClearLogs={handleClearLogs}
                  onToggleRead={handleToggleReadLog}
                  soundEnabled={soundEnabled}
                  setSoundEnabled={setSoundEnabled}
                  waterPercentage={telemetry.waterPercentage}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Global Bottom Web Footer (Sarvesha Ingale copyright) */}
        <footer className="py-6 border-t border-slate-900 bg-slate-950/20 mt-12">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs select-none">
            
            {/* Credits title */}
            <div className="flex items-center gap-2 text-slate-400">
              <Waves className="w-4 h-4 text-cyan-500" />
              <span>ESP32 Smart Water Level Monitoring Dashboard</span>
            </div>

            {/* Developer credentials */}
            <div className="text-slate-500 font-sans">
              Developed by <strong className="text-slate-300 font-bold font-display">Sarvesha Ingale</strong>
            </div>

            {/* Technical stack logs */}
            <div className="font-mono text-[10px] text-slate-600">
              ThingSpeak Rest API • React v19 • Vite • Tailwind
            </div>

          </div>
        </footer>

      </div>

      {/* Floating corner Toast alert element for state switches */}
      <PopupAlertElement alerts={popupAlerts} onDismiss={handleDismissAlert} />

    </div>
  );
}

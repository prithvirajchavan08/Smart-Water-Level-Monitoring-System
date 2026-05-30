import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  Radio, 
  Mail, 
  Settings,
  BellRing,
  VolumeX,
  Volume2
} from 'lucide-react';
import { AlertLog } from '../types';

interface AlertsViewProps {
  logs: AlertLog[];
  onClearLogs: () => void;
  onToggleRead: (id: string) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  waterPercentage: number;
}

export default function AlertsView({
  logs,
  onClearLogs,
  onToggleRead,
  soundEnabled,
  setSoundEnabled,
  waterPercentage
}: AlertsViewProps) {
  
  const getAlertIcon = (type: 'warning' | 'info' | 'success') => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'info':
      default:
        return <Info className="w-4 h-4 text-cyan-400" />;
    }
  };

  const currentStatusWarning = waterPercentage >= 90;

  return (
    <div className="space-y-6 animate-fade-in" id="alerts-view">
      
      {/* Page Title */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <span className="text-xs font-mono font-bold tracking-widest text-rose-400 uppercase">TELEMETRY FAULT OVERWATCH</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-0.5">Alerts & Notifications</h2>
          <p className="text-sm text-slate-450 mt-1 max-w-2xl">
            Audit automatic warning logs derived from ultrasonic sound level triggers. Clear log databases, toggle auditory warnings, or set up external mailing alerts.
          </p>
        </div>

        {/* Clear logs action */}
        <button
          onClick={onClearLogs}
          disabled={logs.length === 0}
          className={`px-4 py-2 text-xs font-bold font-sans tracking-wide border rounded-xl shadow-sm hover:text-white transition cursor-pointer flex items-center gap-2 ${
            logs.length > 0 
              ? 'border-slate-800 text-slate-300 hover:bg-slate-900 bg-slate-900/45'
              : 'border-slate-900 text-slate-650 cursor-not-allowed bg-slate-950/15'
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Alert History</span>
        </button>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column - Logs History */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Logs History Tile container */}
          <div className="rounded-2xl glass-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white font-display flex items-center gap-2.5">
                <Bell className="w-5 h-5 text-rose-450 animate-bounce" />
                <span>Historic Threat & Alarm Log</span>
              </h3>
              <span className="text-[10px] font-mono bg-slate-950 px-2 py-0.5 border border-slate-900 rounded font-bold text-slate-500">
                {logs.length} Log Entries
              </span>
            </div>

            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1" id="alert-logs-list">
              <AnimatePresence initial={false}>
                {logs.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-8 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl space-y-2 select-none"
                  >
                    <CheckCircle2 className="w-8 h-8 text-slate-700 mx-auto" />
                    <div>
                      <p className="text-sm font-semibold text-slate-400">Zero System Alarms Triggered</p>
                      <span className="text-xs">No threshold failures occurred in the active operational session. Keep monitoring.</span>
                    </div>
                  </motion.div>
                ) : (
                  [...logs].reverse().map((log) => (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      onClick={() => onToggleRead(log.id)}
                      className={`p-3.5 rounded-xl border flex items-start justify-between gap-4 transition-all duration-300 relative overflow-hidden cursor-pointer ${
                        log.read 
                          ? 'border-slate-900 bg-slate-950/20 opacity-60 hover:opacity-95' 
                          : 'border-slate-800 bg-slate-900/35 hover:bg-slate-900/45'
                      }`}
                    >
                      {/* Left visual node */}
                      <div className="flex items-start gap-3">
                        <div className={`p-1.5 rounded-lg bg-slate-950 border border-slate-900 shrink-0`}>
                          {getAlertIcon(log.type)}
                        </div>
                        <div className="space-y-0.5">
                          <p className={`text-xs font-semibold ${log.read ? 'text-slate-400' : 'text-slate-200'}`}>
                            {log.message}
                          </p>
                          <span className="block text-[10px] font-mono text-slate-500">
                            {log.timestamp.toLocaleTimeString()} — {log.timestamp.toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {/* Read status dot */}
                      {!log.read && (
                        <div className="w-2 h-2 rounded-full bg-rose-500 shrink-0 self-center animate-pulse" />
                      )}
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Quick-test helper button if needed */}
          <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/30 flex items-center justify-between text-xs text-slate-400">
            <span>💡 Tip: Click any log item to toggle its read/unread state indicator.</span>
          </div>

        </div>

        {/* Right column - Alert Options */}
        <div className="space-y-6">
          
          {/* Audio options & preferences */}
          <div className="p-5 rounded-2xl glass-card space-y-4">
            <h4 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <Settings className="w-4.5 h-4.5 text-rose-450" />
              <span>Alarm Configuration</span>
            </h4>

            {/* Auditory toggle button */}
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-900 space-y-3">
              <div className="flex justify-between items-center">
                <div className="space-y-0.5">
                  <span className="block text-xs font-bold text-slate-300">Auditory Signals</span>
                  <span className="block text-[11px] text-slate-500 leading-none">Chime on alarm triggers</span>
                </div>
                
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                    soundEnabled 
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' 
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 animate-bounce" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Quick alarm test panel */}
            <div className="bg-slate-900/20 border border-slate-850 p-3.5 rounded-xl space-y-2">
              <span className="block text-[11px] font-bold font-mono text-slate-400 uppercase">SYS STROBE ALERT STATUS</span>
              <div className="flex items-center gap-2.5">
                <span className={`inline-block w-3 h-3 rounded-full ${currentStatusWarning ? 'bg-rose-500 led-blink shadow-lg shadow-rose-500/50' : 'bg-slate-800 font-mono'}`} />
                <span className="text-xs font-semibold text-slate-300 leading-none">
                  {currentStatusWarning ? 'ACTIVE ALARM acima 90%' : 'Alarm thresholds quiet'}
                </span>
              </div>
            </div>
          </div>

          {/* Guide on setting up external email/sms notification flow via React / Matlab Thingspeak */}
          <div className="p-5 rounded-2xl glass-card space-y-3.5">
            <h4 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <Mail className="w-4.5 h-4.5 text-emerald-400" />
              <span>Connect Email & SMS</span>
            </h4>
            <p className="text-xs text-slate-400 leading-normal">
              You can trigger live automated emails and mobile texts when water capacity thresholds fail by using <strong>ThingSpeak React</strong> triggers:
            </p>

            <div className="space-y-3 text-xs text-slate-400 font-sans">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-900 space-y-1">
                <strong className="text-slate-300 block">Create React rules on Cloud</strong>
                <p className="text-[11px] leading-relaxed">
                  Go to <strong>Apps → React</strong> on ThingSpeak dashboard, click new React, set condition to trigger when <code>Field1</code> values drop below <code>20</code> (Low) or climb above <code>80</code> (Full).
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-900 space-y-1">
                <strong className="text-slate-300 block">Trigger Matlab analysis services</strong>
                <p className="text-[11px] leading-relaxed">
                  Bind the rule condition to run a <strong>ThingSpeak MATLAB Analysis</strong> script that sends direct HTTP requests to standard mailing relays.
                </p>
              </div>
            </div>

            <p className="text-[10px] text-slate-550 italic leading-snug">
              Leveraging external cloud engines ensures automated mailing safeguards run even when this dashboard portal client is closed.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}

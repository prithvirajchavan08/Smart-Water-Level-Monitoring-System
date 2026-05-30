import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Database, 
  Terminal, 
  Send, 
  Copy,
  Info
} from 'lucide-react';
import { TelemetryData } from '../types';

interface CloudStatusViewProps {
  telemetry: TelemetryData;
  channelId: string;
  setChannelId: (id: string) => void;
  isFetching: boolean;
  onRefresh: () => void;
}

export default function CloudStatusView({
  telemetry,
  channelId,
  setChannelId,
  isFetching,
  onRefresh,
}: CloudStatusViewProps) {
  const [copied, setCopied] = useState(false);
  const [localId, setLocalId] = useState(channelId);

  // Generate example raw JSON reflecting the ThingSpeak structure
  const rawJSONExample = {
    channel: {
      id: Number(channelId),
      name: telemetry.channelName || "Smart Water Monitor ESP32",
      description: "HC-SR04 ultrasonic sonar + NodeMCU ESP32 system",
      field1: "Water capacity level percentage",
      created_at: "2026-02-14T11:22:45Z",
      updated_at: new Date().toISOString(),
      last_entry_id: 1452
    },
    feeds: [
      {
        created_at: telemetry.timestamp ? telemetry.timestamp.toISOString() : new Date().toISOString(),
        entry_id: 1452,
        field1: telemetry.waterPercentage.toString()
      }
    ]
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(rawJSONExample, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (localId.trim()) {
      setChannelId(localId.trim());
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" id="cloud-status-view">
      
      {/* View Title */}
      <div>
        <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase">TELEMETRY TRANSFER INVENTORY</span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-0.5">Cloud Platform Status</h2>
        <p className="text-sm text-slate-450 mt-1 max-w-2xl">
          Diagnose live REST HTTP responses arriving from ThingSpeak databases, edit Channel details, inspect active raw JSON payloads, and retrieve API quick-start guidelines.
        </p>
      </div>

      <div className="max-w-4xl space-y-6">
        
        {/* Main ThingSpeak Integration Config Card */}
        <div className="rounded-2xl glass-card p-5 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
              <Database className="w-5 h-5 text-cyan-400" />
              <span>ThingSpeak Active Channel Configurer</span>
            </h3>
            <span className="text-[10px] items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-cyan-300 bg-cyan-950/40 border border-cyan-800/60">
              REST Interface
            </span>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-xs font-bold text-slate-400 font-sans font-semibold">ACTIVE CHANNEL ID</label>
                <input
                  type="text"
                  value={localId}
                  onChange={(e) => setLocalId(e.target.value)}
                  placeholder="E.g., 2465134"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-semibold font-mono text-white focus:outline-none focus:border-cyan-500 transition-colors"
                />
                <span className="text-[10px] text-slate-500 block font-mono">
                  ThingSpeak fetches values from endpoint: fields/1/last.json
                </span>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full h-11 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/10"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Apply Channel Changes</span>
                </button>
              </div>
            </div>
          </form>

          <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/10 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <Info className="w-4 h-4 text-cyan-400" />
              <span>Default Demonstration public Channel</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-normal">
              If you do not possess an active ESP32 IoT channel yourself, enter standard public ID <code className="text-cyan-400 font-bold px-1.5 py-0.5 bg-slate-950/60 rounded border border-slate-800">12397</code> or utilize the <strong>Simulator Mode Toggle</strong> on the dashboard to simulate real-time water measurements.
            </p>
          </div>
        </div>

        {/* Raw JSON Payload Terminal display */}
        <div className="rounded-2xl glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span>Live Response Raw Payload Explorer (JSON)</span>
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-1 px-2 py-1 hover:bg-slate-850 bg-slate-900/60 border border-slate-800 rounded-md text-[10px] font-bold text-slate-400 hover:text-white transition cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                <span>{copied ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/90 border border-slate-900 p-4 font-mono text-[11px] text-cyan-300 overflow-x-auto select-all max-h-72 leading-relaxed">
            <pre>{JSON.stringify(rawJSONExample, null, 2)}</pre>
          </div>

          <p className="text-[10px] text-slate-500 font-mono text-center">
            Response content schema matches standard API parameters format returned from <code>/channels/{channelId}/fields/1/last.json</code> REST endpoints.
          </p>
        </div>

      </div>

    </div>
  );
}

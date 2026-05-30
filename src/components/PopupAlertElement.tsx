import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, CheckCircle, Bell, X } from 'lucide-react';

export interface FloatingAlert {
  id: string;
  type: 'low' | 'full' | 'info';
  message: string;
}

interface PopupAlertElementProps {
  alerts: FloatingAlert[];
  onDismiss: (id: string) => void;
}

export default function PopupAlertElement({ alerts, onDismiss }: PopupAlertElementProps) {
  return (
    <div className="fixed bottom-6 right-6 z-55 max-w-sm w-full space-y-3 pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {alerts.map((alert) => {
          const colors = 
            alert.type === 'low' 
              ? 'border-rose-500 bg-red-950/90 text-red-200 shadow-rose-500/10' 
              : alert.type === 'full' 
              ? 'border-emerald-500 bg-emerald-950/90 text-emerald-200 shadow-emerald-500/10'
              : 'border-cyan-500 bg-slate-950/95 text-cyan-200 shadow-cyan-500/10';

          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              className={`p-4 rounded-xl border backdrop-blur-xl shadow-2xl flex items-start gap-3 pointer-events-auto ${colors}`}
            >
              {/* Alert icon */}
              <div className="shrink-0 p-1 bg-black/40 rounded-lg">
                {alert.type === 'low' ? (
                  <AlertCircle className="w-5 h-5 text-rose-400" />
                ) : alert.type === 'full' ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Bell className="w-5 h-5 text-cyan-400" />
                )}
              </div>

              {/* Msg */}
              <div className="flex-1 space-y-1">
                <span className="block text-xs font-black uppercase tracking-wider font-display">
                  {alert.type === 'low' && '⚠️ LOW WATER WARNING'}
                  {alert.type === 'full' && '🚨 RESERVOIR FULL'}
                  {alert.type === 'info' && '💎 AQUA-SYSTEM UPDATE'}
                </span>
                <p className="text-xs leading-normal font-sans opacity-90">
                  {alert.message}
                </p>
              </div>

              {/* Close Button */}
              <button
                onClick={() => onDismiss(alert.id)}
                className="shrink-0 text-slate-400 hover:text-white p-1 rounded-md hover:bg-black/25 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

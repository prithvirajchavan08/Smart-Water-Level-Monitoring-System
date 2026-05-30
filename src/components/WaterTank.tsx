import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { TankStatusType } from '../types';

interface WaterTankProps {
  percentage: number;
  status: TankStatusType;
  sensorDistance: number;
  volume: number;
}

export default function WaterTank({ percentage, status, sensorDistance, volume }: WaterTankProps) {
  // Determine gradient color based on status
  const getGradientColors = () => {
    switch (status) {
      case 'low':
        return {
          bg: 'from-rose-600 to-rose-400',
          darkBg: 'from-rose-950 to-rose-900/30',
          shadow: 'shadow-rose-500/20',
          text: 'text-rose-400',
          waveBack: '#f43f5e',
          waveFront: '#fda4af',
        };
      case 'full':
        return {
          bg: 'from-emerald-500 to-emerald-400',
          darkBg: 'from-emerald-950 to-emerald-900/30',
          shadow: 'shadow-emerald-500/20',
          text: 'text-emerald-400',
          waveBack: '#059669',
          waveFront: '#34d399',
        };
      case 'normal':
      default:
        return {
          bg: 'from-sky-500 to-cyan-400',
          darkBg: 'from-sky-950 to-cyan-900/30',
          shadow: 'shadow-cyan-500/20',
          text: 'text-cyan-400',
          waveBack: '#0284c7',
          waveFront: '#38bdf8',
        };
    }
  };

  const colors = getGradientColors();
  const warningBlink = percentage >= 90;

  // Render SVG waves
  // Adjust height based on percentage
  const fillHeight = 240 * (percentage / 100); // Max SVG height is 240
  const topY = 250 - fillHeight;

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl relative overflow-hidden transition-all duration-500">
      {/* Background Gradients */}
      <div className={`absolute -right-12 -top-12 w-48 h-48 rounded-full blur-[80px] bg-sky-500/10 pointer-events-none`} />
      
      {/* Title */}
      <div className="w-full flex items-center justify-between mb-6 z-10">
        <div>
          <h3 className="text-sm font-semibold tracking-wider uppercase text-slate-400 font-display">Animated Tank Visual</h3>
          <span className={`text-xs ml-0.5 font-semibold ${colors.text} flex items-center gap-1`}>
            {status === 'low' && '⚠️ LOW LEVEL'}
            {status === 'normal' && '💧 OPTIMAL LEVEL'}
            {status === 'full' && '✅ FULL'}
            {warningBlink && ' 🚨 CRITICAL FULL'}
          </span>
        </div>
        
        {/* Connection/Refresh Dot */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800/60 px-2.5 py-1 rounded-full border border-slate-700/50">
          <span className={`inline-block w-2 h-2 rounded-full ${colors.bg} led-blink`} />
          <span>Active</span>
        </div>
      </div>

      {/* Tank Assembly Layout */}
      <div className="relative flex flex-col items-center select-none py-4 w-full">
        
        {/* HC-SR04 Sensor Node representation on top */}
        <div className="relative mb-2 flex flex-col items-center z-10">
          {/* Microcontroller Wire path lines */}
          <div className="h-4 w-1 bg-slate-700 border-x border-slate-600" />
          
          {/* Sensor Body */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-1 shadow-md w-28 h-8 flex items-center justify-around">
            {/* Left Eye Transmitter */}
            <div className="w-5 h-5 rounded-full border-2 border-cyan-500 bg-slate-900 flex items-center justify-center relative overflow-hidden">
              <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping absolute" />
              <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full" />
            </div>
            <span className="text-[9px] font-mono font-bold text-slate-400 leading-none">HC-SR04</span>
            {/* Right Eye Receiver */}
            <div className="w-5 h-5 rounded-full border-2 border-emerald-500 bg-slate-900 flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
            </div>
          </div>

          {/* Sonar pulses heading down to the water */}
          <div className="absolute top-8 left-1/2 -translate-x-1/2 w-4 flex flex-col items-center gap-1 py-1 pointer-events-none opacity-40">
            <span className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce delay-100" />
            <span className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce delay-200" />
            <span className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce delay-300" />
          </div>
        </div>

        {/* Cylinder Tank Wrapper */}
        <div className="relative flex items-center justify-center">
          
          {/* Ticks & Measurements (Left Side) */}
          <div className="absolute left-[-42px] top-6 bottom-6 flex flex-col justify-between text-[11px] font-mono text-slate-500 font-medium">
            <div className="flex items-center gap-1"><span>100%</span><div className="w-1.5 h-0.5 bg-slate-600" /></div>
            <div className="flex items-center gap-1"><span>75%</span><div className="w-1.5 h-0.5 bg-slate-700" /></div>
            <div className="flex items-center gap-1"><span>50%</span><div className="w-1.5 h-0.5 bg-slate-700" /></div>
            <div className="flex items-center gap-1"><span>25%</span><div className="w-1.5 h-0.5 bg-slate-700" /></div>
            <div className="flex items-center gap-1"><span>0%</span><div className="w-1.5 h-0.5 bg-slate-600" /></div>
          </div>

          {/* Main Glassmorphism Cylinder Vessel */}
          <div 
            id="water-tank-vessel"
            className={`w-44 h-72 rounded-3xl border-2 ${warningBlink ? 'warning-blink' : 'border-slate-800'} bg-slate-950/70 p-1 flex items-end justify-center relative overflow-hidden shadow-2xl transition-all duration-1000`}
          >
            {/* Liquid SVG Shader overlay */}
            <svg 
              className="absolute inset-0 w-full h-full pointer-events-none rounded-2xl" 
              viewBox="0 0 100 250" 
              preserveAspectRatio="none"
              id="water-svg-container"
            >
              {/* If percentage is 0, we don't render water, or render a super thin sliver */}
              {percentage > 0 && (
                <>
                  {/* Wave 1 Background Wave (Slightly transparent) */}
                  <g transform={`translate(0, ${topY})`}>
                    <path 
                      d="M-100,0 C-50,-4 -50,4 0,0 C50,-4 50,4 100,0 C150,-4 150,4 200,0 L200,280 L-100,280 Z" 
                      fill={colors.waveBack} 
                      className="wave-animate-1"
                      opacity="0.4"
                    />
                  </g>

                  {/* Wave 2 Foreground Wave (Main Color) */}
                  <g transform={`translate(0, ${topY})`}>
                    <path 
                      d="M-100,0 C-50,4 -50,-4 0,0 C50,4 50,-4 100,0 C150,4 150,-4 200,0 L200,280 L-100,280 Z" 
                      fill={colors.waveFront} 
                      className="wave-animate-2"
                      opacity="0.8"
                    />
                  </g>
                </>
              )}
            </svg>

            {/* Glowing inner shadow of water */}
            {percentage > 0 && (
              <div 
                className={`absolute bottom-0 left-0 right-0 h-[${percentage}%] bg-gradient-to-t ${colors.darkBg} pointer-events-none transition-all duration-1000`} 
                style={{ height: `${percentage}%` }}
              />
            )}

            {/* Floating Visual Info Inside Tank */}
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-2 text-center pointer-events-none">
              <div className="bg-slate-900/90 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-slate-700/80 shadow-2xl flex flex-col items-center" id="ultrasonic-level-overlay">
                <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase font-mono leading-none">
                  ULTRASONIC LEVEL
                </span>
                <span className="text-3xl font-black tracking-tight font-display text-white mt-1 mb-0.5 leading-none">
                  {percentage}%
                </span>
                <span className="text-[10px] font-bold text-cyan-400 font-mono leading-none">
                  🛫 {sensorDistance.toFixed(1)} cm
                </span>
                <span className="text-[9px] font-medium text-slate-500 uppercase font-mono tracking-wider mt-1.5 leading-none">
                  {volume.toLocaleString()} L Vol
                </span>
              </div>
            </div>

            {/* Warning Text overlay directly inside the tank vessel */}
            <AnimatePresence>
              {warningBlink && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: [0.4, 1, 0.4], scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-red-600/90 text-white text-[10px] font-extrabold tracking-widest uppercase px-2.5 py-1 rounded-full shadow-lg border border-red-400 z-20 pointer-events-none"
                  id="warning-overlay"
                >
                  HIGH ALARM
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Liquid Output/Input Valve Pipes */}
          <div className="absolute right-[-24px] bottom-6 flex items-center pointer-events-none">
            <div className="w-6 h-4 bg-slate-800 border-y border-slate-700 font-mono text-[8px] flex items-center justify-center text-slate-500">Out</div>
            <div className="w-1.5 h-10 bg-slate-700 border-r border-slate-600 absolute right-[-2px] top-2" />
          </div>

          <div className="absolute left-[-22px] top-24 flex items-center pointer-events-none">
            <div className="w-6 h-4 bg-slate-800 border-y border-slate-700 font-mono text-[8px] flex items-center justify-center text-slate-500">In</div>
          </div>
        </div>
      </div>

      {/* Bottom quick statistics */}
      <div className="w-full grid grid-cols-2 gap-3 mt-4 text-center z-10">
        <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-2.5">
          <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Distance</span>
          <span className="text-base font-extrabold font-display whitespace-nowrap text-white">
            {sensorDistance.toFixed(1)} cm
          </span>
          <div className="flex items-center justify-center gap-0.5 text-[9px] text-slate-500 font-mono">
            <span>Empty range</span>
          </div>
        </div>
        <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-2.5">
          <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Capacity</span>
          <span className="text-base font-extrabold font-display text-white">5,000L</span>
          <div className="flex items-center justify-center gap-0.5 text-[9px] text-zinc-500 font-mono leading-none">
            <span>Reservoir Height: 4.0m</span>
          </div>
        </div>
      </div>
    </div>
  );
}

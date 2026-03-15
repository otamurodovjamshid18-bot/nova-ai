import React, { useState, useEffect } from 'react';
import { Eye, Shield, Globe, MapPin, Search, Terminal, AlertTriangle, Loader2, User, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Target {
  id: string;
  name: string;
  location: string;
  status: 'active' | 'hidden' | 'tracked';
  lastSeen: string;
  risk: 'low' | 'medium' | 'high';
}

export const SurveillanceDashboard: React.FC = () => {
  const [targets, setTargets] = useState<Target[]>([
    { id: '1', name: 'Unknown Entity #42', location: 'Tashkent, UZ', status: 'tracked', lastSeen: '2 mins ago', risk: 'high' },
    { id: '2', name: 'Digital Nomad X', location: 'Berlin, DE', status: 'active', lastSeen: 'Just now', risk: 'low' },
    { id: '3', name: 'Shadow Protocol', location: 'Unknown', status: 'hidden', lastSeen: '1 hour ago', risk: 'medium' },
  ]);
  const [isScanning, setIsScanning] = useState(false);
  const [logs, setLogs] = useState<string[]>(["Tizim ishga tushirildi...", "Global tarmoqqa ulanish o'rnatildi."]);

  const startScan = () => {
    setIsScanning(true);
    setLogs(prev => ["Yangi skanerlash boshlandi...", ...prev]);
    
    setTimeout(() => {
      const newTarget: Target = {
        id: Date.now().toString(),
        name: `Target_${Math.floor(Math.random() * 1000)}`,
        location: ['London, UK', 'New York, US', 'Tokyo, JP', 'Seoul, KR'][Math.floor(Math.random() * 4)],
        status: 'active',
        lastSeen: 'Just now',
        risk: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as any
      };
      setTargets(prev => [newTarget, ...prev.slice(0, 5)]);
      setLogs(prev => [`Yangi obyekt aniqlandi: ${newTarget.location}`, ...prev]);
      setIsScanning(false);
    }, 3000);
  };

  return (
    <div className="h-full flex flex-col p-8 space-y-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-light text-white">Global <span className="text-red-500 font-bold">Kuzatuv</span></h1>
          <p className="text-white/40">Ochiq ma'lumotlar asosida global harakatlarni kuzatish tizimi.</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold uppercase tracking-widest">
            <Activity className="w-4 h-4 animate-pulse" />
            <span>Jonli Efir</span>
          </div>
          <button 
            onClick={startScan}
            disabled={isScanning}
            className="px-6 py-2 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-widest hover:bg-white/90 disabled:opacity-50 transition-all"
          >
            {isScanning ? "Skanerlanmoqda..." : "Yangi Skanerlash"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
        {/* Map Simulation */}
        <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-3xl overflow-hidden relative group">
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <div className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Globe className="w-64 h-64 text-red-500/20 animate-spin-slow" />
            {targets.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute"
                style={{ 
                  top: `${20 + (i * 15)}%`, 
                  left: `${30 + (i * 10)}%` 
                }}
              >
                <div className="relative">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-ping absolute inset-0" />
                  <div className="w-3 h-3 bg-red-500 rounded-full relative" />
                  <div className="absolute top-4 left-4 whitespace-nowrap bg-black/80 backdrop-blur-md border border-white/10 p-2 rounded-lg">
                    <p className="text-[10px] font-bold text-white">{t.location}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                <Terminal className="w-3 h-3" />
                <span>Tizim Jurnali</span>
              </div>
              <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-4 rounded-xl w-64 h-32 overflow-y-auto scrollbar-hide font-mono text-[10px] text-red-500/80 space-y-1">
                {logs.map((log, i) => (
                  <div key={i} className="flex space-x-2">
                    <span className="opacity-40">[{new Date().toLocaleTimeString()}]</span>
                    <span>{log}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-right space-y-1">
              <p className="text-4xl font-bold text-white">{targets.length}</p>
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Aktiv Obyektlar</p>
            </div>
          </div>
        </div>

        {/* Target List */}
        <div className="space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-white/40">Kuzatuv Ro'yxati</h3>
          <div className="space-y-4 overflow-y-auto max-h-[600px] scrollbar-hide">
            <AnimatePresence>
              {targets.map((target) => (
                <motion.div
                  key={target.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all space-y-3 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        target.risk === 'high' ? 'bg-red-500/20 text-red-500' : 
                        target.risk === 'medium' ? 'bg-yellow-500/20 text-yellow-500' : 
                        'bg-emerald-500/20 text-emerald-500'
                      }`}>
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-white font-medium text-sm">{target.name}</h4>
                        <p className="text-[10px] text-white/40">{target.location}</p>
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded text-[8px] font-bold uppercase tracking-tighter ${
                      target.status === 'tracked' ? 'bg-red-500 text-white' : 'bg-white/10 text-white/60'
                    }`}>
                      {target.status}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-white/20 uppercase tracking-widest">Oxirgi faollik:</span>
                    <span className="text-white/60">{target.lastSeen}</span>
                  </div>
                  <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className={`h-full ${
                      target.risk === 'high' ? 'w-full bg-red-500' : 
                      target.risk === 'medium' ? 'w-2/3 bg-yellow-500' : 
                      'w-1/3 bg-emerald-500'
                    }`} />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="p-6 rounded-2xl bg-red-500/5 border border-red-500/20 space-y-4">
            <div className="flex items-center space-x-2 text-red-500">
              <AlertTriangle className="w-4 h-4" />
              <h4 className="font-bold text-xs uppercase tracking-widest">Xavfsizlik Ogohlantirishi</h4>
            </div>
            <p className="text-[10px] text-white/40 leading-relaxed">
              Ushbu tizim faqat ochiq manbalardan (OSINT) olingan ma'lumotlarni simulyatsiya qiladi. Shaxsiy daxlsizlik qonunlariga rioya qiling.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

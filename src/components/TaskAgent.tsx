import React, { useState } from 'react';
import { Zap, Shield, Search, Mail, Calendar, Globe, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Task {
  id: string;
  title: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  logs: string[];
}

export const TaskAgent: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [command, setCommand] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleRunCommand = async () => {
    if (!command.trim()) return;
    setIsProcessing(true);
    
    const newTask: Task = {
      id: Date.now().toString(),
      title: command,
      status: 'running',
      progress: 0,
      logs: [`Agent ishga tushirildi: "${command}"`, "Talablar tahlil qilinmoqda...", "Tashqi vositalarga ulanmoqda..."]
    };

    setTasks(prev => [newTask, ...prev]);
    setCommand("");

    // Simulate agent execution
    for (let i = 1; i <= 5; i++) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setTasks(prev => prev.map(t => t.id === newTask.id ? {
        ...t,
        progress: i * 20,
        logs: [...t.logs, `Executing step ${i}: ${getStepDescription(i)}`]
      } : t));
    }

    setTasks(prev => prev.map(t => t.id === newTask.id ? { ...t, status: 'completed', progress: 100, logs: [...t.logs, "Vazifa muvaffaqiyatli yakunlandi."] } : t));
    setIsProcessing(false);
  };

  const getStepDescription = (step: number) => {
    const steps = [
      "Ma'lumotlar uchun veb-qidiruv o'tkazilmoqda",
      "Javob/harakat rejasi loyihalashtirilmoqda",
      "Xizmat ko'rsatuvchi bilan autentifikatsiya",
      "Yakuniy harakat bajarilmoqda",
      "Natijalar tekshirilmoqda"
    ];
    return steps[step - 1];
  };

  return (
    <div className="h-full flex flex-col p-8 space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-light text-white">Avtonom <span className="text-lime-500 font-bold">Agent</span></h1>
          <p className="text-white/40">Nova-ga murakkab buyruq bering va u qolganini hal qiladi.</p>
        </div>
        <div className="flex items-center space-x-2 px-4 py-2 rounded-full bg-lime-500/10 border border-lime-500/20 text-lime-500 text-xs font-bold uppercase tracking-widest">
          <Shield className="w-4 h-4" />
          <span>Xavfsiz Rejim Faol</span>
        </div>
      </div>

      <div className="relative">
        <input
          type="text"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleRunCommand()}
          placeholder="masalan, 'Kelasi oy uchun Tokyoga eng yaxshi reyslarni toping va top-3 variantni umumlashtiring'..."
          className="w-full bg-white/5 border border-white/10 rounded-2xl py-6 pl-8 pr-16 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-lime-500/50 transition-all"
        />
        <button
          onClick={handleRunCommand}
          disabled={!command.trim() || isProcessing}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-xl bg-lime-500 text-black hover:bg-lime-400 disabled:opacity-50 transition-all"
        >
          {isProcessing ? <Loader2 className="w-6 h-6 animate-spin" /> : <Zap className="w-6 h-6 fill-current" />}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-white/40">Faol va Oxirgi Vazifalar</h3>
          <div className="space-y-4">
            <AnimatePresence>
              {tasks.map((task) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {task.status === 'running' ? (
                        <Loader2 className="w-5 h-5 animate-spin text-lime-500" />
                      ) : task.status === 'completed' ? (
                        <CheckCircle2 className="w-5 h-5 text-lime-500" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      )}
                      <h4 className="text-white font-medium">{task.title}</h4>
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded ${
                      task.status === 'running' ? 'bg-lime-500/20 text-lime-500' : 'bg-white/10 text-white/40'
                    }`}>
                      {task.status === 'running' ? 'Bajarilmoqda' : 
                       task.status === 'completed' ? 'Tugallandi' : 'Xato'}
                    </span>
                  </div>
                  
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${task.progress}%` }}
                      className="h-full bg-lime-500"
                    />
                  </div>

                  <div className="bg-black/40 rounded-lg p-4 font-mono text-[10px] text-lime-500/60 space-y-1 max-h-32 overflow-y-auto scrollbar-hide">
                    {task.logs.map((log, i) => (
                      <div key={i} className="flex space-x-2">
                        <span className="opacity-40">[{new Date().toLocaleTimeString()}]</span>
                        <span>{log}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {tasks.length === 0 && (
              <div className="p-12 rounded-2xl border border-dashed border-white/10 flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                <Zap className="w-12 h-12" />
                <p>Faol vazifalar yo'q. Agentni boshlash uchun buyruq bering.</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-white/40">Imkoniyatlar</h3>
          <div className="space-y-3">
            <CapabilityItem icon={<Globe />} label="Veb-Syorfing" />
            <CapabilityItem icon={<Mail />} label="Email Boshqaruvi" />
            <CapabilityItem icon={<Calendar />} label="Rejalashtirish" />
            <CapabilityItem icon={<Search />} label="Ma'lumotlarni Chiqarish" />
          </div>

          <div className="p-6 rounded-2xl bg-lime-500/5 border border-lime-500/10 space-y-4">
            <h4 className="text-lime-500 font-medium flex items-center space-x-2">
              <Sparkles className="w-4 h-4" />
              <span>O'z-O'zini Rivojlantirish</span>
            </h4>
            <p className="text-white/40 text-xs leading-relaxed">
              Nova hozirda sizning afzalliklaringizdan o'rganmoqda. Evolutsiya jarayoni: 82%.
            </p>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full w-[82%] bg-lime-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function CapabilityItem({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center space-x-3 p-3 rounded-xl bg-white/5 border border-white/10 text-white/60">
      <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
        {React.cloneElement(icon as React.ReactElement<any>, { className: 'w-4 h-4' })}
      </div>
      <span className="text-sm">{label}</span>
    </div>
  );
}

function Sparkles(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
  );
}

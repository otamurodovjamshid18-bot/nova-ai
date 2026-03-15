import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Mic, Zap, Sparkles, Settings, Layout, Music, Play, User, Bot, Send, Image as ImageIcon, LogOut, Smartphone, ShieldCheck, History as HistoryIcon, Globe, ExternalLink, Search, Eye } from 'lucide-react';
import { Chat } from './components/Chat';
import { LiveAssistant } from './components/LiveAssistant';
import { MusicStudio } from './components/MusicStudio';
import { TaskAgent } from './components/TaskAgent';
import { DeviceControl } from './components/DeviceControl';
import { auth, signInWithGoogle, logOut, db, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';

import { SurveillanceDashboard } from './components/SurveillanceDashboard';

type Tab = 'chat' | 'live' | 'tasks' | 'create' | 'devices' | 'architect' | 'history' | 'apps' | 'surveillance';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [evolution, setEvolution] = useState(0);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setIsAuthReady(true);
      
      if (firebaseUser) {
        // Sync user profile and evolution progress
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
          await setDoc(userRef, {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            evolutionLevel: 0,
            lastActive: serverTimestamp()
          });
          setEvolution(0);
        } else {
          setEvolution(userDoc.data().evolutionLevel || 0);
          await updateDoc(userRef, { lastActive: serverTimestamp() });
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const incrementEvolution = async () => {
    if (user && evolution < 100) {
      const newLevel = Math.min(100, evolution + 1);
      setEvolution(newLevel);
      try {
        await updateDoc(doc(db, 'users', user.uid), { evolutionLevel: newLevel });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#050505] p-6 text-center space-y-8">
        <div className="atmosphere" />
        <div className="w-20 h-20 rounded-3xl bg-lime-500 flex items-center justify-center shadow-2xl shadow-lime-500/20">
          <Zap className="text-black w-12 h-12 fill-current" />
        </div>
        <div className="space-y-2">
          <h1 className="text-5xl font-light tracking-tight text-white">Super Hacker <span className="text-lime-500 font-bold">Nova</span></h1>
          <p className="text-white/40 max-w-md">Autonomous Intelligence System. Self-evolving, multi-device control, and dynamic code synthesis.</p>
        </div>
        <button
          onClick={signInWithGoogle}
          className="flex items-center space-x-3 px-8 py-4 rounded-2xl bg-white text-black font-bold hover:bg-white/90 transition-all shadow-xl"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
          <span>Continue with Google</span>
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-sans selection:bg-emerald-500/30">
      <div className="atmosphere" />
      
      {/* Sidebar / Navigation */}
      <nav className="fixed left-6 top-1/2 -translate-y-1/2 z-50 flex flex-col space-y-4">
        <NavButton 
          active={activeTab === 'chat'} 
          onClick={() => setActiveTab('chat')} 
          icon={<MessageSquare className="w-6 h-6" />} 
          label="Chat"
        />
        <NavButton 
          active={activeTab === 'live'} 
          onClick={() => setActiveTab('live')} 
          icon={<Mic className="w-6 h-6" />} 
          label="Jonli"
        />
        <NavButton 
          active={activeTab === 'create'} 
          onClick={() => setActiveTab('create')} 
          icon={<Sparkles className="w-6 h-6" />} 
          label="Yaratish"
        />
        <NavButton 
          active={activeTab === 'devices'} 
          onClick={() => setActiveTab('devices')} 
          icon={<Smartphone className="w-6 h-6" />} 
          label="Qurilmalar"
        />
        <NavButton 
          active={activeTab === 'architect'} 
          onClick={() => setActiveTab('architect')} 
          icon={<ShieldCheck className="w-6 h-6" />} 
          label="Arxitektor"
        />
        <NavButton 
          active={activeTab === 'apps'} 
          onClick={() => setActiveTab('apps')} 
          icon={<Globe className="w-6 h-6" />} 
          label="Ilovalar"
        />
        <NavButton 
          active={activeTab === 'surveillance'} 
          onClick={() => setActiveTab('surveillance')} 
          icon={<Eye className="w-6 h-6" />} 
          label="Kuzatuv"
        />
        <NavButton 
          active={activeTab === 'history'} 
          onClick={() => setActiveTab('history')} 
          icon={<HistoryIcon className="w-6 h-6" />} 
          label="Tarix"
        />
        <NavButton 
          active={activeTab === 'tasks'} 
          onClick={() => setActiveTab('tasks')} 
          icon={<Zap className="w-6 h-6" />} 
          label="Vazifalar"
        />
      </nav>

      {/* Main Content */}
      <main className="pl-24 pr-6 py-12 h-screen overflow-hidden transform-gpu">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="h-full overflow-y-auto scrollbar-hide will-change-transform"
          >
            {activeTab === 'chat' && <Chat onInteraction={incrementEvolution} />}
            {activeTab === 'live' && <LiveAssistant />}
            {activeTab === 'create' && <CreationStudio />}
            {activeTab === 'devices' && <DeviceControl />}
            {activeTab === 'architect' && <ArchitectMode />}
            {activeTab === 'apps' && <AppExplorer />}
            {activeTab === 'surveillance' && <SurveillanceDashboard />}
            {activeTab === 'history' && <HistoryMode />}
            {activeTab === 'tasks' && <TaskAgent />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Top Bar */}
      <header className="fixed top-0 left-0 right-0 p-6 flex justify-between items-center pointer-events-none z-40">
        <div className="flex items-center space-x-3 pointer-events-auto">
          <div className="w-8 h-8 rounded-lg bg-lime-500 flex items-center justify-center shadow-lg shadow-lime-500/20">
            <Zap className="text-black w-5 h-5 fill-current" />
          </div>
          <span className="text-xl font-light tracking-tighter text-white uppercase">Hacker <span className="text-lime-500 font-bold">Nova</span></span>
        </div>
        
        <div className="flex items-center space-x-6 pointer-events-auto">
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold tracking-widest uppercase text-lime-500">
            <div className="w-1.5 h-1.5 rounded-full bg-lime-500 animate-pulse" />
            <span>Evolutsiya: {evolution}%</span>
          </div>

          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-lime-500/10 border border-lime-500/20 text-[10px] font-bold tracking-widest uppercase text-lime-500">
            <Zap className="w-3 h-3 fill-current" />
            <span>Turbo Rejim: ON</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-bold text-white uppercase tracking-widest">{user.displayName}</p>
              <p className="text-[8px] text-white/40 uppercase tracking-widest">Avtorizatsiya qilingan</p>
            </div>
            <button 
              onClick={logOut}
              className="p-2 rounded-full bg-white/5 border border-white/10 text-white/60 hover:text-red-500 transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}

const NavButton = React.memo(({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => {
  return (
    <button
      onClick={onClick}
      className={`group relative p-4 rounded-2xl transition-all duration-300 transform-gpu ${
        active 
          ? 'bg-lime-500 text-black shadow-xl shadow-lime-500/20 scale-105' 
          : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white border border-white/5'
      }`}
    >
      {icon}
      <span className="absolute left-full ml-4 px-2 py-1 rounded bg-white text-black text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
        {label}
      </span>
    </button>
  );
});

function CreationStudio() {
  const [view, setView] = useState<'main' | 'music'>('main');

  if (view === 'music') {
    return (
      <div className="h-full relative">
        <button 
          onClick={() => setView('main')}
          className="absolute top-0 left-0 text-white/40 hover:text-white text-xs uppercase font-bold tracking-widest flex items-center space-x-2"
        >
          <span>← Back to Studio</span>
        </button>
        <MusicStudio />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center text-center space-y-8">
      <div className="max-w-2xl space-y-4">
        <h1 className="text-6xl font-light tracking-tight text-white">Creation Studio</h1>
        <p className="text-white/40 text-lg">
          Harness the power of Veo 3.1 and Imagen 4.0 to bring your ideas to life.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
        <CreationCard 
          title="Visual Arts" 
          desc="Generate high-fidelity images with Imagen 4.0" 
          icon={<ImageIcon className="w-8 h-8" />}
          color="bg-blue-500"
          onClick={() => {}}
        />
        <CreationCard 
          title="Cinematics" 
          desc="Create 1080p videos with Veo 3.1" 
          icon={<Play className="w-8 h-8" />}
          color="bg-purple-500"
          onClick={() => {}}
        />
        <CreationCard 
          title="Sonic Waves" 
          desc="Compose original music and soundscapes" 
          icon={<Music className="w-8 h-8" />}
          color="bg-lime-500"
          onClick={() => setView('music')}
        />
      </div>
    </div>
  );
}

function CreationCard({ title, desc, icon, color, onClick }: { title: string; desc: string; icon: React.ReactNode; color: string; onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className="group p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-left space-y-4 cursor-pointer"
    >
      <div className={`w-14 h-14 rounded-2xl ${color}/20 flex items-center justify-center text-white group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <h3 className="text-xl font-medium text-white">{title}</h3>
      <p className="text-white/40 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

function ArchitectMode() {
  return (
    <div className="h-full flex flex-col p-8 space-y-8 max-w-5xl mx-auto">
      <div className="space-y-2">
        <h1 className="text-4xl font-light text-white">Tizim <span className="text-lime-500 font-bold">Arxitektori</span></h1>
        <p className="text-white/40">Tizimni o'zgartirish yoki yangi ilova modullarini yaratishni so'rang.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-3xl bg-white/5 border border-white/10 space-y-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Bot className="w-24 h-24" />
          </div>
          <div className="w-12 h-12 rounded-2xl bg-lime-500/20 flex items-center justify-center text-lime-500">
            <Bot className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-medium text-white">O'zini-O'zi O'zgartirish</h3>
          <p className="text-white/40 text-sm">Nova o'z komponentlarini sizning talablaringiz asosida qayta yoza oladi. O'zgartirmoqchi bo'lgan xususiyatni tasvirlab bering.</p>
          <div className="pt-4">
            <textarea 
              placeholder="Tizim o'zgarishini tasvirlang..."
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white text-sm focus:outline-none focus:ring-2 focus:ring-lime-500/50 h-32 font-mono"
            />
            <button className="mt-4 w-full py-3 rounded-xl bg-lime-500 text-black font-bold text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all">Qayta Yozishni Boshlash</button>
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-white/5 border border-white/10 space-y-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Layout className="w-24 h-24" />
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center text-blue-500">
            <Layout className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-medium text-white">Ilova Sintezi</h3>
          <p className="text-white/40 text-sm">Butun ilova modullari yoki mustaqil vositalarni yarating. Nova struktura va mantiqni loyihalashtiradi.</p>
          <div className="pt-4">
            <textarea 
              placeholder="Yangi ilova/modulni tasvirlang..."
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 h-32 font-mono"
            />
            <button className="mt-4 w-full py-3 rounded-xl bg-blue-500 text-white font-bold text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all">Modulni Sintez Qilish</button>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-lime-500/5 border border-lime-500/20 flex items-center space-x-4">
        <div className="w-2 h-2 rounded-full bg-lime-500 animate-pulse" />
        <p className="text-xs text-lime-500 font-mono">TIZIM HOLATI: DINAMIK REKONFIGURATSIYA UCHUN TAYYOR. FOYDALANUVCHI KIRISHINI KUTMOQDA.</p>
      </div>
    </div>
  );
}

function AppExplorer() {
  const [url, setUrl] = useState('');
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const quickApps = [
    { name: 'Google', url: 'https://www.google.com/search?igu=1', icon: 'https://www.google.com/favicon.ico' },
    { name: 'Wikipedia', url: 'https://uz.wikipedia.org', icon: 'https://uz.wikipedia.org/favicon.ico' },
    { name: 'Calculator', url: 'https://www.desmos.com/scientific', icon: 'https://www.desmos.com/favicon.ico' },
    { name: 'Maps', url: 'https://www.google.com/maps/embed', icon: 'https://www.google.com/favicon.ico' },
    { name: 'Translator', url: 'https://www.bing.com/translator', icon: 'https://www.bing.com/favicon.ico' },
  ];

  const handleOpen = (targetUrl: string) => {
    let formattedUrl = targetUrl;
    if (!targetUrl.startsWith('http')) {
      formattedUrl = `https://${targetUrl}`;
    }
    setActiveUrl(formattedUrl);
    setIsLoading(true);
  };

  return (
    <div className="h-full flex flex-col p-8 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-light text-white">Ilova <span className="text-lime-500 font-bold">Markazi</span></h1>
          <p className="text-white/40">Veb-ilovalarni Nova ichida yuklamasdan oching.</p>
        </div>
        {activeUrl && (
          <button 
            onClick={() => setActiveUrl(null)}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white text-xs font-bold uppercase tracking-widest transition-all"
          >
            Markazga qaytish
          </button>
        )}
      </div>

      {!activeUrl ? (
        <div className="flex-1 flex flex-col space-y-8">
          <div className="relative group">
            <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none text-white/20 group-focus-within:text-lime-500 transition-colors">
              <Search className="w-5 h-5" />
            </div>
            <input 
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleOpen(url)}
              placeholder="URL manzilini kiriting (masalan: google.com)..."
              className="w-full bg-white/5 border border-white/10 rounded-3xl py-6 pl-16 pr-32 text-white text-lg focus:outline-none focus:ring-2 focus:ring-lime-500/50 transition-all"
            />
            <button 
              onClick={() => handleOpen(url)}
              className="absolute right-4 top-1/2 -translate-y-1/2 px-6 py-3 rounded-2xl bg-lime-500 text-black font-bold text-xs uppercase tracking-widest hover:bg-lime-400 transition-all"
            >
              Ochish
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {quickApps.map((app) => (
              <button
                key={app.name}
                onClick={() => handleOpen(app.url)}
                className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-lime-500/50 transition-all flex flex-col items-center space-y-3 group"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center overflow-hidden group-hover:scale-110 transition-transform">
                  <img src={app.icon} alt={app.name} className="w-6 h-6 opacity-60 group-hover:opacity-100 transition-opacity" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/40 group-hover:text-white">{app.name}</span>
              </button>
            ))}
          </div>

          <div className="p-6 rounded-2xl bg-yellow-500/5 border border-yellow-500/20 flex items-start space-x-4">
            <div className="w-2 h-2 rounded-full bg-yellow-500 mt-1.5" />
            <p className="text-xs text-yellow-500/80 leading-relaxed">
              DIQQAT: Ba'zi veb-saytlar xavfsizlik choralari (X-Frame-Options) tufayli iframe ichida ochilmasligi mumkin. Agar sayt yuklanmasa, u tashqi oynada ochilishi kerak.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 bg-black rounded-3xl border border-white/10 overflow-hidden relative shadow-2xl">
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10 space-y-4">
              <Loader2 className="w-8 h-8 animate-spin text-lime-500" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-lime-500 animate-pulse">Ilova yuklanmoqda...</p>
            </div>
          )}
          <iframe 
            src={activeUrl}
            className="w-full h-full border-none"
            onLoad={() => setIsLoading(false)}
            title="App Explorer"
            sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
          />
        </div>
      )}
    </div>
  );
}

function HistoryMode() {
  const logs = [
    { id: 1, time: "12:45:01", event: "Tizim yadrosi v3.1 ga yangilandi", status: "success" },
    { id: 2, time: "12:48:22", event: "Yangi foydalanuvchi avtorizatsiyasi", status: "info" },
    { id: 3, time: "13:02:15", event: "Evolutsiya darajasi +5% ga oshdi", status: "success" },
    { id: 4, time: "13:15:44", event: "Qurilma 'Living Room Light' ulandi", status: "info" },
    { id: 5, time: "13:20:00", event: "Arxitektor moduli faollashtirildi", status: "warning" },
  ];

  return (
    <div className="h-full flex flex-col p-8 space-y-8 max-w-5xl mx-auto font-mono">
      <div className="space-y-2">
        <h1 className="text-4xl font-light text-white font-sans">Tizim <span className="text-lime-500 font-bold">Tarixi</span></h1>
        <p className="text-white/40 font-sans">Nova-ning barcha harakatlari va tizim jurnallari.</p>
      </div>

      <div className="flex-1 bg-black/40 border border-white/10 rounded-3xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-widest text-white/40">Vaqt</span>
          <span className="text-[10px] uppercase tracking-widest text-white/40">Hodisa</span>
          <span className="text-[10px] uppercase tracking-widest text-white/40">Holat</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {logs.map(log => (
            <div key={log.id} className="grid grid-cols-[100px_1fr_100px] gap-4 py-2 border-b border-white/5 hover:bg-white/5 transition-colors">
              <span className="text-lime-500/60 text-xs">{log.time}</span>
              <span className="text-white/80 text-xs">{log.event}</span>
              <span className={`text-[10px] uppercase font-bold text-right ${
                log.status === 'success' ? 'text-emerald-500' : 
                log.status === 'warning' ? 'text-yellow-500' : 'text-blue-500'
              }`}>{log.status}</span>
            </div>
          ))}
        </div>
        <div className="p-4 bg-lime-500/5 text-[10px] text-lime-500/60 flex items-center justify-center space-x-2">
          <Loader2 className="w-3 h-3 animate-spin" />
          <span>REAL VAQT REJIMIDA JURNALLARNI KUZATISH...</span>
        </div>
      </div>
    </div>
  );
}

function Loader2(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/></svg>
  );
}

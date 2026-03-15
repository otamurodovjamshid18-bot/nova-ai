import React, { useState, useEffect } from 'react';
import { Smartphone, Power, Thermometer, Lock, Camera, Volume2, Plus, Trash2, Loader2, Wifi, WifiOff, Bot, Send, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc, writeBatch } from 'firebase/firestore';
import { GoogleGenAI, Type } from "@google/genai";

interface Device {
  id: string;
  name: string;
  type: 'light' | 'thermostat' | 'lock' | 'camera' | 'speaker';
  status: 'online' | 'offline';
  state: any;
  ownerUid: string;
}

export const DeviceControl: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<Device['type']>('light');
  const [loading, setLoading] = useState(true);
  const [novaCommand, setNovaCommand] = useState("");
  const [isNovaProcessing, setIsNovaProcessing] = useState(false);
  const [novaResponse, setNovaResponse] = useState("");

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(collection(db, 'devices'), where('ownerUid', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const deviceList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Device));
      setDevices(deviceList);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'devices');
    });

    return () => unsubscribe();
  }, []);

  const handleNovaCommand = async () => {
    if (!novaCommand.trim() || !auth.currentUser) return;
    setIsNovaProcessing(true);
    setNovaResponse("");

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const deviceContext = devices.map(d => ({ id: d.id, name: d.name, type: d.type, on: d.state.on }));
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `User command: "${novaCommand}". 
        Available devices: ${JSON.stringify(deviceContext)}. 
        Task: Decide which devices to toggle based on the command. 
        Return a JSON array of device IDs to toggle. If no devices match, return an empty array.
        Also provide a short confirmation message in Uzbek.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              deviceIdsToToggle: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              message: { type: Type.STRING }
            },
            required: ["deviceIdsToToggle", "message"]
          }
        }
      });

      const result = JSON.parse(response.text);
      setNovaResponse(result.message);

      if (result.deviceIdsToToggle.length > 0) {
        const batch = writeBatch(db);
        result.deviceIdsToToggle.forEach((id: string) => {
          const device = devices.find(d => d.id === id);
          if (device) {
            const deviceRef = doc(db, 'devices', id);
            batch.update(deviceRef, {
              state: { ...device.state, on: !device.state.on }
            });
          }
        });
        await batch.commit();
      }
      
      setNovaCommand("");
    } catch (error) {
      console.error("Nova Command Error:", error);
      setNovaResponse("Kechirasiz, buyruqni bajarishda xatolik yuz berdi.");
    } finally {
      setIsNovaProcessing(false);
    }
  };

  const addDevice = async () => {
    if (!newName.trim() || !auth.currentUser) return;
    try {
      await addDoc(collection(db, 'devices'), {
        name: newName,
        type: newType,
        status: 'online',
        state: newType === 'light' ? { on: false, brightness: 100 } : {},
        ownerUid: auth.currentUser.uid
      });
      setNewName("");
      setIsAdding(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'devices');
    }
  };

  const toggleDevice = async (device: Device) => {
    try {
      const deviceRef = doc(db, 'devices', device.id);
      await updateDoc(deviceRef, {
        state: { ...device.state, on: !device.state.on }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `devices/${device.id}`);
    }
  };

  const deleteDevice = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'devices', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `devices/${id}`);
    }
  };

  const getIcon = (type: Device['type']) => {
    switch (type) {
      case 'light': return <Power />;
      case 'thermostat': return <Thermometer />;
      case 'lock': return <Lock />;
      case 'camera': return <Camera />;
      case 'speaker': return <Volume2 />;
    }
  };

  return (
    <div className="h-full flex flex-col p-8 space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-light text-white">Qurilmalar <span className="text-lime-500 font-bold">Boshqaruvi</span></h1>
          <p className="text-white/40">Aqlli uy va IoT qurilmalaringizni boshqaring.</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center space-x-2 px-6 py-2 rounded-full bg-lime-500 text-black font-medium hover:bg-lime-400 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Qurilma Qo'shish</span>
          </button>
        </div>
      </div>

      {/* Nova Command Center */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4">
        <div className="flex items-center space-x-3 text-lime-500">
          <Bot className="w-5 h-5" />
          <h3 className="text-sm font-bold uppercase tracking-widest">Nova Buyruqlar Markazi</h3>
        </div>
        <div className="relative">
          <input
            type="text"
            value={novaCommand}
            onChange={(e) => setNovaCommand(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleNovaCommand()}
            placeholder="masalan, 'Hamma chiroqlarni yoq' yoki 'Kalonkani o'chir'..."
            className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-lime-500/50 transition-all"
          />
          <button
            onClick={handleNovaCommand}
            disabled={!novaCommand.trim() || isNovaProcessing}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-lime-500 text-black hover:bg-lime-400 disabled:opacity-50 transition-all"
          >
            {isNovaProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
        <AnimatePresence>
          {novaResponse && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center space-x-2 text-lime-500/80 text-xs font-mono"
            >
              <Sparkles className="w-3 h-3" />
              <span>{novaResponse}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-lime-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <AnimatePresence>
            {devices.map((device) => (
              <motion.div
                key={device.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`p-6 rounded-3xl border transition-all ${
                  device.state.on ? 'bg-lime-500/10 border-lime-500/30' : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="flex justify-between items-start mb-6">
                  <div className={`p-3 rounded-2xl ${device.state.on ? 'bg-lime-500 text-black' : 'bg-white/5 text-white/40'}`}>
                    {getIcon(device.type)}
                  </div>
                  <div className="flex items-center space-x-2">
                    {device.status === 'online' ? <Wifi className="w-4 h-4 text-lime-500" /> : <WifiOff className="w-4 h-4 text-red-500" />}
                    <button onClick={() => deleteDevice(device.id)} className="p-2 text-white/20 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1 mb-6">
                  <h3 className="text-xl font-medium text-white">{device.name}</h3>
                  <p className="text-white/40 text-xs uppercase tracking-widest font-bold">{device.type}</p>
                </div>

                <button
                  onClick={() => toggleDevice(device)}
                  className={`w-full py-3 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all ${
                    device.state.on ? 'bg-lime-500 text-black' : 'bg-white/10 text-white/60 hover:bg-white/20'
                  }`}
                >
                  {device.state.on ? "O'chirish" : "Yoqish"}
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add Device Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 space-y-6"
            >
              <h2 className="text-2xl font-light text-white">Yangi Qurilma Qo'shish</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Qurilma Nomi</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="masalan, Mehmonxona Chirog'i"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-lime-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Qurilma Turi</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['light', 'thermostat', 'lock', 'camera', 'speaker'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setNewType(type as any)}
                        className={`p-3 rounded-xl border text-[10px] font-bold uppercase tracking-widest transition-all ${
                          newType === type ? 'bg-lime-500 border-lime-500 text-black' : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'
                        }`}
                      >
                        {type === 'light' ? 'Chiroq' : 
                         type === 'thermostat' ? 'Termostat' :
                         type === 'lock' ? 'Qulf' :
                         type === 'camera' ? 'Kamera' : 'Kalonka'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setIsAdding(false)}
                  className="flex-1 py-3 rounded-xl bg-white/5 text-white font-medium hover:bg-white/10 transition-all"
                >
                  Bekor qilish
                </button>
                <button
                  onClick={addDevice}
                  className="flex-1 py-3 rounded-xl bg-lime-500 text-black font-medium hover:bg-lime-400 transition-all"
                >
                  Ulash
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

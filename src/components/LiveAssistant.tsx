import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { Mic, MicOff, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const LiveAssistant: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<any>(null);
  const audioQueueRef = useRef<Int16Array[]>([]);
  const isPlayingRef = useRef(false);

  const startSession = async () => {
    setIsConnecting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });

      const session = await ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: "Siz Nova-siz, foydali va do'stona jonli yordamchi. Tabiiy va qisqa gapiring.",
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsActive(true);
            startStreaming(session);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn?.parts[0]?.inlineData?.data) {
              const base64Audio = message.serverContent.modelTurn.parts[0].inlineData.data;
              const audioData = base64ToUint8Array(base64Audio);
              const pcmData = new Int16Array(audioData.buffer);
              audioQueueRef.current.push(pcmData);
              if (!isPlayingRef.current) playNextChunk();
            }
            
            if (message.serverContent?.interrupted) {
              audioQueueRef.current = [];
              isPlayingRef.current = false;
            }

            if (message.serverContent?.modelTurn?.parts[0]?.text) {
              setTranscript(prev => prev + " " + message.serverContent?.modelTurn?.parts[0]?.text);
            }
          },
          onclose: () => stopSession(),
          onerror: (err) => {
            console.error("Live API Error:", err);
            stopSession();
          }
        }
      });
      sessionRef.current = session;
    } catch (error) {
      console.error("Failed to start live session:", error);
      setIsConnecting(false);
    }
  };

  const startStreaming = (session: any) => {
    const processor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
    const source = audioContextRef.current!.createMediaStreamSource(streamRef.current!);
    source.connect(processor);
    processor.connect(audioContextRef.current!.destination);

    processor.onaudioprocess = (e) => {
      if (isMuted) return;
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmData = floatTo16BitPCM(inputData);
      const base64Data = uint8ArrayToBase64(new Uint8Array(pcmData.buffer));
      session.sendRealtimeInput({
        media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
      });
    };
  };

  const playNextChunk = async () => {
    if (audioQueueRef.current.length === 0) {
      isPlayingRef.current = false;
      return;
    }

    isPlayingRef.current = true;
    const pcmData = audioQueueRef.current.shift()!;
    const floatData = new Float32Array(pcmData.length);
    for (let i = 0; i < pcmData.length; i++) {
      floatData[i] = pcmData[i] / 32768.0;
    }

    const buffer = audioContextRef.current!.createBuffer(1, floatData.length, 16000);
    buffer.getChannelData(0).set(floatData);
    const source = audioContextRef.current!.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current!.destination);
    source.onended = playNextChunk;
    source.start();
  };

  const stopSession = () => {
    sessionRef.current?.close();
    streamRef.current?.getTracks().forEach(track => track.stop());
    audioContextRef.current?.close();
    setIsActive(false);
    setIsConnecting(false);
    setTranscript("");
  };

  const floatTo16BitPCM = (input: Float32Array) => {
    const output = new Int16Array(input.length);
    for (let i = 0; i < input.length; i++) {
      const s = Math.max(-1, Math.min(1, input[i]));
      output[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return output;
  };

  const base64ToUint8Array = (base64: string) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  };

  const uint8ArrayToBase64 = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-8">
      <div className="relative">
        <motion.div
          animate={isActive ? { scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] } : {}}
          transition={{ repeat: Infinity, duration: 2 }}
          className={`w-48 h-48 rounded-full flex items-center justify-center border-4 ${
            isActive ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/20 bg-white/5'
          }`}
        >
          {isConnecting ? (
            <Loader2 className="w-12 h-12 text-white animate-spin" />
          ) : isActive ? (
            <Volume2 className="w-16 h-16 text-emerald-500" />
          ) : (
            <Mic className="w-16 h-16 text-white/40" />
          )}
        </motion.div>
        
        {isActive && (
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          </div>
        )}
      </div>

      <div className="text-center max-w-md">
        <h2 className="text-2xl font-light text-white mb-2">
          {isActive ? "Nova tinglamoqda..." : "Gaplashishga tayyormisiz?"}
        </h2>
        <p className="text-white/60 text-sm">
          {isActive 
            ? "Tabiiy gapiring. Men real vaqt rejimida tushunaman va javob beraman."
            : "Jonli ovozli seansni boshlash uchun quyidagi tugmani bosing."}
        </p>
      </div>

      <button
        onClick={isActive ? stopSession : startSession}
        disabled={isConnecting}
        className={`px-8 py-3 rounded-full font-medium transition-all ${
          isActive 
            ? 'bg-red-500/20 text-red-500 border border-red-500/50 hover:bg-red-500/30'
            : 'bg-white text-black hover:bg-white/90'
        } disabled:opacity-50`}
      >
        {isConnecting ? "Ulanmoqda..." : isActive ? "Seansni Yakunlash" : "Jonli Seansni Boshlash"}
      </button>

      <AnimatePresence>
        {transcript && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="w-full max-w-2xl bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10"
          >
            <p className="text-white/80 font-serif italic text-lg leading-relaxed">
              "{transcript}"
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

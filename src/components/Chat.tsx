import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, Video as VideoIcon, Sparkles, User, Bot, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { Message } from '../types';
import { generateText, generateImage, generateVideo } from '../services/gemini';

interface ChatProps {
  onInteraction?: () => void;
}

export const Chat: React.FC<ChatProps> = ({ onInteraction }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: "Salom! Men Super Hacker Nova-man. Tizimni o'zgartirish yoki biror narsa yaratishda yordam bera olamanmi?", timestamp: Date.now(), type: 'text' }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'text' | 'image' | 'video'>('text');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    onInteraction?.();

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
      type: 'text'
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      let assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "",
        timestamp: Date.now(),
        type: mode
      };

      if (mode === 'text') {
        const text = await generateText(input);
        assistantMsg.content = text || "I'm sorry, I couldn't generate a response.";
      } else if (mode === 'image') {
        const imageUrl = await generateImage(input);
        assistantMsg.mediaUrl = imageUrl;
        assistantMsg.content = `Generated image for: "${input}"`;
      } else if (mode === 'video') {
        const videoUrl = await generateVideo(input);
        assistantMsg.mediaUrl = videoUrl;
        assistantMsg.content = `Generated video for: "${input}"`;
      }

      setMessages(prev => [...prev, assistantMsg]);
    } catch (error: any) {
      console.error("Generation error:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Error: ${error.message}`,
        timestamp: Date.now(),
        type: 'text'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-black/20 backdrop-blur-2xl rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-4 border-bottom border-white/10 flex items-center justify-between bg-white/5">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-lime-500 flex items-center justify-center">
            <Sparkles className="text-black w-6 h-6" />
          </div>
          <div>
            <h3 className="text-white font-medium">Nova Intellekti</h3>
            <p className="text-white/40 text-xs">Gemini 3.1 Pro tomonidan quvvatlanadi</p>
          </div>
        </div>
        
        <div className="flex bg-white/5 rounded-full p-1 border border-white/10">
          {(['text', 'image', 'video'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                mode === m ? 'bg-white text-black' : 'text-white/60 hover:text-white'
              }`}
            >
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide transform-gpu will-change-transform"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
            <Bot className="w-16 h-16 text-white" />
            <p className="text-white max-w-xs">
              Start a conversation or ask me to create something amazing.
            </p>
          </div>
        )}
        
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={`flex transform-gpu ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[85%] space-x-3 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user' ? 'bg-white/10' : 'bg-lime-500/20 text-lime-500'
              }`}>
                {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              
              <div className={`p-4 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-white text-black' 
                  : 'bg-white/5 border border-white/10 text-white'
              }`}>
                {msg.type === 'text' ? (
                  <div className="markdown-body prose prose-invert max-w-none">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                ) : msg.mediaUrl ? (
                  <div className="space-y-3">
                    {msg.type === 'image' ? (
                      <img 
                        src={msg.mediaUrl} 
                        alt="Generated" 
                        className="rounded-lg w-full h-auto shadow-lg"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <video 
                        src={msg.mediaUrl} 
                        controls 
                        className="rounded-lg w-full h-auto shadow-lg"
                      />
                    )}
                    <p className="text-xs opacity-60 italic">{msg.content}</p>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Generating {msg.type}...</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
        {isLoading && mode === 'text' && (
          <div className="flex justify-start">
            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
              <Loader2 className="w-5 h-5 animate-spin text-lime-500" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-6 bg-white/5 border-t border-white/10">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={
              mode === 'text' ? "Biror narsa so'rang..." : 
              mode === 'image' ? "Yaratish uchun rasm tavsifini yozing..." : 
              "Video yaratish uchun tavsif yozing..."
            }
            className="w-full bg-white/10 border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-lime-500/50 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 p-3 rounded-xl bg-lime-500 text-black hover:bg-lime-400 disabled:opacity-50 disabled:hover:bg-lime-500 transition-all"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
        <div className="mt-3 flex items-center space-x-4 text-[10px] text-white/30 uppercase tracking-widest font-bold">
          <div className="flex items-center space-x-1">
            <Sparkles className="w-3 h-3" />
            <span>Multimodal Dvigatel Faol</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-1.5 h-1.5 rounded-full bg-lime-500 animate-pulse" />
            <span>Tayyor</span>
          </div>
        </div>
      </div>
    </div>
  );
};

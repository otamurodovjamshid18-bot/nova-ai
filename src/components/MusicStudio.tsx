import React, { useState } from 'react';
import { Music, Play, Pause, Loader2, Sparkles, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const MusicStudio: React.FC = () => {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAudio, setGeneratedAudio] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      // Simulating music generation using TTS or a placeholder for now
      // In a real scenario, we'd use a specific music generation API
      await new Promise(resolve => setTimeout(resolve, 3000));
      setGeneratedAudio("https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3");
    } catch (error) {
      console.error("Music generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 space-y-8">
      <div className="text-center space-y-4 max-w-2xl">
        <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto text-emerald-500">
          <Music className="w-8 h-8" />
        </div>
        <h1 className="text-5xl font-light tracking-tight text-white">Sonic Waves</h1>
        <p className="text-white/40 text-lg">
          Compose original music, ambient soundscapes, or cinematic scores with a simple description.
        </p>
      </div>

      <div className="w-full max-w-2xl space-y-6">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the mood, genre, and instruments (e.g., 'A lo-fi hip hop beat with a melancholic piano and rain sounds')..."
            className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-6 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all resize-none"
          />
          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || isGenerating}
            className="absolute bottom-4 right-4 px-6 py-2 bg-emerald-500 text-black rounded-xl font-medium hover:bg-emerald-400 disabled:opacity-50 transition-all flex items-center space-x-2"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{isGenerating ? "Composing..." : "Compose"}</span>
          </button>
        </div>

        <AnimatePresence>
          {generatedAudio && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between"
            >
              <div className="flex items-center space-x-4">
                <button
                  onClick={togglePlay}
                  className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:bg-white/90 transition-all"
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current" />}
                </button>
                <div>
                  <p className="text-white font-medium">Generated Composition</p>
                  <p className="text-white/40 text-xs uppercase tracking-widest font-bold">OmniAI Sonic Engine</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 text-emerald-500">
                <Volume2 className="w-5 h-5" />
                <div className="flex space-x-0.5 items-end h-4">
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ height: isPlaying ? [4, 16, 4] : 4 }}
                      transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }}
                      className="w-1 bg-emerald-500 rounded-full"
                    />
                  ))}
                </div>
              </div>
              <audio
                ref={audioRef}
                src={generatedAudio}
                onEnded={() => setIsPlaying(false)}
                className="hidden"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl">
        {['Lo-Fi', 'Cinematic', 'Cyberpunk', 'Ambient'].map((genre) => (
          <button
            key={genre}
            onClick={() => setPrompt(`A ${genre.toLowerCase()} track with...`)}
            className="p-4 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 transition-all text-sm"
          >
            {genre}
          </button>
        ))}
      </div>
    </div>
  );
};

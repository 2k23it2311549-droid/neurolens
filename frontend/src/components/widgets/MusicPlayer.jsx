import React, { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Music } from 'lucide-react';

const MusicPlayer = () => {
    const [isPlaying, setIsPlaying] = useState(false);

    return (
        <div className="bg-surface/50 backdrop-blur-md border border-white/5 rounded-2xl p-4 mt-6">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Music className="w-4 h-4 text-primary" />
                    <span className="text-sm font-semibold text-white/90">Mood-Sync Recommendation</span>
                </div>
                <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded text-xs border border-primary/20">
                    UPLIFTING MODE
                </span>
            </div>

            <div className="flex items-center gap-4 bg-black/20 p-3 rounded-xl border border-white/5">
                {/* Album Art Placeholder */}
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg shadow-lg flex-shrink-0" />

                <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold truncate">Neon Serenity</h4>
                    <p className="text-xs text-secondary truncate">Synthwave Collective</p>
                </div>

                <div className="flex items-center gap-2">
                    <button className="p-1.5 hover:bg-white/10 rounded-full transition-colors">
                        <SkipBack className="w-4 h-4 text-secondary" />
                    </button>
                    <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg hover:bg-primary/90 transition-transform active:scale-95"
                    >
                        {isPlaying ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white ml-0.5" />}
                    </button>
                    <button className="p-1.5 hover:bg-white/10 rounded-full transition-colors">
                        <SkipForward className="w-4 h-4 text-secondary" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MusicPlayer;

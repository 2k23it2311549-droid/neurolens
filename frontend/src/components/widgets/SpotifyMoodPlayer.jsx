import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';

// ── Curated Spotify Playlists per Emotion ─────────────────────────────────────
// Each entry maps an emotion to one or more public Spotify playlists:
//   { id: Spotify playlist ID, name: display label, description: why this helps }
const MOOD_PLAYLISTS = {
    happy: {
        emoji: '😊',
        label: 'Keep the good vibes going',
        color: 'from-yellow-500/20 to-amber-500/10 border-yellow-500/20',
        accent: 'text-yellow-400',
        playlists: [
            { id: '37i9dQZF1DXdPec7aLTmlC', name: 'Happy Hits!', desc: 'Upbeat tracks to celebrate your mood' },
            { id: '37i9dQZF1DX3rxVfibe1L0', name: 'Mood Booster', desc: 'Positive energy anthems' },
        ],
    },
    sad: {
        emoji: '💙',
        label: 'Gentle music — you\'re not alone',
        color: 'from-blue-500/20 to-indigo-500/10 border-blue-500/20',
        accent: 'text-blue-400',
        playlists: [
            { id: '37i9dQZF1DX7qK8ma5wgG1', name: 'Life Sucks', desc: 'Songs that understand dark days' },
            { id: '37i9dQZF1DWSqBruwoIXkA', name: 'Sad Indie', desc: 'Soft, reflective indie tracks' },
        ],
    },
    angry: {
        emoji: '🔴',
        label: 'Release the tension safely',
        color: 'from-red-500/20 to-rose-500/10 border-red-500/20',
        accent: 'text-red-400',
        playlists: [
            { id: '37i9dQZF1DWXIcbzpLauPS', name: 'Rage Beats', desc: 'Intense tracks to vent through' },
            { id: '37i9dQZF1DWYkaDif7Ztbp', name: 'All Out Rock', desc: 'When you need to let it out' },
        ],
    },
    fear: {
        emoji: '🌿',
        label: 'Calming sounds to ease anxiety',
        color: 'from-green-500/20 to-emerald-500/10 border-green-500/20',
        accent: 'text-green-400',
        playlists: [
            { id: '37i9dQZF1DWZeKCadgRdKQ', name: 'Deep Focus', desc: 'Ambient sounds to calm your mind' },
            { id: '37i9dQZF1DX4sWSpwq3LiO', name: 'Peaceful Piano', desc: 'Gentle melodies for anxious moments' },
        ],
    },
    neutral: {
        emoji: '🎵',
        label: 'Background music to stay grounded',
        color: 'from-primary/20 to-secondary/10 border-primary/20',
        accent: 'text-primary',
        playlists: [
            { id: '37i9dQZF1DWZeKCadgRdKQ', name: 'Deep Focus', desc: 'Clean focus for neutral energy' },
            { id: '37i9dQZF1DX8wfT7Bkd9RI', name: 'Lo-Fi Beats', desc: 'Chill beats to keep you steady' },
        ],
    },
    disgust: {
        emoji: '🌬️',
        label: 'Reset with soothing sounds',
        color: 'from-teal-500/20 to-cyan-500/10 border-teal-500/20',
        accent: 'text-teal-400',
        playlists: [
            { id: '37i9dQZF1DWVrIsko4TimG', name: 'Stress Relief', desc: 'Soft tones to clear your head' },
            { id: '37i9dQZF1DX4sWSpwq3LiO', name: 'Acoustic Calm', desc: 'Gentle acoustic vibes' },
        ],
    },
    surprise: {
        emoji: '⚡',
        label: 'Ride the energy wave',
        color: 'from-purple-500/20 to-violet-500/10 border-purple-500/20',
        accent: 'text-purple-400',
        playlists: [
            { id: '37i9dQZF1DX4JAvHpjipBk', name: 'New Music Friday', desc: 'Fresh tracks for a surprising day' },
            { id: '37i9dQZF1DXcBWIGoYBM5T', name: 'Pop Rising', desc: 'Vibrant and energetic pop' },
        ],
    },
};

const DEFAULT_PLAYLIST = MOOD_PLAYLISTS.neutral;

// ── Component ─────────────────────────────────────────────────────────────────
const SpotifyMoodPlayer = ({ emotion }) => {
    const key = emotion?.toLowerCase();
    const data = MOOD_PLAYLISTS[key] || DEFAULT_PLAYLIST;
    const [selectedIdx, setSelectedIdx] = useState(0);
    const [isExpanded, setIsExpanded] = useState(true);

    const playlist = data.playlists[selectedIdx];
    const embedUrl = `https://open.spotify.com/embed/playlist/${playlist.id}?utm_source=generator&theme=0`;
    const openUrl = `https://open.spotify.com/playlist/${playlist.id}`;

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className={`bg-gradient-to-br ${data.color} border rounded-3xl overflow-hidden mb-4`}
        >
            {/* Header */}
            <button
                onClick={() => setIsExpanded(e => !e)}
                className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-white/5 transition-colors"
            >
                <div className="w-9 h-9 rounded-xl bg-[#1DB954]/20 border border-[#1DB954]/30 flex items-center justify-center shrink-0">
                    <Music className="w-4 h-4 text-[#1DB954]" />
                </div>
                <div className="flex-1 text-left">
                    <p className="text-white font-bold text-sm flex items-center gap-1.5">
                        <span>{data.emoji}</span> Music for your mood
                    </p>
                    <p className="text-[11px] text-white/40 mt-0.5">{data.label}</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[#1DB954] font-bold bg-[#1DB954]/10 border border-[#1DB954]/20 px-2 py-0.5 rounded-full">
                        Spotify
                    </span>
                    {isExpanded
                        ? <ChevronUp className="w-4 h-4 text-white/30" />
                        : <ChevronDown className="w-4 h-4 text-white/30" />}
                </div>
            </button>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {/* Playlist tabs if multiple */}
                        {data.playlists.length > 1 && (
                            <div className="flex gap-2 px-4 pb-2">
                                {data.playlists.map((p, i) => (
                                    <button
                                        key={p.id}
                                        onClick={() => setSelectedIdx(i)}
                                        className={`flex-1 py-1.5 rounded-xl text-[11px] font-semibold transition-all border
                                            ${selectedIdx === i
                                                ? 'bg-[#1DB954] text-black border-[#1DB954]'
                                                : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10'}`}
                                    >
                                        {p.name}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Playlist description */}
                        <div className="px-4 pb-2">
                            <p className="text-[11px] text-white/40 italic">{playlist.desc}</p>
                        </div>

                        {/* Spotify Embed */}
                        <div className="px-3 pb-3">
                            <iframe
                                key={playlist.id}
                                src={embedUrl}
                                width="100%"
                                height="152"
                                frameBorder="0"
                                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                                loading="lazy"
                                style={{ borderRadius: '16px' }}
                                title={`Spotify playlist: ${playlist.name}`}
                            />
                        </div>

                        {/* Open in Spotify */}
                        <div className="px-4 pb-3.5 flex items-center justify-between">
                            <p className="text-[10px] text-white/20 italic">
                                ✦ Music suggestions are not a substitute for professional support.
                            </p>
                            <a
                                href={openUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-[11px] text-[#1DB954] font-semibold hover:opacity-80 transition-opacity shrink-0 ml-2"
                            >
                                <ExternalLink className="w-3 h-3" /> Open
                            </a>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default SpotifyMoodPlayer;

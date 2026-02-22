import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, User, Phone, Trash2, ChevronDown, Sparkles, WifiOff } from 'lucide-react';
import { chatAPI } from '../../services/api';

// ── Utilities ─────────────────────────────────────────────────────────────────
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 5) return 'You\'re up late 🌙';
    if (h < 12) return 'Good morning ☀️';
    if (h < 17) return 'Good afternoon 🌤️';
    if (h < 21) return 'Good evening 🌆';
    return 'Good night 🌙';
};

const formatTime = (ts) =>
    new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// ── Crisis Keywords ───────────────────────────────────────────────────────────
const CRISIS_KEYWORDS = [
    'suicide', 'kill myself', 'want to die', 'end it all', 'hopeless',
    'no reason to live', 'better off dead', 'self harm', 'hurt myself',
    'end my life', 'give up on life', 'not worth living',
];

// ── Response Rules ─────────────────────────────────────────────────────────────
// Each rule: { match[], responses[], chips[] }
// 'responses' is an array — one is picked randomly each time for variety.
const RULES = [
    {
        match: ['hello', 'hi', 'hey', 'start', 'hii', 'helo', 'sup', 'yo'],
        responses: [
            `${getGreeting()} 👋 I'm NeuroBot — your wellness companion. I'm here to listen and offer gentle support.\n\nHow are you feeling right now?`,
            `${getGreeting()} 💙 Great to see you. This is a safe space to talk. What's on your mind today?`,
        ],
        chips: ['I feel anxious', 'I feel sad', 'I feel great!', 'What can you do?'],
    },
    {
        match: ['sad', 'unhappy', 'depressed', 'down', 'miserable', 'low', 'gloomy', 'tearful', 'broken', 'heartbroken'],
        responses: [
            "I hear you — it sounds like things feel heavy right now. Feeling sad is valid and you're not alone in this. 💙\n\nBased on patterns like these, a gentle walk, calm music, or simply allowing yourself to rest can sometimes ease the weight slightly. What feels most doable for you today?",
            "Thank you for sharing that with me. Sadness can be exhausting to carry. 💙\n\nYou don't have to feel better right now — sometimes the most helpful thing is just acknowledging how you feel. I'm here with you.\n\nWould a short breathing exercise help, or would you like to talk more?",
        ],
        chips: ['Breathing exercise', 'Talk more', 'Music suggestion', 'Crisis resources'],
    },
    {
        match: ['anxious', 'anxiety', 'worried', 'nervous', 'stressed', 'panic', 'overwhelmed', 'tense', 'uneasy', 'on edge'],
        responses: [
            "That anxious feeling can be really draining. 🌿 You're in a safe space right now.\n\nTry this: breathe in for 4 counts → hold for 4 → breathe out slowly for 6. Repeat 3 times. This technique may help settle your nervous system.\n\nShall we do it together?",
            "Anxiety can feel all-consuming — I understand. 🌿\n\nOne thing that may help: ground yourself. Name 5 things you can see, 4 you can touch, 3 you can hear. This brings you back to the present moment.\n\nWould you like a full breathing exercise?",
        ],
        chips: ['Breathing exercise', 'I need to talk', 'Music suggestion', 'Crisis resources'],
    },
    {
        match: ['angry', 'anger', 'furious', 'mad', 'rage', 'frustrated', 'irritated', 'annoyed', 'pissed'],
        responses: [
            "Anger is completely valid — it often points to something important being unmet. 🔴\n\nA physical release can help: clench your fists hard for 5 seconds, then release slowly. Feel the tension leave. Repeat a couple of times.\n\nWant to tell me what's happening?",
            "I hear that frustration. 🔴 When we're angry, our body is signaling that something matters to us deeply.\n\nIf it feels safe, a brisk walk or even just tearing some paper can physically help discharge that energy.\n\nWhat triggered this for you today?",
        ],
        chips: ['Tell me more', 'Breathing exercise', 'Music suggestion'],
    },
    {
        match: ['happy', 'great', 'good', 'wonderful', 'amazing', 'excited', 'joy', 'joyful', 'fantastic', 'positive', 'blessed', 'grateful'],
        responses: [
            "That's wonderful to hear! 😊 Positive emotional states like this are genuinely worth savoring.\n\nHere's a tip: note what contributed to this feeling — writing it down takes just 30 seconds and can be a powerful reference on harder days.",
            "I love hearing that! 😊 It's important to acknowledge the good moments.\n\nYour NeuroLens scan history will capture this positive pattern over time, which helps build a clearer picture of what supports your wellbeing. Keep going! 🌟",
        ],
        chips: ['Music suggestion', 'View my insights', 'Tell me more'],
    },
    {
        match: ['lonely', 'alone', 'isolated', 'no one cares', 'ignored', 'invisible', 'left out'],
        responses: [
            "Loneliness can feel so heavy, even in a room full of people. Reaching out here — even to me — takes courage. 💛\n\nYou are not invisible. Your feelings are real and they matter.\n\nSometimes even a short message to someone you trust, or a brief walk somewhere with gentle background noise, can ease the isolation slightly.",
            "I'm really glad you told me that. Loneliness is one of the most painful feelings, and it's far more common than people show. 💛\n\nYou deserve connection. Would it feel okay to reach out to one person today — even just a text saying hello?",
        ],
        chips: ['Crisis resources', 'Tell me more', 'Breathing exercise'],
    },
    {
        match: ['tired', 'exhausted', 'burnout', 'burnt out', 'fatigued', 'drained', 'no energy', 'depleted'],
        responses: [
            "Exhaustion — emotional or physical — is your mind and body asking for care. 😴\n\nWhen did you last truly rest? Not just sleep, but rest without guilt?\n\nSometimes the most productive thing you can do is stop. You deserve recovery.",
            "That kind of deep tiredness is real. 😴 It's worth asking: is this physical fatigue, or does it come from carrying too much emotionally?\n\nEither way — your body is speaking. Would you like some gentle suggestions for recovery?",
        ],
        chips: ['Tell me more', 'Breathing exercise', 'Music suggestion'],
    },
    {
        match: ['grief', 'loss', 'lost someone', 'death', 'died', 'passed away', 'mourning', 'bereavement'],
        responses: [
            "I'm so sorry for your loss. Grief is one of the heaviest things a person can carry. 🕊️\n\nThere's no right timeline for grief, no correct way to feel it. Whatever you're experiencing right now — sadness, numbness, even anger — is valid.\n\nWould it help to talk about it, or would you prefer some quiet support?",
            "Losing someone is profound. Please know that however you're feeling right now is okay — grief doesn't follow rules. 🕊️\n\nIf you haven't already, speaking with a counsellor or grief support group can be deeply helpful. I'm also here if you just want to be heard.",
        ],
        chips: ['Crisis resources', 'Tell me more', 'Breathing exercise'],
    },
    {
        match: ['relationship', 'breakup', 'broke up', 'heartbreak', 'partner', 'divorce', 'rejected', 'cheated'],
        responses: [
            "Relationship pain is some of the deepest hurt there is. 💔 Whatever happened, your feelings are completely valid.\n\nBe gentle with yourself right now — you don't have to have everything figured out immediately. Healing takes the time it takes.",
            "I'm sorry you're going through this. Heartbreak can feel like a physical weight. 💔\n\nIf you're struggling, reaching out to a trusted friend or a counsellor can really help. You don't have to navigate this alone.",
        ],
        chips: ['Tell me more', 'Breathing exercise', 'Crisis resources'],
    },
    {
        match: ['work', 'job', 'boss', 'workplace', 'colleagues', 'career', 'work stress', 'job stress', 'overworked'],
        responses: [
            "Work-related stress can really seep into all areas of life. 💼 When work feels overwhelming, it often helps to spend 5 minutes at the end of each day writing down just 3 things you accomplished — however small.\n\nAre you able to set any boundaries around work time right now?",
            "Work stress is incredibly common, but that doesn't make it easier to carry. 💼\n\nOne thing worth asking: is this a temporary overload, or has the workload felt unsustainable for a while? The answer changes what kind of support might help most.",
        ],
        chips: ['Tell me more', 'Breathing exercise', 'Music suggestion'],
    },
    {
        match: ['motivation', 'unmotivated', 'can\'t focus', 'procrastinating', 'no drive', 'stuck', 'lost purpose'],
        responses: [
            "Lack of motivation can be frustrating — especially when you know what you *should* be doing. 🌱\n\nTry the 2-minute rule: just commit to doing something for 2 minutes. Often starting is the hardest part, and momentum follows.\n\nWhat's one tiny thing you could do right now?",
            "Feeling stuck is a signal worth paying attention to — it could mean you need rest, or that something isn't aligned with what matters to you. 🌱\n\nWhat area of your life feels most stuck right now?",
        ],
        chips: ['Tell me more', 'Breathing exercise', 'Music suggestion'],
    },
    {
        match: ['self-care', 'self care', 'take care of myself', 'wellness tips', 'healthy habits'],
        responses: [
            "Self-care is different for everyone — it's not always baths and candles! 🌿\n\nThe basics that research suggests matter most:\n• Consistent sleep schedule\n• Gentle movement daily\n• At least one thing you enjoy\n• Connection with someone you trust\n\nWhich of these feels most neglected right now?",
            "Taking care of yourself is genuinely important, and it's great that you're thinking about it. 🌿\n\nSmall consistent habits tend to outperform big occasional ones. What's one thing you could do today that would feel nourishing?",
        ],
        chips: ['Breathing exercise', 'Music suggestion', 'Tell me more'],
    },
    {
        match: ['grateful', 'gratitude', 'thankful', 'appreciate', 'blessing', 'blessed'],
        responses: [
            "Gratitude is a genuinely powerful emotional anchor. 🌟 Research suggests even noting 3 small things you're grateful for each day can shift emotional patterns over time.\n\nWhat's something, however small, you feel good about today?",
            "That's a beautiful place to be emotionally. 🌟 Holding onto gratitude — especially on harder days — is a skill that builds with practice.\n\nWould you like to log a positive check-in? The + button on the bottom nav lets you record your mood right now.",
        ],
        chips: ['Tell me more', 'View my insights'],
    },
    {
        match: ['headache', 'pain', 'body pain', 'physical', 'unwell', 'sick', 'ill', 'not feeling well'],
        responses: [
            "I'm sorry you're not feeling well physically. 🤍 Physical discomfort and emotional wellbeing are closely linked — pain can really affect our mood.\n\nPlease make sure to rest and hydrate. If symptoms persist, please see a doctor — I'm not qualified to give medical advice.\n\nIs there anything emotionally I can help support you with right now?",
        ],
        chips: ['Tell me more', 'Crisis resources'],
    },
    {
        match: ['help', 'what can you do', 'options', 'support', 'features', 'menu'],
        responses: [
            "I'm NeuroBot — your wellness companion. Here's what I can help with:\n\n🧘 Guided breathing exercises\n💬 A safe space to vent and be heard\n🎵 Music suggestions matched to your mood\n📞 Crisis helpline resources\n💡 Gentle habit nudges & wellness tips\n📊 Guidance on using NeuroLens features\n\nWhat would you like?",
        ],
        chips: ['Breathing exercise', 'I feel anxious', 'Music suggestion', 'Crisis resources'],
    },
    {
        match: ['breathing', 'breathe', 'breath exercise', 'calm down', 'relax', '4-4-4', 'box breathing'],
        responses: [
            "Let's do Box Breathing together. 🌬️\n\n**Step 1 — IN:** Breathe in slowly for 4 counts\n**Step 2 — HOLD:** Hold for 4 counts\n**Step 3 — OUT:** Breathe out slowly for 4 counts\n**Step 4 — HOLD:** Hold for 4 counts\n\nRepeat 3–4 times. Close your eyes if you can. I'll be right here. 💙",
            "Let's try 4-7-8 breathing — great for anxiety. 🌬️\n\n**Inhale** through your nose for **4 counts**\n**Hold** your breath for **7 counts**\n**Exhale** through your mouth for **8 counts**\n\nThis activates your parasympathetic nervous system. Take your time — I'm here. 💙",
        ],
        chips: ['Done, I feel better', 'Still feeling anxious', 'Crisis resources'],
    },
    {
        match: ['crisis', 'emergency', 'helpline', 'crisis resources', 'hotline', 'call someone', 'need urgent help'],
        responses: [
            "You're not alone, and real help is available right now. 📞\n\n**iCall (India):** 9152987821\n**Vandrevala Foundation:** 1860-2662-345 *(24/7)*\n**Snehi:** 044-24640050\n**Emergency Services:** 112\n\nAll of these are free and confidential. Calling them is a sign of strength. 💛",
        ],
        chips: ['Thank you', 'Tell me more', 'I feel safer now'],
    },
    {
        match: ['music', 'song', 'songs', 'playlist', 'spotify', 'music suggestion', 'play music', 'suggest music'],
        responses: [
            "🎵 Music is a powerful emotional tool!\n\nRun a scan on the **Detection** page and NeuroLens will automatically show a **Spotify playlist** matched to your mood — calming sounds for anxiety, upbeat tracks for joy, or something to help you feel understood when you're sad.\n\nWhat are you feeling right now?",
        ],
        chips: ['I feel happy', 'I feel sad', 'I feel anxious', 'Go to Detection'],
    },
    {
        match: ['go to detection', 'open detection', 'run a scan', 'start scan'],
        responses: [
            "Head to the **Detection** page using the bottom navigation! 🎭\n\nYour mood will be detected in a few seconds, and a Spotify playlist matched to your emotion will appear automatically.",
        ],
        chips: ['I feel anxious', 'Breathing exercise', 'Crisis resources'],
    },
    {
        match: ['sleep', 'insomnia', "can't sleep", 'sleepless', 'nightmares', 'trouble sleeping'],
        responses: [
            "Sleep struggles are closely tied to emotional health. 😴\n\nA few things that may help:\n• Dim screens 1 hour before bed\n• Avoid caffeine after 3pm\n• Try 4-7-8 breathing when lying down\n• Keep a consistent wake time (even on weekends)\n\nWould you like a guided breathing exercise for sleep?",
            "Poor sleep can compound everything — mood, focus, resilience. 😴\n\nThe 4-7-8 breathing technique (inhale 4, hold 7, exhale 8) is specifically effective before sleep. It triggers the body's relaxation response.",
        ],
        chips: ['Breathing exercise', 'Tell me more', 'Crisis resources'],
    },
    {
        match: ['thank', 'thanks', 'better', 'feel better', 'helped', 'it helped', 'that helped'],
        responses: [
            "I'm really glad to hear that! 💙 You're doing better than you think — reaching out already shows self-awareness.\n\nTake care of yourself, and come back anytime you need to talk.",
            "That makes me happy! 💙 Remember: small, consistent steps matter more than big dramatic changes.\n\nYou've got this.",
        ],
        chips: ['View my insights', 'Breathing exercise', 'Music suggestion'],
    },
    {
        match: ['neurolens', 'app', 'scan', 'detection', 'how does it work', 'what is this', 'how to use'],
        responses: [
            "NeuroLens is an AI wellness companion that detects emotional patterns from your face and voice — over days and weeks, not just single readings. 🧠\n\n**Key pages:**\n• **Detection** — Run a face or voice scan\n• **Dashboard** — See your wellness metrics over time\n• **Insights** — Track trends and get nudges\n• **Settings** — Set up your emergency contact\n\n⚠️ NeuroLens is NOT a medical device. All insights are wellness suggestions only.",
        ],
        chips: ['Run a scan', 'Tell me more', 'I feel anxious'],
    },
    {
        match: ['done', 'i feel better', 'i feel safer', 'okay now', "i'm okay", 'im okay'],
        responses: [
            "That's genuinely good to hear. 💙 You handled that well.\n\nI'm always here whenever you need to talk again — no judgement, no pressure.",
            "I'm glad. 💙 Take it easy today, okay? You matter.",
        ],
        chips: ['Music suggestion', 'View my insights'],
    },
];

const DEFAULT_RESPONSES = [
    "I hear you. I may not have a specific response for that, but I'm here and I'm listening. 💙\n\nWould you like to try a breathing exercise, hear some wellness tips, or talk through how you're feeling?",
    "I want to make sure I understand — could you tell me a little more about what's going on? I'm here to help however I can. 💙",
    "Thank you for sharing that. I may not have all the answers, but I'm genuinely here with you. 💙\n\nWould a breathing exercise, some music, or just talking help right now?",
];

const DEFAULT_CHIPS = ['Breathing exercise', 'I feel anxious', 'Music suggestion', 'Crisis resources'];

// ── Response Engine ───────────────────────────────────────────────────────────
const getBotResponse = (input) => {
    const lower = input.toLowerCase().trim();

    if (CRISIS_KEYWORDS.some(k => lower.includes(k))) {
        return {
            response: "I'm really concerned about what you've shared. Please know you are not alone. 💛\n\n📞 **iCall:** 9152987821\n📞 **Vandrevala Foundation:** 1860-2662-345 *(24/7)*\n📞 **Emergency:** 112\n\nPlease reach out to one of these numbers. They are free, confidential, and available now. You matter deeply.",
            chips: ['I will call', 'Talk to me more', 'I feel safer'],
        };
    }

    for (const rule of RULES) {
        if (rule.match.some(kw => lower.includes(kw))) {
            return {
                response: pick(rule.responses),
                chips: rule.chips || DEFAULT_CHIPS,
            };
        }
    }

    return { response: pick(DEFAULT_RESPONSES), chips: DEFAULT_CHIPS };
};

// ── Welcome message ───────────────────────────────────────────────────────────
const makeWelcome = () => ({
    id: 'welcome',
    role: 'bot',
    text: `${getGreeting()} 👋 I'm **NeuroBot**, your wellness companion.\n\nI'm here to listen and offer gentle, non-medical support. How are you feeling right now?`,
    ts: Date.now(),
});

const STORAGE_KEY = 'neurolens_chat_history';

// ── Message Bubble ────────────────────────────────────────────────────────────
const Bubble = ({ msg, showTime }) => {
    const isBot = msg.role === 'bot';
    // Render basic **bold** markdown
    const renderText = (text) => {
        const parts = text.split(/(\*\*[^*]+\*\*)/g);
        return parts.map((p, i) =>
            p.startsWith('**') && p.endsWith('**')
                ? <strong key={i}>{p.slice(2, -2)}</strong>
                : <span key={i}>{p}</span>
        );
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col gap-0.5 ${isBot ? 'items-start' : 'items-end'}`}
        >
            <div className={`flex gap-3 items-end ${isBot ? '' : 'flex-row-reverse'}`}>
                {isBot ? (
                    <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-primary/80 to-accent/80 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(168,85,247,0.4)] border border-white/20 mb-1">
                        <Bot className="w-4 h-4 text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]" />
                    </div>
                ) : (
                    <div className="w-8 h-8 rounded-[10px] bg-white/5 border border-white/20 flex items-center justify-center shrink-0 backdrop-blur-md mb-1">
                        <User className="w-4 h-4 text-white/80" />
                    </div>
                )}
                <div
                    className={`max-w-[80%] px-5 py-3.5 rounded-2xl text-[14px] leading-relaxed whitespace-pre-line font-medium ${isBot
                        ? 'glass-card border-white/10 text-white/90 rounded-bl-sm shadow-[0_4px_20px_rgba(0,0,0,0.3)]'
                        : 'bg-gradient-to-br from-primary/90 to-accent/90 text-white rounded-br-sm shadow-[0_4px_20px_rgba(168,85,247,0.3)] border border-white/10'
                        }`}
                >
                    {renderText(msg.text)}
                </div>
            </div>
            {showTime && (
                <p className="text-[10px] text-white/30 px-12 mt-1 font-medium">{formatTime(msg.ts)}</p>
            )}
        </motion.div>
    );
};

// ── Typing Indicator ──────────────────────────────────────────────────────────
const TypingDots = () => (
    <div className="flex gap-2 items-end">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shrink-0 shadow">
            <Bot className="w-3.5 h-3.5 text-white" />
        </div>
        <div className="bg-[#1a1828] border border-white/8 px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1.5 items-center">
            {[0, 1, 2].map(i => (
                <motion.div
                    key={i}
                    className="w-1.5 h-1.5 bg-primary/70 rounded-full"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.55, repeat: Infinity, delay: i * 0.13 }}
                />
            ))}
        </div>
    </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
const ChatBot = () => {
    const stored = () => {
        try {
            const s = localStorage.getItem(STORAGE_KEY);
            return s ? JSON.parse(s) : [makeWelcome()];
        } catch { return [makeWelcome()]; }
    };

    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState(stored);
    const [chips, setChips] = useState(['I feel anxious', 'I feel sad', 'I feel great!', 'What can you do?']);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [unread, setUnread] = useState(0);
    const [aiMode, setAiMode] = useState(true); // true = Gemini, false = rule-based fallback
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    // Persist messages
    useEffect(() => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-60))); }
        catch { /* storage full */ }
    }, [messages]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    useEffect(() => {
        if (isOpen) {
            setUnread(0);
            setTimeout(() => inputRef.current?.focus(), 300);
        }
    }, [isOpen]);

    const sendMessage = async (text) => {
        const userText = text.trim();
        if (!userText) return;
        const ts = Date.now();

        const userMsg = { id: ts, role: 'user', text: userText, ts };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setChips([]);
        setIsTyping(true);

        // Build history for Gemini (exclude welcome message)
        const historyForAI = messages
            .filter(m => m.id !== 'welcome')
            .slice(-18)
            .map(m => ({ role: m.role, text: m.text }));

        let responseText = null;
        let responseChips = [];
        let usedGemini = false;

        // Try Gemini backend first
        try {
            const res = await chatAPI.send(userText, historyForAI);
            if (res.data?.response) {
                responseText = res.data.response;
                usedGemini = true;
                setAiMode(true);
                // Extract chip suggestions from [like this] pattern in response
                const chipMatches = [...responseText.matchAll(/\[([^\]]+)\]/g)].map(m => m[1]);
                responseText = responseText.replace(/\[([^\]]+)\]/g, '').trim();
                responseChips = chipMatches.length > 0
                    ? chipMatches.slice(0, 4)
                    : ['Tell me more', 'Breathing exercise', 'Music suggestion', 'Crisis resources'];
            }
        } catch (err) {
            // Gemini unavailable — fall back to rule engine
            setAiMode(false);
        }

        // Rule-based fallback
        if (!responseText) {
            const fallback = getBotResponse(userText);
            responseText = fallback.response;
            responseChips = fallback.chips || [];
        }

        setIsTyping(false);
        const botMsg = { id: ts + 1, role: 'bot', text: responseText, ts: Date.now(), gemini: usedGemini };
        setMessages(prev => [...prev, botMsg]);
        setChips(responseChips);
        if (!isOpen) setUnread(c => c + 1);
    };

    const clearChat = () => {
        const fresh = makeWelcome();
        setMessages([fresh]);
        setChips(['I feel anxious', 'I feel sad', 'I feel great!', 'What can you do?']);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify([fresh])); } catch { }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (input.trim()) sendMessage(input);
    };

    // Show timestamp for first msg, last msg, and any gap > 5 min
    const shouldShowTime = (idx) => {
        if (idx === 0 || idx === messages.length - 1) return true;
        return messages[idx].ts - messages[idx - 1].ts > 5 * 60 * 1000;
    };

    return (
        <>
            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.93, y: 24 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.93, y: 24 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                        className="fixed bottom-28 right-4 z-[200] w-[380px] max-w-[calc(100vw-2rem)] glass-panel border border-white/10 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_30px_rgba(168,85,247,0.15)] flex flex-col overflow-hidden"
                        style={{ maxHeight: '72vh' }}
                    >
                        {/* Header */}
                        <div className="flex items-center gap-4 px-5 py-4 bg-white/5 border-b border-white/10 shrink-0 backdrop-blur-md">
                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary/80 to-accent/80 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.5)] border border-white/20">
                                <Bot className="w-5 h-5 text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-white font-extrabold text-base tracking-wide text-glow-primary">NeuroBot</p>
                                <p className="text-[10px] flex items-center gap-1">
                                    {aiMode ? (
                                        <span className="flex items-center gap-1 text-violet-400">
                                            <Sparkles className="w-2.5 h-2.5" />
                                            Gemini AI · Not medical advice
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1 text-yellow-400/70">
                                            <WifiOff className="w-2.5 h-2.5" />
                                            Smart fallback · Add GEMINI_API_KEY
                                        </span>
                                    )}
                                </p>
                            </div>
                            <button
                                onClick={clearChat}
                                title="Clear chat"
                                className="w-8 h-8 rounded-full bg-white/5 hover:bg-red-500/10 hover:text-red-400 flex items-center justify-center transition-colors"
                            >
                                <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400" />
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
                            >
                                <ChevronDown className="w-4 h-4 text-secondary" />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                            {messages.map((msg, idx) => (
                                <Bubble key={msg.id} msg={msg} showTime={shouldShowTime(idx)} />
                            ))}
                            {isTyping && <TypingDots />}
                            <div ref={bottomRef} />
                        </div>

                        {/* Quick Reply Chips */}
                        <AnimatePresence>
                            {chips.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="px-3 pb-2 flex flex-wrap gap-1.5 shrink-0"
                                >
                                    {chips.map(chip => (
                                        <motion.button
                                            key={chip}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => sendMessage(chip)}
                                            className="text-[11px] px-3 py-1.5 bg-primary/10 hover:bg-primary/20 border border-primary/20 text-primary rounded-full transition-colors font-medium"
                                        >
                                            {chip}
                                        </motion.button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Crisis strip */}
                        <div className="px-4 py-1.5 border-t border-white/5 shrink-0">
                            <a
                                href="tel:9152987821"
                                className="flex items-center gap-1.5 text-[10px] text-red-400/60 hover:text-red-400 transition-colors"
                            >
                                <Phone className="w-3 h-3 shrink-0" />
                                Crisis: iCall 9152987821 · Vandrevala 1860-2662-345
                            </a>
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSubmit} className="px-4 pb-4 shrink-0 mt-2">
                            <div className="flex items-center gap-3 bg-black/40 border border-white/10 focus-within:border-primary/50 focus-within:shadow-[0_0_15px_rgba(168,85,247,0.2)] rounded-3xl pl-4 pr-1.5 py-1.5 transition-all duration-300">
                                <input
                                    ref={inputRef}
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    placeholder="Share your thoughts..."
                                    maxLength={300}
                                    className="flex-1 bg-transparent text-white text-sm placeholder:text-white/30 outline-none font-medium"
                                />
                                {input.length > 240 && (
                                    <span className="text-[10px] text-accent font-bold shrink-0">{300 - input.length}</span>
                                )}
                                <motion.button
                                    type="submit"
                                    whileTap={{ scale: 0.88 }}
                                    disabled={!input.trim() || isTyping}
                                    className="w-10 h-10 rounded-full glass-button bg-gradient-to-br from-primary/90 to-accent/90 flex items-center justify-center disabled:opacity-30 transition-opacity shrink-0 shadow-[0_0_15px_rgba(168,85,247,0.4)]"
                                >
                                    <Send className="w-4 h-4 text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.8)] -ml-0.5" />
                                </motion.button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Action Button */}
            <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setIsOpen(o => !o)}
                className="fixed bottom-24 right-4 sm:right-6 lg:right-8 z-[200] w-16 h-16 rounded-full glass-button bg-gradient-to-br from-primary/90 to-accent/90 shadow-[0_10px_30px_rgba(168,85,247,0.5)] flex items-center justify-center border border-white/20"
                animate={{
                    boxShadow: isOpen
                        ? '0 0 0px rgba(168,85,247,0)'
                        : ['0 0 0px rgba(168,85,247,0)', '0 0 30px rgba(168,85,247,0.6)', '0 0 0px rgba(168,85,247,0)'],
                }}
                transition={{ boxShadow: { duration: 3, repeat: Infinity } }}
            >
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/20 to-transparent pointer-events-none" />
                <AnimatePresence mode="wait">
                    {isOpen ? (
                        <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>
                            <X className="w-7 h-7 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                        </motion.div>
                    ) : (
                        <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.18 }}>
                            <MessageCircle className="w-7 h-7 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Unread badge */}
                <AnimatePresence>
                    {unread > 0 && !isOpen && (
                        <motion.span
                            initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                            className="absolute -top-1 -right-1 w-6 h-6 bg-rose-500 rounded-full border-[3px] border-[#0a0515] flex items-center justify-center text-[10px] font-extrabold text-white shadow-[0_0_10px_rgba(244,63,94,0.6)]"
                        >
                            {unread > 9 ? '9+' : unread}
                        </motion.span>
                    )}
                </AnimatePresence>
            </motion.button>
        </>
    );
};

export default ChatBot;

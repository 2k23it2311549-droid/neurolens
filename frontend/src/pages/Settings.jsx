import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Brain, Shield, Bell, Trash2, LogOut, ChevronRight, Info, Phone, Stethoscope, Save } from 'lucide-react';
import Layout from '../components/layout/Layout';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const SettingsRow = ({ icon: Icon, label, sublabel, color = 'text-secondary', onClick, danger, badge, isToggle, toggled }) => (
    <motion.button whileTap={{ scale: 0.98 }} onClick={onClick}
        className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all
            ${danger ? 'bg-red-500/5 border-red-500/20 hover:bg-red-500/10' : 'bg-surface/40 border-white/5 hover:bg-white/5'}`}>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${danger ? 'bg-red-500/20' : 'bg-white/5'}`}>
            <Icon className={`w-5 h-5 ${danger ? 'text-red-400' : color}`} />
        </div>
        <div className="flex-1 text-left">
            <p className={`text-sm font-semibold ${danger ? 'text-red-400' : 'text-white'}`}>{label}</p>
            {sublabel && <p className="text-xs text-secondary mt-0.5">{sublabel}</p>}
        </div>
        {badge && <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-bold">{badge}</span>}

        {isToggle ? (
            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${toggled ? 'bg-primary' : 'bg-white/10'}`}>
                <motion.div
                    animate={{ x: toggled ? 16 : 0 }}
                    className="w-4 h-4 rounded-full bg-white shadow-sm"
                />
            </div>
        ) : (
            <ChevronRight className="w-4 h-4 text-white/20" />
        )}
    </motion.button>
);

const SectionTitle = ({ children }) => (
    <p className="text-xs font-bold text-secondary tracking-widest uppercase mb-2 ml-1">{children}</p>
);

const Settings = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [emergencyContact, setEmergencyContact] = useState(() => localStorage.getItem('emergencyContact') || '');
    const [editContact, setEditContact] = useState(false);
    const [saved, setSaved] = useState(false);

    // Settings State
    const [notifications, setNotifications] = useState(() => localStorage.getItem('notifications') === 'true');
    const [aiMode, setAiMode] = useState(() => localStorage.getItem('aiMode') === 'true');

    const toggleSetting = (key, setter, val) => {
        const newVal = !val;
        setter(newVal);
        localStorage.setItem(key, newVal);
    };

    const handleLogout = () => { logout(); navigate('/login'); };

    const saveContact = () => {
        localStorage.setItem('emergencyContact', emergencyContact);
        setSaved(true); setEditContact(false);
        setTimeout(() => setSaved(false), 2000);
    };

    const clearHistory = () => {
        if (window.confirm('Clear all mood check-ins stored on this device?')) {
            localStorage.removeItem('moodCheckins');
        }
    };

    const initials = user?.name
        ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : user?.email?.slice(0, 2).toUpperCase() || 'U';

    return (
        <Layout>
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-secondary text-xs font-bold tracking-widest uppercase mb-1">Account</h2>
                <h1 className="text-3xl font-bold">Settings</h1>
            </div>

            {/* Profile Card */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-primary/20 to-secondary/10 border border-white/10 rounded-3xl p-5 mb-5 flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-lg font-bold shadow-lg shadow-primary/30">
                    {initials}
                </div>
                <div className="flex-1">
                    <h2 className="text-white font-bold">{user?.name || 'User'}</h2>
                    <p className="text-secondary text-sm">{user?.email || ''}</p>
                    <div className="flex items-center gap-1 mt-1">
                        <Shield className="w-3 h-3 text-success" />
                        <span className="text-success text-xs font-medium">Data Encrypted & Private</span>
                    </div>
                </div>
            </motion.div>

            {/* Emergency Contact */}
            <SectionTitle>Emergency Contact</SectionTitle>
            <div className="bg-surface/40 border border-white/5 rounded-2xl p-4 mb-5">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 bg-red-500/20 rounded-xl flex items-center justify-center">
                        <Phone className="w-4 h-4 text-red-400" />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-semibold text-white">Trusted Contact</p>
                        <p className="text-xs text-secondary">Called in case of emotional crisis</p>
                    </div>
                    <button onClick={() => setEditContact(e => !e)}
                        className="text-xs text-primary font-semibold px-3 py-1 bg-primary/10 rounded-lg hover:bg-primary/20 transition-colors">
                        {editContact ? 'Cancel' : 'Edit'}
                    </button>
                </div>
                {editContact ? (
                    <div className="flex gap-2">
                        <input
                            type="tel"
                            value={emergencyContact}
                            onChange={e => setEmergencyContact(e.target.value)}
                            placeholder="e.g. 9820466627"
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-primary/50 transition-colors"
                        />
                        <button onClick={saveContact}
                            className="px-4 py-2.5 bg-gradient-to-r from-primary to-secondary text-white text-sm font-bold rounded-xl flex items-center gap-1 shadow-md">
                            <Save className="w-3.5 h-3.5" /> Save
                        </button>
                    </div>
                ) : (
                    <div className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border ${emergencyContact ? 'border-green-500/20 bg-green-500/5' : 'border-white/5 bg-white/5'}`}>
                        <Phone className={`w-4 h-4 ${emergencyContact ? 'text-green-400' : 'text-secondary'}`} />
                        <span className={`text-sm ${emergencyContact ? 'text-green-300' : 'text-secondary'}`}>
                            {emergencyContact || 'Not set'}
                        </span>
                        {saved && <span className="text-green-400 text-xs font-semibold ml-auto">✓ Saved</span>}
                    </div>
                )}
                <p className="text-white/25 text-[10px] mt-2">Stored only on your device. Never shared.</p>
            </div>

            {/* Clinical */}
            <SectionTitle>Clinical Tools</SectionTitle>
            <div className="space-y-2 mb-5">
                <SettingsRow
                    icon={Stethoscope}
                    label="Neurologist Dashboard"
                    sublabel="Monitor emotional patterns clinically"
                    color="text-primary"
                    onClick={() => navigate('/neurologist')}
                    badge="PRO"
                />
            </div>

            {/* Preferences */}
            <SectionTitle>Preferences</SectionTitle>
            <div className="space-y-2 mb-5">
                <SettingsRow
                    icon={Bell}
                    label="Wellness Reminders"
                    sublabel="Daily check-in notifications"
                    color="text-yellow-400"
                    isToggle
                    toggled={notifications}
                    onClick={() => toggleSetting('notifications', setNotifications, notifications)}
                />
                <SettingsRow
                    icon={Brain}
                    label="AI Analysis Mode"
                    sublabel="Pattern detection sensitivity"
                    color="text-primary"
                    isToggle
                    toggled={aiMode}
                    onClick={() => toggleSetting('aiMode', setAiMode, aiMode)}
                />
            </div>

            {/* Privacy */}
            <SectionTitle>Privacy & Data</SectionTitle>
            <div className="space-y-2 mb-5">
                <SettingsRow
                    icon={Shield}
                    label="Data Privacy"
                    sublabel="All scans are processed locally/anonymously"
                    color="text-success"
                />
                <SettingsRow
                    icon={Trash2}
                    label="Clear Mood Check-ins"
                    sublabel="Remove locally stored check-in data"
                    color="text-orange-400"
                    onClick={clearHistory}
                />
            </div>

            {/* About */}
            <SectionTitle>About</SectionTitle>
            <div className="bg-surface/40 border border-white/5 rounded-2xl p-4 mb-5">
                <div className="flex items-center gap-3 mb-3">
                    <Brain className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-white">NeuroLens</h3>
                    <span className="text-[10px] text-secondary ml-auto">v1.0.0</span>
                </div>
                <p className="text-secondary text-xs leading-relaxed mb-3">
                    A non-medical AI wellness assistant that detects emotional distress patterns using facial and voice analysis. Designed to complement — not replace — professional mental health support.
                </p>
                <div className="flex items-start gap-2 bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-3">
                    <Info className="w-4 h-4 text-yellow-400 mt-0.5 shrink-0" />
                    <p className="text-yellow-300/70 text-[11px] leading-relaxed">
                        NeuroLens is not a medical device. All insights use probabilistic language and are not a substitute for professional medical advice. If you are in crisis, call 112 or iCall: 9152987821.
                    </p>
                </div>
            </div>

            {/* Sign Out */}
            <SectionTitle>Account</SectionTitle>
            <SettingsRow icon={LogOut} label="Sign Out" sublabel="Log out of your account" onClick={handleLogout} danger />
        </Layout>
    );
};

export default Settings;

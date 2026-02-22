import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrainCircuit, Mail, Lock, User, ArrowRight, Loader2, Eye, EyeOff, Heart, Shield, Stethoscope, UserCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const InputField = ({ icon: Icon, label, type, value, onChange, placeholder, showToggle, onToggle, showPass }) => (
    <div className="space-y-1.5 mt-2">
        <label className="text-[11px] font-bold text-white/50 uppercase tracking-widest ml-1">{label}</label>
        <div className="relative">
            <Icon className="absolute left-4 top-3.5 w-[18px] h-[18px] text-white/40" />
            <input
                type={showToggle ? (showPass ? 'text' : 'password') : type}
                value={value}
                onChange={onChange}
                required
                className="w-full glass-input rounded-xl py-3.5 pl-12 pr-12 text-white text-sm font-medium"
                placeholder={placeholder}
            />
            {showToggle && (
                <button type="button" onClick={onToggle}
                    className="absolute right-4 top-3.5 text-white/40 hover:text-white transition-colors">
                    {showPass ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                </button>
            )}
        </div>
    </div>
);

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [role, setRole] = useState('user'); // 'user' or 'psychologist'
    const [clinicCode, setClinicCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
        if (role === 'psychologist' && !clinicCode.trim()) { setError('Clinical Access Code is required for professional accounts.'); return; }

        setLoading(true);
        const result = await register({ name, email, password, role, clinicAccessCode: clinicCode });
        if (result.success) {
            navigate('/login'); // Force them to login with new credentials to verify routing correctly
        } else {
            setError(result.message || 'Failed to register. Please try again.');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-background text-white flex flex-col items-center justify-center p-6 relative overflow-hidden transition-colors duration-700">
            {/* Background blobs */}
            <div className={`absolute top-[-15%] right-[-10%] w-[50%] h-[50%] blur-[120px] rounded-full transition-colors duration-700 ${role === 'psychologist' ? 'bg-blue-500/20' : 'bg-secondary/15'}`} />
            <div className={`absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] blur-[100px] rounded-full transition-colors duration-700 ${role === 'psychologist' ? 'bg-cyan-500/15' : 'bg-primary/10'}`} />

            {/* Logo */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 mb-8">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border shadow-lg transition-colors duration-500 overflow-hidden relative ${role === 'psychologist' ? 'bg-blue-500/20 border-blue-500/30' : 'bg-primary/20 border-primary/30'}`}>
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
                    <BrainCircuit className={`w-8 h-8 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)] ${role === 'psychologist' ? 'text-blue-400' : 'text-primary'}`} />
                </div>
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">NeuroLens</h1>
                    <p className={`text-xs font-bold uppercase tracking-widest mt-1 ${role === 'psychologist' ? "text-blue-400" : "text-accent"}`}>Emotional Wellness</p>
                </div>
            </motion.div>

            {/* Card */}
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, type: "spring", stiffness: 300, damping: 25 }}
                className="w-full max-w-[400px] glass-card p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-white/10 mx-auto">

                {/* Role Switcher */}
                <div className="flex bg-[#0a0515]/60 rounded-xl p-1.5 mb-8 border border-white/5 relative shadow-[inner_0_0_10px_rgba(0,0,0,0.5)]">
                    <button type="button" onClick={() => setRole('user')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-lg transition-all z-10 ${role === 'user' ? 'text-white' : 'text-white/40 hover:text-white/70'}`}>
                        <UserCircle className="w-[18px] h-[18px]" /> Personal
                    </button>
                    <button type="button" onClick={() => setRole('psychologist')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-lg transition-all z-10 ${role === 'psychologist' ? 'text-white' : 'text-white/40 hover:text-white/70'}`}>
                        <Stethoscope className="w-[18px] h-[18px]" /> Professional
                    </button>
                    {/* Animated pill background */}
                    <motion.div
                        className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] rounded-lg shadow-lg ${role === 'psychologist' ? 'bg-gradient-to-r from-blue-500 to-cyan-500 shadow-blue-500/30' : 'bg-gradient-to-r from-primary to-secondary shadow-primary/30'}`}
                        animate={{ left: role === 'user' ? '6px' : 'calc(50%)' }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                </div>

                <div className="mb-6">
                    <h2 className="text-2xl font-extrabold mb-1">{role === 'psychologist' ? 'Clinician Portal' : 'Create Account'}</h2>
                    <p className="text-white/60 text-sm font-medium">
                        {role === 'psychologist' ? 'Secure access for mental health professionals.' : 'Begin your emotional wellness journey.'}
                    </p>
                </div>

                {/* Privacy note */}
                {role === 'user' && (
                    <div className="flex items-center gap-2 bg-green-500/5 border border-green-500/15 rounded-xl px-3 py-2 mb-5">
                        <Shield className="w-3.5 h-3.5 text-green-400 shrink-0" />
                        <p className="text-green-300/70 text-[11px]">Your data is encrypted and never sold.</p>
                    </div>
                )}

                {error && (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                        className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl mb-4 text-center">
                        {error}
                    </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <InputField icon={User} label="Full Name" type="text" value={name}
                        onChange={e => setName(e.target.value)} placeholder={role === 'psychologist' ? "Dr. Jane Doe" : "Your name"} />
                    <InputField icon={Mail} label="Email" type="email" value={email}
                        onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
                    <InputField icon={Lock} label="Password" type="password" value={password}
                        onChange={e => setPassword(e.target.value)} placeholder="Min. 6 characters"
                        showToggle onToggle={() => setShowPass(s => !s)} showPass={showPass} />

                    {role === 'psychologist' && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                            <InputField icon={Shield} label="Clinic Access Code" type="password" value={clinicCode}
                                onChange={e => setClinicCode(e.target.value)} placeholder="Provided by admin" />
                        </motion.div>
                    )}

                    <motion.button type="submit" disabled={loading} whileTap={{ scale: 0.97 }}
                        className={`w-full text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 mt-6 disabled:opacity-50 glass-button transition-all ${role === 'psychologist' ? 'bg-gradient-to-r from-blue-600/90 to-cyan-600/90 shadow-[0_0_20px_rgba(59,130,246,0.4)]' : 'bg-gradient-to-r from-primary/90 to-secondary/90 shadow-[0_0_20px_rgba(168,85,247,0.4)]'}`}>
                        {loading
                            ? <><Loader2 className="w-5 h-5 animate-spin" />{role === 'psychologist' ? 'Verifying...' : 'Creating...'}</>
                            : <>{role === 'psychologist' ? 'Request Clinical Access' : 'Launch Setup'} <ArrowRight className="w-4 h-4 text-white/50" /></>}
                    </motion.button>
                </form>

                <p className="text-center text-sm text-secondary mt-5">
                    Already have an account?{' '}
                    <Link to="/login" className="text-primary font-semibold hover:underline">Sign In</Link>
                </p>
            </motion.div>

            {/* Crisis footer */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
                className="mt-6 flex items-center gap-2">
                <Heart className="w-3.5 h-3.5 text-red-400/60 shrink-0" />
                <p className="text-white/25 text-[11px]">
                    Need support now? <a href="tel:9152987821" className="text-red-400/70 hover:text-red-400 transition-colors font-semibold">iCall: 9152987821</a> · Free & confidential
                </p>
            </motion.div>
        </div>
    );
};

export default Register;

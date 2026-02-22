import React from 'react';
import { NavLink } from 'react-router-dom';
import { ScanFace, LayoutGrid, Zap, Settings, LogOut, BrainCircuit, Users, Stethoscope, FileText } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const NavItem = ({ to, icon: Icon, label }) => (
    <NavLink
        to={to}
        className={({ isActive }) =>
            twMerge(clsx(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500 group relative overflow-hidden",
                isActive
                    ? "text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-primary/40 bg-gradient-to-r from-primary/20 to-secondary/10"
                    : "text-secondary hover:text-white hover:bg-white/10"
            ))
        }
    >
        {({ isActive }) => (
            <>
                <div className={clsx("absolute inset-0 bg-gradient-to-r from-primary/30 to-secondary/20 opacity-0 transition-opacity duration-500 group-hover:opacity-100", isActive && "!opacity-100")} />
                <Icon className={clsx("w-5 h-5 relative z-10 group-hover:scale-110 transition-transform duration-500", isActive && "text-primary drop-shadow-[0_0_12px_rgba(168,85,247,0.8)]")} />
                <span className="font-medium text-sm relative z-10 tracking-wide">{label}</span>
                {isActive && <div className="absolute right-0 w-1.5 h-full bg-gradient-to-b from-primary to-secondary rounded-l-full shadow-[0_0_15px_#A855F7]" />}
            </>
        )}
    </NavLink>
);

const SideNav = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const isClinician = user?.role === 'psychologist' || user?.role === 'neurologist';

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside className="hidden lg:flex flex-col w-72 h-screen fixed left-0 top-0 glass-panel border-r border-glass-border py-6 z-50 shadow-2xl shadow-black/60">
            {/* Logo Area */}
            <div className="flex items-center gap-4 mb-12 px-8 group cursor-pointer">
                <div className="relative w-12 h-12 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl flex items-center justify-center border border-white/10 shadow-[0_0_30px_rgba(168,85,247,0.2)] group-hover:shadow-[0_0_50px_rgba(236,72,153,0.5)] group-hover:scale-110 transition-all duration-500 overflow-hidden shrink-0">
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent animate-spin-slow" style={{ animationDuration: '8s' }} />
                    <BrainCircuit className="w-7 h-7 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)] group-hover:animate-pulse z-10" />
                </div>
                <div className="min-w-0 flex-1">
                    <h1 className="text-2xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-primary to-secondary group-hover:via-white transition-all duration-500 truncate">NeuroLens</h1>
                    <p className="text-[10px] text-accent font-mono tracking-widest uppercase animate-pulse truncate">{isClinician ? 'Clinical System' : 'System Online'}</p>
                </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 space-y-3 px-4">
                <p className="text-[10px] font-bold text-secondary/30 uppercase tracking-[0.2em] px-4 mb-4 font-mono">Main Module</p>

                {isClinician ? (
                    <>
                        <NavItem to="/neurologist" icon={Users} label="Patient Monitor" />
                    </>
                ) : (
                    <>
                        <NavItem to="/" icon={ScanFace} label="Bio-Scan Detection" />
                        <NavItem to="/dashboard" icon={LayoutGrid} label="Neural Dashboard" />
                        <NavItem to="/insights" icon={Zap} label="Cognitive Insights" />
                        <NavItem to="/reports" icon={FileText} label="Saved Reports" />
                    </>
                )}

                <div className="py-3">
                    <div className="border-t border-white/5 mx-4" />
                </div>

                <p className="text-[10px] font-bold text-secondary/30 uppercase tracking-[0.2em] px-4 mb-4 font-mono">System Control</p>
                <NavItem to="/settings" icon={Settings} label="Preferences" />
            </nav>

            {/* User Profile / Logout */}
            <div className="mt-auto px-4 pt-6 border-t border-white/5 mx-4">
                <button onClick={handleLogout} className="flex items-center justify-center gap-3 px-4 py-3.5 w-full rounded-xl text-red-400 hover:bg-red-500/10 hover:shadow-[0_0_20px_rgba(239,68,68,0.1)] transition-all group border border-transparent hover:border-red-500/20">
                    <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    <span className="font-medium text-sm">Terminate Session</span>
                </button>
            </div>

            {/* Decorative bottom glow */}
            <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        </aside>
    );
};

export default SideNav;

import React, { useState } from 'react';
import { LogIn, UserPlus, Sparkles, User, BadgeAlert, KeyRound, Mail, ShieldAlert } from 'lucide-react';
import { User as AuthUser } from '../types';
import { TEMPLATE_USERS } from '../mockData';

interface AuthLayoutProps {
  currentUser: AuthUser | null;
  onLogin: (user: AuthUser) => void;
  onRegisterCustom: (user: Omit<AuthUser, 'id'>) => void;
  onLogOut: () => void;
}

type AuthMode = 'login' | 'register';

export default function AuthLayout({
  currentUser,
  onLogin,
  onRegisterCustom,
  onLogOut,
}: AuthLayoutProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  
  // Custom Registration fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regHours, setRegHours] = useState(4);

  // Normal login credentials states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('password');

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) return;

    onRegisterCustom({
      name: regName.trim(),
      email: regEmail.trim(),
      targetHoursPerDay: regHours,
    });

    // Reset fields
    setRegName('');
    setRegEmail('');
    setRegHours(4);
    setMode('login');
  };

  const handleCredentialsLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check template email match or mock active email
    const templateMatch = TEMPLATE_USERS.find(tu => tu.email.toLowerCase() === loginEmail.trim().toLowerCase());
    if (templateMatch) {
      onLogin(templateMatch);
    } else {
      // Create a dynamic session account for the credentials
      onLogin({
        id: `user_dynamic_${Date.now()}`,
        name: loginEmail.split('@')[0].toUpperCase(),
        email: loginEmail.trim(),
        targetHoursPerDay: 4,
      });
    }
  };

  if (currentUser) {
    return (
      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-full bg-slate-900 text-white font-semibold flex items-center justify-center text-xs uppercase">
            {currentUser.name.substring(0, 2)}
          </div>
          <div>
            <span className="text-[8.5px] uppercase font-mono tracking-wider text-slate-400">Active Session</span>
            <h4 className="text-xs font-bold text-slate-900">{currentUser.name}</h4>
            <p className="text-[9.5px] text-slate-500 font-mono">{currentUser.email} • Target: {currentUser.targetHoursPerDay} hrs/day</p>
          </div>
        </div>

        <button
          id="btn-perform-logout"
          onClick={onLogOut}
          className="text-[11px] font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50/50 hover:border-rose-100 px-3 py-1.5 rounded-lg border border-slate-200/60 transition cursor-pointer"
        >
          Sign Out
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto bg-white border border-slate-200/50 rounded-2xl p-6">
      <div className="text-center mb-5">
        <div className="h-9 w-9 text-slate-900 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-2">
          <Sparkles className="h-4 w-4" />
        </div>
        <h2 className="text-sm font-bold tracking-tight text-slate-900">AI Study Planner Portal</h2>
        <p className="text-[11px] text-slate-500">Configure developer accounts to coordinate tracks.</p>
      </div>

      {/* Mode Switches */}
      <div className="grid grid-cols-2 gap-1 bg-slate-50 p-1 rounded-xl mb-5 border border-slate-100">
        <button
          onClick={() => setMode('login')}
          className={`py-1.5 text-[11px] font-medium rounded-lg transition ${
            mode === 'login' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Secure Sign In
        </button>
        <button
          onClick={() => setMode('register')}
          className={`py-1.5 text-[11px] font-medium rounded-lg transition ${
            mode === 'register' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Register Student
        </button>
      </div>

      {mode === 'login' ? (
        <div className="space-y-4">
          <form onSubmit={handleCredentialsLogin} className="space-y-3.5">
            <div>
              <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1 flex items-center space-x-1">
                <Mail className="h-3 w-3" />
                <span>Student Email Address</span>
              </label>
              <input
                type="email"
                placeholder="Sofia Martinez (sofia.martinez@university.edu)"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full text-xs font-mono border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-slate-900"
                required
              />
            </div>

            <div>
              <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1 flex items-center space-x-1">
                <KeyRound className="h-3 w-3" />
                <span>Authorization Pin / Key</span>
              </label>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-slate-50 text-slate-400"
                disabled
              />
              <span className="text-[8.5px] text-slate-400 mt-1 block font-mono">Bypassed in local test mode (default: "password")</span>
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 text-white hover:bg-slate-800 font-semibold text-xs py-2.5 rounded-xl transition cursor-pointer"
            >
              Sign In Account
            </button>
          </form>

          {/* Quick Select Profile Blocks */}
          <div className="pt-3.5 border-t border-slate-100">
            <span className="text-[8.5px] uppercase font-mono tracking-wider text-slate-400 block mb-2.5 text-center">Fast-Track Switch (Developer Sandbox)</span>
            <div className="grid grid-cols-1 gap-2">
              {TEMPLATE_USERS.map((user) => (
                <button
                  key={user.id}
                  onClick={() => onLogin(user)}
                  className="w-full text-left p-2.5 border border-slate-150 hover:border-slate-300 rounded-xl flex items-center justify-between transition bg-slate-50/50 hover:bg-white cursor-pointer"
                >
                  <div className="flex items-center space-x-2">
                    <div className="h-6 w-6 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-[9px]">
                      {user.name.substring(0, 2)}
                    </div>
                    <div>
                      <h4 className="text-[11px] font-bold text-slate-900">{user.name}</h4>
                      <p className="text-[9px] text-slate-400 font-mono">{user.email}</p>
                    </div>
                  </div>
                  <span className="text-[8.5px] font-mono font-medium text-slate-500 bg-white border border-slate-150/60 p-0.5 px-2 rounded-md hover:bg-slate-50">
                    Track ({user.targetHoursPerDay}h)
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1 flex items-center space-x-1">
              <User className="h-3 w-3" />
              <span>Full Name</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Rachel Green"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1 flex items-center space-x-1">
              <Mail className="h-3 w-3" />
              <span>Student Email</span>
            </label>
            <input
              type="email"
              placeholder="e.g. rachel@university.edu"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1">Target Daily Study Target</label>
            <select
              value={regHours}
              onChange={(e) => setRegHours(parseInt(e.target.value))}
              className="w-full text-[11px] border border-slate-200 rounded-xl p-2 bg-white"
            >
              <option value={2}>2 Hours (Light study workload)</option>
              <option value={4}>4 Hours (Standard study workload)</option>
              <option value={6}>6 Hours (Intense study workload)</option>
              <option value={8}>8 Hours (Pre-exam cram workload)</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2.5 rounded-xl transition cursor-pointer"
          >
            Create Mock Account
          </button>
        </form>
      )}
    </div>
  );
}

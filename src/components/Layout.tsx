import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FileText,
  Inbox,
  LogOut,
  Settings,
  ShieldCheck,
  Sparkles,
  Building2,
} from 'lucide-react';
import { UserButton, SignInButton } from '@clerk/clerk-react';
import { useStudioAuth } from '@/lib/auth';
import { clearStoredSession } from '@/lib/api';
import { useToast } from './ui/Toast';
import { SiteFooter } from './SiteFooter';

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { notify } = useToast();
  const {
    isClerkMode,
    isSignedIn,
    health,
    profile,
    demoStudios,
    activeDemoUserId,
    switchDemoStudio,
  } = useStudioAuth();

  const navItems = [
    { to: '/dashboard', label: 'Locked Inbox', icon: Inbox },
    { to: '/settings', label: 'Studio Settings', icon: Settings },
  ];

  const handleStudioSwitch = async (userId: string) => {
    await switchDemoStudio(userId);
    const chosen = demoStudios.find((s) => s.clerkUserId === userId);
    notify(`Switched workspace to ${chosen?.studioName || userId} (isolated tenant)`, 'info');
    if (location.pathname.startsWith('/proposals/') && location.pathname !== '/proposals/new') {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex obsidian-canvas text-slate-100 relative overflow-x-hidden">
      {/* Subtle Isometric Grid + Emerald Glow */}
      <div className="fixed inset-0 iso-grid-bg pointer-events-none z-0 opacity-70" />
      <div className="fixed top-[-220px] right-[-160px] w-[620px] h-[620px] emerald-hero-glow pointer-events-none z-0 opacity-70" />

      {/* Glass Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-white/[0.08] bg-[#070b09]/85 backdrop-blur-2xl sticky top-0 h-screen z-20">
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-white/[0.08]">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center shadow-[0_0_16px_rgba(16,185,129,0.2)]">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2L21 7V17L12 22L3 17V7L12 2Z" stroke="#34D399" strokeWidth="1.8" />
                <path d="M12 22V12M12 12L21 7M12 12L3 7" stroke="#F8FAFC" strokeWidth="1.5" strokeOpacity="0.85" />
              </svg>
            </div>
            <div>
              <span className="font-semibold text-white tracking-tight text-[15px] block">
                Dev<span className="text-emerald-400">Blueprint</span>
              </span>
              <span className="block text-[10px] font-mono text-slate-500 -mt-0.5 uppercase tracking-wider">
                Scoping Studio
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              location.pathname === item.to ||
              (item.to === '/dashboard' && location.pathname.startsWith('/proposals/') && location.pathname !== '/proposals/new');
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-emerald-500/12 text-emerald-300 border border-emerald-400/30 shadow-[0_0_18px_rgba(16,185,129,0.12)]'
                    : 'text-slate-400 hover:bg-white/[0.05] hover:text-white border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Runtime Status & Tenant Switcher */}
        <div className="p-3 space-y-3 border-t border-white/[0.08]">
          {health && (
            <div className="glass-panel rounded-xl p-3 space-y-1.5 text-[11px]">
              <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                Runtime Engine
              </div>
              <div className="flex justify-between text-slate-400">
                <span>AI Engine</span>
                <span className={`font-mono font-medium ${health.modes.ai === 'gemini' ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {health.modes.ai === 'gemini' ? 'Gemini API' : 'Demo Sim'}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Database</span>
                <span className={`font-mono font-medium ${health.modes.database === 'postgres' ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {health.modes.database === 'postgres' ? 'PostgreSQL' : 'Local Store'}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Auth</span>
                <span className={`font-mono font-medium ${health.modes.auth === 'clerk' ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {health.modes.auth === 'clerk' ? 'Clerk JWT' : 'Demo Tenants'}
                </span>
              </div>
            </div>
          )}

          {!isClerkMode && demoStudios.length > 0 && (
            <div className="glass-panel rounded-xl p-2.5">
              <label className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                <Building2 className="w-3 h-3 text-emerald-400" />
                Active Studio Tenant
              </label>
              <select
                value={activeDemoUserId}
                onChange={(e) => handleStudioSwitch(e.target.value)}
                className="glass-input glass-select w-full rounded-lg px-2 py-1.5 text-xs font-medium"
              >
                {demoStudios.map((s) => (
                  <option key={s.clerkUserId} value={s.clerkUserId}>
                    {s.studioName}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-400">
                <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                Isolated per studio ID
              </p>
            </div>
          )}

          {isClerkMode && (
            <div className="flex items-center justify-between px-2 py-1">
              <div className="truncate">
                <p className="text-xs font-semibold text-white truncate">
                  {profile?.studioName || 'My Studio'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">{profile?.email || 'Authenticated'}</p>
              </div>
              {isSignedIn ? <UserButton /> : <SignInButton mode="modal" />}
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Glass Topbar */}
        <header className="h-16 glass-nav px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/dashboard" className="lg:hidden flex items-center gap-2 font-semibold text-white">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
              </div>
              Dev<span className="text-emerald-400">Blueprint</span>
            </Link>
            <div className="hidden lg:flex items-center gap-2.5 text-sm text-slate-400">
              <FileText className="w-4 h-4 text-emerald-400/80" />
              <span className="font-medium text-white">{profile?.studioName || 'Loading studio...'}</span>
              <span className="rounded-full bg-emerald-500/12 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-emerald-300">
                Read-Only Admin Console
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {!isClerkMode && demoStudios.length > 0 && (
              <select
                value={activeDemoUserId}
                onChange={(e) => handleStudioSwitch(e.target.value)}
                className="lg:hidden glass-input glass-select rounded-lg px-2 py-1.5 text-xs font-medium"
              >
                {demoStudios.map((s) => (
                  <option key={s.clerkUserId} value={s.clerkUserId}>
                    {s.studioName}
                  </option>
                ))}
              </select>
            )}
            <a
              href="/user-login.html"
              className="glass-button-subtle inline-flex items-center gap-1.5 rounded-full text-xs font-medium px-3.5 py-2"
              title="Open Client Portal login"
            >
              Client Portal ↗
            </a>
            <button
              type="button"
              onClick={() => {
                clearStoredSession();
                window.location.href = '/admin-login.html';
              }}
              className="glass-button-subtle inline-flex items-center gap-1.5 rounded-full text-xs font-medium px-3 py-2 cursor-pointer"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
        <SiteFooter compact />
      </div>
    </div>
  );
}

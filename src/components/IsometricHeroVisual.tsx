export function IsometricHeroVisual() {
  return (
    <div className="relative w-full aspect-[4/3] max-w-[600px] mx-auto select-none">
      {/* Ambient Emerald Radial Glow */}
      <div className="absolute inset-0 emerald-hero-glow pointer-events-none scale-125" />

      {/* Main Isometric SVG Architecture */}
      <svg
        viewBox="0 0 600 460"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 overflow-visible"
        role="img"
        aria-label="DevBlueprint isometric AI scoping architecture diagram"
      >
        <defs>
          <linearGradient id="cubeTopEmerald" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(52, 211, 153, 0.34)" />
            <stop offset="100%" stopColor="rgba(16, 185, 129, 0.10)" />
          </linearGradient>
          <linearGradient id="cubeLeftEmerald" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(16, 185, 129, 0.24)" />
            <stop offset="100%" stopColor="rgba(5, 7, 6, 0.65)" />
          </linearGradient>
          <linearGradient id="cubeRightEmerald" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(16, 185, 129, 0.12)" />
            <stop offset="100%" stopColor="rgba(5, 7, 6, 0.80)" />
          </linearGradient>
          <linearGradient id="centerGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(52, 211, 153, 0.55)" />
            <stop offset="100%" stopColor="rgba(16, 185, 129, 0.08)" />
          </linearGradient>
          <radialGradient id="coreAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(34, 197, 94, 0.42)" />
            <stop offset="55%" stopColor="rgba(16, 185, 129, 0.10)" />
            <stop offset="100%" stopColor="rgba(5, 7, 6, 0)" />
          </radialGradient>
          <filter id="emeraldGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle Isometric Base Platform Wireframe */}
        <g opacity="0.28">
          <polygon
            points="300,90 540,228 300,366 60,228"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1"
            fill="rgba(11,15,13,0.45)"
          />
          <polygon
            points="300,130 470,228 300,326 130,228"
            stroke="rgba(16,185,129,0.28)"
            strokeWidth="1"
            strokeDasharray="4 6"
            fill="none"
          />
          {/* Cross axes */}
          <line x1="180" y1="159" x2="420" y2="297" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <line x1="420" y1="159" x2="180" y2="297" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        </g>

        {/* Animated Dashed Orbital Paths */}
        <ellipse
          cx="300"
          cy="228"
          rx="185"
          ry="98"
          stroke="rgba(52, 211, 153, 0.34)"
          strokeWidth="1.2"
          strokeDasharray="6 8"
          className="animate-dash-orbit"
        />
        <ellipse
          cx="300"
          cy="228"
          rx="132"
          ry="72"
          stroke="rgba(255, 255, 255, 0.16)"
          strokeWidth="1"
          strokeDasharray="3 7"
          className="animate-dash-orbit"
          style={{ animationDirection: 'reverse', animationDuration: '19s' }}
        />

        {/* Connection lines from center node to 4 corner cubes */}
        <g stroke="rgba(52,211,153,0.42)" strokeWidth="1.2" strokeDasharray="4 5" className="animate-dash-orbit">
          <line x1="300" y1="210" x2="150" y2="146" />
          <line x1="300" y1="210" x2="452" y2="146" />
          <line x1="300" y1="226" x2="152" y2="306" />
          <line x1="300" y1="226" x2="448" y2="306" />
        </g>

        {/* Central Core Aura */}
        <circle cx="300" cy="214" r="95" fill="url(#coreAura)" />

        {/* Central Wireframe Globe / Gemini Scoping Engine */}
        <g transform="translate(300, 210)" className="animate-float-slow">
          {/* Outer Glass Sphere */}
          <circle
            cx="0"
            cy="0"
            r="52"
            fill="url(#centerGlow)"
            stroke="rgba(52, 211, 153, 0.72)"
            strokeWidth="1.4"
            filter="url(#emeraldGlow)"
          />
          {/* Latitude & Longitude Wireframe Lines */}
          <ellipse cx="0" cy="0" rx="52" ry="18" stroke="rgba(236,253,245,0.42)" strokeWidth="1" />
          <ellipse cx="0" cy="0" rx="52" ry="36" stroke="rgba(236,253,245,0.22)" strokeWidth="0.9" />
          <ellipse cx="0" cy="0" rx="22" ry="52" stroke="rgba(236,253,245,0.40)" strokeWidth="1" />
          <ellipse cx="0" cy="0" rx="39" ry="52" stroke="rgba(236,253,245,0.20)" strokeWidth="0.9" />
          <line x1="-52" y1="0" x2="52" y2="0" stroke="rgba(236,253,245,0.32)" strokeWidth="0.9" />
          <line x1="0" y1="-52" x2="0" y2="52" stroke="rgba(236,253,245,0.32)" strokeWidth="0.9" />
          {/* Glowing Nucleus */}
          <circle cx="0" cy="0" r="8" fill="#34D399" filter="url(#emeraldGlow)" className="animate-pulse-node" />
          <circle cx="0" cy="0" r="3.5" fill="#ECFDF5" />
        </g>

        {/* Cube 1: Top-Left (Gemini Parser) */}
        <g transform="translate(150, 146)" className="animate-float-alt">
          <polygon points="0,-28 32,-10 0,8 -32,-10" fill="url(#cubeTopEmerald)" stroke="rgba(52,211,153,0.75)" strokeWidth="1.2" />
          <polygon points="-32,-10 0,8 0,44 -32,26" fill="url(#cubeLeftEmerald)" stroke="rgba(52,211,153,0.45)" strokeWidth="1.1" />
          <polygon points="32,-10 0,8 0,44 32,26" fill="url(#cubeRightEmerald)" stroke="rgba(255,255,255,0.16)" strokeWidth="1.1" />
          <circle cx="0" cy="-10" r="3.5" fill="#34D399" filter="url(#emeraldGlow)" />
        </g>

        {/* Cube 2: Top-Right (Pricing Engine) */}
        <g transform="translate(452, 146)" className="animate-float-slow" style={{ animationDelay: '0.8s' }}>
          <polygon points="0,-28 32,-10 0,8 -32,-10" fill="url(#cubeTopEmerald)" stroke="rgba(52,211,153,0.75)" strokeWidth="1.2" />
          <polygon points="-32,-10 0,8 0,44 -32,26" fill="url(#cubeLeftEmerald)" stroke="rgba(52,211,153,0.45)" strokeWidth="1.1" />
          <polygon points="32,-10 0,8 0,44 32,26" fill="url(#cubeRightEmerald)" stroke="rgba(255,255,255,0.16)" strokeWidth="1.1" />
          <circle cx="0" cy="-10" r="3.5" fill="#34D399" filter="url(#emeraldGlow)" />
        </g>

        {/* Cube 3: Bottom-Left (Live Preview) */}
        <g transform="translate(152, 306)" className="animate-float-slow" style={{ animationDelay: '1.6s' }}>
          <polygon points="0,-26 30,-9 0,8 -30,-9" fill="url(#cubeTopEmerald)" stroke="rgba(52,211,153,0.68)" strokeWidth="1.2" />
          <polygon points="-30,-9 0,8 0,42 -30,25" fill="url(#cubeLeftEmerald)" stroke="rgba(52,211,153,0.42)" strokeWidth="1.1" />
          <polygon points="30,-9 0,8 0,42 30,25" fill="url(#cubeRightEmerald)" stroke="rgba(255,255,255,0.15)" strokeWidth="1.1" />
          <circle cx="0" cy="-9" r="3" fill="#22C55E" filter="url(#emeraldGlow)" />
        </g>

        {/* Cube 4: Bottom-Right (Scope Guard) */}
        <g transform="translate(448, 306)" className="animate-float-alt" style={{ animationDelay: '1.1s' }}>
          <polygon points="0,-26 30,-9 0,8 -30,-9" fill="url(#cubeTopEmerald)" stroke="rgba(52,211,153,0.68)" strokeWidth="1.2" />
          <polygon points="-30,-9 0,8 0,42 -30,25" fill="url(#cubeLeftEmerald)" stroke="rgba(52,211,153,0.42)" strokeWidth="1.1" />
          <polygon points="30,-9 0,8 0,42 30,25" fill="url(#cubeRightEmerald)" stroke="rgba(255,255,255,0.15)" strokeWidth="1.1" />
          <circle cx="0" cy="-9" r="3" fill="#22C55E" filter="url(#emeraldGlow)" />
        </g>

        {/* Orbiting tiny energy particles */}
        <circle cx="215" cy="140" r="2.2" fill="#6EE7B7" filter="url(#emeraldGlow)" className="animate-pulse-node" />
        <circle cx="385" cy="285" r="2.2" fill="#34D399" filter="url(#emeraldGlow)" className="animate-pulse-node" />
        <circle cx="408" cy="176" r="1.8" fill="#A7F3D0" opacity="0.85" />
        <circle cx="195" cy="264" r="1.8" fill="#A7F3D0" opacity="0.85" />
      </svg>

      {/* Floating Frosted Glass Node Labels */}
      <div className="absolute top-[14%] left-[5%] sm:left-[6%] z-20 glass-panel rounded-full px-3 py-1.5 flex items-center gap-1.5 text-[11px] font-mono font-medium text-emerald-100 animate-float-alt">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        Gemini Parser
      </div>

      <div
        className="absolute top-[14%] right-[4%] sm:right-[6%] z-20 glass-panel rounded-full px-3 py-1.5 flex items-center gap-1.5 text-[11px] font-mono font-medium text-emerald-100 animate-float-slow"
        style={{ animationDelay: '0.8s' }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        Pricing Engine
      </div>

      <div
        className="absolute bottom-[13%] left-[4%] sm:left-[7%] z-20 glass-panel rounded-full px-3 py-1.5 flex items-center gap-1.5 text-[11px] font-mono font-medium text-slate-100 animate-float-slow"
        style={{ animationDelay: '1.6s' }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        Live Preview
      </div>

      <div
        className="absolute bottom-[13%] right-[4%] sm:right-[7%] z-20 glass-panel rounded-full px-3 py-1.5 flex items-center gap-1.5 text-[11px] font-mono font-medium text-slate-100 animate-float-alt"
        style={{ animationDelay: '1.1s' }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        Scope Guard
      </div>

      {/* Center Label */}
      <div className="absolute left-1/2 -translate-x-1/2 top-[60%] z-20 glass-panel rounded-md px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.14em] text-emerald-300 border-emerald-500/30">
        Gemini Scoping Engine
      </div>
    </div>
  );
}

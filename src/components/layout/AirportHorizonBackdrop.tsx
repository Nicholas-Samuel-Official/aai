import React from 'react';

/**
 * Appealing daylight airport sky & wavy-terminal horizon backdrop with animated flights.
 * Designed with clean architectural linework and soft sunrise/daylight hues.
 */
export const AirportHorizonBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0 select-none"
      style={{
        background:
          'linear-gradient(180deg, #DDEBF7 0%, #F4E7EC 38%, #F6F2EA 74%, #EFE9DC 100%)',
      }}
    >
      {/* Subtle drifting sky clouds */}
      <svg
        viewBox="0 0 1200 220"
        className="absolute top-2 left-0 w-full h-44 opacity-55 animate-cloud-drift"
        preserveAspectRatio="none"
      >
        <g fill="#FFFDF9">
          <ellipse cx="190" cy="70" rx="95" ry="22" />
          <ellipse cx="155" cy="60" rx="52" ry="20" />
          <ellipse cx="230" cy="63" rx="46" ry="17" />

          <ellipse cx="640" cy="48" rx="115" ry="24" />
          <ellipse cx="600" cy="36" rx="60" ry="22" />
          <ellipse cx="695" cy="42" rx="54" ry="18" />

          <ellipse cx="1010" cy="82" rx="90" ry="20" />
          <ellipse cx="980" cy="70" rx="48" ry="18" />
        </g>
      </svg>

      {/* Animated Flight 1 (Climbing Eastbound) */}
      <div className="absolute top-12 left-0 animate-flight-east">
        <div className="flex items-center gap-1.5 opacity-60">
          <div className="w-24 h-[2px] rounded-full bg-gradient-to-r from-transparent via-white/80 to-white" />
          <svg width="26" height="16" viewBox="0 0 32 20" fill="#13294B">
            <path d="M2 11 L13 9.5 L20 2 L23 2 L19 9.5 L28 9.5 L30.5 6.5 L32 6.5 L30.5 11 L32 15.5 L30.5 15.5 L28 12.5 L19 12.5 L23 19 L20 19 L13 12.5 L2 11 Z" />
          </svg>
        </div>
      </div>

      {/* Animated Flight 2 (High Altitude Westbound) */}
      <div className="absolute top-24 left-0 animate-flight-west" style={{ animationDelay: '-14s' }}>
        <div className="flex items-center gap-1.5 opacity-45">
          <div className="w-20 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white/70 to-white" />
          <svg width="20" height="12" viewBox="0 0 32 20" fill="#1E3A5F">
            <path d="M2 11 L13 9.5 L20 2 L23 2 L19 9.5 L28 9.5 L30.5 6.5 L32 6.5 L30.5 11 L32 15.5 L30.5 15.5 L28 12.5 L19 12.5 L23 19 L20 19 L13 12.5 L2 11 Z" />
          </svg>
        </div>
      </div>

      {/* Architectural Wavy Terminal & ATC Tower Silhouette along Bottom Horizon */}
      <svg
        viewBox="0 0 1440 220"
        className="absolute bottom-0 left-0 w-full h-44 opacity-[0.14]"
        preserveAspectRatio="none"
      >
        {/* Runway Band */}
        <rect x="0" y="196" width="1440" height="24" fill="#13294B" />
        <line
          x1="0"
          y1="208"
          x2="1440"
          y2="208"
          stroke="#EAB308"
          strokeWidth="2.5"
          strokeDasharray="24 18"
        />

        {/* Iconic Wavy Terminal Roof */}
        <path
          d="M160 196 L160 132 Q260 88 360 128 Q460 164 560 118 Q660 76 760 120 Q860 162 960 116 Q1050 84 1130 132 L1130 196 Z"
          fill="#13294B"
        />
        <path
          d="M150 132 Q260 82 360 124 Q460 160 560 112 Q660 70 760 114 Q860 156 960 110 Q1050 78 1140 128"
          fill="none"
          stroke="#EAB308"
          strokeWidth="4"
        />

        {/* ATC Control Tower on Right */}
        <rect x="1236" y="76" width="18" height="120" fill="#13294B" />
        <polygon points="1220,76 1270,76 1278,56 1212,56" fill="#13294B" />
        <rect x="1222" y="48" width="46" height="8" fill="#EAB308" />
        <line x1="1245" y1="48" x2="1245" y2="28" stroke="#13294B" strokeWidth="3" />
      </svg>
    </div>
  );
};

import React from 'react';

export type MascotMood = 'idle' | 'happy' | 'thinking' | 'levelup' | 'listening';

interface StarMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

export const StarMascot: React.FC<StarMascotProps> = ({
  mood = 'idle',
  size = 80,
  className = '',
}) => {
  const isHappy = mood === 'happy' || mood === 'levelup';
  const isThinking = mood === 'thinking';
  const isListening = mood === 'listening';

  return (
    <div
      className={`inline-flex items-center justify-center select-none ${
        mood === 'levelup' ? 'scale-105' : ''
      } transition-transform duration-200 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="animate-star-float overflow-visible"
      >
        {/* Subtle Kosmos halo behind star */}
        <circle
          cx="60"
          cy="64"
          r="46"
          className={
            mood === 'levelup'
              ? 'fill-[#FEF3C7] dark:fill-[#F2AE19]/20'
              : 'fill-[#FFF4EE] dark:fill-[#F25A22]/15'
          }
        />

        {/* Classic 5-point friendly star body in Kosmos Gold/Yellow */}
        <path
          d="M60 15L72.6 41.2L101.4 45.2L80.4 65.4L85.6 94L60 80.3L34.4 94L39.6 65.4L18.6 45.2L47.4 41.2L60 15Z"
          fill="#F4DD56"
          stroke="#F2AE19"
          strokeWidth="3.4"
          strokeLinejoin="round"
        />

        {/* Inner warm highlight on star */}
        <path
          d="M60 24L69 43L89.5 46L74.5 60.5L78 81L60 71.2"
          stroke="#FFFBEB"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.75"
        />

        {/* French beret in Kosmos Cobalt Blue (#0060AA) */}
        <g transform="translate(34, 10) rotate(-14)">
          <ellipse cx="22" cy="14" rx="18" ry="8" fill="#0060AA" stroke="#00447A" strokeWidth="2.2" />
          <path d="M21 6C21 3.5 23.5 2.5 24.5 4.5" stroke="#00447A" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M10 13C15 10 28 10 34 13" stroke="#60A5FA" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
        </g>

        {/* Eyes */}
        {isHappy ? (
          <>
            <path
              d="M46 57C47.5 54 51.5 54 53 57"
              stroke="#292928"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M67 57C68.5 54 72.5 54 74 57"
              stroke="#292928"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="49.5" cy="56" r="3.3" fill="#292928" />
            <circle cx="70.5" cy="56" r="3.3" fill="#292928" />
            <circle cx="50.7" cy="54.8" r="1.1" fill="#FFFFFF" />
            <circle cx="71.7" cy="54.8" r="1.1" fill="#FFFFFF" />
          </>
        )}

        {/* Cheeks in soft Kosmos Orange */}
        <ellipse cx="43" cy="63" rx="3.8" ry="2.2" fill="#F25A22" opacity="0.38" />
        <ellipse cx="77" cy="63" rx="3.8" ry="2.2" fill="#F25A22" opacity="0.38" />

        {/* Mouth */}
        {isHappy && (
          <path
            d="M51 64C54 70 66 70 69 64"
            stroke="#292928"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="#FFFBEB"
          />
        )}
        {isThinking && (
          <path
            d="M54 67C57 65.5 63 65.5 66 67"
            stroke="#292928"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        )}
        {isListening && (
          <ellipse cx="60" cy="67" rx="3.5" ry="4" fill="#292928" />
        )}
        {mood === 'idle' && (
          <path
            d="M52 64.5C55 68.5 65 68.5 68 64.5"
            stroke="#292928"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        )}

        {/* Celebration sparks on levelup in Kosmos Orange & Magenta */}
        {mood === 'levelup' && (
          <>
            <path d="M16 26L19 20L22 26L28 29L22 32L19 38L16 32L10 29L16 26Z" fill="#F25A22" />
            <path d="M98 20L100 15L102 20L107 22L102 24L100 29L98 24L93 22L98 20Z" fill="#C60450" />
          </>
        )}
      </svg>
    </div>
  );
};

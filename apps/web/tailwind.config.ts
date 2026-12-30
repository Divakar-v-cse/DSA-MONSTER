import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#07090D',
        card: '#10151D',
        panel: '#0B1017',
        lime: '#B44CFF',
        cyan: '#3D8BFF',
        purple: '#C084FC',
        frost: '#EDF5F7',
        muted: '#8A97A8',
        danger: '#FF5C7A',
        amber: '#FFC24D',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        kn: ['"Noto Sans Kannada"', 'Manrope', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'glow-lime': '0 0 40px rgba(180,76,255,0.28), 0 0 90px rgba(180,76,255,0.10)',
        'glow-cyan': '0 0 40px rgba(61,139,255,0.25), 0 0 90px rgba(61,139,255,0.08)',
        'glow-purple': '0 0 40px rgba(192,132,252,0.28), 0 0 90px rgba(192,132,252,0.10)',
        card: '0 24px 60px -24px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.05)',
      },
      backgroundImage: {
        'radial-glow': 'radial-gradient(circle at 50% 0%, rgba(61,139,255,0.14), transparent 60%)',
        'lime-cyan': 'linear-gradient(135deg, #B44CFF 0%, #3D8BFF 100%)',
        'purple-cyan': 'linear-gradient(135deg, #C084FC 0%, #3D8BFF 100%)',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-14px)' } },
        floatSlow: { '0%,100%': { transform: 'translateY(0px) rotate(0deg)' }, '50%': { transform: 'translateY(-22px) rotate(2deg)' } },
        pulseGlow: { '0%,100%': { opacity: '0.55', transform: 'scale(1)' }, '50%': { opacity: '1', transform: 'scale(1.06)' } },
        spinSlow: { to: { transform: 'rotate(360deg)' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        scan: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(600%)' } },
        gridMove: { '0%': { backgroundPosition: '0 0' }, '100%': { backgroundPosition: '0 60px' } },
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.25' } },
        drift: { '0%,100%': { transform: 'translate3d(0,0,0)' }, '33%': { transform: 'translate3d(18px,-24px,0)' }, '66%': { transform: 'translate3d(-14px,12px,0)' } },
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        'float-slow': 'floatSlow 8s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 4s ease-in-out infinite',
        'spin-slow': 'spinSlow 24s linear infinite',
        marquee: 'marquee 28s linear infinite',
        shimmer: 'shimmer 1.8s infinite',
        scan: 'scan 5s linear infinite',
        'grid-move': 'gridMove 6s linear infinite',
        blink: 'blink 1.2s steps(2, start) infinite',
        drift: 'drift 16s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;

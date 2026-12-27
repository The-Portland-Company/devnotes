/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      keyframes: {
        'devnotes-pulse': {
          '0%': { boxShadow: '0 0 0 0 rgba(229, 62, 62, 0.7)' },
          '70%': { boxShadow: '0 0 0 10px rgba(229, 62, 62, 0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(229, 62, 62, 0)' },
        },
        // Keyframe names are global to the page, so ours carry a prefix.
        'devnotes-spin': { to: { transform: 'rotate(360deg)' } },
        'devnotes-ping': { '75%, 100%': { transform: 'scale(2)', opacity: '0' } },
        'devnotes-fade-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '20%': { opacity: '1', transform: 'translateY(0)' },
          '80%': { opacity: '1', transform: 'translateY(-6px)' },
          '100%': { opacity: '0', transform: 'translateY(-12px)' },
        },
      },
      animation: {
        spin: 'devnotes-spin 1s linear infinite',
        ping: 'devnotes-ping 1s cubic-bezier(0, 0, 0.2, 1) infinite',
        'devnotes-pulse': 'devnotes-pulse 1s infinite',
        'devnotes-fade-up': 'devnotes-fade-up 1.2s ease-out',
      },
    },
  },
};

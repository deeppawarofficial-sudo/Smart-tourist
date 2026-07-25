import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        'poppins': ['Poppins', 'Inter', 'sans-serif'],
        'montserrat': ['Montserrat', 'Inter', 'sans-serif'],
        'mono': ['JetBrains Mono', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace'],
      },
      colors: {
        // Light Theme Colors
        primary: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
        },
        secondary: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          200: '#BBF7D0',
          300: '#86EFAC',
          400: '#4ADE80',
          500: '#22C55E',
          600: '#16A34A',
          700: '#15803D',
          800: '#166534',
          900: '#14532D',
        },
        // Travel Theme Colors
        travel: {
          sand: '#FEF3C7',
          amber: '#FDE68A',
          yellow: '#FCD34D',
          orange: '#F59E0B',
          brown: '#D97706',
          green: '#059669',
          blue: '#0EA5E9',
        },
        // Accent colors
        accent: {
          blue: '#0EA5E9',
          green: '#10B981',
          orange: '#F59E0B',
          yellow: '#EAB308',
          pink: '#EC4899',
        },
        // Surface colors
        surface: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
          950: '#020617',
        },
        // Background colors
        background: {
          DEFAULT: '#FFFFFF',
          light: '#F8FAFC',
          dark: '#000000',
        },
        // Text colors
        text: {
          DEFAULT: '#1E293B',
          secondary: '#475569',
          muted: '#64748B',
          disabled: '#94A3B8',
        },
        // Glassmorphism colors
        glass: {
          bg: 'rgba(255, 255, 255, 0.8)',
          border: 'rgba(59, 130, 246, 0.1)',
          strong: 'rgba(248, 250, 252, 0.9)',
          elevated: 'rgba(255, 255, 255, 0.95)',
        },
      },
      spacing: {
        'xs': 'var(--spacing-xs)',
        'sm': 'var(--spacing-sm)',
        'md': 'var(--spacing-md)',
        'lg': 'var(--spacing-lg)',
        'xl': 'var(--spacing-xl)',
        '2xl': 'var(--spacing-2xl)',
      },
      borderRadius: {
        'sm': 'var(--radius-sm)',
        'md': 'var(--radius-md)',
        'lg': 'var(--radius-lg)',
        'xl': 'var(--radius-xl)',
        '2xl': 'var(--radius-2xl)',
      },
      boxShadow: {
        'sm': 'var(--shadow-sm)',
        'md': 'var(--shadow-md)',
        'lg': 'var(--shadow-lg)',
        'xl': 'var(--shadow-xl)',
        '2xl': 'var(--shadow-2xl)',
        '3xl': '0 35px 60px rgba(0, 0, 0, 0.3)',
        'glow-primary': '0 0 20px var(--color-primary), 0 0 40px var(--color-primary)',
        'glow-secondary': '0 0 20px var(--color-secondary), 0 0 40px var(--color-secondary)',
        'glow-blue': '0 0 20px var(--color-accent-blue), 0 0 40px var(--color-accent-blue)',
        'glow-green': '0 0 20px var(--color-accent-green), 0 0 40px var(--color-accent-green)',
        'glow-orange': '0 0 20px var(--color-accent-orange), 0 0 40px var(--color-accent-orange)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'gradient-shift': 'gradient-shift 4s ease infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
      },
      backdropBlur: {
        'xs': '2px',
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        '2xl': '24px',
        '3xl': '40px',
      },
      backgroundImage: {
        'gradient-primary': 'var(--gradient-primary)',
        'gradient-secondary': 'var(--gradient-secondary)',
        'gradient-accent': 'var(--gradient-accent)',
        'gradient-surface': 'var(--gradient-surface)',
      },
    },
  },
  plugins: [],
}

export default config



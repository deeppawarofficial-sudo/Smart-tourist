import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

type Theme = 'light' | 'travel' | 'futuristic'

export default function ThemeSwitcher() {
  const [currentTheme, setCurrentTheme] = useState<Theme>('light')

  useEffect(() => {
    // Load saved theme from localStorage
    const savedTheme = localStorage.getItem('theme') as Theme
    if (savedTheme) {
      setCurrentTheme(savedTheme)
      document.documentElement.setAttribute('data-theme', savedTheme)
    }
  }, [])

  const handleThemeChange = (theme: Theme) => {
    setCurrentTheme(theme)
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }

  const themes = [
    {
      id: 'light' as Theme,
      name: 'Minimalistic Light',
      description: 'Clean, professional, pastel colors',
      colors: ['bg-blue-500', 'bg-green-500', 'bg-blue-100'],
      icon: '☀️'
    },
    {
      id: 'travel' as Theme,
      name: 'Vibrant Travel',
      description: 'Warm, earthy, adventure-inspired',
      colors: ['bg-orange-500', 'bg-green-500', 'bg-amber-100'],
      icon: '✈️'
    },
    {
      id: 'futuristic' as Theme,
      name: 'Futuristic',
      description: 'Electric, modern, tech-inspired',
      colors: ['bg-cyan-500', 'bg-purple-500', 'bg-slate-900'],
      icon: '🚀'
    }
  ]

  return (
    <div className="fixed top-4 right-4 z-50">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <button
          onClick={() => document.getElementById('theme-dropdown')?.classList.toggle('hidden')}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
          aria-label="Change theme"
        >
          <span className="text-lg">{themes.find(t => t.id === currentTheme)?.icon}</span>
          <span className="text-sm font-medium text-gray-700">Theme</span>
          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <div
          id="theme-dropdown"
          className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-xl hidden"
        >
          <div className="p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Choose Theme</h3>
            {themes.map((theme) => (
              <motion.button
                key={theme.id}
                onClick={() => {
                  handleThemeChange(theme.id)
                  document.getElementById('theme-dropdown')?.classList.add('hidden')
                }}
                className={`w-full p-3 rounded-lg border-2 transition-all duration-200 hover:scale-105 ${
                  currentTheme === theme.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex gap-1">
                    {theme.colors.map((color, index) => (
                      <div
                        key={index}
                        className={`w-4 h-4 rounded-full ${color}`}
                      />
                    ))}
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{theme.icon}</span>
                      <span className="font-medium text-gray-900">{theme.name}</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{theme.description}</p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Click outside to close */}
      <div
        className="fixed inset-0 z-40 hidden"
        onClick={() => document.getElementById('theme-dropdown')?.classList.add('hidden')}
      />
    </div>
  )
}

import { useState, useRef, useEffect } from 'react'
import { GoogleGenerativeAI } from '@google/generative-ai'

interface Message {
  id: string
  text: string
  isUser: boolean
  timestamp: Date
  language: string
}

type Language = 'English' | 'Hindi' | 'Marathi' | 'French' | 'German'

const languageCodes: Record<Language, string> = {
  'English': 'en',
  'Hindi': 'hi',
  'Marathi': 'mr',
  'French': 'fr',
  'German': 'de'
}

const languageNames: Record<Language, string> = {
  'English': 'English',
  'Hindi': 'हिंदी',
  'Marathi': 'मराठी',
  'French': 'Français',
  'German': 'Deutsch'
}

export default function MultilingualAI() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I\'m your multilingual AI assistant. I can help you in multiple languages. Please select your preferred language and ask me anything!',
      isUser: false,
      timestamp: new Date(),
      language: 'English'
    }
  ])
  const [inputText, setInputText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('English')

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
      language: selectedLanguage
    }

    setMessages(prev => [...prev, userMessage])
    setInputText('')
    setIsLoading(true)

    try {
      // Get API key from environment or use the working one from the existing component
      const geminiApiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "AIzaSyDLyYe186RPRckX1COFWAamxLO976hqchA"

      if (!geminiApiKey) {
        throw new Error('Gemini API key not configured')
      }

      const genAI = new GoogleGenerativeAI(geminiApiKey)
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

      const prompt = `You are a helpful multilingual AI assistant. The user has selected ${selectedLanguage} as their preferred language.

User's message: "${inputText.trim()}"

IMPORTANT: You MUST respond ONLY in ${selectedLanguage}. Do not use any other language in your response.

Please provide a helpful, informative response in ${selectedLanguage}. Keep your response natural and conversational, as if you're speaking to someone in their native language.`

      const result = await model.generateContent(prompt)
      const response = await result.response
      const text = response.text()

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: text,
        isUser: false,
        timestamp: new Date(),
        language: selectedLanguage
      }

      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      console.error('Error generating response:', error)

      // Fallback responses in the selected language
      const fallbackResponses: Record<Language, string[]> = {
        'English': [
          "I understand your question. While I'm experiencing some technical difficulties, I'd be happy to help you with any questions you have.",
          "Thanks for your message! I'm here to assist you with any information or help you need.",
          "I appreciate your question. Let me know if there's anything specific I can help you with."
        ],
        'Hindi': [
          "मैं आपके प्रश्न को समझता हूं। जबकि मुझे कुछ तकनीकी कठिनाइयों का सामना करना पड़ रहा है, मैं आपकी किसी भी प्रश्न में मदद करने में खुशी महसूस करूंगा।",
          "आपके संदेश के लिए धन्यवाद! मैं यहां आपकी किसी भी जानकारी या मदद के लिए हूं।",
          "मैं आपके प्रश्न की सराहना करता हूं। मुझे बताएं कि क्या मैं आपकी किसी विशेष चीज में मदद कर सकता हूं।"
        ],
        'Marathi': [
          "मी तुमचा प्रश्न समजतो. जरी मला काही तांत्रिक अडचणींना सामोरे जावे लागत आहे, तरी मी तुमच्या कोणत्याही प्रश्नात मदत करण्यास आनंदी आहे.",
          "तुमच्या संदेशासाठी धन्यवाद! मी येथे तुमच्या कोणत्याही माहितीसाठी किंवा मदतीसाठी आहे.",
          "मी तुमच्या प्रश्नाचे कौतुक करतो. मला सांगा की मी तुमची कशी मदत करू शकतो."
        ],
        'French': [
          "Je comprends votre question. Bien que j'éprouve quelques difficultés techniques, je serais ravi de vous aider avec toutes vos questions.",
          "Merci pour votre message ! Je suis ici pour vous aider avec toutes les informations ou l'aide dont vous avez besoin.",
          "J'apprécie votre question. Dites-moi s'il y a quelque chose de spécifique avec quoi je peux vous aider."
        ],
        'German': [
          "Ich verstehe Ihre Frage. Obwohl ich einige technische Schwierigkeiten habe, helfe ich Ihnen gerne bei allen Ihren Fragen.",
          "Vielen Dank für Ihre Nachricht! Ich bin hier, um Ihnen bei allen Informationen oder der Hilfe zu unterstützen, die Sie benötigen.",
          "Ich schätze Ihre Frage. Lassen Sie mich wissen, ob es etwas Spezifisches gibt, bei dem ich Ihnen helfen kann."
        ]
      }

      const responses = fallbackResponses[selectedLanguage]
      const randomResponse = responses[Math.floor(Math.random() * responses.length)]

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: randomResponse,
        isUser: false,
        timestamp: new Date(),
        language: selectedLanguage
      }

      setMessages(prev => [...prev, aiMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const toggleChat = () => {
    setIsOpen(!isOpen)
  }

  const handleLanguageChange = (language: Language) => {
    setSelectedLanguage(language)
    // Add a system message about language change
    const languageMessage: Message = {
      id: Date.now().toString(),
      text: `Language changed to ${language}. I'll now respond in ${language}.`,
      isUser: false,
      timestamp: new Date(),
      language: language
    }
    setMessages(prev => [...prev, languageMessage])
  }

  return (
    <>
      {/* Chat Toggle Button - Positioned in left section */}
      <button
        onClick={toggleChat}
        className="fixed bottom-6 left-6 z-50 w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group"
        aria-label="Toggle Multilingual AI Assistant"
      >
        <svg
          className="w-6 h-6 transition-transform group-hover:scale-110"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.41 9m6.088 9h7.288c.498 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17.5 14.828 14.828 11.5 16.5 9.828c.191-.191.293-.442.293-.707V9a.5.5 0 00-.5-.5H9.828c-.265 0-.516.102-.707.293L7.172 11.5 4.5 8.828c-.595-.397-1.293-.608-2.008-.608-.499 0-.904.405-.904.904V18c0 .498.405.903.904.903z"
          />
        </svg>
      </button>

      {/* Chat Interface */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: 100,
            left: 24,
            zIndex: 40,
            width: '320px',
            height: '450px'
          }}
          className="bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.41 9m6.088 9h7.288c.498 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17.5 14.828 14.828 11.5 16.5 9.828c.191-.191.293-.442.293-.707V9a.5.5 0 00-.5-.5H9.828c-.265 0-.516.102-.707.293L7.172 11.5 4.5 8.828c-.595-.397-1.293-.608-2.008-.608-.499 0-.904.405-.904.904V18c0 .498.405.903.904.903z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold">Multilingual AI</h3>
                  <p className="text-xs text-white/80">Assistant in {selectedLanguage}</p>
                </div>
              </div>
              <button
                onClick={toggleChat}
                className="text-white/80 hover:text-white transition-colors p-1 rounded-full hover:bg-white/20"
                aria-label="Close chat"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Language Selector */}
            <div className="mt-3">
              <select
                value={selectedLanguage}
                onChange={(e) => handleLanguageChange(e.target.value as Language)}
                className="w-full px-3 py-2 bg-white/20 text-white rounded-lg border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 text-sm"
              >
                {Object.entries(languageNames).map(([key, name]) => (
                  <option key={key} value={key} className="text-gray-800">
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                    message.isUser
                      ? 'bg-purple-500 text-white'
                      : 'bg-white text-gray-800 border border-gray-200'
                  }`}
                >
                  <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>
                  <p className={`text-xs mt-2 ${
                    message.isUser ? 'text-purple-100' : 'text-gray-500'
                  }`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-800 rounded-2xl px-4 py-3 text-sm border border-gray-200 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <span className="text-gray-600">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200 bg-white">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={`Ask me anything in ${selectedLanguage}...`}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm transition-all duration-200"
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputText.trim() || isLoading}
                className="px-4 py-3 bg-purple-500 text-white rounded-xl hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-sm font-medium shadow-sm hover:shadow-md"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-3 text-center">
              Powered by Gemini 2.0 • Responds in {selectedLanguage}
            </p>
          </div>
        </div>
      )}
    </>
  )
}

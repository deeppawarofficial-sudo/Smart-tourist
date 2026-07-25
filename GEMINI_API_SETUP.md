# Gemini API Setup for AI Chatbot

## Getting Your API Key

1. **Visit Google AI Studio**: Go to [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)

2. **Sign In**: Use your Google account to sign in

3. **Create API Key**: Click "Create API Key" to generate a new key

4. **Copy the Key**: Copy the generated API key (it will look like: `AIzaSy...`)

## Configuration

### Option 1: Environment Variable (Recommended)

1. **Create `.env.local` file** in your project root:
```bash
NEXT_PUBLIC_GEMINI_API_KEY=your_api_key_here
```

2. **Restart your development server** after adding the environment variable

### Option 2: Use the Fallback Key

The chatbot currently uses a fallback API key for immediate functionality. However, it's recommended to use your own key for production use.

## Usage

1. **Look for the chat bubble icon** in the bottom-right corner of the screen
2. **Click to open** the AI assistant chat
3. **Ask questions** about tourist safety, travel tips, or emergency procedures
4. **The AI will provide** helpful, safety-focused responses
5. **You can drag** the chat window around the screen by clicking and dragging the header

## Features

- **Floating Chat Button**: Always accessible in the right corner
- **Draggable Chat Window**: Move the chat anywhere on screen
- **Real-time AI Responses**: Powered by Google's Gemini AI
- **Safety-Focused**: Specialized in tourist safety and travel information
- **Private Conversations**: Your chat data is not stored

## Troubleshooting

- **API Key Issues**: Make sure your API key is valid and has proper permissions
- **Chat Not Opening**: Check browser console for any error messages
- **Slow Responses**: The AI model may take a few seconds to generate responses

## Security Note

- Never commit your API key to version control
- Use environment variables for sensitive configuration
- The `NEXT_PUBLIC_` prefix makes the key available in the browser (required for client-side API calls)

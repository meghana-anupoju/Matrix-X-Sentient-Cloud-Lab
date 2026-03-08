'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, ChevronDown } from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  "How has my grit score improved over time?",
  "Show me my performance in physics labs",
  "What are my error patterns in chemistry?",
  "How does my curiosity compare to other skills?",
  "What labs did I struggle with the most?",
];

export default function ChatInterface({ userId }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm Nova, your AI learning coach. Ask me anything about your learning progress, skill development, or lab performance. I can analyze your data and provide personalized insights!",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (messageText) => {
    const userMessage = messageText || input;
    if (!userMessage.trim()) return;

    setInput('');
    setShowSuggestions(false);

    // Add user message
    const newUserMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newUserMessage]);

    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: userMessage,
          userId,
        }),
      });

      const data = await response.json();

      const assistantMessage = {
        role: 'assistant',
        content: data.response || "I'm sorry, I couldn't process that request. Please try again.",
        data: data.data,
        mql: data.mql,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please check your connection and try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="card-glass p-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Sparkles className="w-6 h-6 text-nova-purple" />
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-plasma-green rounded-full animate-pulse-ring"></div>
          </div>
          <div>
            <h2 className="text-xl font-bold">Nova AI Assistant</h2>
            <p className="text-xs text-dim-star">Natural Language Interface</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-4 px-2">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 animate-fade-in-up ${
              message.role === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                message.role === 'user'
                  ? 'bg-electric-blue/20'
                  : 'bg-nova-purple/20'
              }`}
            >
              {message.role === 'user' ? (
                <User className="w-4 h-4 text-electric-blue" />
              ) : (
                <Bot className="w-4 h-4 text-nova-purple" />
              )}
            </div>
            <div
              className={`flex-1 max-w-[85%] ${
                message.role === 'user' ? 'text-right' : ''
              }`}
            >
              <div
                className={`inline-block p-3 rounded-lg ${
                  message.role === 'user'
                    ? 'bg-electric-blue/20 text-star-white'
                    : 'bg-gray-800 text-star-white'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                {message.data && message.data.length > 0 && (
                  <details className="mt-2 text-xs">
                    <summary className="cursor-pointer text-dim-star hover:text-star-white flex items-center gap-1">
                      <ChevronDown className="w-3 h-3" />
                      View raw data ({message.data.length} results)
                    </summary>
                    <pre className="mt-2 p-2 bg-gray-900 rounded overflow-x-auto text-xs">
                      {JSON.stringify(message.data, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
              <p className="text-xs text-dim-star mt-1 px-1">
                {message.timestamp.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 animate-fade-in-up">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-nova-purple/20 flex items-center justify-center">
              <Bot className="w-4 h-4 text-nova-purple" />
            </div>
            <div className="flex-1">
              <div className="inline-block p-3 rounded-lg bg-gray-800">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-nova-purple" />
                  <span className="text-sm text-dim-star">
                    Nova is thinking...
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      {showSuggestions && messages.length <= 1 && (
        <div className="mb-4 animate-fade-in-up">
          <p className="text-xs text-dim-star mb-2 px-2">Suggested questions:</p>
          <div className="flex flex-wrap gap-2 px-2">
            {SUGGESTED_QUESTIONS.map((question, index) => (
              <button
                key={index}
                onClick={() => handleSendMessage(question)}
                className="text-xs px-3 py-2 bg-gray-700/30 hover:bg-gray-700/50 rounded-full transition-colors text-star-white"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="card-glass p-4">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask Nova about your learning progress..."
            className="input-field flex-1"
            disabled={loading}
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={loading || !input.trim()}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

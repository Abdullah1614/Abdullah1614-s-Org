
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { IMessage } from './types';
import { sendMessage } from './services/geminiService';
import ChatInput from './components/ChatInput';
import ChatMessage from './components/ChatMessage';
import LoadingSpinner from './components/LoadingSpinner';

function App() {
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [useThinkingMode, setUseThinkingMode] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Check for API key at startup
  const checkApiKey = useCallback(async () => {
    if (typeof window.aistudio !== 'undefined' && typeof window.aistudio.hasSelectedApiKey === 'function') {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        // Prompt user to select API key if not already selected
        // We assume success after opening the dialog to avoid race conditions.
        // Actual key availability is handled by process.env.API_KEY.
        await window.aistudio.openSelectKey();
      }
    }
  }, []);

  useEffect(() => {
    checkApiKey();
  }, [checkApiKey]);


  const handleSendMessage = useCallback(async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    const newUserMessage: IMessage = { role: 'user', content: trimmedInput };
    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const modelResponse = await sendMessage(trimmedInput, useThinkingMode);
      const newModelMessage: IMessage = { role: 'model', content: modelResponse };
      setMessages((prevMessages) => [...prevMessages, newModelMessage]);
    } catch (error: unknown) {
      console.error('Failed to send message:', error);
      let errorMessage = 'An unexpected error occurred.';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      setMessages((prevMessages) => [
        ...prevMessages,
        { role: 'model', content: `Error: ${errorMessage}` },
      ]);
      // If the error is API key related, prompt for re-selection.
      if (errorMessage.includes("API key invalid or needs re-selection.")) {
        checkApiKey(); // Attempt to prompt user for key selection again.
      }
    } finally {
      setIsLoading(false);
    }
  }, [input, useThinkingMode, checkApiKey]); // Ensure checkApiKey is in dependencies

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
  };

  const handleToggleThinkingMode = (enabled: boolean) => {
    setUseThinkingMode(enabled);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 antialiased">
      {/* Header */}
      <header className="bg-indigo-700 text-white p-4 shadow-md sticky top-0 z-10">
        <h1 className="text-2xl font-bold text-center">Gemini Chat</h1>
        <p className="text-center text-indigo-200 text-sm">
          A smart assistant with optional 'Thinking Mode' for complex queries.
        </p>
      </header>

      {/* Chat Messages Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-4">
        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 text-center">
            <svg
              className="w-16 h-16 mb-4 text-indigo-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              ></path>
            </svg>
            <p className="text-lg">Start a conversation!</p>
            <p className="text-sm">
              Use 'Thinking Mode' for deep, analytical responses.
            </p>
          </div>
        )}
        {messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}
        {isLoading && <LoadingSpinner />}
        <div ref={messagesEndRef} /> {/* For auto-scrolling */}
      </main>

      {/* Chat Input */}
      <footer className="sticky bottom-0 bg-white shadow-lg z-10">
        <ChatInput
          input={input}
          onInputChange={handleInputChange}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          useThinkingMode={useThinkingMode}
          onToggleThinkingMode={handleToggleThinkingMode}
        />
      </footer>
    </div>
  );
}

export default App;

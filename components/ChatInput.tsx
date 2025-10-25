
import React from 'react';

interface ChatInputProps {
  input: string;
  onInputChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSendMessage: () => void;
  isLoading: boolean;
  useThinkingMode: boolean;
  onToggleThinkingMode: (enabled: boolean) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
  input,
  onInputChange,
  onSendMessage,
  isLoading,
  useThinkingMode,
  onToggleThinkingMode,
}) => {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && input.trim()) {
      event.preventDefault(); // Prevent new line
      onSendMessage();
    }
  };

  return (
    <div className="p-4 bg-white border-t border-gray-200 flex flex-col md:flex-row items-center gap-4">
      <div className="flex-grow w-full md:w-auto">
        <textarea
          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          rows={3}
          placeholder="Type your message here..."
          value={input}
          onChange={onInputChange}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />
      </div>
      <div className="flex flex-col gap-2 w-full md:w-auto">
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            className="form-checkbox h-5 w-5 text-indigo-600 rounded"
            checked={useThinkingMode}
            onChange={(e) => onToggleThinkingMode(e.target.checked)}
            disabled={isLoading}
          />
          <span className="text-gray-700 font-medium">Thinking Mode</span>
          <span
            className="text-sm text-gray-500 hover:text-gray-700 cursor-help"
            title="Enables gemini-2.5-pro with a higher thinking budget for complex queries."
          >
            (i)
          </span>
        </label>
        <button
          className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          onClick={onSendMessage}
          disabled={!input.trim() || isLoading}
        >
          {isLoading ? 'Sending...' : 'Send Message'}
        </button>
      </div>
    </div>
  );
};

export default ChatInput;

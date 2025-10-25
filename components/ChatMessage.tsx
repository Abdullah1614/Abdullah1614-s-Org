
import React from 'react';
import { IMessage } from '../types';

// A very basic markdown renderer. For a real app, you'd use a more robust library.
const renderMarkdown = (text: string) => {
  let html = text
    .replace(/^### (.*$)/gim, '<h3>$1</h3>') // H3
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')   // H2
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')    // H1
    .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>') // Bold
    .replace(/\*(.*)\*/gim, '<em>$1</em>')     // Italic
    .replace(/`(.*?)`/g, '<code>$1</code>')  // Inline code
    .replace(/```([\s\S]*?)```/g, '<pre class="bg-gray-700 text-white p-2 rounded overflow-x-auto my-2 whitespace-pre-wrap"><code>$1</code></pre>') // Code blocks
    .replace(/^- (.*$)/gim, '<li>$1</li>')    // List items
    .replace(/^\d+\. (.*$)/gim, '<li>$1</li>'); // Numbered list items

  if (text.match(/^- /gim)) {
    html = `<ul>${html}</ul>`;
  }
  if (text.match(/^\d+\. /gim)) {
    html = `<ol>${html}</ol>`;
  }

  // Handle new lines as paragraphs
  html = html.split('\n').map((paragraph) => {
    // Only wrap if it's not already a block element
    if (paragraph.trim().length > 0 && !paragraph.startsWith('<h') && !paragraph.startsWith('<ul') && !paragraph.startsWith('<ol') && !paragraph.startsWith('<pre')) {
      return `<p>${paragraph}</p>`;
    }
    return paragraph;
  }).join('');

  return <div dangerouslySetInnerHTML={{ __html: html }} />;
};

const ChatMessage: React.FC<{ message: IMessage }> = ({ message }) => {
  const isUser = message.role === 'user';
  const messageClasses = isUser
    ? 'bg-blue-500 text-white self-end rounded-br-none'
    : 'bg-gray-200 text-gray-800 self-start rounded-bl-none';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-[70%] md:max-w-[60%] lg:max-w-[50%] p-3 rounded-xl shadow-md ${messageClasses}`}
      >
        {renderMarkdown(message.content)}
      </div>
    </div>
  );
};

export default ChatMessage;

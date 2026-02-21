import React, { useState, useEffect, useRef } from 'react';
import { sendMessage } from './services/api';
import './index.css';

const App = () => {
  const [messages, setMessages] = useState([
    { text: "Hello! How can I help you today?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState('light');
  const chatEndRef = useRef(null);

  const suggestedQuestions = [
    "What is this chatbot?",
    "How do I use it?",
    "What technologies are used?"
  ];

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleSend = async (e, text = input) => {
    if (e) e.preventDefault();
    const messageText = typeof text === 'string' ? text : input;

    if (!messageText.trim()) return;

    const userMessage = { text: messageText, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const data = await sendMessage(messageText);
      const botMessage = { text: data.reply, sender: 'bot' };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = { text: "Sorry, I'm having trouble connecting to the server.", sender: 'bot' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const clearChat = () => {
    setMessages([{ text: "Chat cleared. How can I help you now?", sender: 'bot' }]);
  };

  return (
    <div className="chatbot-container">
      <div className="chat-header">
        <h1>FAQ Chatbot</h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={clearChat} className="clear-btn">Clear</button>
          <button onClick={toggleTheme} className="theme-btn">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </div>

      <div className="chat-history">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>
            {msg.text}
          </div>
        ))}
        {isLoading && <div className="typing-indicator">Bot is typing...</div>}
        <div ref={chatEndRef} />
      </div>

      <div className="suggested-questions">
        {suggestedQuestions.map((q, i) => (
          <button key={i} onClick={() => handleSend(null, q)} className="suggested-btn">
            {q}
          </button>
        ))}
      </div>

      <form onSubmit={handleSend} className="chat-input-area">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your question here..."
          className="chat-input"
          disabled={isLoading}
        />
        <button type="submit" className="send-btn" disabled={isLoading}>
          Send
        </button>
      </form>
    </div>
  );
};

export default App;

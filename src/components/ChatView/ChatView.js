// src/components/ChatView/ChatView.js
import React, { useState, useEffect, useRef } from 'react';
import './ChatView.css';

const API_BASE_URL = 'http://localhost:8080/api';

function ChatView({ conversation, userId }) {
  const [messages, setMessages] = useState([]);
  const [messageContent, setMessageContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  const fetchMessages = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/conversations/${id}/messages`);
      if (!response.ok) {
        throw new Error('Failed to fetch messages.');
      }
      const data = await response.json();
      setMessages(data);
    } catch (err) {
      console.error(err);
      setError('Could not load messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (conversation) {
      fetchMessages(conversation.id);
    }
  }, [conversation]);

  useEffect(() => {
    // Scroll to the bottom of the message list whenever messages change
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageContent.trim() || !conversation) return;

    const newMessage = {
      conversationId: conversation.id,
      senderId: userId,
      content: messageContent,
    };

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMessage),
      });

      if (!response.ok) {
        throw new Error('Failed to send message.');
      }

      const sentMessage = await response.json();
      setMessages((prev) => [...prev, sentMessage]);
      setMessageContent(''); // Clear the input field
    } catch (err) {
      console.error(err);
      setError('Failed to send message.');
    } finally {
      setLoading(false);
    }
  };

  if (!conversation) {
    return <div className="chat-placeholder">Select a conversation to start chatting.</div>;
  }

  return (
    <div className="chat-view">
      <div className="chat-header">
        <h3>Conversation for: {conversation.jobTitle}</h3>
        <p>With: {userId === conversation.candidateId ? conversation.employerEmail : conversation.candidateEmail}</p>
      </div>

      <div className="message-list">
        {loading && <p className="status-message">Loading messages...</p>}
        {error && <p className="status-message error">{error}</p>}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message-bubble ${message.senderId === userId ? 'sender' : 'receiver'}`}
          >
            <p>{message.content}</p>
            <span className="timestamp">{new Date(message.sentAt).toLocaleTimeString()}</span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form className="message-form" onSubmit={handleSendMessage}>
        <textarea
          value={messageContent}
          onChange={(e) => setMessageContent(e.target.value)}
          placeholder="Type your message..."
          disabled={loading}
        />
        <button type="submit" disabled={loading}>Send</button>
      </form>
    </div>
  );
}

export default ChatView;

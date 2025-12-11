// src/pages/MessagingDashboard/MessagingDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import ChatView from '../../components/ChatView/ChatView';
import './MessagingDashboard.css';

const API_BASE_URL = 'http://localhost:8080/api';
// We'll hardcode these for demonstration. In a real app, they'd come from auth context.
const MOCK_USER_ID = 1; 
const MOCK_USER_ROLE = 'CANDIDATE'; // 'CANDIDATE' or 'EMPLOYER'

function MessagingDashboard() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchConversations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const endpoint = MOCK_USER_ROLE === 'CANDIDATE' 
        ? `${API_BASE_URL}/conversations/candidate/${MOCK_USER_ID}`
        : `${API_BASE_URL}/conversations/employer/${MOCK_USER_ID}`;
      
      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error('Failed to fetch conversations.');
      }
      const data = await response.json();
      setConversations(data);
    } catch (err) {
      console.error(err);
      setError('Could not load conversations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  return (
    <div className="messaging-dashboard">
      <div className="conversation-list-panel">
        <h2>Your Conversations</h2>
        {loading && <p className="status-message">Loading conversations...</p>}
        {error && <p className="status-message error">{error}</p>}
        {conversations.length > 0 ? (
          <ul className="conversation-list">
            {conversations.map((convo) => (
              <li
                key={convo.id}
                className={`conversation-item ${selectedConversation?.id === convo.id ? 'active' : ''}`}
                onClick={() => setSelectedConversation(convo)}
              >
                <div className="convo-info">
                  <h4 className="convo-title">{convo.jobTitle}</h4>
                  <p className="convo-partner">
                    {MOCK_USER_ROLE === 'CANDIDATE' ? convo.employerEmail : convo.candidateEmail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          !loading && <p className="no-conversations">No conversations yet.</p>
        )}
      </div>

      <div className="chat-view-panel">
        <ChatView conversation={selectedConversation} userId={MOCK_USER_ID} />
      </div>
    </div>
  );
}

export default MessagingDashboard;

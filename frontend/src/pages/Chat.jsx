import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Navbar from '../components/Navbar';
import ReactMarkdown from 'react-markdown';

const Chat = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const aiServiceUrl = import.meta.env.VITE_AI_SERVICE_URL;

  // Load chat sessions on mount
  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${backendUrl}/api/chat/sessions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSessions(response.data);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    }
  };

  const loadSession = async (sessionId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${backendUrl}/api/chat/sessions/${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(response.data.messages);
      setCurrentSessionId(sessionId);
    } catch (error) {
      console.error('Failed to load session:', error);
    }
  };

  const createNewSession = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${backendUrl}/api/chat/sessions`,
        { title: 'New Chat' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCurrentSessionId(response.data.id);
      setMessages([]);
      await loadSessions();
    } catch (error) {
      console.error('Failed to create session:', error);
    }
  };

  const deleteSession = async (sessionId, e) => {
    e.stopPropagation();
    if (!confirm('Delete this chat?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${backendUrl}/api/chat/sessions/${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (currentSessionId === sessionId) {
        setCurrentSessionId(null);
        setMessages([]);
      }
      await loadSessions();
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  };

  const saveMessage = async (role, content, sessionId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${backendUrl}/api/chat/sessions/${sessionId}/messages`,
        { role, content },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await loadSessions();
    } catch (error) {
      console.error('Failed to save message:', error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    if (!user || !user.id) {
      console.error('User not loaded:', user);
      const errorMessage = { role: 'assistant', content: 'Please complete your profile first.' };
      setMessages(prev => [...prev, errorMessage]);
      return;
    }

    // Create new session if none exists
    let sessionId = currentSessionId;
    if (!sessionId) {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${backendUrl}/api/chat/sessions`,
        { title: 'New Chat' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      sessionId = response.data.id;
      setCurrentSessionId(sessionId);
      await loadSessions();
    }

    const userMessage = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    // Save user message
    await saveMessage('user', input, sessionId);

    try {
      const response = await axios.post(`${aiServiceUrl}/api/chat`, {
        user_id: user.id,
        message: input
      });

      const aiMessage = { role: 'assistant', content: response.data.message, timestamp: new Date() };
      setMessages(prev => [...prev, aiMessage]);
      
      // Save AI response
      await saveMessage('assistant', response.data.message, sessionId);
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage = { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <Navbar />
      <div className="flex h-[calc(100vh-64px)]">
        {/* Sidebar */}
        <div className={`${sidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 bg-gray-800 border-r border-gray-700 overflow-hidden`}>
          <div className="p-4 space-y-2">
            <button
              onClick={createNewSession}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              + New Chat
            </button>
            
            <div className="mt-4 space-y-2 max-h-[calc(100vh-180px)] overflow-y-auto">
              {sessions.map(session => (
                <div
                  key={session.id}
                  onClick={() => loadSession(session.id)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors group ${
                    currentSessionId === session.id
                      ? 'bg-gray-700 text-white'
                      : 'bg-gray-750 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{session.title}</p>
                      <p className="text-xs text-gray-400 mt-1">{session.messageCount} messages</p>
                    </div>
                    <button
                      onClick={(e) => deleteSession(session.id, e)}
                      className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 ml-2"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Toggle Sidebar Button */}
          <div className="p-2 bg-gray-800 border-b border-gray-700">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-400 hover:text-white p-2"
            >
              {sidebarOpen ? '◀' : '▶'} {sidebarOpen ? 'Hide' : 'Show'} History
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 && (
              <div className="text-center text-gray-400 mt-12">
                <div className="text-6xl mb-4">💪</div>
                <p className="text-xl mb-2">Ask me anything about fitness and nutrition!</p>
                <p className="text-sm">I have access to your profile and can provide personalized advice.</p>
                <div className="mt-6 text-left max-w-md mx-auto space-y-2 text-sm">
                  <p className="text-gray-500">Try asking:</p>
                  <p className="text-gray-400">• "What should my daily calorie intake be?"</p>
                  <p className="text-gray-400">• "Create a workout plan for me"</p>
                  <p className="text-gray-400">• "What are good protein sources?"</p>
                </div>
              </div>
            )}
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] px-5 py-3 rounded-2xl ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-100'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <div className="prose prose-invert prose-sm max-w-none">
                      <ReactMarkdown
                        components={{
                          p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                          ul: ({node, ...props}) => <ul className="list-disc list-inside mb-2 space-y-1" {...props} />,
                          ol: ({node, ...props}) => <ol className="list-decimal list-inside mb-2 space-y-1" {...props} />,
                          li: ({node, ...props}) => <li className="ml-2" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-bold text-blue-400" {...props} />,
                          em: ({node, ...props}) => <em className="italic text-gray-300" {...props} />,
                          code: ({node, inline, ...props}) => 
                            inline ? (
                              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-blue-300 text-sm" {...props} />
                            ) : (
                              <code className="block bg-gray-800 p-3 rounded-lg my-2 text-sm overflow-x-auto" {...props} />
                            ),
                          h1: ({node, ...props}) => <h1 className="text-xl font-bold mb-2 text-white" {...props} />,
                          h2: ({node, ...props}) => <h2 className="text-lg font-bold mb-2 text-white" {...props} />,
                          h3: ({node, ...props}) => <h3 className="text-base font-bold mb-1 text-white" {...props} />,
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-700 px-5 py-3 rounded-2xl">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="border-t border-gray-700 p-4 bg-gray-800">
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-4 py-3 bg-gray-700 text-white border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors font-medium"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chat;

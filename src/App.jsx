import { useState, useEffect, useRef } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';

function App() {
  // 1. Initialize state from localStorage if it exists
  const [token, setToken] = useState(localStorage.getItem('google_token'));
  
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      content: 'Hello! I am your Health-Conscious AI assistant. I can manage your calendar, save notes, and set reminders while keeping your well-being in mind. How can I help today?' 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-scroll to latest message
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Google Login Handler
  const login = useGoogleLogin({
    onSuccess: (res) => {
      setToken(res.access_token);
      localStorage.setItem('google_token', res.access_token);
      console.log("Logged in successfully");
    },
    scope: "https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile",
  });

  // Logout Handler
  const logout = () => {
    setToken(null);
    localStorage.removeItem('google_token');
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setLoading(true);

    try {
      // DYNAMIC URL: Uses localhost for dev, and relative path for Hugging Face production
      const backendUrl = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
        ? "http://localhost:8000/chat" 
        : "/chat";

      const response = await axios.post(backendUrl, {
        message: currentInput,
        token: token
      });
      
      setMessages(prev => [...prev, { role: 'assistant', content: response.data.reply }]);
    } catch (error) {
      console.error("Chat Error:", error);
      
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: "⚠️ Your Google session has expired. Please log in again to continue." 
        }]);
        logout();
      } else {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: "⚠️ I'm having trouble connecting to the server. Please check your internet or try again later." 
        }]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
            <span style={{fontSize: '1.5rem'}}>📅</span>
            <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#1a73e8' }}>AI Calendar Assistant</h2>
        </div>
        {token && (
          <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
            <span style={styles.statusBadge}>Connected</span>
            <button onClick={logout} style={styles.logoutButton}>Logout</button>
          </div>
        )}
      </header>

      {!token ? (
        <div style={styles.loginContainer}>
          <h3 style={{color: '#3c4043'}}>Human-Centric Planning</h3>
          <p style={{color: '#70757a', maxWidth: '300px', marginBottom: '25px'}}>
            Manage your schedule, notes, and reminders with an AI that cares about your health.
          </p>
          <button onClick={() => login()} style={styles.loginButton}>
            <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" alt="" style={{width: 20, marginRight: 12}} />
            Sign in with Google
          </button>
        </div>
      ) : (
        <>
          <div style={styles.chatWindow}>
            {messages.map((msg, i) => (
              <div key={i} style={{ 
                ...styles.messageWrapper, 
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' 
              }}>
                <div style={{ 
                  ...styles.bubble, 
                  backgroundColor: msg.role === 'user' ? '#1a73e8' : '#ffffff',
                  color: msg.role === 'user' ? 'white' : '#3c4043',
                  borderRadius: msg.role === 'user' ? '18px 18px 0 18px' : '18px 18px 18px 0',
                  border: msg.role === 'user' ? 'none' : '1px solid #e0e0e0'
                }}>
                  {msg.content.split('\n').map((line, index) => (
                    <span key={index}>{line}<br/></span>
                  ))}
                </div>
              </div>
            ))}
            {loading && (
              <div style={styles.messageWrapper}>
                <div style={{...styles.bubble, backgroundColor: '#f1f3f4', color: '#70757a', border: 'none'}}>
                  Thinking...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div style={styles.inputArea}>
            <input 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              style={styles.input} 
              placeholder="e.g. Schedule a meeting tomorrow at 2pm"
              disabled={loading}
            />
            <button 
              onClick={sendMessage} 
              style={{
                ...styles.sendButton, 
                backgroundColor: input.trim() && !loading ? '#1a73e8' : '#ccc',
                cursor: input.trim() && !loading ? 'pointer' : 'default'
              }}
              disabled={!input.trim() || loading}
            >
              Send
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '20px auto',
    height: '90vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
    overflow: 'hidden',
    border: '1px solid #e0e0e0',
    fontFamily: "'Segoe UI', Roboto, -apple-system, sans-serif"
  },
  header: {
    padding: '15px 25px',
    borderBottom: '1px solid #f1f1f1',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff'
  },
  statusBadge: {
    fontSize: '0.7rem',
    backgroundColor: '#e6f4ea',
    color: '#1e8e3e',
    padding: '4px 10px',
    borderRadius: '20px',
    fontWeight: 'bold',
    textTransform: 'uppercase'
  },
  logoutButton: {
    fontSize: '0.75rem',
    backgroundColor: 'transparent',
    color: '#5f6368',
    border: '1px solid #dadce0',
    padding: '4px 12px',
    borderRadius: '6px',
    cursor: 'pointer'
  },
  loginContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    padding: '40px'
  },
  loginButton: {
    display: 'flex',
    alignItems: 'center',
    padding: '14px 28px',
    fontSize: '1rem',
    backgroundColor: '#fff',
    border: '1px solid #dadce0',
    borderRadius: '30px',
    cursor: 'pointer',
    fontWeight: '500',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    transition: 'all 0.2s ease'
  },
  chatWindow: {
    flex: 1,
    overflowY: 'auto',
    padding: '25px',
    backgroundColor: '#f8f9fa'
  },
  messageWrapper: {
    display: 'flex',
    marginBottom: '20px'
  },
  bubble: {
    maxWidth: '75%',
    padding: '14px 18px',
    fontSize: '0.95rem',
    lineHeight: '1.6',
    whiteSpace: 'pre-wrap',
    boxShadow: '0 1px 2px rgba(0,0,0,0.06)'
  },
  inputArea: {
    padding: '20px 25px',
    borderTop: '1px solid #f1f1f1',
    display: 'flex',
    gap: '15px',
    backgroundColor: '#fff'
  },
  input: {
    flex: 1,
    padding: '14px 20px',
    borderRadius: '30px',
    border: '1px solid #dadce0',
    fontSize: '1rem',
    outline: 'none',
    transition: 'border 0.2s',
    '&:focus': {
        borderColor: '#1a73e8'
    }
  },
  sendButton: {
    padding: '0 30px',
    color: 'white',
    border: 'none',
    borderRadius: '30px',
    fontWeight: 'bold',
    transition: 'all 0.2s ease'
  }
};

export default App;
import React, { useState, useEffect, useRef } from 'react';

const App = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [step, setStep] = useState('nome');
  const [userData, setUserData] = useState({ nome: '', email: '' });
  const [isTyping, setIsTyping] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    setMessages([
      { role: 'assistant', content: 'Olá, me chamo Jarbas e vou realizar o seu agendamento. Poderia me dizer o seu nome?' }
    ]);
  }, []);

  useEffect(scrollToBottom, [messages, isTyping]);

  useEffect(() => {
    const interval = setInterval(async () => {
      if (userData.email && step === 'chat') {
        try {
          const response = await fetch(`http://localhost:5678/webhook/api/v1/mensagens?email=${userData.email}`);
          const data = await response.json();
          
          let remoteMessages = data.mensagens;

          if (typeof remoteMessages === 'string') {
            try {
              remoteMessages = JSON.parse(remoteMessages);
            } catch (e) {
              console.error("Erro ao converter mensagens para objeto:", e);
            }
          }

        
          if (Array.isArray(remoteMessages) && remoteMessages.length > messages.length) {
            const lastRemote = remoteMessages[remoteMessages.length - 1];
            const lastLocal = messages[messages.length - 1];

            if (lastRemote.role === 'assistant' && lastRemote.content !== lastLocal?.content) {
              console.log("Sincronizando: nova mensagem do Jarbas detectada.");
              setMessages([...remoteMessages]);
            }
          }
        } catch (err) {
          console.error("Erro ao sincronizar mensagens:", err);
        }
      }
    }, 10000); 

    return () => clearInterval(interval);
  }, [userData.email, messages.length, step]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input) return;

    const newMessages = [...messages, { role: 'user', content: input }];
    setMessages(newMessages); 
    const currentInput = input;
    setInput('');

    if (step === 'nome') {
      setUserData({ ...userData, nome: currentInput });
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setMessages([...newMessages, { role: 'assistant', content: `Prazer, ${currentInput}! Poderia me enviar um e-mail de contato?` }]);
        setStep('email');
      }, 1500);
    } else if (step === 'email') {
      const finalUserData = { ...userData, email: currentInput };
      setUserData(finalUserData);
      setStep('chat');
      await sendToN8N(currentInput, finalUserData, newMessages);
    } else {
      await sendToN8N(currentInput, userData, newMessages);
    }
  };

  const sendToN8N = async (msg, user, history) => {
    setIsTyping(true);
    try {
      await fetch('http://localhost:5678/webhook/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: user.nome,
          email: user.email,
          lastMessage: msg,
          chat: history
        })
      });
      

      setIsTyping(false);
    } catch (err) {
      setIsTyping(false);
      setMessages(prev => [...prev, { role: 'assistant', content: "Ops, tive um problema na conexão." }]);
    }
  };

  const theme = {
    bg: isDarkMode ? '#2c2c2e' : '#f5f7fb',
    card: isDarkMode ? '#1c1c1e' : '#ffffff',
    text: isDarkMode ? '#ffffff' : '#333333',
    bubbleBot: isDarkMode ? '#3a3a3c' : '#ffffff',
    bubbleTextBot: isDarkMode ? '#ffffff' : '#333333',
    border: isDarkMode ? '#38383a' : '#eee'
  };

  const styles = {
    container: { display: 'flex', flexDirection: 'column', height: '100vh', width: '100%', transition: '0.3s' },
    header: { padding: '20px', textAlign: 'center', zIndex: 10 },
    headerTop: { display: 'flex', justifyContent: 'center', position: 'relative', marginBottom: '8px' },
    themeButton: { position: 'absolute', right: '20px', top: '0', background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },
    avatar: { width: '45px', height: '45px', backgroundColor: '#007aff', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '22px', boxShadow: '0 4px 12px rgba(0,122,255,0.3)' },
    title: { margin: 0, fontSize: '20px', fontWeight: '700', letterSpacing: '-0.5px' },
    status: { margin: 0, fontSize: '13px', color: '#34c759', fontWeight: '500' },
    chatWindow: { flex: 1, overflowY: 'auto', padding: '20px 10% 30px 10%', display: 'flex', flexDirection: 'column', gap: '18px' },
    messageWrapper: { display: 'flex', width: '100%' },
    bubble: { maxWidth: '80%', padding: '14px 20px', borderRadius: '22px', fontSize: '16px', lineHeight: '1.5', transition: '0.3s', fontWeight: '400' },
    inputArea: { padding: '25px 10% 35px 10%', display: 'flex', gap: '12px', alignItems: 'center' },
    input: { flex: 1, padding: '15px 22px', borderRadius: '30px', border: '1px solid', outline: 'none', fontSize: '16px', transition: '0.3s' },
    sendButton: { backgroundColor: '#007aff', border: 'none', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, transition: '0.2s' }
  };

  return (
    <div style={{ ...styles.container, backgroundColor: theme.bg }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap');
        body { margin: 0; font-family: 'Roboto', sans-serif; }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        .dot { animation: bounce 1s infinite; width: 6px; height: 6px; background-color: #8e8e93; border-radius: 50%; }
      `}</style>

      <header style={{ ...styles.header, backgroundColor: theme.card, borderBottom: `1px solid ${theme.border}` }}>
        <div style={styles.headerTop}>
          <div style={styles.avatar}>J</div>
          <button onClick={toggleTheme} style={{ ...styles.themeButton, color: theme.text }}>
            {isDarkMode ? '☀️ Modo Claro' : '🌙 Modo Escuro'}
          </button>
        </div>
        <h1 style={{ ...styles.title, color: theme.text }}>Jarbas AI</h1>
        <p style={styles.status}>Online</p>
      </header>

      <main style={styles.chatWindow}>
        {messages.map((m, i) => (
          <div key={i} style={{ ...styles.messageWrapper, justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{ 
              ...styles.bubble, 
              backgroundColor: m.role === 'user' ? '#007aff' : theme.bubbleBot,
              color: m.role === 'user' ? '#fff' : theme.bubbleTextBot,
              boxShadow: isDarkMode ? '0 2px 8px rgba(0,0,0,0.2)' : '0 1px 2px rgba(0,0,0,0.1)'
            }}>
              {m.content}
            </div>
          </div>
        ))}
        {isTyping && (
          <div style={styles.messageWrapper}>
            <div style={{ ...styles.bubble, backgroundColor: theme.bubbleBot, display: 'flex', gap: '4px', padding: '12px 18px' }}>
              <div className="dot"></div>
              <div className="dot" style={{ animationDelay: '0.2s' }}></div>
              <div className="dot" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      <form onSubmit={handleSend} style={{ ...styles.inputArea, backgroundColor: theme.card, borderTop: `1px solid ${theme.border}` }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          style={{ ...styles.input, backgroundColor: isDarkMode ? '#2c2c2e' : '#f5f7fb', color: theme.text, borderColor: theme.border }}
          placeholder="Escreva uma mensagem..."
        />
        <button type="submit" style={styles.sendButton}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default App;
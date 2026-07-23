import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';

export default function Chatbot() {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const [inputValue, setInputValue] = useState('');

    // Stocăm mesajele pentru a le afișa în fereastră
    const [messages, setMessages] = useState([
        { id: 1, text: "Salut! Cu ce te pot ajuta în planificarea călătoriei tale?", sender: "bot" }
    ]);

    // Ascunde Chatbot-ul pe paginile de Login sau Register
    if (location.pathname === '/login' || location.pathname === '/register') {
        return null;
    }

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputValue.trim()) return;

        // 1. Adăugăm mesajul tău în interfață
        const userMsg = { id: Date.now(), text: inputValue, sender: "user" };
        setMessages(prev => [...prev, userMsg]);
        const currentText = inputValue; // Salvăm textul
        setInputValue(''); // Golim input-ul

        try {
            // 2. Aici facem legătura cu serverul
            const response = await fetch('http://localhost:3001/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: currentText })
            });

            const data = await response.json();

            // 3. Adăugăm răspunsul real de la Gemini
            const aiMsg = { id: Date.now() + 1, text: data.reply, sender: "bot" };
            setMessages(prev => [...prev, aiMsg]);

        } catch (err) {
            console.error("Eroare comunicare cu serverul:", err);
            // Fallback dacă nu găsește serverul
            setMessages(prev => [...prev, { id: Date.now(), text: "Nu mă pot conecta la serverul Node.js!", sender: "bot" }]);
        }
    };

    return (
        /* Modificat bottom la 75px pentru a sta deasupra footer-ului pe orice dispozitiv */
        <div style={{ position: 'fixed', bottom: '75px', right: '20px', zIndex: 10000 }}>

            {/* Fereastra de chat */}
            {isOpen && (
                <div style={{
                    position: 'absolute', bottom: '75px', right: '0',
                    width: '320px', height: '450px', background: '#12161a',
                    border: '1px solid #334155', borderRadius: '12px',
                    overflow: 'hidden', display: 'flex', flexDirection: 'column',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                }}>
                    {/* Header Chat */}
                    <div style={{ padding: '15px', background: '#00adb5', color: '#fff', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>AI Travel Assistant</span>
                        <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.2rem', padding: 0 }}>×</button>
                    </div>

                    {/* Zona de afișare mesaje */}
                    <div style={{ flex: 1, padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {messages.map((msg) => (
                            <div key={msg.id} style={{
                                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                background: msg.sender === 'user' ? '#00adb5' : '#1e293b',
                                color: '#fff',
                                padding: '10px 14px',
                                borderRadius: msg.sender === 'user' ? '12px 12px 0 12px' : '12px 12px 12px 0',
                                maxWidth: '80%',
                                fontSize: '0.9rem',
                                lineHeight: '1.4'
                            }}>
                                {msg.text}
                            </div>
                        ))}
                    </div>

                    {/* Input și Trimitere */}
                    <form onSubmit={handleSendMessage} style={{ display: 'flex', borderTop: '1px solid #334155' }}>
                        <input
                            type="text"
                            placeholder="Scrie un mesaj..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            style={{ flex: 1, padding: '15px', border: 'none', background: '#1e293b', color: '#fff', outline: 'none' }}
                        />
                        <button type="submit" style={{ background: '#00adb5', border: 'none', color: '#fff', padding: '0 15px', cursor: 'pointer', fontSize: '1.2rem' }}>
                            ➤
                        </button>
                    </form>
                </div>
            )}

            {/* Butonul plutitor (FAB) care deschide/închide fereastra */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    width: '60px', height: '60px', borderRadius: '50%',
                    background: '#00adb5', color: '#fff', border: 'none',
                    fontSize: '24px', cursor: 'pointer', boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
                    display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}
            >
                {isOpen ? '×' : '💬'}
            </button>
        </div>
    );
}
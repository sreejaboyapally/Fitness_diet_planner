import { useState, useRef, useEffect } from 'react';
import axios from 'axios';

// Quick-suggestion prompts shown to the user
const SUGGESTIONS = [
    "What should I eat with my remaining calories?",
    "How is my protein intake today?",
    "Give me a healthy Indian snack idea.",
    "Am I eating enough for my activity level?",
    "Tips to improve my diet this week?",
];

// Simple markdown-lite renderer: bold (**text**) and bullet lists
function renderMessage(text) {
    const lines = text.split('\n');
    return lines.map((line, i) => {
        // Bullet points
        if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
            const content = line.trim().slice(2);
            return (
                <li key={i} className="hc-bullet">
                    <span dangerouslySetInnerHTML={{ __html: boldify(content) }} />
                </li>
            );
        }
        // Normal line
        if (line.trim() === '') return <br key={i} />;
        return (
            <p key={i} className="hc-line">
                <span dangerouslySetInnerHTML={{ __html: boldify(line) }} />
            </p>
        );
    });
}

// Convert **text** → <strong>text</strong>
function boldify(text) {
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}

const HealthCoach = ({ user }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: `Hi ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm your **AI Health Coach**. I already know your nutrition stats for today — ask me anything about your diet, goals, or what to eat next!`,
        },
    ]);
    const [input, setInput] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [hasBounce, setHasBounce] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const abortRef = useRef(null);

    // Scroll to bottom on new message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Focus input when chat opens
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 150);
        }
    }, [isOpen]);

    // Trigger bounce animation on FAB after 4s to draw attention
    useEffect(() => {
        const t = setTimeout(() => setHasBounce(true), 4000);
        return () => clearTimeout(t);
    }, []);

    const sendMessage = async (text) => {
        const trimmed = (text || input).trim();
        if (!trimmed || isStreaming) return;

        const userMsg = { role: 'user', content: trimmed };
        const newMessages = [...messages, userMsg];
        setMessages(newMessages);
        setInput('');
        setIsStreaming(true);

        // Placeholder streaming message
        const assistantIdx = newMessages.length;
        setMessages((prev) => [...prev, { role: 'assistant', content: '', streaming: true }]);

        try {
            const token = user?.token;
            const response = await fetch('http://localhost:5000/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ messages: newMessages }),
            });

            if (!response.ok) throw new Error('Server error');

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let accumulated = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\n');
                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6);
                        if (data === '[DONE]') break;
                        try {
                            const parsed = JSON.parse(data);
                            if (parsed.text) {
                                accumulated += parsed.text;
                                setMessages((prev) => {
                                    const updated = [...prev];
                                    updated[assistantIdx] = {
                                        role: 'assistant',
                                        content: accumulated,
                                        streaming: true,
                                    };
                                    return updated;
                                });
                            }
                        } catch (_) {}
                    }
                }
            }

            // Mark streaming as done
            setMessages((prev) => {
                const updated = [...prev];
                updated[assistantIdx] = { role: 'assistant', content: accumulated, streaming: false };
                return updated;
            });
        } catch (err) {
            console.error('Chat error:', err);
            setMessages((prev) => {
                const updated = [...prev];
                updated[assistantIdx] = {
                    role: 'assistant',
                    content: "Sorry, I couldn't connect right now. Please try again in a moment.",
                    streaming: false,
                };
                return updated;
            });
        } finally {
            setIsStreaming(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const clearChat = () => {
        setMessages([
            {
                role: 'assistant',
                content: `Hi again! 👋 Let's start fresh. What can I help you with today?`,
            },
        ]);
    };

    return (
        <>
            {/* Floating Action Button */}
            <button
                id="health-coach-fab"
                onClick={() => { setIsOpen(!isOpen); setHasBounce(false); }}
                className={`hc-fab ${hasBounce ? 'hc-fab-bounce' : ''} ${isOpen ? 'hc-fab-open' : ''}`}
                title="AI Health Coach"
                aria-label="Toggle Health Coach"
            >
                {isOpen ? (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                        <path fillRule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" clipRule="evenodd" />
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                        <path d="M4.913 2.658c2.075-.27 4.19-.408 6.337-.408 2.147 0 4.262.139 6.337.408 1.922.25 3.291 1.861 3.405 3.727a4.403 4.403 0 00-1.032-.211 50.89 50.89 0 00-8.42 0c-2.358.196-4.04 2.19-4.04 4.434v4.286a4.47 4.47 0 002.433 3.984L7.28 21.53A.75.75 0 016 21v-4.03a48.527 48.527 0 01-1.087-.128C2.905 16.58 1.5 14.833 1.5 12.862V6.638c0-1.97 1.405-3.718 3.413-3.979z" />
                        <path d="M15.75 7.5c-1.376 0-2.739.057-4.086.169C10.124 7.797 9 9.103 9 10.609v4.285c0 1.507 1.128 2.814 2.67 2.94 1.243.102 2.5.157 3.768.165l2.782 2.781a.75.75 0 001.28-.53v-2.39l.33-.026c1.542-.125 2.67-1.433 2.67-2.94v-4.286c0-1.505-1.125-2.811-2.664-2.94A49.392 49.392 0 0015.75 7.5z" />
                    </svg>
                )}
                {!isOpen && <span className="hc-badge">AI</span>}
            </button>

            {/* Chat Panel */}
            <div className={`hc-panel ${isOpen ? 'hc-panel-open' : 'hc-panel-closed'}`} id="health-coach-panel">
                {/* Header */}
                <div className="hc-header">
                    <div className="hc-header-info">
                        <div className="hc-avatar">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                                <path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.492 4.492 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div>
                            <p className="hc-title">Health Coach</p>
                            <p className="hc-subtitle">Powered by Gemini AI</p>
                        </div>
                    </div>
                    <button onClick={clearChat} className="hc-clear-btn" title="Clear chat">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                            <polyline points="1 4 1 10 7 10"></polyline>
                            <path d="M3.51 15a9 9 0 1 0 .49-3.51"></path>
                        </svg>
                    </button>
                </div>

                {/* Messages */}
                <div className="hc-messages" id="hc-messages-container">
                    {messages.map((msg, i) => (
                        <div key={i} className={`hc-msg-row ${msg.role === 'user' ? 'hc-msg-user-row' : 'hc-msg-ai-row'}`}>
                            {msg.role === 'assistant' && (
                                <div className="hc-msg-icon">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
                                        <path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.492 4.492 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            )}
                            <div className={`hc-bubble ${msg.role === 'user' ? 'hc-bubble-user' : 'hc-bubble-ai'}`}>
                                {msg.role === 'assistant' ? (
                                    <ul className="hc-content-list">
                                        {renderMessage(msg.content)}
                                    </ul>
                                ) : (
                                    <p>{msg.content}</p>
                                )}
                                {msg.streaming && (
                                    <span className="hc-cursor">▌</span>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Quick suggestions (only show when last message is from assistant & not streaming) */}
                    {messages.length <= 2 && !isStreaming && (
                        <div className="hc-suggestions">
                            {SUGGESTIONS.map((s, i) => (
                                <button key={i} className="hc-suggestion-btn" onClick={() => sendMessage(s)}>
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="hc-input-area">
                    <textarea
                        ref={inputRef}
                        id="health-coach-input"
                        className="hc-input"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask your Health Coach..."
                        rows={1}
                        disabled={isStreaming}
                    />
                    <button
                        id="health-coach-send"
                        className="hc-send-btn"
                        onClick={() => sendMessage()}
                        disabled={!input.trim() || isStreaming}
                        title="Send"
                    >
                        {isStreaming ? (
                            <div className="hc-spinner" />
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                            </svg>
                        )}
                    </button>
                </div>
            </div>
        </>
    );
};

export default HealthCoach;

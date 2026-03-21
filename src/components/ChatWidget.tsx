import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, User, Phone, Loader2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { saveLead, createChatSession, updateChatSession, getChatSession } from '../utils/db';
import { getChatResponse } from '../services/geminiService';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'lead' | 'chat'>('lead');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Check for existing session in localStorage
  useEffect(() => {
    const savedSessionId = localStorage.getItem('workrocks_chat_session');
    if (savedSessionId) {
      loadSession(savedSessionId);
    }
  }, []);

  const loadSession = async (id: string) => {
    setIsLoading(true);
    const session = await getChatSession(id) as any;
    if (session && session.status === 'active') {
      setSessionId(id);
      setMessages(session.messages);
      setStep('chat');
    } else {
      localStorage.removeItem('workrocks_chat_session');
    }
    setIsLoading(false);
  };

  const handleStartChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 9) {
      setError('נא להזין מספר טלפון תקין');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 1. Create Lead
      const lead = await saveLead({
        name: name || 'אורח צ\'אט',
        phone,
        source: window.location.href,
        topic: 'פנייה ראשונית מהצ\'אט'
      });

      // 2. Create Chat Session
      const session = await createChatSession(lead.id, phone);
      
      setSessionId(session.id);
      setMessages(session.messages as Message[]);
      setStep('chat');
      localStorage.setItem('workrocks_chat_session', session.id);
    } catch (err) {
      console.error('Error starting chat:', err);
      setError('חלה שגיאה בחיבור למערכת. נא לנסות שוב.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !sessionId) return;

    const userMessage: Message = {
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setMessage('');
    setIsTyping(true);

    try {
      // Update session in DB
      await updateChatSession(sessionId, newMessages);

      // Get AI Response
      const aiResponseContent = await getChatResponse(newMessages.map(m => ({ role: m.role, content: m.content })));
      
      const aiMessage: Message = {
        role: 'assistant',
        content: aiResponseContent,
        timestamp: new Date().toISOString()
      };

      const finalMessages = [...newMessages, aiMessage];
      setMessages(finalMessages);
      
      // Update session in DB again
      await updateChatSession(sessionId, finalMessages);
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[60]" dir="rtl">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="bg-white rounded-2xl shadow-2xl w-[calc(100vw-2rem)] sm:w-96 mb-4 overflow-hidden border border-gray-100 flex flex-col h-[500px]"
          >
            {/* Header */}
            <div className="bg-blue-900 p-4 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-700 rounded-full flex items-center justify-center relative">
                  <User className="w-6 h-6" />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-blue-900 rounded-full"></span>
                </div>
                <div>
                  <h3 className="font-bold text-sm">סוכן WORKROCKS</h3>
                  <p className="text-[10px] text-blue-200">זמין כעת למענה</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="hover:bg-white/20 p-1 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Body */}
            <div className="flex-grow overflow-y-auto bg-gray-50 p-4 flex flex-col gap-4">
              {step === 'lead' ? (
                <div className="flex flex-col gap-6 py-4">
                  <div className="text-center">
                    <h4 className="text-lg font-bold text-blue-900 mb-2">ברוכים הבאים לצ\'אט של WORKROCKS</h4>
                    <p className="text-sm text-gray-600">נא להזין פרטים כדי להתחיל בשיחה עם הסוכן הדיגיטלי שלנו</p>
                  </div>

                  <form onSubmit={handleStartChat} className="flex flex-col gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">שם מלא (אופציונלי)</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="ישראל ישראלי"
                        className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-600 transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">מספר טלפון נייד *</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="05X-XXXXXXX"
                          className="w-full p-3 pl-10 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-600 transition-all text-left"
                          dir="ltr"
                        />
                      </div>
                    </div>

                    {error && (
                      <p className="text-xs text-red-500 text-center">{error}</p>
                    )}

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="bg-blue-900 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-blue-800 transition-colors shadow-md disabled:opacity-50"
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          התחל צ\'אט
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              ) : (
                <>
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col max-w-[85%] ${
                        msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'
                      }`}
                    >
                      <div
                        className={`p-3 rounded-2xl text-sm shadow-sm border ${
                          msg.role === 'user'
                            ? 'bg-blue-900 text-white rounded-tr-none border-blue-800'
                            : 'bg-white text-gray-800 rounded-tl-none border-gray-100'
                        }`}
                      >
                        {msg.content}
                      </div>
                      <span className="text-[9px] text-gray-400 mt-1">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="self-start bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 flex gap-1">
                      <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input Area */}
            {step === 'chat' && (
              <div className="p-3 bg-white border-t border-gray-100 shrink-0">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="הקלד הודעה..."
                    className="flex-grow p-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-600 transition-all"
                  />
                  <button
                    type="submit"
                    disabled={!message.trim() || isTyping}
                    className="bg-blue-900 text-white p-2 rounded-xl hover:bg-blue-800 transition-colors disabled:opacity-50 shadow-sm"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`${isOpen ? 'bg-gray-200 text-gray-600' : 'bg-blue-900 text-white'} w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-colors duration-300 relative`}
      >
        {isOpen ? <X className="w-8 h-8" /> : <MessageCircle className="w-8 h-8" />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white animate-pulse">
            1
          </span>
        )}
      </motion.button>
    </div>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import MarkdownView from './components/MarkdownView';
import { generateOXResponse } from './services/geminiService';
import { OXMode, Message, Attachment } from './types';

function App() {
  const [currentMode, setCurrentMode] = useState<OXMode>(OXMode.GENERAL);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'model',
      text: `[MODE] ${OXMode.GENERAL}\n[STRUCTURED OUTPUT] System Initialized. OX AI OS is ready.\n\nSelect a mode from the sidebar or type a command to begin.\n[CONFIDENCE] 10`,
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if ((!inputValue.trim() && !attachment) || isThinking) return;

    const userMsgId = Date.now().toString();
    const newUserMessage: Message = {
      id: userMsgId,
      role: 'user',
      text: inputValue,
      timestamp: new Date(),
      attachments: attachment ? [attachment] : undefined
    };

    setMessages(prev => [...prev, newUserMessage]);
    setInputValue('');
    setAttachment(null);
    setIsThinking(true);

    const responseText = await generateOXResponse(
      newUserMessage.text,
      currentMode,
      newUserMessage.attachments
    );

    const aiMsgId = (Date.now() + 1).toString();
    const newAiMessage: Message = {
      id: aiMsgId,
      role: 'model',
      text: responseText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newAiMessage]);
    setIsThinking(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64Data = base64String.split(',')[1];
        setAttachment({
          mimeType: file.type,
          data: base64Data,
          name: file.name
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden text-slate-200 font-sans">
      <Sidebar 
        currentMode={currentMode} 
        onModeSelect={setCurrentMode}
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-950 relative">
        {/* Header */}
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
          <button 
            onClick={() => setSidebarOpen(true)} 
            className="md:hidden p-2 text-slate-400 hover:text-white"
          >
            ☰
          </button>
          
          <div className="flex flex-col">
            <h2 className="text-sm font-bold text-white uppercase tracking-widest font-mono">
              {currentMode}
            </h2>
            <div className="flex items-center space-x-2">
              <span className={`w-2 h-2 rounded-full ${isThinking ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`}></span>
              <span className="text-[10px] text-slate-500 font-mono uppercase">
                {isThinking ? 'PROCESSING TASK...' : 'SYSTEM READY'}
              </span>
            </div>
          </div>

          <div className="hidden md:block">
            <span className="text-xs font-mono text-slate-600">SESSION: {Date.now().toString().slice(-6)}</span>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex flex-col max-w-3xl mx-auto ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className={`flex items-center space-x-2 mb-1 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
                <div className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold ${msg.role === 'user' ? 'bg-slate-700 text-white' : 'bg-cyan-600 text-white'}`}>
                  {msg.role === 'user' ? 'USR' : 'OX'}
                </div>
                <span className="text-[10px] text-slate-600 font-mono">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className={`
                relative p-4 rounded-xl text-sm border shadow-lg
                ${msg.role === 'user' 
                  ? 'bg-slate-800 border-slate-700 text-slate-100 rounded-tr-none' 
                  : 'bg-slate-900 border-slate-800 text-slate-300 rounded-tl-none w-full'}
              `}>
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="mb-3 p-2 bg-black/20 rounded border border-white/5 flex items-center space-x-2">
                    <span className="text-xs text-cyan-400">📎 Attached:</span>
                    <span className="text-xs text-slate-400 truncate max-w-[200px]">{msg.attachments[0].name || 'Image'}</span>
                  </div>
                )}
                {msg.role === 'user' ? (
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                ) : (
                  <MarkdownView content={msg.text} />
                )}
              </div>
            </div>
          ))}
          {isThinking && (
             <div className="flex flex-col max-w-3xl mx-auto items-start">
               <div className="flex items-center space-x-2 mb-1">
                 <div className="w-6 h-6 rounded bg-cyan-600 flex items-center justify-center text-[10px] font-bold text-white">OX</div>
               </div>
               <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl rounded-tl-none w-full">
                 <div className="flex space-x-1 h-4 items-center">
                   <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                   <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                   <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce"></div>
                 </div>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-900/80 backdrop-blur border-t border-slate-800">
          <div className="max-w-3xl mx-auto flex items-end space-x-3 bg-slate-800/50 p-2 rounded-xl border border-slate-700 focus-within:border-cyan-500/50 transition-colors">
            {/* File Upload Button */}
            <label className="p-2 text-slate-400 hover:text-cyan-400 cursor-pointer transition-colors relative group">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileUpload}
                className="hidden" 
              />
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {attachment && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-cyan-500 rounded-full border border-slate-900"></span>
              )}
            </label>

            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={`Enter command for ${currentMode}...`}
              className="flex-1 bg-transparent border-none focus:ring-0 text-slate-200 placeholder-slate-500 resize-none h-10 max-h-32 py-2 text-sm scrollbar-hide"
              rows={1}
            />
            
            <button 
              onClick={handleSendMessage}
              disabled={(!inputValue.trim() && !attachment) || isThinking}
              className={`
                p-2 rounded-lg transition-all duration-200
                ${(!inputValue.trim() && !attachment) || isThinking 
                  ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                  : 'bg-cyan-600 text-white hover:bg-cyan-500 shadow-lg shadow-cyan-500/20'}
              `}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="max-w-3xl mx-auto mt-2 text-center">
             <p className="text-[10px] text-slate-600 font-mono">OX AI SYSTEM • STABLE BUILD • FREE TIER</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
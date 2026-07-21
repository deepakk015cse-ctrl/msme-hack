import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, Send, Bot, User, Trash2, ArrowRight, 
  HelpCircle, Lightbulb, TrendingUp, AlertTriangle, Award 
} from "lucide-react";
import { ChatMessage } from "../types";

export default function AssistantChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-msg",
      sender: "assistant",
      text: "Hello! I am AIDA, your AI Decision Assistant. I am plugged into your live stock warehouses, supplier ratings, and machining floor telemetry. \n\nHow can I help you optimize your business today?",
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to bottom on new messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Handle send message to `/api/chat`
  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: "user-" + Date.now(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputText("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages })
      });

      if (res.ok) {
        const botResponse = await res.json();
        setMessages(prev => [...prev, botResponse]);
      } else {
        setMessages(prev => [...prev, {
          id: "err-" + Date.now(),
          sender: "assistant",
          text: "I apologize, I failed to negotiate a safe connection with the Gemini decision matrix. Please check your network or try again.",
          timestamp: new Date().toISOString()
        }]);
      }
    } catch (err) {
      console.error("Chatbot API connection failed:", err);
      setMessages(prev => [...prev, {
        id: "err-" + Date.now(),
        sender: "assistant",
        text: "Connection failed. Please verify that the Express backend is running and receptive.",
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(inputText);
  };

  // Quick suggestions list
  const suggestions = [
    { text: "Which product should I reorder?", icon: AlertTriangle, color: "text-rose-500 bg-rose-50 border-rose-100" },
    { text: "Predict next month's sales.", icon: TrendingUp, color: "text-emerald-500 bg-emerald-50 border-emerald-100" },
    { text: "Which supplier is best?", icon: Award, color: "text-amber-500 bg-amber-50 border-amber-100" },
    { text: "Reduce inventory costs.", icon: Lightbulb, color: "text-indigo-500 bg-indigo-50 border-indigo-100" },
  ];

  const clearChat = () => {
    if (confirm("Clear conversational history? This will reinitialize AIDA.")) {
      setMessages([
        {
          id: "init-msg",
          sender: "assistant",
          text: "Hello! I am AIDA, your AI Decision Assistant. I am plugged into your live stock warehouses, supplier ratings, and machining floor telemetry. \n\nHow can I help you optimize your business today?",
          timestamp: new Date().toISOString()
        }
      ]);
    }
  };

  // Helper component to render stars or awards in text if found
  const TrophyHelper = ({ className }: { className?: string }) => <span className={className}>🏆</span>;

  return (
    <div id="assistant-chat-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-180px)]">
      
      {/* Left Chat Window */}
      <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden h-full">
        
        {/* Chat Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-500/20 text-blue-400">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white">AIDA • Intelligent Consultant</h3>
              <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest block">Gemini 3.6 Flash Active</span>
            </div>
          </div>
          <button 
            onClick={clearChat}
            title="Clear Chat History"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Message scrolling segment */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map(msg => {
            const isBot = msg.sender === "assistant";
            return (
              <div key={msg.id} className={`flex gap-3 max-w-3xl ${isBot ? "" : "ml-auto flex-row-reverse"}`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                  isBot ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-slate-100 text-slate-600 border-slate-200"
                }`}>
                  {isBot ? <Bot className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
                </div>

                {/* Bubble */}
                <div className={`p-4 rounded-2xl space-y-1.5 text-xs font-medium border ${
                  isBot 
                    ? "bg-slate-50 border-slate-150 text-slate-800 rounded-tl-none leading-relaxed whitespace-pre-line" 
                    : "bg-blue-600 border-blue-700 text-white rounded-tr-none leading-relaxed"
                }`}>
                  <p>{msg.text}</p>
                  <span className={`text-[9px] font-bold block ${isBot ? "text-slate-400 text-right" : "text-blue-200 text-left"}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 max-w-xl">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
                <Bot className="w-4.5 h-4.5 animate-spin" />
              </div>
              <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Form Message input */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/50">
          <form onSubmit={handleFormSubmit} className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your industrial question or consult AIDA on warehouse safety..."
              className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800 font-semibold shadow-sm"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!inputText.trim() || loading}
              className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer transition-colors shadow-md shadow-blue-500/10"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

      {/* Right Suggestions column */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6 flex flex-col justify-between">
        <div className="space-y-4">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900">Recommended Consultations</h3>
            <p className="text-xs text-slate-500">Select any quick-query below to query AIDA's intelligence immediately.</p>
          </div>

          <div className="space-y-3">
            {suggestions.map(sug => {
              const SugIcon = sug.icon;
              return (
                <button
                  key={sug.text}
                  onClick={() => handleSend(sug.text)}
                  disabled={loading}
                  className="w-full text-left p-3.5 border border-slate-150 rounded-xl hover:border-blue-500 hover:bg-blue-50/30 transition-all flex items-center gap-3.5 cursor-pointer text-xs group"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${sug.color}`}>
                    <SugIcon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 font-bold text-slate-800 leading-tight">
                    {sug.text}
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl space-y-2">
          <h4 className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-blue-600" />
            <span>Consultant Knowledge Scope</span>
          </h4>
          <p className="text-[10px] text-blue-700 leading-relaxed font-medium">
            AIDA uses **Gemini AI** to correlate raw safety stocks, machine yields, and supplier contract terms. Feel free to ask customized questions such as:
            <br />
            <span className="font-bold text-blue-900 mt-1 block">"What is the phone number of Nexus Packaging?"</span>
            <span className="font-bold text-blue-900 block">"Explain why Insulated Wire is low stock."</span>
          </p>
        </div>

      </div>

    </div>
  );
}

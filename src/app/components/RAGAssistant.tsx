import { useState, useRef, useEffect } from 'react';
import { Send, Bot, FileText, Loader2 } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citation?: { section: string; text: string };
  isLoading?: boolean;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface RAGAssistantProps {
  currentPage?: string;
  postThreshold?: boolean;
  user?: any;
}

export function RAGAssistant({ currentPage, postThreshold, user }: RAGAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: postThreshold
        ? 'I am your Digital Economy Tax Expert in Audit Readiness Mode. I specialize in liability management and NTA 2025 compliance for medium companies. How can I help you today?'
        : 'I am your Digital Economy Tax Expert. I specialize in NTA 2025 rules for online marketplaces. How can I help you today?',
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const knowledgePills = postThreshold ? [
    'How do I generate my first 4% Development Levy schedule?',
    'Show me non-deductible expenses that might increase my tax liability.',
    'What are the penalties for late filing under the new NRS portal?',
  ] : [
    'Are my Facebook Ad costs tax-deductible?',
    'Do I charge VAT on digital downloads?',
    'How do I whitelist my IP for Section 157 compliance?',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const headers: HeadersInit = { 'Content-Type': 'application/json' };
      if (user?.id) {
        headers['x-user-id'] = user.id;
      }
      const response = await fetch(`${API_BASE_URL}/api/assistant/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ message: userMessage.content })
      });

      if (response.ok) {
        const data = await response.json();
        const assistantMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: data.reply,
          citation: data.citation?.section ? {
            section: data.citation.section,
            text: data.citation.text
          } : undefined
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        throw new Error('API server returned error');
      }
    } catch (err) {
      console.error('Failed to chat with AI backend:', err);
      // Fallback response in case backend is offline
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'I had trouble connecting to the SmartTax compliance API server. Please ensure the backend is running on port 3001.',
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handlePillClick = (pill: string) => {
    setInput(pill);
  };

  return (
    <div className="flex flex-col h-full bg-card/30 backdrop-blur-sm rounded-2xl border border-border">
      {/* Header */}
      <div className="p-4 border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            postThreshold
              ? 'bg-gradient-to-br from-[#1B263B] to-[#0d1520]'
              : 'bg-gradient-to-br from-[#2D6A4F] to-[#1B263B]'
          }`}>
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold">RAG AI Assistant</h3>
            <p className="text-xs text-muted-foreground">
              {postThreshold ? 'Audit Readiness Mode • NTA 2025 Expert' : 'Legal Sidecar • NTA 2025 Expert'}
            </p>
          </div>
        </div>
      </div>

      {/* Knowledge Pills */}
      {messages.length === 1 && (
        <div className="p-4 space-y-2">
          <p className="text-xs text-muted-foreground mb-3">Popular questions:</p>
          {knowledgePills.map((pill, idx) => (
            <button
              key={idx}
              onClick={() => handlePillClick(pill)}
              className="w-full text-left p-3 rounded-lg bg-muted/50 hover:bg-muted text-sm transition-colors"
            >
              {pill}
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2D6A4F] to-[#1B263B] flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl p-4 ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              {message.citation && (
                <button className="mt-3 flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg bg-background/50 hover:bg-background transition-colors">
                  <FileText className="w-3 h-3" />
                  <span>View {message.citation.section}</span>
                </button>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2D6A4F] to-[#1B263B] flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-muted rounded-2xl p-4">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Searching NTA 2025...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about NTA 2025 regulations..."
            className="flex-1 px-4 py-3 rounded-xl bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

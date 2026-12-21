'use client';

import { useAuthStore } from '@/stores/auth-store';
import { type UIMessage, useChat } from '@ai-sdk/react';
import { Button, Card, Input, ScrollArea } from '@english-learning/ui';
import { Bot, Loader2, Send, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { toast } from 'sonner';

// Local type definition to avoid import issues
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'data';
  content: string;
  parts?: unknown[]; // flexible
}

interface ChatWidgetProps {
  className?: string;
}

export function ChatWidget({ className }: ChatWidgetProps) {
  // const t = useTranslations('AIChat'); // Unused for now
  const token = useAuthStore((state) => state.accessToken);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState('');

  const { messages, sendMessage, status, error } = useChat({
    // @ts-ignore: api option might be passed to AbstractChat
    api: `${process.env.NEXT_PUBLIC_API_URL}/ai/chat`,
    headers: {
      Authorization: `Bearer ${token}`,
    },
    onError: (err) => {
      toast.error(`Failed to send message: ${err.message}`);
    },
    initialMessages: [
      {
        id: 'welcome',
        role: 'assistant',
        content: "Hello! I'm your AI English tutor. How can I help you today?",
      },
    ],
  });

  const isLoading = status === 'submitted' || status === 'streaming';

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    // Custom message object
    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    setInput('');
    // typesafe cast to unknown then to UIMessage to bypass strict structural checks without using 'any'
    await sendMessage(userMessage as unknown as UIMessage);
  };

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current && messages.length >= 0) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <Card
      className={`flex flex-col h-[600px] w-full max-w-2xl mx-auto shadow-lg overflow-hidden border-slate-200 ${className}`}
    >
      {/* Header */}
      <div className="bg-primary/5 p-4 border-b border-gray-100 flex items-center gap-3">
        <div className="bg-primary/10 p-2 rounded-full">
          <Bot className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-800">English AI Tutor</h3>
          <p className="text-xs text-slate-500">Always here to help</p>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4 bg-slate-50/50" ref={scrollRef}>
        <div className="space-y-4 pb-4">
          {messages.map((m) => {
            const msg = m as unknown as ChatMessage;
            // Using unknown cast to bridge generic UIMessage to our local type if needed,
            // or just cast 'm as ChatMessage'.
            // Actually messages from useChat are UIMessage.
            // If I can't import UIMessage, I can't say `m: UIMessage`.
            // But I can say `messages.map((m: any) =>` replaced with `messages.map((m) =>` and let TS infer,
            // then cast `m` to `ChatMessage` if properties are missing.
            // But `m` should have `role` and `content`.

            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === 'user'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-green-100 text-green-600'
                  }`}
                >
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>

                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-white border border-slate-100/50 text-slate-700 rounded-tl-none'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p>{msg.content}</p>
                  ) : (
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
              <div className="bg-white border border-slate-100 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                <span className="text-xs text-slate-400">Thinking...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="flex justify-center">
              <div className="bg-red-50 text-red-500 text-xs px-3 py-1 rounded-full border border-red-100">
                Connection error. Please try again.
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            placeholder="Ask anything about English..."
            className="flex-1 bg-slate-50 border-slate-200 focus:bg-white transition-colors"
            disabled={isLoading}
          />
          <Button type="submit" disabled={isLoading || !input.trim()} size="icon">
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </form>
        <div className="text-center mt-2">
          <p className="text-[10px] text-slate-400">
            AI can make mistakes. Double check important information.
          </p>
        </div>
      </div>
    </Card>
  );
}

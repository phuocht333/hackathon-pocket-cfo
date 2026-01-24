"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader2, Bot, User, Sparkles } from "lucide-react";
import { sendChatMessage, type ChatMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Message extends ChatMessage {
  id: string;
  timestamp: Date;
  suggestedActions?: string[];
}

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "👋 Hi! I'm your Pocket CFO. I can help you understand your spending, find savings opportunities, and answer questions about your finances.\n\nTry asking me:\n- \"Where does most of my money go?\"\n- \"How can I reduce my subscriptions?\"\n- \"What bills are coming up?\"",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Prepare history (exclude welcome message and current)
      const history = messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      const response = await sendChatMessage(userMessage.content, history);

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.message,
        timestamp: new Date(),
        suggestedActions: response.suggested_actions,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content:
          "Sorry, I encountered an error. Please make sure the backend server is running and try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSuggestedAction(action: string) {
    setInput(action);
  }

  return (
    <div className="glass-card flex flex-col h-[calc(100vh-16rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-surface-700/50">
        <div className="p-2 rounded-xl bg-primary-600">
          <Bot className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="font-semibold text-surface-100">Pocket CFO</h2>
          <p className="text-sm text-surface-400">Your AI Financial Advisor</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <ChatBubble
            key={message.id}
            message={message}
            onSuggestedAction={handleSuggestedAction}
          />
        ))}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-surface-700">
              <Bot className="w-4 h-4 text-primary-400" />
            </div>
            <div className="chat-bubble-assistant flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-surface-400">Thinking...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="p-4 border-t border-surface-700/50"
      >
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your spending..."
            className="input-field flex-1"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="btn-primary p-3"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}

function ChatBubble({
  message,
  onSuggestedAction,
}: {
  message: Message;
  onSuggestedAction: (action: string) => void;
}) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex items-start gap-3",
        isUser && "flex-row-reverse"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "p-2 rounded-xl flex-shrink-0",
          isUser ? "bg-primary-600" : "bg-surface-700"
        )}
      >
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-primary-400" />
        )}
      </div>

      {/* Message */}
      <div className={cn("max-w-[80%] space-y-2", isUser && "text-right")}>
        <div className={isUser ? "chat-bubble-user" : "chat-bubble-assistant"}>
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>

        {/* Suggested Actions */}
        {message.suggestedActions && message.suggestedActions.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {message.suggestedActions.map((action, index) => (
              <button
                key={index}
                onClick={() => onSuggestedAction(action)}
                className="flex items-center gap-1 px-3 py-1.5 text-xs bg-surface-700 hover:bg-surface-600 text-surface-300 rounded-full transition-colors"
              >
                <Sparkles className="w-3 h-3" />
                {action.length > 40 ? `${action.slice(0, 40)}...` : action}
              </button>
            ))}
          </div>
        )}

        {/* Timestamp */}
        <p className="text-xs text-surface-500">
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { 
  Wallet, 
  MessageCircle, 
  TrendingUp, 
  Receipt, 
  ArrowRight,
  Sparkles
} from "lucide-react";
import { BillUpload } from "@/components/BillUpload";
import { Chat } from "@/components/Chat";
import { Dashboard } from "@/components/Dashboard";

type Tab = "upload" | "chat" | "dashboard";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("upload");

  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <header className="border-b border-surface-700/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl gradient-primary">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-surface-50">
                Pocket CFO
              </span>
            </div>

            {/* Navigation */}
            <nav className="flex items-center gap-2">
              <TabButton
                active={activeTab === "upload"}
                onClick={() => setActiveTab("upload")}
                icon={<Receipt className="w-4 h-4" />}
                label="Bills"
              />
              <TabButton
                active={activeTab === "chat"}
                onClick={() => setActiveTab("chat")}
                icon={<MessageCircle className="w-4 h-4" />}
                label="Chat"
              />
              <TabButton
                active={activeTab === "dashboard"}
                onClick={() => setActiveTab("dashboard")}
                icon={<TrendingUp className="w-4 h-4" />}
                label="Insights"
              />
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "upload" && (
          <div className="animate-fade-in">
            <HeroSection />
            <BillUpload />
          </div>
        )}
        
        {activeTab === "chat" && (
          <div className="animate-fade-in">
            <Chat />
          </div>
        )}
        
        {activeTab === "dashboard" && (
          <div className="animate-fade-in">
            <Dashboard />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-surface-700/50 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between text-surface-500 text-sm">
            <p>Built with 💚 for the Hackathon</p>
            <p className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Powered by Opik Observability
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-200
        ${active 
          ? "bg-primary-600 text-white" 
          : "text-surface-400 hover:text-surface-100 hover:bg-surface-800"
        }
      `}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function HeroSection() {
  return (
    <div className="text-center mb-12 animate-slide-up">
      <h1 className="text-4xl sm:text-5xl font-bold mb-4">
        <span className="text-primary-400">Your AI </span>
        <span className="text-surface-50">Financial Advisor</span>
      </h1>
      <p className="text-lg text-surface-400 max-w-2xl mx-auto mb-8">
        Paste your bills below and let our AI extract, analyze, and provide
        personalized insights to help you save money.
      </p>
      <div className="flex items-center justify-center gap-4 text-sm text-surface-500">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary-500"></div>
          Extract Data
        </div>
        <ArrowRight className="w-4 h-4" />
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent-500"></div>
          Analyze Trends
        </div>
        <ArrowRight className="w-4 h-4" />
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary-500"></div>
          Get Advice
        </div>
      </div>
    </div>
  );
}

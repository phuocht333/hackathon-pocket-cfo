"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Lightbulb,
  DollarSign,
  PieChart,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { getAnalysis, type SpendingAnalysis, type Insight } from "@/lib/api";
import {
  formatCurrency,
  getCategoryColor,
  getInsightStyle,
  cn,
} from "@/lib/utils";

export function Dashboard() {
  const [analysis, setAnalysis] = useState<SpendingAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAnalysis();
  }, []);

  async function loadAnalysis() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getAnalysis();
      setAnalysis(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load analysis"
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="glass-card p-12 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card p-12 text-center">
        <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-yellow-400" />
        <p className="text-surface-400">{error}</p>
        <button onClick={loadAnalysis} className="btn-secondary mt-4">
          Try Again
        </button>
      </div>
    );
  }

  if (!analysis || analysis.bill_count === 0) {
    return (
      <div className="glass-card p-12 text-center">
        <PieChart className="w-12 h-12 mx-auto mb-4 text-surface-500 opacity-50" />
        <h3 className="text-lg font-medium text-surface-300 mb-2">
          No Data Yet
        </h3>
        <p className="text-surface-500">
          Add some bills to see your spending analysis and insights.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-surface-100">
            Spending Insights
          </h2>
          <p className="text-surface-400">
            {analysis.period_start} to {analysis.period_end}
          </p>
        </div>
        <button
          onClick={loadAnalysis}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Total Spending"
          value={formatCurrency(analysis.total_spending)}
          icon={<DollarSign className="w-5 h-5" />}
          color="primary"
        />
        <StatCard
          title="Bills Analyzed"
          value={analysis.bill_count.toString()}
          icon={<PieChart className="w-5 h-5" />}
          color="accent"
        />
        <StatCard
          title="Insights Found"
          value={analysis.insights.length.toString()}
          icon={<Lightbulb className="w-5 h-5" />}
          color="primary"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-primary-400" />
            Spending by Category
          </h3>
          <div className="space-y-3">
            {analysis.category_breakdown.map((cat) => (
              <CategoryBar key={cat.category} category={cat} />
            ))}
          </div>
        </div>

        {/* Insights */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-accent-400" />
            AI Insights
          </h3>
          {analysis.insights.length === 0 ? (
            <p className="text-surface-500 text-center py-8">
              Add more bills to generate insights.
            </p>
          ) : (
            <div className="space-y-3">
              {analysis.insights.map((insight, index) => (
                <InsightCard key={index} insight={insight} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: "primary" | "accent";
}) {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-surface-400 text-sm">{title}</span>
        <div
          className={cn(
            "p-2 rounded-lg",
            color === "primary" ? "bg-primary-500/20" : "bg-accent-500/20"
          )}
        >
          <span
            className={
              color === "primary" ? "text-primary-400" : "text-accent-400"
            }
          >
            {icon}
          </span>
        </div>
      </div>
      <p className="text-2xl font-bold text-surface-100">{value}</p>
    </div>
  );
}

function CategoryBar({
  category,
}: {
  category: { category: string; total: number; percentage: number; count: number };
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <div
            className={cn("w-3 h-3 rounded-full", getCategoryColor(category.category))}
          />
          <span className="text-surface-200 capitalize text-sm">
            {category.category}
          </span>
        </div>
        <div className="text-right">
          <span className="text-surface-100 font-medium">
            {formatCurrency(category.total)}
          </span>
          <span className="text-surface-500 text-sm ml-2">
            ({category.percentage.toFixed(1)}%)
          </span>
        </div>
      </div>
      <div className="h-2 bg-surface-700 rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full", getCategoryColor(category.category))}
          style={{ width: `${category.percentage}%` }}
        />
      </div>
    </div>
  );
}

function InsightCard({ insight }: { insight: Insight }) {
  const style = getInsightStyle(insight.type);

  const getIcon = () => {
    switch (insight.type) {
      case "trend":
        return <TrendingUp className="w-4 h-4" />;
      case "anomaly":
        return <AlertTriangle className="w-4 h-4" />;
      case "waste":
        return <TrendingDown className="w-4 h-4" />;
      case "opportunity":
        return <Lightbulb className="w-4 h-4" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  return (
    <div className={cn("p-4 rounded-xl", style.bgColor)}>
      <div className="flex items-start gap-3">
        <div className={cn("mt-0.5", style.color)}>{getIcon()}</div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium text-surface-100">{insight.title}</h4>
            <span
              className={cn(
                "text-xs px-2 py-0.5 rounded-full uppercase",
                style.bgColor,
                style.color
              )}
            >
              {insight.type}
            </span>
          </div>
          <p className="text-sm text-surface-300">{insight.description}</p>
          {insight.impact_amount && (
            <p className="text-sm text-green-400 mt-2">
              Potential savings: {formatCurrency(insight.impact_amount)}/month
            </p>
          )}
          {insight.action_suggestion && (
            <p className="text-sm text-surface-400 mt-2 italic">
              💡 {insight.action_suggestion}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

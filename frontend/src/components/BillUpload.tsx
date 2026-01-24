"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  Loader2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Tag,
  RefreshCw,
} from "lucide-react";
import { createBill, getBills, deleteBill, type Bill } from "@/lib/api";
import { formatCurrency, formatDate, getCategoryColor, cn } from "@/lib/utils";

export function BillUpload() {
  const [rawContent, setRawContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [bills, setBills] = useState<Bill[]>([]);

  // Load existing bills on mount
  useEffect(() => {
    loadBills();
  }, []);

  async function loadBills() {
    try {
      const data = await getBills();
      setBills(data);
    } catch (err) {
      console.error("Failed to load bills:", err);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rawContent.trim()) return;

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const bill = await createBill(rawContent);
      setSuccess(`Successfully extracted bill from ${bill.merchant}`);
      setRawContent("");
      setBills((prev) => [bill, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process bill");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(billId: string) {
    try {
      await deleteBill(billId);
      setBills((prev) => prev.filter((b) => b.id !== billId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete bill");
    }
  }

  return (
    <div className="space-y-8">
      {/* Upload Form */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary-400" />
          Add a New Bill
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-surface-400 mb-2">
              Paste your bill, receipt, or invoice content below
            </label>
            <textarea
              value={rawContent}
              onChange={(e) => setRawContent(e.target.value)}
              placeholder="Netflix.com&#10;Billing Date: January 5, 2026&#10;Amount: $15.99&#10;Plan: Standard HD..."
              className="input-field min-h-[200px] font-mono text-sm resize-y"
              disabled={isLoading}
            />
          </div>

          {/* Status Messages */}
          {error && (
            <div className="flex items-center gap-2 text-red-400 bg-red-500/10 px-4 py-3 rounded-xl">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 text-green-400 bg-green-500/10 px-4 py-3 rounded-xl">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !rawContent.trim()}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <FileText className="w-5 h-5" />
                Extract Bill Data
              </>
            )}
          </button>
        </form>
      </div>

      {/* Bills List */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Tag className="w-5 h-5 text-primary-400" />
            Processed Bills ({bills.length})
          </h2>
          <button
            onClick={loadBills}
            className="p-2 text-surface-400 hover:text-surface-100 hover:bg-surface-700 rounded-lg transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {bills.length === 0 ? (
          <div className="text-center py-12 text-surface-500">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No bills yet. Add your first bill above!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bills.map((bill, index) => (
              <BillCard
                key={bill.id}
                bill={bill}
                onDelete={() => handleDelete(bill.id)}
                className={`stagger-${Math.min(index + 1, 5)} animate-slide-up opacity-0`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BillCard({
  bill,
  onDelete,
  className,
}: {
  bill: Bill;
  onDelete: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-4 p-4 bg-surface-800 rounded-xl hover:bg-surface-700/80 transition-colors group",
        className
      )}
    >
      {/* Category indicator */}
      <div
        className={cn(
          "w-2 h-12 rounded-full flex-shrink-0",
          getCategoryColor(bill.category)
        )}
      />

      {/* Bill info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-surface-100 truncate">
            {bill.merchant}
          </h3>
          {bill.is_recurring && (
            <span className="px-2 py-0.5 text-xs bg-accent-500/20 text-accent-300 rounded-full">
              Recurring
            </span>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm text-surface-400 mt-1">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {formatDate(bill.bill_date)}
          </span>
          <span className="capitalize">{bill.category}</span>
          <span
            className={cn(
              "text-xs",
              bill.confidence >= 0.9
                ? "text-green-400"
                : bill.confidence >= 0.7
                  ? "text-yellow-400"
                  : "text-red-400"
            )}
          >
            {Math.round(bill.confidence * 100)}% confident
          </span>
        </div>
      </div>

      {/* Amount */}
      <div className="text-right">
        <div className="text-lg font-semibold text-surface-100">
          {formatCurrency(bill.amount, bill.currency)}
        </div>
      </div>

      {/* Delete button */}
      <button
        onClick={onDelete}
        className="p-2 text-surface-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
        title="Delete bill"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

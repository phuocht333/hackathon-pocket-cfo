import { Bill } from "../schemas/bill";

/**
 * Shared bill store for in-memory storage.
 * In a production environment, this would be replaced with a database.
 * 
 * Note: In serverless environments (like Vercel), this will be reset between
 * function invocations. For production, use a proper database or external store.
 */
class BillStore {
  private bills: Map<string, Bill> = new Map();

  get(id: string): Bill | undefined {
    return this.bills.get(id);
  }

  getAll(): Bill[] {
    return Array.from(this.bills.values());
  }

  set(id: string, bill: Bill): void {
    this.bills.set(id, bill);
  }

  delete(id: string): boolean {
    return this.bills.delete(id);
  }

  clear(): void {
    this.bills.clear();
  }
}

// Export singleton instance
export const billStore = new BillStore();

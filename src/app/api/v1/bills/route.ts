import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/core/dependencies";
import { BillService } from "@/lib/services/bill-service";
import { BillCreateSchema } from "@/lib/schemas/bill";

/**
 * Bill endpoints.
 * Handles CRUD operations for bills.
 */

function getBillService(): BillService {
  const model = getGeminiClient();
  return new BillService(model);
}

/**
 * Process raw bill content and create a structured bill record.
 * The Auditor agent will extract merchant, amount, date, category, etc.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const billCreate = BillCreateSchema.parse(body);

    const service = getBillService();
    const bill = await service.processBill(billCreate);

    return NextResponse.json(bill, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to process bill" },
      { status: 500 }
    );
  }
}

/**
 * Get all processed bills.
 */
export async function GET() {
  try {
    const service = getBillService();
    const bills = service.getAllBills();
    return NextResponse.json(bills);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch bills" },
      { status: 500 }
    );
  }
}

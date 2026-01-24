import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/core/dependencies";
import { BillService } from "@/lib/services/bill-service";

/**
 * Individual bill endpoints.
 * Handles operations on a specific bill.
 */

function getBillService(): BillService {
  const model = getGeminiClient();
  return new BillService(model);
}

/**
 * Get a specific bill by ID.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ billId: string }> }
) {
  try {
    const { billId } = await params;
    const service = getBillService();
    const bill = service.getBill(billId);

    if (!bill) {
      return NextResponse.json(
        { error: `Bill ${billId} not found` },
        { status: 404 }
      );
    }

    return NextResponse.json(bill);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch bill" },
      { status: 500 }
    );
  }
}

/**
 * Delete a bill by ID.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ billId: string }> }
) {
  try {
    const { billId } = await params;
    const service = getBillService();
    const deleted = service.deleteBill(billId);

    if (!deleted) {
      return NextResponse.json(
        { error: `Bill ${billId} not found` },
        { status: 404 }
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete bill" },
      { status: 500 }
    );
  }
}

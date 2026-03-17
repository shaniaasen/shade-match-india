import { NextResponse } from "next/server";
import { CATEGORY_OPTIONS } from "@/lib/constants/categories";

export async function GET() {
  return NextResponse.json({ data: CATEGORY_OPTIONS });
}

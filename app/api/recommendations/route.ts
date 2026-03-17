import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getRecommendations } from "@/lib/services/recommendations-service";

const schema = z.object({
  category: z.enum([
    "FOUNDATION",
    "CONCEALER",
    "LIPSTICK",
    "LIP_LINER",
    "BLUSH",
    "BLUSH_POWDER",
    "BLUSH_CREAM",
    "COLOUR_CORRECTOR",
    "COMPACT"
  ]),
  brandId: z.string().min(1),
  productId: z.string().min(1),
  shadeId: z.string().min(1)
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = schema.parse(body);

    const result = await getRecommendations(input);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid payload", details: error.flatten() },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch recommendations"
      },
      { status: 500 }
    );
  }
}

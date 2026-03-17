import { FinishType, Undertone } from "@prisma/client";

export type BlushFormat = "POWDER" | "CREAM" | "LIQUID" | "STICK" | "UNKNOWN";

export type BlushColorFamily =
  | "BABY_PINK"
  | "SOFT_PINK"
  | "ROSE_PINK"
  | "DUSTY_ROSE"
  | "MAUVE"
  | "PEACH"
  | "PEACH_CORAL"
  | "CORAL"
  | "APRICOT"
  | "NUDE"
  | "BEIGE_NUDE"
  | "TERRACOTTA"
  | "WARM_BROWN_NUDE"
  | "BERRY"
  | "PLUM"
  | "RED_BLUSH";

export interface BlushNormalizationInput {
  brandSlug: string;
  productSlug: string;
  productName: string;
  shadeName: string;
  description?: string;
  finish: FinishType | null;
}

export interface BlushNormalizationOutput {
  colorFamily: BlushColorFamily;
  format: BlushFormat;
  intensity: number;
  undertoneBias: Undertone;
  finish: FinishType | null;
  metadata: Record<string, string | number | boolean>;
}

function inferFormat(text: string): BlushFormat {
  if (text.includes("powder")) return "POWDER";
  if (text.includes("cream") || text.includes("creme")) return "CREAM";
  if (text.includes("liquid") || text.includes("tint")) return "LIQUID";
  if (text.includes("stick")) return "STICK";
  return "UNKNOWN";
}

function inferFamily(shadeName: string): BlushColorFamily {
  const token = shadeName.toLowerCase();
  if (token.includes("baby pink")) return "BABY_PINK";
  if (token.includes("soft pink")) return "SOFT_PINK";
  if (token.includes("rose pink") || token.includes("rose")) return "ROSE_PINK";
  if (token.includes("dusty rose")) return "DUSTY_ROSE";
  if (token.includes("mauve")) return "MAUVE";
  if (token.includes("peach coral")) return "PEACH_CORAL";
  if (token.includes("peach")) return "PEACH";
  if (token.includes("coral")) return "CORAL";
  if (token.includes("apricot")) return "APRICOT";
  if (token.includes("beige nude")) return "BEIGE_NUDE";
  if (token.includes("terracotta")) return "TERRACOTTA";
  if (
    token.includes("warm brown") ||
    token.includes("toffee") ||
    token.includes("cinnamon")
  ) {
    return "WARM_BROWN_NUDE";
  }
  if (token.includes("berry")) return "BERRY";
  if (token.includes("plum")) return "PLUM";
  if (token.includes("red")) return "RED_BLUSH";
  return "NUDE";
}

function undertoneFromFamily(family: BlushColorFamily): Undertone {
  if (
    family === "PEACH" ||
    family === "PEACH_CORAL" ||
    family === "CORAL" ||
    family === "APRICOT" ||
    family === "TERRACOTTA" ||
    family === "WARM_BROWN_NUDE"
  ) {
    return "WARM";
  }
  if (family === "PLUM" || family === "MAUVE") return "COOL";
  if (family === "BERRY" || family === "RED_BLUSH") return "RED_NEUTRAL";
  if (
    family === "ROSE_PINK" ||
    family === "DUSTY_ROSE" ||
    family === "SOFT_PINK"
  ) {
    return "PEACH";
  }
  return "NEUTRAL";
}

function intensityFromFamily(family: BlushColorFamily): number {
  if (family === "BABY_PINK" || family === "SOFT_PINK" || family === "NUDE") {
    return 4;
  }
  if (family === "BEIGE_NUDE" || family === "ROSE_PINK" || family === "PEACH") {
    return 5;
  }
  if (family === "DUSTY_ROSE" || family === "MAUVE" || family === "CORAL") {
    return 6;
  }
  if (family === "PEACH_CORAL" || family === "APRICOT" || family === "BERRY") {
    return 7;
  }
  if (family === "PLUM" || family === "RED_BLUSH") return 8;
  return 6;
}

export function normalizeBlushShade(
  input: BlushNormalizationInput
): BlushNormalizationOutput {
  const context =
    `${input.productName} ${input.description ?? ""}`.toLowerCase();
  const format = inferFormat(context);
  const colorFamily = inferFamily(input.shadeName);
  const undertoneBias = undertoneFromFamily(colorFamily);
  const intensity = intensityFromFamily(colorFamily);

  return {
    colorFamily,
    format,
    intensity,
    undertoneBias,
    finish: input.finish,
    metadata: {
      domain: "blush",
      format,
      colorFamily,
      intensity,
      undertoneBias
    }
  };
}

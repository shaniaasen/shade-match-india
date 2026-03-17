import { ConfidenceLabel } from "@/types/domain";
import { CONFIDENCE_LABEL_TEXT } from "@/lib/constants/match";

export function toReadableConfidence(label: ConfidenceLabel): string {
  return CONFIDENCE_LABEL_TEXT[label];
}

export function toReadableTag(tag: string): string {
  return tag
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

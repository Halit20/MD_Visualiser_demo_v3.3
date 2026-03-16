import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getHeatColor(intensity: number): string {
  // 0 = none, 10 = max pain
  if (intensity >= 7) return "rgba(239, 68, 68, 0.85)"; // High: #EF4444
  if (intensity >= 4) return "rgba(245, 184, 46, 0.85)"; // Moderate: #F5B82E
  if (intensity >= 1) return "rgba(59, 130, 246, 0.85)"; // Low: #3B82F6
  return "transparent";
}

export function getReliefColor(delta: number): string {
  if (delta === 0) return "transparent";
  if (delta < 0) {
    // Improvement -> blue
    if (delta >= -3) return "rgba(59, 130, 246, 0.5)"; 
    if (delta >= -6) return "rgba(59, 130, 246, 0.7)"; 
    return "rgba(59, 130, 246, 0.9)"; 
  } else {
    // Worsening -> red
    if (delta <= 3) return "rgba(239, 68, 68, 0.5)";
    if (delta <= 6) return "rgba(239, 68, 68, 0.7)";
    return "rgba(239, 68, 68, 0.9)";
  }
}

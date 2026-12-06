import { pinyin } from "pinyin-pro";

export function getNamePinyin(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  return pinyin(trimmed, { toneType: "none", type: "array" }).join(" ").toLowerCase();
}

export function getNameInitial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "#";
  const first = pinyin(trimmed[0], { pattern: "first", toneType: "none" });
  const letter = (first || "").toUpperCase().replace(/[^A-Z]/g, "");
  return letter || "#";
}

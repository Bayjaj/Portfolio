import { ImageResponse } from "next/og";
import { IconMark } from "@/components/IconMark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<IconMark px={size.width} />, size);
}

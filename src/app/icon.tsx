import { ImageResponse } from "next/og";
import { IconMark } from "@/components/IconMark";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<IconMark px={size.width} />, size);
}

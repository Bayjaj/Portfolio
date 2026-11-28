// Shared favicon / apple-touch-icon art for next/og: ink square, "r" in paper, signal "_".
export function IconMark({ px }: { px: number }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0B0B0C",
        color: "#EDEBE4",
        fontSize: px * 0.72,
        lineHeight: 1,
      }}
    >
      r<span style={{ color: "#FF3B1F" }}>_</span>
    </div>
  );
}

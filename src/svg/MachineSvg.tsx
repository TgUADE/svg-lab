import React, { useMemo } from "react";
import { SvgXml } from "react-native-svg";

type Props = {
  content: string; // <path .../>
  viewBox: string;
  width: number;
  height: number;
  strokeColor?: string;
  strokeWidth?: number;
};

function applyStroke(
  content: string,
  strokeColor?: string,
  strokeWidth?: number
) {
  let out = content;

  // Si querés forzar stroke dinámico, reemplazamos stroke="..."
  if (strokeColor) {
    out = out.replace(/stroke="[^"]*"/g, `stroke="${strokeColor}"`);
    out = out.replace(/stroke='[^']*'/g, `stroke='${strokeColor}'`);
  }

  if (typeof strokeWidth === "number") {
    out = out.replace(/stroke-width="[^"]*"/g, `stroke-width="${strokeWidth}"`);
    out = out.replace(/stroke-width='[^']*'/g, `stroke-width='${strokeWidth}'`);
  }

  return out;
}

export default function MachineSvg({
  content,
  viewBox,
  width,
  height,
  strokeColor,
  strokeWidth,
}: Props) {
  const xml = useMemo(() => {
    const body = applyStroke(content, strokeColor, strokeWidth);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`;
  }, [content, viewBox, strokeColor, strokeWidth]);

  return <SvgXml xml={xml} width={width} height={height} />;
}

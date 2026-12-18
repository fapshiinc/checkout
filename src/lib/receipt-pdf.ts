import type { jsPDF } from "jspdf";

export type ReceiptPdfInput = {
  fileName: string;
  title: string;
  merchantName: string;
  logoUrl?: string | null;
  amount: string;
  paidOn?: string;
  rows: { label: string; value: string }[];
  footer: string;
};

const LEFT = 25;
const RIGHT = 185;
const VALUE_X = 75;
const INK = "#1c1c1c";
const SOFT = "#5e5e5e";

async function fontAsBase64(path: string): Promise<string> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

/** Via Next's image proxy, so the canvas is same-origin. Null if it won't load. */
async function loadLogo(url: string) {
  try {
    const image = new Image();
    image.src = `/_next/image?url=${encodeURIComponent(url)}&w=384&q=90`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext("2d")!.drawImage(image, 0, 0);
    return {
      data: canvas.toDataURL("image/png"),
      ratio: canvas.width / canvas.height,
    };
  } catch {
    return null;
  }
}

type TextOptions = { size: number; bold?: boolean; color?: string };

function fontHasAll(doc: jsPDF, text: string): boolean {
  const { metadata } = doc.getFont() as unknown as {
    metadata: { characterToGlyph(code: number): number };
  };
  return [...text].every((c) => metadata.characterToGlyph(c.codePointAt(0)!));
}

/** Draws wrapped text and returns the y position of the last line. */
function drawText(
  doc: jsPDF,
  raw: string,
  x: number,
  y: number,
  { size, bold = false, color = INK }: TextOptions
): number {
  const text = raw.replace(/[\u00a0\u202f]/g, " ");
  const lineHeight = size * 0.5;
  doc.setFont("Geist", bold ? "bold" : "normal").setFontSize(size);
  doc.setTextColor(color);

  const lines: string[] = doc.splitTextToSize(text, RIGHT - x);
  lines.forEach((line, i) => {
    const lineY = y + i * lineHeight;
    if (fontHasAll(doc, line)) {
      doc.text(line, x, lineY);
      return;
    }
    // Geist lacks letters such as ɛ, ɔ and ɓ: let the browser's fonts draw them.
    const scale = 8;
    const px = size * scale;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    const font = `${bold ? 600 : 400} ${px}px ${getComputedStyle(document.body).fontFamily}`;
    ctx.font = font;
    canvas.width = Math.ceil(ctx.measureText(line).width) + scale;
    canvas.height = Math.ceil(px * 1.5);
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(line, 0, px * 1.1);
    const mm = 25.4 / 72 / scale;
    const width = Math.min(canvas.width * mm, RIGHT - x);
    doc.addImage(
      canvas.toDataURL("image/png"),
      "PNG",
      x,
      lineY - px * 1.1 * mm,
      width,
      canvas.height * mm
    );
  });
  return y + (lines.length - 1) * lineHeight;
}

export async function createReceiptPdf(input: ReceiptPdfInput): Promise<jsPDF> {
  const [{ jsPDF }, regular, semibold, logo] = await Promise.all([
    import("jspdf"),
    fontAsBase64("/fonts/Geist-Regular.ttf"),
    fontAsBase64("/fonts/Geist-SemiBold.ttf"),
    input.logoUrl ? loadLogo(input.logoUrl) : null,
  ]);

  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  doc.addFileToVFS("Geist-Regular.ttf", regular);
  doc.addFont("Geist-Regular.ttf", "Geist", "normal");
  doc.addFileToVFS("Geist-SemiBold.ttf", semibold);
  doc.addFont("Geist-SemiBold.ttf", "Geist", "bold");
  doc.setProperties({ title: input.title });

  let y = 32;
  if (logo) {
    const height = Math.min(14, 50 / logo.ratio);
    doc.addImage(logo.data, "PNG", LEFT, y - 8, height * logo.ratio, height);
    y += height + 6;
  }
  y = drawText(doc, input.merchantName, LEFT, y, { size: 14, bold: true });
  y = drawText(doc, input.amount, LEFT, y + 19, { size: 30, bold: true });
  if (input.paidOn) {
    y = drawText(doc, input.paidOn, LEFT, y + 9, { size: 11, color: SOFT });
  }

  y += 14;
  doc.setDrawColor("#cfcfcf").setLineWidth(0.2);
  for (const row of input.rows) {
    doc.line(LEFT, y, RIGHT, y);
    drawText(doc, row.label, LEFT, y + 7.5, { size: 10.5, color: SOFT });
    y = drawText(doc, row.value, VALUE_X, y + 7.5, { size: 10.5 }) + 4.5;
  }
  doc.line(LEFT, y, RIGHT, y);

  drawText(doc, input.footer, LEFT, 280, { size: 9, color: SOFT });
  return doc;
}

export async function downloadReceiptPdf(input: ReceiptPdfInput) {
  (await createReceiptPdf(input)).save(input.fileName);
}

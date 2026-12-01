import QRCode from 'qrcode';

/**
 * Loads an image from a URL or Data URL.
 */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Draws a rounded rectangle path on a 2D canvas context.
 */
function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Wraps text across multiple lines if it exceeds maxWidth.
 */
function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
  const words = text.trim().split(/\s+/);
  let line = '';
  const lines = [];

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
      if (lines.length === maxLines - 1) {
        // Put remaining words on the last line and truncate if needed
        const rest = words.slice(i).join(' ');
        let truncated = rest;
        while (ctx.measureText(truncated + '…').width > maxWidth && truncated.length > 0) {
          truncated = truncated.slice(0, -1);
        }
        lines.push(truncated === rest ? rest : `${truncated}…`);
        line = '';
        break;
      }
    } else {
      line = testLine;
    }
  }
  if (line) lines.push(line);

  lines.forEach((l, idx) => {
    ctx.fillText(l, x, y + idx * lineHeight);
  });

  return lines.length * lineHeight;
}

/**
 * Generates the composite Guestlist Pass image:
 * - Event flyer (global-underground.png)
 * - Dark electronic-style ticket stub footer
 * - Guest Full Name + Document Number
 * - High-contrast scannable QR code
 *
 * Returns { dataUrl, blob, qrValue }
 */
export async function generateGuestPass({ fullName, documentNumber, qrValue, lang = 'es' }) {
  const flyerImg = await loadImage('/global-underground.png');

  const canvasWidth = 1080;
  const flyerHeight = Math.round((flyerImg.height / flyerImg.width) * canvasWidth);
  const footerHeight = 400;
  const canvasHeight = flyerHeight + footerHeight;

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');

  // 1. Base background
  ctx.fillStyle = '#090e1a';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // 2. Draw full flyer at the top
  ctx.drawImage(flyerImg, 0, 0, canvasWidth, flyerHeight);

  // Subtle gradient transition from flyer to ticket footer
  const transitionGrad = ctx.createLinearGradient(0, flyerHeight - 40, 0, flyerHeight + 24);
  transitionGrad.addColorStop(0, 'rgba(9, 14, 26, 0)');
  transitionGrad.addColorStop(1, '#090e1a');
  ctx.fillStyle = transitionGrad;
  ctx.fillRect(0, flyerHeight - 40, canvasWidth, 64);

  // 3. Ticket footer background with subtle ambient glow
  const footerY = flyerHeight;
  const bgGrad = ctx.createLinearGradient(0, footerY, canvasWidth, canvasHeight);
  bgGrad.addColorStop(0, '#0a1020');
  bgGrad.addColorStop(0.5, '#0e172a');
  bgGrad.addColorStop(1, '#121226');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, footerY, canvasWidth, footerHeight);

  // Glowing cyan/magenta top border line (perforated ticket look)
  const accentGrad = ctx.createLinearGradient(48, footerY, canvasWidth - 48, footerY);
  accentGrad.addColorStop(0, '#00b4ff');
  accentGrad.addColorStop(0.5, '#7c5cff');
  accentGrad.addColorStop(1, '#ff4b8b');

  ctx.save();
  ctx.strokeStyle = accentGrad;
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(48, footerY + 14);
  ctx.lineTo(canvasWidth - 48, footerY + 14);
  ctx.stroke();
  ctx.restore();

  // Ticket side notches
  ctx.fillStyle = '#050810';
  ctx.beginPath();
  ctx.arc(0, footerY + 14, 22, 0, Math.PI * 2);
  ctx.arc(canvasWidth, footerY + 14, 22, 0, Math.PI * 2);
  ctx.fill();

  // 4. Generate QR code as DataURL
  const qrDataUrl = await QRCode.toDataURL(qrValue, {
    width: 300,
    margin: 2,
    color: {
      dark: '#090e1a',
      light: '#ffffff',
    },
    errorCorrectionLevel: 'M',
  });
  const qrImg = await loadImage(qrDataUrl);

  // Draw QR card on the right
  const qrBoxSize = 280;
  const qrBoxX = canvasWidth - qrBoxSize - 56;
  const qrBoxY = footerY + Math.round((footerHeight - qrBoxSize) / 2) + 8;

  // Subtle glow behind QR card
  ctx.save();
  ctx.shadowColor = 'rgba(0, 180, 255, 0.35)';
  ctx.shadowBlur = 28;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 20);
  ctx.fill();
  ctx.restore();

  // Draw QR inside white card
  const qrPad = 14;
  ctx.drawImage(
    qrImg,
    qrBoxX + qrPad,
    qrBoxY + qrPad,
    qrBoxSize - qrPad * 2,
    qrBoxSize - qrPad * 2
  );

  // 5. Left side: Guest details
  const leftX = 60;
  const maxTextWidth = qrBoxX - leftX - 44;

  // Pill badge: GUESTLIST PASS
  ctx.save();
  roundRect(ctx, leftX, footerY + 54, 210, 36, 18);
  ctx.fillStyle = 'rgba(0, 180, 255, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 180, 255, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 18px "Space Grotesk", "Inter", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('GUESTLIST PASS', leftX + 24, footerY + 73);
  ctx.restore();

  // Label: INVITADO / GUEST
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px "Inter", sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(lang === 'en' ? 'GUEST' : 'INVITADO', leftX, footerY + 114);

  // Guest Name
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 40px "Space Grotesk", "Inter", sans-serif';
  const nameHeight = drawWrappedText(
    ctx,
    fullName.toUpperCase(),
    leftX,
    footerY + 142,
    maxTextWidth,
    46,
    2
  );

  // Label: DOCUMENTO / ID DOCUMENT
  const docLabelY = footerY + 142 + nameHeight + 18;
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px "Inter", sans-serif';
  ctx.fillText(lang === 'en' ? 'ID DOCUMENT' : 'DOCUMENTO DE IDENTIDAD', leftX, docLabelY);

  // Document Number
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 32px "Space Grotesk", "Inter", sans-serif';
  ctx.fillText(documentNumber, leftX, docLabelY + 26);

  // Bottom event metadata + 10:30 PM cap
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 18px "Space Grotesk", "Inter", sans-serif';
  ctx.fillText(
    lang === 'en' ? 'GUESTLIST VALID UNTIL 10:30 PM' : 'GUESTLIST VÁLIDO HASTA LAS 10:30 PM',
    leftX,
    canvasHeight - 66
  );

  ctx.fillStyle = '#64748b';
  ctx.font = '500 16px "Inter", sans-serif';
  ctx.fillText('UNSCRIPTED  •  04.DIC.2026  •  SALÓN AMADOR', leftX, canvasHeight - 36);

  // Export dataUrl & Blob
  const dataUrl = canvas.toDataURL('image/png', 0.95);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 0.95));

  return { dataUrl, blob, qrValue };
}

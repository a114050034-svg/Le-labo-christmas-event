/**
 * LE LABO HOLIDAY POP-UP 2026 — 9:16 IG STORY PRESCRIPTION CARD GENERATOR
 * 使用原生 HTML5 Canvas 繪製 1080x1920 實驗室處方籤圖卡，並於底部動態繪製活動 QR Code。
 */

window.CardGenerator = (function () {
  'use strict';

  const WIDTH = 1080;
  const HEIGHT = 1920;

  const COLORS = {
    bgOuter: '#EAE5DA',
    paper: '#F4F1EA',
    card: '#F8F6F0',
    kraft: '#E6DDD0',
    ink: '#1A1917',
    secondary: '#5C5852',
    border: '#CFC9BE',
    evergreen: '#233329',
    burgundy: '#7A2828'
  };

  async function generate(persona, userName) {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (e) {
        // Proceed with system fonts if font readiness check fails
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext('2d');

    drawBackgroundAndFrame(ctx);
    drawHeader(ctx, persona);
    await drawSpecimenAndMeta(ctx, persona, userName);
    drawCommentary(ctx, persona);
    drawScents(ctx, persona);
    drawFooterWithQR(ctx);

    return canvas.toDataURL('image/png');
  }

  function drawBackgroundAndFrame(ctx) {
    ctx.fillStyle = COLORS.bgOuter;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Subtle deterministic paper grain
    ctx.fillStyle = 'rgba(26, 25, 23, 0.035)';
    for (let i = 0; i < 1800; i += 1) {
      const x = (i * 733) % WIDTH;
      const y = (i * 1399) % HEIGHT;
      ctx.fillRect(x, y, 2, 2);
    }

    // Main Apothecary Sheet
    const pad = 56;
    const cardW = WIDTH - pad * 2;
    const cardH = HEIGHT - pad * 2;

    ctx.fillStyle = 'rgba(26, 25, 23, 0.06)';
    ctx.fillRect(pad + 10, pad + 10, cardW, cardH);

    ctx.fillStyle = COLORS.card;
    ctx.fillRect(pad, pad, cardW, cardH);

    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pad, pad, cardW, cardH);

    // Top meta bar
    ctx.font = '700 24px "Courier Prime", monospace';
    ctx.fillStyle = COLORS.secondary;
    ctx.fillText('LE LABO — HOLIDAY POP-UP 2026', 102, 126);
    ctx.textAlign = 'right';
    ctx.fillText('12/24 – 12/27', WIDTH - 102, 126);
    ctx.textAlign = 'left';

    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(102, 152);
    ctx.lineTo(WIDTH - 102, 152);
    ctx.stroke();
  }

  function drawHeader(ctx, persona) {
    // Evergreen Number Badge
    ctx.fillStyle = COLORS.evergreen;
    ctx.fillRect(102, 186, 154, 154);

    ctx.fillStyle = '#F8F6F0';
    ctx.textAlign = 'center';
    ctx.font = '700 22px "Courier Prime", monospace';
    ctx.fillText('NO.', 179, 234);
    ctx.font = '700 74px "Courier Prime", monospace';
    ctx.fillText(persona.number, 179, 310);

    // Persona Titles
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.secondary;
    ctx.font = '400 22px "Courier Prime", monospace';
    ctx.fillText('CHRISTMAS SCENT PERSONALITY', 286, 224);

    ctx.fillStyle = COLORS.ink;
    ctx.font = '700 50px "Courier Prime", monospace';
    ctx.fillText(persona.enTitle, 286, 282);

    ctx.font = '600 30px "Noto Serif TC", Georgia, serif';
    ctx.fillText(persona.zhTitle, 286, 332);

    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(102, 372);
    ctx.lineTo(WIDTH - 102, 372);
    ctx.stroke();
  }

  async function drawSpecimenAndMeta(ctx, persona, userName) {
    const boxX = 102;
    const boxY = 408;
    const boxSize = 240;

    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(boxX, boxY, boxSize, boxSize);
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(boxX, boxY, boxSize, boxSize);

    // Draw inline SVG illustration safely
    try {
      const svgBlobUrl =
        'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(persona.svgMarkup);
      const img = await loadImage(svgBlobUrl);
      ctx.drawImage(img, boxX + 8, boxY + 8, boxSize - 16, boxSize - 16);
    } catch (err) {
      ctx.fillStyle = COLORS.secondary;
      ctx.font = '700 24px "Courier Prime", monospace';
      ctx.fillText(`FIG.${persona.number}`, boxX + 70, boxY + 130);
    }

    // Lab Label Metadata
    const metaX = 376;
    ctx.fillStyle = COLORS.secondary;
    ctx.font = '400 22px "Courier Prime", monospace';
    ctx.fillText('COMPOUNDED FOR:', metaX, 444);

    ctx.fillStyle = COLORS.ink;
    ctx.font = '700 36px "Courier Prime", monospace';
    ctx.fillText(userName || 'GUEST', metaX, 488);

    ctx.fillStyle = COLORS.secondary;
    ctx.font = '400 22px "Courier Prime", monospace';
    ctx.fillText('DATE: 12 / 2026', metaX, 534);
    ctx.fillText('EDITION: 聖誕瓶安夜 POP-UP', metaX, 568);

    // Keyword tags
    let tagX = metaX;
    const tagY = 600;
    ctx.font = '400 22px "Noto Sans TC", sans-serif';
    persona.keywords.forEach(function (kw) {
      const label = `#${kw}`;
      const w = ctx.measureText(label).width + 28;
      ctx.fillStyle = COLORS.paper;
      ctx.fillRect(tagX, tagY, w, 40);
      ctx.strokeStyle = COLORS.border;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(tagX, tagY, w, 40);
      ctx.fillStyle = COLORS.ink;
      ctx.fillText(label, tagX + 14, tagY + 28);
      tagX += w + 12;
    });
  }

  function drawCommentary(ctx, persona) {
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(102, 686);
    ctx.lineTo(WIDTH - 102, 686);
    ctx.stroke();

    ctx.fillStyle = COLORS.ink;
    ctx.font = '500 30px "Noto Serif TC", Georgia, serif';
    wrapText(ctx, persona.commentary, 102, 744, WIDTH - 204, 52);
  }

  function drawScents(ctx, persona) {
    drawSingleScentBox(ctx, {
      y: 942,
      role: 'PRIMARY SCENT｜聖誕日常主香',
      accentColor: COLORS.evergreen,
      scent: persona.primary
    });

    drawSingleScentBox(ctx, {
      y: 1228,
      role: 'ALTERNATIVE / LAYERING｜進階或疊香靈感',
      accentColor: '#B5A690',
      scent: persona.secondary
    });
  }

  function drawSingleScentBox(ctx, cfg) {
    const x = 102;
    const w = WIDTH - 204;
    const h = 256;

    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(x, cfg.y, w, h);

    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, cfg.y, w, h);

    // Left accent stripe
    ctx.fillStyle = cfg.accentColor;
    ctx.fillRect(x, cfg.y, 10, h);

    ctx.fillStyle = cfg.accentColor === COLORS.evergreen ? COLORS.evergreen : COLORS.secondary;
    ctx.font = '700 21px "Courier Prime", monospace';
    ctx.fillText(cfg.role, x + 32, cfg.y + 44);

    ctx.fillStyle = COLORS.ink;
    ctx.font = '700 42px "Courier Prime", monospace';
    ctx.fillText(cfg.scent.name, x + 32, cfg.y + 96);

    ctx.fillStyle = COLORS.secondary;
    ctx.font = '500 23px "Noto Sans TC", sans-serif';
    ctx.fillText(cfg.scent.notes, x + 32, cfg.y + 136);

    ctx.fillStyle = COLORS.ink;
    ctx.font = '400 24px "Noto Sans TC", sans-serif';
    wrapText(ctx, cfg.scent.desc, x + 32, cfg.y + 180, w - 58, 36);
  }

  function drawFooterWithQR(ctx) {
    const y = 1532;
    const h = 286;
    const x = 102;
    const w = WIDTH - 204;

    ctx.fillStyle = COLORS.kraft;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    // Left campaign branding
    ctx.fillStyle = COLORS.burgundy;
    ctx.font = '700 21px "Courier Prime", monospace';
    ctx.fillText('HOLIDAY POP-UP EXCLUSIVE', x + 32, y + 52);

    ctx.fillStyle = COLORS.ink;
    ctx.font = '700 42px "Noto Serif TC", Georgia, serif';
    ctx.fillText('聖誕瓶安夜', x + 32, y + 106);

    ctx.fillStyle = COLORS.secondary;
    ctx.font = '700 20px "Courier Prime", monospace';
    ctx.fillText('A NEW CHAPTER FROM YOUR OLD BOTTLE', x + 32, y + 144);

    ctx.fillStyle = COLORS.ink;
    ctx.font = '500 23px "Noto Sans TC", sans-serif';
    ctx.fillText('掃描右側 QR Code 探索你的聖誕香氣', x + 32, y + 200);

    ctx.fillStyle = COLORS.evergreen;
    ctx.font = '400 20px "Courier Prime", monospace';
    ctx.fillText('#LeLabo聖誕瓶安夜', x + 32, y + 242);

    // Right QR Code box
    const qrSize = 216;
    const qrX = x + w - qrSize - 28;
    const qrY = y + 35;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qrX, qrY, qrSize, qrSize);
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(qrX, qrY, qrSize, qrSize);

    const targetUrl = resolveQrUrl();
    drawQrMatrix(ctx, targetUrl, qrX + 14, qrY + 14, qrSize - 28);
  }

  function resolveQrUrl() {
    const cfgUrl = (window.CAMPAIGN_CONFIG.qrTargetUrl || '').trim();
    if (cfgUrl) return cfgUrl;
    if (window.location && window.location.protocol && window.location.protocol.startsWith('http')) {
      return window.location.origin + window.location.pathname;
    }
    return 'https://lelabofragrances.com';
  }

  function drawQrMatrix(ctx, url, x, y, size) {
    if (typeof window.qrcode !== 'function') {
      ctx.fillStyle = COLORS.secondary;
      ctx.font = '700 18px "Courier Prime", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('QR CODE', x + size / 2, y + size / 2);
      ctx.textAlign = 'left';
      return;
    }

    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(url);
      qr.make();

      const count = qr.getModuleCount();
      const cellSize = size / count;
      ctx.fillStyle = COLORS.ink;

      for (let r = 0; r < count; r += 1) {
        for (let c = 0; c < count; c += 1) {
          if (qr.isDark(r, c)) {
            ctx.fillRect(
              Math.floor(x + c * cellSize),
              Math.floor(y + r * cellSize),
              Math.ceil(cellSize),
              Math.ceil(cellSize)
            );
          }
        }
      }
    } catch (err) {
      ctx.fillStyle = COLORS.secondary;
      ctx.font = '700 18px "Courier Prime", monospace';
      ctx.fillText('SCAN IN STORE', x + 20, y + size / 2);
    }
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const chars = Array.from(text);
    let line = '';
    let curY = y;

    for (let i = 0; i < chars.length; i += 1) {
      const testLine = line + chars[i];
      if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
        ctx.fillText(line, x, curY);
        line = chars[i];
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
    }
  }

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      const img = new Image();
      img.onload = function () {
        resolve(img);
      };
      img.onerror = reject;
      img.src = src;
    });
  }

  return {
    generate: generate
  };
})();

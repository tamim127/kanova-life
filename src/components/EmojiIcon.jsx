import React, { useState, useEffect } from 'react';

const TWEMOJI_SVG_BASE = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg';

function getFlagTwemojiUrl(value) {
  if (!value || typeof value !== 'string') return null;
  const chars = Array.from(value.trim());
  if (chars.length !== 2) return null;
  const cp1 = chars[0].codePointAt(0);
  const cp2 = chars[1].codePointAt(0);
  if (
    cp1 >= 0x1f1e6 && cp1 <= 0x1f1ff &&
    cp2 >= 0x1f1e6 && cp2 <= 0x1f1ff
  ) {
    return `${TWEMOJI_SVG_BASE}/${cp1.toString(16)}-${cp2.toString(16)}.svg`;
  }
  return null;
}

export function stripLeadingBadgeIcon(badgeText, icon) {
  let clean = String(badgeText ?? '').trim();
  const ic = String(icon ?? '').trim();
  if (ic) {
    const esc = ic.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    clean = clean.replace(new RegExp(`^(?:${esc}\\s*)+`), '');
  }
  clean = clean.replace(/^(?:🛡️\s*)+/, '').trim();
  return clean;
}

export default function EmojiIcon({ value, size = '1.15em', style = {} }) {
  const text = (value || '').trim();
  const flagUrl = getFlagTwemojiUrl(text);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [text]);

  if (!text) return null;

  if (flagUrl && !imgFailed) {
    return (
      <img
        src={flagUrl}
        alt={text}
        onError={() => setImgFailed(true)}
        style={{
          width: size,
          height: size,
          display: 'inline-block',
          verticalAlign: '-0.18em',
          objectFit: 'contain',
          ...style
        }}
      />
    );
  }

  return (
    <span
      style={{
        fontFamily: "'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
        lineHeight: 1,
        ...style
      }}
    >
      {text}
    </span>
  );
}

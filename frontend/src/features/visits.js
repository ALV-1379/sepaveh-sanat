let visitor;

function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  // randomUUID requires HTTPS, but getRandomValues also works over plain HTTP.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  return Array.from(
    bytes,
    (byte, index) =>
      ([4, 6, 8, 10].includes(index) ? '-' : '') +
      byte.toString(16).padStart(2, '0'),
  ).join('');
}

function sessionId() {
  try {
    const id = sessionStorage.getItem('visit-session');
    if (id) return id;
    const created = newId();
    sessionStorage.setItem('visit-session', created);
    return created;
  } catch {
    // When storage is blocked, reuse an in-memory ID until the next reload.
    return newId();
  }
}

export function trackVisit(path) {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  visitor ??= sessionId();
  const source = document.referrer && new URL(document.referrer).hostname;
  const referrer = source && source !== location.hostname ? source : undefined;
  fetch('/api/public/visits', {
    method: 'POST',
    keepalive: true,
    referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ visitor, events: [{ path, referrer }] }),
  }).catch(() => {});
}

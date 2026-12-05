const API_BASE = 'http://localhost:5000/api/nat';

export async function fetchRouterStatus() {
  const res = await fetch(`${API_BASE}/status`);
  if (!res.ok) throw new Error('Failed to fetch router status');
  return res.json();
}

export async function sendOutboundPacket(packetData) {
  const res = await fetch(`${API_BASE}/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(packetData)
  });
  return res.json();
}

export async function clearNatTable() {
  const res = await fetch(`${API_BASE}/clear`, { method: 'POST' });
  return res.json();
}

export async function triggerScenario(type) {
  const res = await fetch(`${API_BASE}/scenario/${type}`, { method: 'POST' });
  return res.json();
}

export async function sendInboundPacket(data) {
  const res = await fetch(`${API_BASE}/inbound`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}
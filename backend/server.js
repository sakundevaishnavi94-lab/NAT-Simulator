import express from 'express';
import cors from 'cors';
import { NatEngine } from './natEngine.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const router = new NatEngine();

// 1. Get Live Router State Snapshot
app.get('/api/nat/status', (req, res) => {
  res.json(router.getSnapshot());
});

// 2. Send Outbound Packet from a Device
app.post('/api/nat/send', (req, res) => {
  const { deviceName, srcIp, srcPort, dstIp, dstPort, protocol, payload } = req.body;
  if (!srcIp || !srcPort || !dstIp || !dstPort) {
    return res.status(400).json({ error: 'Missing packet headers (srcIp, srcPort, dstIp, dstPort required)' });
  }

  const result = router.processOutboundPacket({
    deviceName: deviceName || 'Host',
    srcIp,
    srcPort: parseInt(srcPort, 10),
    dstIp,
    dstPort: parseInt(dstPort, 10),
    protocol: protocol || 'TCP',
    payload: payload || 'GET /index.html HTTP/1.1'
  });

  res.json(result);
});

// 3. Simulate Inbound Unsolicited Packet (Firewall Stealth Drop)
app.post('/api/nat/inbound', (req, res) => {
  const { srcIp, srcPort, dstPort, protocol } = req.body;
  const result = router.processInboundUnsolicited({
    srcIp: srcIp || '45.33.32.156',
    srcPort: parseInt(srcPort || 4444, 10),
    dstPort: parseInt(dstPort || 9999, 10),
    protocol: protocol || 'TCP'
  });
  res.json(result);
});

// 4. Scenarios: Port Collision and Exhaustion
app.post('/api/nat/scenario/collision', (req, res) => {
  const result = router.simulatePortCollision();
  res.json({
    message: 'Port Collision simulation executed',
    result,
    snapshot: router.getSnapshot()
  });
});

app.post('/api/nat/scenario/exhaustion', (req, res) => {
  const result = router.simulatePortExhaustion();
  res.json({
    message: 'Port Exhaustion simulation executed',
    result,
    snapshot: router.getSnapshot()
  });
});

// 5. Clear / Flush NAT Table
app.post('/api/nat/clear', (req, res) => {
  const result = router.clearTable();
  res.json({
    message: 'NAT Table successfully cleared',
    result,
    snapshot: router.getSnapshot()
  });
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🌐 NAT/PAT Simulator Backend listening on http://localhost:${PORT}`);
  console.log(`Router WAN: 203.0.113.5 | LAN: 192.168.1.1`);
  console.log(`Port Pool: 40001 - 40020 (PAT Overload)`);
  console.log(`====================================================`);
});
/**
 * NAT / PAT Simulation Engine
 * RFC 3022 - Traditional IP Network Address Translator (Traditional NAT)
 */

export class NatEngine {
  constructor() {
    this.wanIp = '203.0.113.5'; // Public Gateway WAN IP
    this.lanIp = '192.168.1.1';  // Internal Gateway LAN IP
    this.portRangeStart = 40001;
    this.portRangeEnd = 40020;   // 20 ports for clear visualization & exhaustion demo
    this.defaultTtl = 60;        // 60 seconds lease time

    this.table = [];             // Dynamic NAT/PAT Mapping Table
    this.syslogs = [];           // Cisco-style Syslog stream
    this.metrics = {
      totalPackets: 0,
      packetsTranslated: 0,
      droppedPackets: 0,
      portExhaustionEvents: 0
    };

    this.log('%SYS-5-CONFIG_I: NAT daemon started on router. Public IP: ' + this.wanIp);

    // Initial default entries for visualization
    this.seedInitialEntries();

    // Start background TTL countdown timer (runs every second)
    this.timer = setInterval(() => this.tickTtl(), 1000);
  }

  seedInitialEntries() {
    this.addOrUpdateMapping('Laptop', '192.168.1.10', 5000, '198.51.100.20', 80, 'TCP', 45);
    this.addOrUpdateMapping('Phone', '192.168.1.11', 5001, '198.51.100.20', 80, 'TCP', 30);
    this.addOrUpdateMapping('Tablet', '192.168.1.12', 5002, '198.51.100.20', 80, 'TCP', 15);
  }

  log(message) {
    const timestamp = new Date().toTimeString().split(' ')[0];
    const entry = `[${timestamp}] ${message}`;
    this.syslogs.unshift(entry);
    if (this.syslogs.length > 100) this.syslogs.pop();
  }

  tickTtl() {
    for (let i = this.table.length - 1; i >= 0; i--) {
      this.table[i].ttl -= 1;
      if (this.table[i].ttl <= 0) {
        const expired = this.table.splice(i, 1)[0];
        this.log(`%NAT-5-TIMEOUT: Session expired for ${expired.insideLocal.ip}:${expired.insideLocal.port} (Freed Port ${expired.insideGlobal.port})`);
      }
    }
  }

  getAllocatedPorts() {
    return this.table.map(entry => entry.insideGlobal.port);
  }

  getNextAvailablePort() {
    const allocated = new Set(this.getAllocatedPorts());
    for (let p = this.portRangeStart; p <= this.portRangeEnd; p++) {
      if (!allocated.has(p)) return p;
    }
    return null; // All ports in use (Exhaustion)
  }

  addOrUpdateMapping(deviceName, srcIp, srcPort, dstIp, dstPort, protocol, initialTtl = null) {
    const existing = this.table.find(
      entry => entry.insideLocal.ip === srcIp &&
               entry.insideLocal.port === srcPort &&
               entry.protocol === protocol
    );

    if (existing) {
      existing.ttl = initialTtl || this.defaultTtl;
      existing.packetCount += 1;
      existing.state = 'ESTABLISHED';
      return existing;
    }

    const assignedPort = this.getNextAvailablePort();
    if (!assignedPort) {
      this.metrics.portExhaustionEvents += 1;
      this.metrics.droppedPackets += 1;
      this.log(`%NAT-3-EXHAUSTION: Port pool exhausted (${this.portRangeStart}-${this.portRangeEnd})! Dropped packet from ${srcIp}:${srcPort}`);
      return null;
    }

    const newEntry = {
      id: 'nat_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      deviceName,
      insideLocal: { ip: srcIp, port: srcPort },
      insideGlobal: { ip: this.wanIp, port: assignedPort },
      outsideGlobal: { ip: dstIp, port: dstPort },
      protocol,
      state: 'ESTABLISHED',
      ttl: initialTtl || this.defaultTtl,
      packetCount: 1,
      createdAt: new Date().toISOString()
    };

    this.table.unshift(newEntry);
    this.log(`%NAT-6-CREATE: Outbound ${protocol} session ${srcIp}:${srcPort} -> ${this.wanIp}:${assignedPort} mapped to ${dstIp}:${dstPort}`);
    return newEntry;
  }

  processOutboundPacket({ deviceName, srcIp, srcPort, dstIp, dstPort, protocol = 'TCP', payload = 'GET /index.html HTTP/1.1' }) {
    this.metrics.totalPackets += 2; // Request + Response

    // Hop 1: Pre-NAT Header (LAN segment)
    const hop1 = {
      step: 1,
      location: 'LAN Interface (eth0)',
      description: `${deviceName} transmits packet onto private LAN`,
      headers: {
        sourceIp: srcIp,
        sourcePort: srcPort,
        destinationIp: dstIp,
        destinationPort: dstPort,
        protocol,
        type: 'Private LAN Packet',
        checksum: '0x' + (Math.floor(Math.random() * 60000) + 5000).toString(16),
        payload
      }
    };

    // Hop 2: PAT Translation on Gateway Router
    const mapping = this.addOrUpdateMapping(deviceName, srcIp, srcPort, dstIp, dstPort, protocol);
    if (!mapping) {
      return {
        success: false,
        error: 'PORT_EXHAUSTION',
        message: 'NAT Port Pool Exhausted! All public ports (40001-40020) are in use. Packet dropped.',
        hops: [hop1]
      };
    }

    this.metrics.packetsTranslated += 1;

    const hop2 = {
      step: 2,
      location: 'WAN Interface (wan0)',
      description: `NAT Gateway translates Source IP & Port to Public IP`,
      headers: {
        sourceIp: mapping.insideGlobal.ip,
        sourcePort: mapping.insideGlobal.port,
        destinationIp: dstIp,
        destinationPort: dstPort,
        protocol,
        type: 'Public Translated Packet',
        checksum: '0x' + (Math.floor(Math.random() * 60000) + 5000).toString(16),
        payload
      }
    };

    // Hop 3: External Server Response
    const hop3 = {
      step: 3,
      location: 'External Internet Server',
      description: `Server processes request and replies to ${mapping.insideGlobal.ip}:${mapping.insideGlobal.port}`,
      headers: {
        sourceIp: dstIp,
        sourcePort: dstPort,
        destinationIp: mapping.insideGlobal.ip,
        destinationPort: mapping.insideGlobal.port,
        protocol,
        type: 'Public Inbound Response',
        checksum: '0x' + (Math.floor(Math.random() * 60000) + 5000).toString(16),
        payload: 'HTTP/1.1 200 OK (Content-Type: text/html)'
      }
    };

    // Hop 4: Reverse NAT Translation to Destination Private Host
    const hop4 = {
      step: 4,
      location: 'LAN Gateway (eth0)',
      description: `Router performs reverse NAT lookup and delivers to ${deviceName}`,
      headers: {
        sourceIp: dstIp,
        sourcePort: dstPort,
        destinationIp: mapping.insideLocal.ip,
        destinationPort: mapping.insideLocal.port,
        protocol,
        type: 'Demultiplexed Private Packet',
        checksum: '0x' + (Math.floor(Math.random() * 60000) + 5000).toString(16),
        payload: 'HTTP/1.1 200 OK (Content-Type: text/html)'
      }
    };

    this.log(`%NAT-6-INBOUND_REPLY: Reverse translated ${mapping.insideGlobal.ip}:${mapping.insideGlobal.port} -> ${mapping.insideLocal.ip}:${mapping.insideLocal.port}`);

    return {
      success: true,
      mapping,
      hops: [hop1, hop2, hop3, hop4]
    };
  }

  processInboundUnsolicited({ srcIp, srcPort, dstPort, protocol = 'TCP' }) {
    this.metrics.totalPackets += 1;
    const mapping = this.table.find(entry => entry.insideGlobal.port === dstPort);

    if (mapping) {
      return {
        allowed: true,
        action: 'FORWARDED',
        target: `${mapping.insideLocal.ip}:${mapping.insideLocal.port}`,
        message: `Inbound packet matches active session for ${mapping.deviceName}`
      };
    } else {
      this.metrics.droppedPackets += 1;
      this.log(`%SEC-4-DROP: Unsolicited inbound ${protocol} packet from ${srcIp}:${srcPort} to port ${dstPort} dropped (No active NAT mapping)`);
      return {
        allowed: false,
        action: 'DROPPED',
        reason: 'TABLE_MISS',
        message: `Stealth Drop: No translation table entry for port ${dstPort}. Packet discarded by NAT firewall.`
      };
    }
  }

  simulatePortCollision() {
    const p1 = this.processOutboundPacket({
      deviceName: 'Laptop',
      srcIp: '192.168.1.10',
      srcPort: 5000,
      dstIp: '198.51.100.20',
      dstPort: 80,
      protocol: 'TCP'
    });

    const p2 = this.processOutboundPacket({
      deviceName: 'Phone',
      srcIp: '192.168.1.11',
      srcPort: 5000, // Same port collision!
      dstIp: '198.51.100.20',
      dstPort: 80,
      protocol: 'TCP'
    });

    return { p1, p2 };
  }

  simulatePortExhaustion() {
    const allocated = new Set(this.getAllocatedPorts());
    let deviceIndex = 1;
    for (let p = this.portRangeStart; p <= this.portRangeEnd; p++) {
      if (!allocated.has(p)) {
        this.table.push({
          id: 'mock_fill_' + p,
          deviceName: 'StressHost-' + deviceIndex++,
          insideLocal: { ip: `192.168.1.${100 + deviceIndex}`, port: 7000 + deviceIndex },
          insideGlobal: { ip: this.wanIp, port: p },
          outsideGlobal: { ip: '198.51.100.20', port: 80 },
          protocol: 'TCP',
          state: 'ESTABLISHED',
          ttl: 40,
          packetCount: 1,
          createdAt: new Date().toISOString()
        });
      }
    }

    this.log('%NAT-3-EXHAUSTION: Simulator filled 100% of port pool (20/20 ports active)');

    return this.processOutboundPacket({
      deviceName: 'Laptop',
      srcIp: '192.168.1.10',
      srcPort: 9999,
      dstIp: '198.51.100.20',
      dstPort: 80
    });
  }

  clearTable() {
    const count = this.table.length;
    this.table = [];
    this.log(`%NAT-5-CLEAR: Flushed ${count} entries from translation table.`);
    return { flushed: count };
  }

  getSnapshot() {
    const allocatedPorts = this.getAllocatedPorts();
    const portGrid = [];
    for (let p = this.portRangeStart; p <= this.portRangeEnd; p++) {
      const match = this.table.find(e => e.insideGlobal.port === p);
      portGrid.push({
        port: p,
        status: match ? 'ALLOCATED' : 'FREE',
        deviceName: match ? match.deviceName : null,
        localSocket: match ? `${match.insideLocal.ip}:${match.insideLocal.port}` : null,
        ttl: match ? match.ttl : 0
      });
    }

    const uniquePrivateHosts = new Set(this.table.map(e => e.insideLocal.ip)).size;
    const ipv4Saved = Math.max(0, uniquePrivateHosts - 1);

    return {
      gateway: {
        wanIp: this.wanIp,
        lanIp: this.lanIp,
        mode: 'PAT (NAT Overload)',
        poolStart: this.portRangeStart,
        poolEnd: this.portRangeEnd,
        totalPorts: this.portRangeEnd - this.portRangeStart + 1,
        allocatedCount: allocatedPorts.length
      },
      table: this.table,
      portGrid,
      syslogs: this.syslogs.slice(0, 30),
      metrics: {
        ...this.metrics,
        activeSessions: this.table.length,
        ipv4AddressesSaved: ipv4Saved,
        poolUtilizationPct: Math.round((allocatedPorts.length / (this.portRangeEnd - this.portRangeStart + 1)) * 100)
      }
    };
  }
}
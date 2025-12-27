const WebSocket = require('ws');
const { generateMockRides } = require('./utils/mockData');

let wss;

const initWebSocket = (server) => {
  wss = new WebSocket.Server({ server });

  wss.on('connection', (ws) => {
    console.log('🔌 New WebSocket client connected');

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        
        if (data.type === 'SUBSCRIBE_RIDES') {
          const { pickup, destination } = data;
          
          // Send initial rides
          const rides = generateMockRides(pickup, destination);
          ws.send(JSON.stringify({
            type: 'RIDES_UPDATE',
            data: rides,
            timestamp: Date.now()
          }));

          // Simulate real-time price updates every 10 seconds
          const interval = setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
              const updatedRides = generateMockRides(pickup, destination);
              ws.send(JSON.stringify({
                type: 'RIDES_UPDATE',
                data: updatedRides,
                timestamp: Date.now()
              }));
            } else {
              clearInterval(interval);
            }
          }, 10000);

          // Store interval ID to clear on disconnect
          ws.priceUpdateInterval = interval;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      console.log('🔌 Client disconnected');
      if (ws.priceUpdateInterval) {
        clearInterval(ws.priceUpdateInterval);
      }
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  console.log('✅ WebSocket server initialized');
  return wss;
};

const broadcastPriceUpdate = (pickup, destination) => {
  if (wss) {
    const rides = generateMockRides(pickup, destination);
    
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({
          type: 'PRICE_UPDATE',
          data: rides,
          timestamp: Date.now()
        }));
      }
    });
  }
};

module.exports = { initWebSocket, broadcastPriceUpdate };
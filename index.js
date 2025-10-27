const bedrock = require('bedrock-protocol');
const express = require('express');

// Configurações do servidor
const CONFIG = {
  HOST: 'seu-servidor.aternos.me', // Substitua pelo seu servidor
  PORT: 19132, // Porta padrão Bedrock
  USERNAME: 'AternosBot24_7',
  VERSION: '1.21.144', // Versão Bedrock
  RECONNECT_DELAY: 30000, // 30 segundos
  KEEP_ALIVE_INTERVAL: 60000 // 1 minuto
};

// Servidor web para manter o Replit ativo
const app = express();
const PORT_WEB = 3000;

app.get('/', (req, res) => {
  res.send(`
    <html>
      <head><title>Aternos Bot 24/7</title></head>
      <body style="font-family: Arial; padding: 20px; background: #1a1a1a; color: #fff;">
        <h1>🤖 Bot Aternos 24/7 Ativo</h1>
        <p>Status: <span style="color: #00ff00;">✓ Online</span></p>
        <p>Servidor: ${CONFIG.HOST}</p>
        <p>Versão: Bedrock ${CONFIG.VERSION}</p>
        <p>Última atualização: ${new Date().toLocaleString('pt-BR')}</p>
      </body>
    </html>
  `);
});

app.listen(PORT_WEB, () => {
  console.log(`[WEB] Servidor web ativo na porta ${PORT_WEB}`);
});

// Bot do Minecraft
let client = null;
let reconnecting = false;

function connectBot() {
  if (reconnecting) return;
  
  console.log(`[BOT] Conectando ao servidor ${CONFIG.HOST}:${CONFIG.PORT}...`);
  
  try {
    client = bedrock.createClient({
      host: CONFIG.HOST,
      port: CONFIG.PORT,
      username: CONFIG.USERNAME,
      version: CONFIG.VERSION,
      offline: false
    });

    client.on('spawn', () => {
      console.log('[BOT] ✓ Conectado com sucesso ao servidor!');
      console.log(`[BOT] Mantendo servidor ativo...`);
      
      // Keep-alive: enviar packets periodicamente
      setInterval(() => {
        if (client && !client.disconnected) {
          try {
            client.queue('player_auth_input', {
              pitch: 0,
              yaw: 0,
              position: { x: 0, y: 0, z: 0 },
              move_vector: { x: 0, y: 0 },
              head_yaw: 0,
              input_data: 0,
              input_mode: 1,
              play_mode: 0,
              interaction_model: 0,
              gaze_direction: { x: 0, y: 0, z: 0 },
              tick: BigInt(0),
              delta: { x: 0, y: 0, z: 0 },
              item_use_transaction: null,
              item_stack_request: null,
              block_actions: [],
              analog_move_vector: { x: 0, y: 0 }
            });
          } catch (err) {
            console.log('[BOT] Erro ao enviar keep-alive:', err.message);
          }
        }
      }, CONFIG.KEEP_ALIVE_INTERVAL);
    });

    client.on('text', (packet) => {
      console.log(`[CHAT] ${packet.message}`);
    });

    client.on('disconnect', (packet) => {
      console.log('[BOT] ✗ Desconectado do servidor');
      console.log(`[BOT] Motivo: ${packet.message || 'Desconhecido'}`);
      scheduleReconnect();
    });

    client.on('error', (err) => {
      console.error('[BOT] ✗ Erro:', err.message);
      if (client) {
        client.close();
      }
      scheduleReconnect();
    });

    client.on('kick', (reason) => {
      console.log('[BOT] ✗ Kickado do servidor');
      console.log(`[BOT] Motivo: ${reason.message || 'Desconhecido'}`);
      scheduleReconnect();
    });

  } catch (err) {
    console.error('[BOT] ✗ Erro ao criar cliente:', err.message);
    scheduleReconnect();
  }
}

function scheduleReconnect() {
  if (reconnecting) return;
  
  reconnecting = true;
  console.log(`[BOT] Reconectando em ${CONFIG.RECONNECT_DELAY / 1000} segundos...`);
  
  setTimeout(() => {
    reconnecting = false;
    connectBot();
  }, CONFIG.RECONNECT_DELAY);
}

// Iniciar bot
console.log('='.repeat(50));
console.log('🤖 BOT ATERNOS 24/7 - BEDROCK 1.21.144');
console.log('='.repeat(50));
connectBot();

// Manter processo ativo
process.on('SIGINT', () => {
  console.log('[BOT] Encerrando bot...');
  if (client) {
    client.close();
  }
  process.exit();
});
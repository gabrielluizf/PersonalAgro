import { startServer } from './src/server.js';
import { connectToWhatsApp } from './src/services/whatsapp.js';

process.on('uncaughtException', (err) => console.error('Erro Crítico:', err));
process.on('unhandledRejection', (err) => console.error('Rejeição não tratada:', err));

console.log('Iniciando o Personal Agro...');
startServer();
connectToWhatsApp();

#!/usr/bin/env node

/**
 * Script de prueba para el servicio de email
 * Uso: node test-email.js
 */

require('dotenv').config({ path: './.env' });
const { sendRewardEmail } = require('./services/emailService');
const path = require('path');

// Verificar si la API key se cargó correctamente
if (!process.env.RESEND_API_KEY) {
  console.error('❌ Error: No se pudo cargar RESEND_API_KEY desde el archivo .env');
  console.log('💡 Solución: Asegúrate de que el archivo .env esté en la carpeta server/');
  console.log('💡 Y que contenga: RESEND_API_KEY=tu_api_key_aqui');
  process.exit(1);
}

async function testEmailService() {
  console.log('🧪 Iniciando prueba del servicio de email...\n');
  
  // Debug: Mostrar información sobre el archivo .env
  console.log('📁 Directorio actual:', process.cwd());
  console.log('📁 Ruta del archivo .env:', path.join(process.cwd(), '.env'));
  console.log('🔍 Variables de entorno cargadas:');
  console.log('  - RESEND_API_KEY:', process.env.RESEND_API_KEY ? '✅ Configurada' : '❌ No encontrada');
  console.log('  - NODE_ENV:', process.env.NODE_ENV || 'No definida');
  console.log('');
  
  // Verificar variables de entorno
  if (!process.env.RESEND_API_KEY) {
    console.error('❌ Error: Variable de entorno RESEND_API_KEY no configurada');
    console.log('📝 Por favor, configura RESEND_API_KEY en tu archivo .env');
    console.log('📖 Obtén tu API key en: https://resend.com/api-keys');
    console.log('💡 Asegúrate de que el archivo .env esté en la carpeta server/');
    process.exit(1);
  }
  
  console.log(`📧 Enviando email de prueba usando Resend...`);
  console.log('⏳ Esperando respuesta...\n');
  
  try {
    // Email de prueba - cambia por tu email real
    const testEmail = 'recompensausbmed@gmail.com'; // Email registrado en Resend
    
    const result = await sendRewardEmail(
      testEmail, // Email de destino para la prueba
      'Juan', // Nombre de prueba
      'USB12345', // Código de prueba
      'Inscripción Gratuita', // Recompensa de prueba
      100 // 100% de descuento
    );
    
    if (result.success) {
      console.log('✅ ¡Email enviado exitosamente!');
      console.log(`📨 Message ID: ${result.messageId}`);
      console.log('\n📋 Verifica tu bandeja de entrada (y spam) para ver el email de prueba');
    } else {
      console.error('❌ Error enviando email:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Error inesperado:', error.message);
  }
}

// Ejecutar prueba
testEmailService();

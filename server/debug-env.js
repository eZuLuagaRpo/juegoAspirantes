const fs = require('fs');
const path = require('path');

console.log('🔍 Debug del archivo .env\n');

// Verificar si el archivo existe
const envPath = path.join(__dirname, '.env');
console.log('📁 Ruta del archivo:', envPath);
console.log('📁 ¿Existe el archivo?', fs.existsSync(envPath));

if (fs.existsSync(envPath)) {
  // Leer el archivo
  const content = fs.readFileSync(envPath, 'utf8');
  console.log('\n📄 Contenido del archivo:');
  console.log('---');
  console.log(content);
  console.log('---');
  
  // Buscar la línea con RESEND_API_KEY
  const lines = content.split('\n');
  console.log('\n🔍 Líneas del archivo:');
  lines.forEach((line, index) => {
    console.log(`${index + 1}: "${line}"`);
  });
  
  // Buscar específicamente RESEND_API_KEY
  const resendLine = lines.find(line => line.includes('RESEND_API_KEY'));
  console.log('\n🎯 Línea con RESEND_API_KEY:', resendLine);
  
  if (resendLine) {
    const parts = resendLine.split('=');
    console.log('📝 Partes de la línea:', parts);
    if (parts.length > 1) {
      console.log('🔑 API Key encontrada:', parts[1].trim());
    }
  }
}

// Probar dotenv
console.log('\n🧪 Probando dotenv...');
require('dotenv').config({ path: envPath });
console.log('RESEND_API_KEY desde process.env:', process.env.RESEND_API_KEY);
console.log('¿Está definida?', !!process.env.RESEND_API_KEY);

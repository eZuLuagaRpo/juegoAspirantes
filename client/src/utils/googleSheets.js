// Función para enviar datos al formulario de Google Sheets
export const submitToGoogleSheets = async (userData, rewardData, completionCode) => {
  const formUrl = 'https://docs.google.com/forms/d/e/1FAIpQLSdQOF_HVcfUCvp4aZ5MjP-Q_FOsZgsumsxhu3hDJccbiaWTFg/formResponse';
  
  // Mapeo de campos del formulario
  const formData = new FormData();
  formData.append('entry.146369297', userData.studentId); // documento de identidad
  formData.append('entry.1974491796', userData.firstName); // nombres
  formData.append('entry.2099371572', userData.lastName); // apellidos
  formData.append('entry.1032330105', userData.email); // correo
  formData.append('entry.471605411', userData.phone); // celular
  formData.append('entry.725824376', rewardData.title); // recompensa
  formData.append('entry.492956207', completionCode); // codigo recompensa

  try {
    const response = await fetch(formUrl, {
      method: 'POST',
      mode: 'no-cors', // Necesario para formularios de Google
      body: formData
    });

    // Con no-cors no podemos verificar el status, pero si no hay error significa que se envió
    console.log('Datos enviados a Google Sheets exitosamente');
    return { success: true };
  } catch (error) {
    console.error('Error enviando datos a Google Sheets:', error);
    return { success: false, error: error.message };
  }
};

// Función para generar un código único de recompensa en formato USBXXXXX
export const generateCompletionCode = (userId, timestamp) => {
  // Generar 5 números aleatorios
  const randomNumbers = Math.floor(10000 + Math.random() * 90000);
  
  return `USB${randomNumbers}`;
};

// Función para obtener información de la recompensa basada en estrellas
export const getRewardInfo = (totalStars) => {
  const rewardTiers = [
    { stars: 10, discount: 100, title: "Inscripción Gratuita" },
    { stars: 20, discount: 3, title: "3% de Descuento" },
    { stars: 30, discount: 5, title: "5% de Descuento" },
    { stars: 40, discount: 8, title: "8% de Descuento" }
  ];

  // Encontrar la recompensa más alta que el usuario ha desbloqueado
  const unlockedRewards = rewardTiers.filter(tier => totalStars >= tier.stars);
  const highestReward = unlockedRewards.sort((a, b) => b.stars - a.stars)[0];
  
  return highestReward || rewardTiers[0];
};

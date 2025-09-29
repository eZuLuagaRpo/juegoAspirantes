import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useGame } from '../contexts/GameContext';
import { submitToGoogleSheets, generateCompletionCode, getRewardInfo } from '../utils/googleSheets';
import toast from 'react-hot-toast';

export const useGameCompletion = () => {
  const { user, logout } = useAuth();
  const { userProgress, levels } = useGame();
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [completionCode, setCompletionCode] = useState('');
  const [rewardData, setRewardData] = useState(null);
  const [isClaiming, setIsClaiming] = useState(false);

  // Verificar si el usuario ha completado todos los niveles
  const checkGameCompletion = () => {
    if (!userProgress || !levels || levels.length === 0) return false;
    
    const completedLevels = userProgress.completedLevels || [];
    const totalLevels = levels.length;
    
    return completedLevels.length === totalLevels;
  };

  // Mostrar modal de recompensa cuando se complete el juego
  const handleGameCompletion = () => {
    if (!user || !userProgress) return;

    // Obtener información de la recompensa
    const reward = getRewardInfo(userProgress.totalStars);
    setRewardData(reward);

    // Mostrar modal de recompensa
    setShowRewardModal(true);
  };

  // Reclamar recompensa y generar código
  const handleClaimFinalReward = async () => {
    if (!user || !userProgress || !rewardData) return;

    try {
      setIsClaiming(true);
      
      // Generar código único
      const timestamp = Date.now();
      const code = generateCompletionCode(user.id, timestamp);
      setCompletionCode(code);

      // Preparar datos del usuario
      const userData = {
        studentId: user.studentId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone
      };

      // Enviar datos a Google Sheets
      const result = await submitToGoogleSheets(userData, rewardData, code);
      
      if (result.success) {
        console.log('Datos enviados a Google Sheets exitosamente');
        toast.success('¡Código generado y datos registrados exitosamente!');
      } else {
        console.error('Error enviando datos:', result.error);
        toast.error('Error registrando datos, pero tu código sigue siendo válido');
      }

      // Cerrar modal de recompensa y mostrar modal de código
      setShowRewardModal(false);
      setShowCodeModal(true);

    } catch (error) {
      console.error('Error reclamando recompensa:', error);
      toast.error('Error generando código de recompensa');
    } finally {
      setIsClaiming(false);
    }
  };

  // Verificar automáticamente si el juego está completo
  useEffect(() => {
    if (checkGameCompletion() && !showRewardModal && !showCodeModal && !isClaiming) {
      // Pequeño delay para asegurar que el estado se haya actualizado
      setTimeout(() => {
        handleGameCompletion();
      }, 1000);
    }
  }, [userProgress, levels, showRewardModal, showCodeModal, isClaiming]);

  const closeRewardModal = () => {
    setShowRewardModal(false);
  };

  const closeCodeModal = () => {
    setShowCodeModal(false);
  };

  const handleLogout = () => {
    logout();
  };

  return {
    showRewardModal,
    showCodeModal,
    completionCode,
    rewardData,
    isClaiming,
    closeRewardModal,
    closeCodeModal,
    handleClaimFinalReward,
    handleLogout,
    checkGameCompletion,
    handleGameCompletion
  };
};

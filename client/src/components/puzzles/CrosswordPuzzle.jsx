import React, { useState, useEffect, useCallback, useImperativeHandle, forwardRef } from 'react';
import { toast } from 'react-hot-toast';
import GameSidebar from '../GameSidebar';
import ProgressBar from '../ProgressBar';

const CrosswordPuzzle = forwardRef(({ onComplete, onHintUsed, onError }, ref) => {
  const [crossword, setCrossword] = useState([]);
  const [clues, setClues] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [selectedCell, setSelectedCell] = useState(null);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [hintCount, setHintCount] = useState(0);
  const [errors, setErrors] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentDirection, setCurrentDirection] = useState('across'); // 'across' o 'down'
  const [currentClue, setCurrentClue] = useState(null);
  const [writingMode, setWritingMode] = useState(false); // Modo de escritura activo
  const [completedWords, setCompletedWords] = useState(new Set()); // Palabras completadas y bloqueadas

  // Banco de contenido académico
  const academicContent = {
    facultades: [
      { word: 'ARQUITECTURA', definition: 'Facultad que estudia el diseño y construcción de edificios', category: 'Facultades', curiosity: 'La arquitectura es considerada el arte de construir espacios habitables' },
      { word: 'INGENIERIA', definition: 'Facultad que forma profesionales en ciencias aplicadas', category: 'Facultades', curiosity: '¿Sabías que Ingeniería viene del latín "ingenium" (ingenio)?' },
      { word: 'CIENCIAS', definition: 'Facultad que estudia las ciencias naturales y exactas', category: 'Facultades', curiosity: 'Las ciencias naturales se basan en la observación y experimentación' }
    ],
    profesiones: [
      { word: 'INGENIERO', definition: 'Profesional que aplica conocimientos científicos y técnicos', category: 'Profesiones', curiosity: 'Los ingenieros son los creadores de la infraestructura moderna' },
      { word: 'PROGRAMACION', definition: 'Profesión que desarrolla software y aplicaciones', category: 'Profesiones', curiosity: 'La programación es considerada el lenguaje del futuro' }
    ],
    asignaturas: [
      { word: 'CALCULO', definition: 'Matemática avanzada con derivadas e integrales', category: 'Asignaturas', curiosity: 'El cálculo fue inventado independientemente por Newton y Leibniz' },
      { word: 'FISICA', definition: 'Ciencia que estudia la materia y energía', category: 'Asignaturas', curiosity: 'La física estudia desde partículas subatómicas hasta galaxias' },
      { word: 'PSICOLOGIA', definition: 'Ciencia que estudia el comportamiento y la mente humana', category: 'Asignaturas', curiosity: 'La psicología moderna comenzó con Wilhelm Wundt en 1879' }
    ],
    conceptos: [
      { word: 'SEMESTRE', definition: 'Período académico de seis meses', category: 'Conceptos Académicos', curiosity: 'El sistema semestral se originó en las universidades alemanas del siglo XIX' }
    ]
  };

  // Generar crucigrama académico
  const generateCrossword = useCallback(() => {
    // Combinar todas las palabras
    const allWords = [
      ...academicContent.facultades,
      ...academicContent.profesiones,
      ...academicContent.asignaturas,
      ...academicContent.conceptos
    ];

     // Crear una grilla de 24x14 para acomodar todas las palabras
     const rows = 14;
     const cols = 24;
    const grid = Array(rows).fill().map(() => Array(cols).fill(''));
    const placedWords = [];
    const clues = [];

     // Palabras predefinidas con cruces correctos según la imagen
     const predefinedWords = [
       // Palabras horizontales (across)
       { word: 'SEMESTRE', row: 1, col: 1, direction: 'across' },     // S-E-M-E-S-T-R-E (R final cruza con R inicial de ARQUITECTURA)
       { word: 'INGENIERIA', row: 4, col: 2, direction: 'across' },   // I-N-G-E-N-I-E-R-I-A (segunda I cruza con I de ARQUITECTURA)
       { word: 'CIENCIAS', row: 6, col: 15, direction: 'across' },    // C-I-E-N-C-I-A-S
       { word: 'CALCULO', row: 7, col: 4, direction: 'across' },      // C-A-L-C-U-L-O (segunda C cruza con C de ARQUITECTURA)
       { word: 'PROGRAMACION', row: 10, col: 6, direction: 'across' }, // P-R-O-G-R-A-M-A-C-I-O-N (primera R cruza con R final de ARQUITECTURA)
       
       // Palabras verticales (down)
       { word: 'ARQUITECTURA', row: 0, col: 7, direction: 'down' },   // A-R-Q-U-I-T-E-C-T-U-R-A
       { word: 'FISICA', row: 3, col: 2, direction: 'down' },         // F-I-S-I-C-A
       { word: 'PSICOLOGIA', row: 4, col: 16, direction: 'down' },    // P-S-I-C-O-L-O-G-I-A
       { word: 'INGENIERO', row: 1, col: 20, direction: 'down' }      // I-N-G-E-N-I-E-R-O
     ];

    // Colocar palabras predefinidas
    predefinedWords.forEach(({ word, row, col, direction }) => {
      const wordData = allWords.find(w => w.word === word);
      if (wordData) {
         // Colocar la palabra en la grilla
         for (let i = 0; i < word.length; i++) {
           const r = direction === 'across' ? row : row + i;
           const c = direction === 'across' ? col + i : col;
           if (r < rows && c < cols) {
             grid[r][c] = word[i];
           }
         }

        // Crear pista
        const clueNumber = clues.length + 1;
        clues.push({
          number: clueNumber,
          word: word,
          definition: wordData.definition,
          category: wordData.category,
          curiosity: wordData.curiosity,
          direction: direction,
          row: row,
          col: col,
          length: word.length
        });

        placedWords.push({
          word: word,
          row: row,
          col: col,
          direction: direction,
          length: word.length
        });
      }
    });

    setCrossword(grid);
    setClues(clues);
    setUserAnswers({});
    setGameCompleted(false);
    setHintCount(0);
    setErrors(0);
    setStartTime(Date.now());
  }, []);

  // Inicializar el juego
  useEffect(() => {
    if (isInitialized) return;
    
    generateCrossword();
    setIsInitialized(true);
  }, [generateCrossword, isInitialized]);

  // Scroll automático al cargar el puzzle
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, []);

  // Agregar event listener para el teclado
  useEffect(() => {
    document.addEventListener('keydown', handleKeyPress);
    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [selectedCell, currentDirection]);

  // Manejar clic en celda
  const handleCellClick = (row, col) => {
    if (gameCompleted) return;
    
    // Verificar si la celda es parte de una palabra
    const cellClue = findClueForCell(row, col);
    if (cellClue) {
      // Verificar si la palabra ya está completada y bloqueada
      const clueKey = `${cellClue.number}-${cellClue.direction}`;
      if (completedWords.has(clueKey)) {
        toast('Esta palabra ya está completada y bloqueada', {
          duration: 2000,
          icon: '🔒',
          style: {
            background: '#6B7280',
            color: '#fff',
          },
        });
        return;
      }
      
      setSelectedCell({ row, col });
      setCurrentClue(cellClue);
      setCurrentDirection(cellClue.direction);
      setWritingMode(true); // Activar modo de escritura
    }
  };

  // Encontrar la pista para una celda específica
  const findClueForCell = (row, col) => {
    return clues.find(clue => {
      if (clue.direction === 'across') {
        return clue.row === row && col >= clue.col && col < clue.col + clue.length;
      } else {
        return clue.col === col && row >= clue.row && row < clue.row + clue.length;
      }
    });
  };

  // Manejar entrada de letra
  const handleLetterInput = (letter) => {
    if (!selectedCell || gameCompleted || !currentClue) return;
    
    // Verificar si la palabra actual ya está completada y bloqueada
    const clueKey = `${currentClue.number}-${currentClue.direction}`;
    if (completedWords.has(clueKey)) {
      toast('Esta palabra ya está completada y bloqueada', {
        duration: 2000,
        icon: '🔒',
        style: {
          background: '#6B7280',
          color: '#fff',
        },
      });
      return;
    }
    
    const { row, col } = selectedCell;
    // USAR LA PISTA ACTUAL en lugar de buscar una nueva
    const clue = currentClue;
    const currentAnswer = userAnswers[clueKey] || '';
    const letterIndex = clue.direction === 'across' ? col - clue.col : row - clue.row;
    
    if (letterIndex >= 0 && letterIndex < clue.length) {
      const newAnswer = currentAnswer.split('');
      newAnswer[letterIndex] = letter.toUpperCase();
      const updatedAnswer = newAnswer.join('');
      
      setUserAnswers(prev => ({
        ...prev,
        [clueKey]: updatedAnswer
      }));

      // Verificar si la palabra está completa y es correcta
      if (updatedAnswer.length === clue.length) {
        if (updatedAnswer === clue.word) {
          // Palabra correcta - BLOQUEARLA
          const clueKey = `${clue.number}-${clue.direction}`;
          setCompletedWords(prev => new Set([...prev, clueKey]));
          
          toast.success(`¡Correcto! "${clue.word}" - ${clue.definition}`, {
            duration: 3000,
            icon: '🌟'
          });
          
          // Mostrar curiosidad
          setTimeout(() => {
            toast(clue.curiosity, {
              duration: 4000,
              icon: '💡',
              style: {
                background: '#3B82F6',
                color: '#fff',
              },
            });
          }, 1000);
          
          // Deseleccionar la palabra completada
          setTimeout(() => {
            setSelectedCell(null);
            setCurrentClue(null);
            setWritingMode(false);
            checkGameCompletion();
          }, 100);
        } else {
          // Palabra incorrecta
          setErrors(prev => prev + 1);
          onError();
          toast.error('Palabra incorrecta. ¡Sigue intentando!', {
            duration: 2000
          });
        }
      }

      // Mover automáticamente SOLO dentro de la palabra actual
      moveToNextCellInCurrentWord(clue, letterIndex);
    }
  };

  // Mover a la siguiente celda SOLO dentro de la palabra actual
  const moveToNextCellInCurrentWord = (clue, currentIndex) => {
    const nextIndex = currentIndex + 1;
    if (nextIndex < clue.length) {
      // Mover a la siguiente celda dentro de la misma palabra
      const nextRow = clue.direction === 'across' ? clue.row : clue.row + nextIndex;
      const nextCol = clue.direction === 'across' ? clue.col + nextIndex : clue.col;
      setSelectedCell({ row: nextRow, col: nextCol });
      // NO cambiar currentClue ni currentDirection - mantener la palabra actual
    } else {
      // Al llegar al final, quedarse en la última celda
      const lastRow = clue.direction === 'across' ? clue.row : clue.row + clue.length - 1;
      const lastCol = clue.direction === 'across' ? clue.col + clue.length - 1 : clue.col;
      setSelectedCell({ row: lastRow, col: lastCol });
    }
  };

  // Mover a la siguiente celda (función original para compatibilidad)
  const moveToNextCell = (clue, currentIndex) => {
    moveToNextCellInCurrentWord(clue, currentIndex);
  };

  // Encontrar la siguiente pista
  const findNextClue = (currentClue) => {
    const currentIndex = clues.findIndex(c => c.number === currentClue.number);
    const nextIndex = (currentIndex + 1) % clues.length;
    return clues[nextIndex];
  };

  // Manejar entrada de teclado
  const handleKeyPress = (event) => {
    if (gameCompleted) return;
    
    const key = event.key.toUpperCase();
    
    // Prevenir comportamiento por defecto del navegador
    event.preventDefault();
    
    // Letras del alfabeto
    if (key >= 'A' && key <= 'Z') {
      handleLetterInput(key);
    }
    // Tecla Delete o Backspace para limpiar
    else if (key === 'DELETE' || key === 'BACKSPACE') {
      if (selectedCell) {
        const { row, col } = selectedCell;
        const clue = findClueForCell(row, col);
        if (clue) {
          const clueKey = `${clue.number}-${clue.direction}`;
          const currentAnswer = userAnswers[clueKey] || '';
          const letterIndex = clue.direction === 'across' ? col - clue.col : row - clue.row;
          
          if (letterIndex >= 0 && letterIndex < currentAnswer.length) {
            const newAnswer = currentAnswer.split('');
            newAnswer[letterIndex] = '';
            const updatedAnswer = newAnswer.join('');
            
            setUserAnswers(prev => ({
              ...prev,
              [clueKey]: updatedAnswer
            }));
          }
        }
      }
    }
    // Teclas de flecha para navegar
    else if (key === 'ARROWUP' || key === 'ARROWDOWN' || key === 'ARROWLEFT' || key === 'ARROWRIGHT') {
      navigateWithArrows(key);
    }
  };

  // Navegar con flechas
  const navigateWithArrows = (direction) => {
    if (!selectedCell || !currentClue || !writingMode) return;
    
    const { row, col } = selectedCell;
    let newRow = row;
    let newCol = col;
    
    // Navegar dentro de la palabra actual manteniendo la dirección
    if (currentClue.direction === 'across') {
      switch (direction) {
        case 'ARROWLEFT':
          newCol = Math.max(currentClue.col, col - 1);
          break;
        case 'ARROWRIGHT':
          newCol = Math.min(currentClue.col + currentClue.length - 1, col + 1);
          break;
        case 'ARROWUP':
        case 'ARROWDOWN':
          // No cambiar de celda en dirección vertical para palabras horizontales
          return;
      }
    } else {
      switch (direction) {
        case 'ARROWUP':
          newRow = Math.max(currentClue.row, row - 1);
          break;
        case 'ARROWDOWN':
          newRow = Math.min(currentClue.row + currentClue.length - 1, row + 1);
          break;
        case 'ARROWLEFT':
        case 'ARROWRIGHT':
          // No cambiar de celda en dirección horizontal para palabras verticales
          return;
      }
    }
    
    // Verificar que la nueva posición esté dentro de la palabra actual
    // Usar la pista actual en lugar de buscar una nueva
    if (currentClue.direction === 'across') {
      if (newCol >= currentClue.col && newCol < currentClue.col + currentClue.length) {
        setSelectedCell({ row: newRow, col: newCol });
      }
    } else {
      if (newRow >= currentClue.row && newRow < currentClue.row + currentClue.length) {
        setSelectedCell({ row: newRow, col: newCol });
      }
    }
  };

  // Verificar si el juego está completo
  const checkGameCompletion = () => {
    const totalClues = clues.length;
    const completedClues = Object.keys(userAnswers).length;
    
    if (completedClues === totalClues) {
      // Verificar que todas las respuestas sean correctas
      const allCorrect = Object.entries(userAnswers).every(([clueKey, answer]) => {
        const clue = clues.find(c => `${c.number}-${c.direction}` === clueKey);
        return clue && answer === clue.word;
      });
      
      if (allCorrect) {
        setGameCompleted(true);
        onComplete();
      }
    }
  };

  // Exponer funciones al componente padre
  useImperativeHandle(ref, () => ({
    useHint: () => {
      if (hintCount >= 3) {
        toast.error('Ya has usado todas las pistas disponibles', {
          duration: 2000,
          icon: '⚠️'
        });
        return;
      }

      // Encontrar una pista sin completar
      const incompleteClues = clues.filter(clue => {
        const clueKey = `${clue.number}-${clue.direction}`;
        const userAnswer = userAnswers[clueKey] || '';
        return userAnswer !== clue.word;
      });

      if (incompleteClues.length === 0) {
        toast('Todas las palabras ya han sido completadas', {
          duration: 2000,
          icon: 'ℹ️',
          style: {
            background: '#3B82F6',
            color: '#fff',
          },
        });
        return;
      }

      const randomClue = incompleteClues[Math.floor(Math.random() * incompleteClues.length)];
      const clueKey = `${randomClue.number}-${randomClue.direction}`;
      
      // Revelar la palabra completa
      setUserAnswers(prev => ({
        ...prev,
        [clueKey]: randomClue.word
      }));
      
      setHintCount(prev => prev + 1);
      onHintUsed();
      
      toast.success(`Pista aplicada: "${randomClue.word}" ha sido revelada`, {
        duration: 3000,
        icon: '💡'
      });
      
      // Verificar si el juego está completo
      setTimeout(() => {
        checkGameCompletion();
      }, 100);
    }
  }), [clues, userAnswers, hintCount, onHintUsed]);

  // Calcular progreso
  const completedClues = Object.keys(userAnswers).length;
  const totalClues = clues.length;
  const progress = totalClues > 0 ? Math.round((completedClues / totalClues) * 100) : 0;

  // Configuración de las columnas laterales
  const leftSidebarConfig = {
    type: 'left',
    title: 'Base Facultades (Entrevistas)',
    subtitle: 'Crucigrama Académico Interactivo',
    sections: [
      {
        title: '🎯 ¡El lugar donde comienza tu camino académico!',
        type: 'text',
        content: 'Somos las encargadas de guiarte hacia el programa adecuado para ti, de acuerdo con tus intereses y habilidades. En las entrevistas, te asesoramos sobre los requisitos y te ayudamos a tomar decisiones clave para tu carrera. ¡Es el primer paso para formar parte de una comunidad académica única!'
      },
      {
        title: '🏛️ ¿Qué hacemos en Facultades?',
        type: 'list',
        items: [
          'Entrevistas de orientación vocacional',
          'Asesoría sobre programas académicos',
          'Evaluación de intereses y habilidades',
          'Información sobre requisitos de ingreso',
          'Conocimiento de las diferentes carreras'
        ]
      },
      {
        title: '💡 Beneficios para ti',
        type: 'list',
        items: [
          'Orientación vocacional profesional',
          'Conocimiento profundo de carreras',
          'Decisión informada sobre tu futuro',
          'Conexión directa con facultades',
          'Preparación para el mundo laboral'
        ]
      },
      {
        title: '🎮 Objetivos del Juego',
        type: 'list',
        items: [
          'Conocer las facultades universitarias',
          'Identificar carreras y profesiones',
          'Aprender conceptos académicos',
          'Desarrollar vocabulario universitario'
        ]
      },
      {
        title: '📚 Categorías Temáticas',
        type: 'list',
        items: [
          'Facultades (Arquitectura, Ingeniería, Ciencias)',
          'Profesiones (Ingeniero, Programación)',
          'Asignaturas (Cálculo, Física, Psicología)',
          'Conceptos Académicos (Semestre)'
        ]
      }
    ]
  };

  const rightSidebarConfig = {
    type: 'right',
    title: 'Instrucciones del Crucigrama',
    subtitle: 'Crucigrama Académico 10x10',
    sections: [
      {
        title: '🎮 Cómo Jugar',
        type: 'instructions',
        instructions: [
          'Haz clic en una celda para comenzar a escribir una palabra',
          'Se mueve automáticamente dentro de la palabra seleccionada',
          'Completa todas las palabras para ganar',
          'Te recomendamos seguir el orden en que se completa el crucigrama',
          'Cada palabra correcta muestra una curiosidad académica'
        ]
      },
      {
        title: '📋 Pistas Disponibles',
        type: 'list',
        items: clues.map(clue => 
          `${clue.number} ${clue.direction === 'across' ? '→' : '↓'}: ${clue.definition} (${clue.category})`
        )
      },
      {
        title: '⭐ Sistema de Puntuación',
        type: 'list',
        items: [
          '5 estrellas: Completado sin pistas y en tiempo récord',
          '4 estrellas: Completado con 1 pista o poco tiempo extra',
          '3 estrellas: Completado con 2 pistas o tiempo moderado',
          '2 estrellas: Completado con 3 pistas o mucho tiempo',
          '1 estrella: Completado con muchas pistas y tiempo excesivo'
        ]
      }
    ],
    stats: [
      { label: 'Palabras Completadas', value: `${completedWords.size}/${totalClues}`, color: 'text-green-600' },
      { label: 'Palabras Bloqueadas', value: completedWords.size.toString(), color: 'text-green-800' },
      { label: 'Pistas Usadas', value: `${hintCount}/3`, color: 'text-yellow-600' },
      { label: 'Errores', value: errors.toString(), color: 'text-red-600' },
      { label: 'Pista Actual', value: currentClue ? `${currentClue.number} ${currentClue.direction === 'across' ? '→' : '↓'}` : 'Ninguna', color: 'text-blue-600' }
    ]
  };

  if (!isInitialized) {
    return (
      <div className="flex h-full w-full">
        <GameSidebar {...leftSidebarConfig} />
        <div className="flex-1 flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Generando Crucigrama Académico...</p>
          </div>
        </div>
        <GameSidebar {...rightSidebarConfig} />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full">
      {/* Panel izquierdo - Información de la base universitaria */}
      <GameSidebar {...leftSidebarConfig} />

      {/* Panel central - Juego */}
      <div className="flex-1 flex flex-col">
        {/* Contenido principal */}
        <div className="flex-1 p-4 sm:p-6">
          <div className="h-full flex flex-col">
            {/* Barra de progreso estándar */}
            <ProgressBar
              progress={progress}
              current={completedClues}
              total={totalClues}
              label="Progreso"
              unit="palabras"
              gradientColors="from-orange-500 to-red-600"
            />

            {/* Área de juego */}
              <div className="flex-1 flex items-start justify-center pt-4 mb-6">
                <div 
                  className="bg-white rounded-2xl shadow-lg p-3 sm:p-4"
                onClick={(e) => {
                  // Si se hace clic en el contenedor pero no en una celda, deseleccionar
                  if (e.target === e.currentTarget) {
                    setSelectedCell(null);
                    setCurrentClue(null);
                    setCurrentDirection('across');
                    setWritingMode(false);
                  }
                }}
              >
                {/* Crucigrama */}
                 <div className="grid gap-1 mb-6 bg-orange-200 p-2 rounded-lg border border-orange-300" style={{ gridTemplateColumns: 'repeat(24, 1fr)' }}>
                  {crossword.map((row, rowIndex) =>
                    row.map((cell, colIndex) => {
                      const isSelected = selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
                      const hasLetter = cell !== '';
                      const clue = findClueForCell(rowIndex, colIndex);
                      const clueKey = clue ? `${clue.number}-${clue.direction}` : null;
                      const userAnswer = clueKey ? userAnswers[clueKey] || '' : '';
                      const letterIndex = clue ? (clue.direction === 'across' ? colIndex - clue.col : rowIndex - clue.row) : -1;
                      const userLetter = userAnswer[letterIndex] || '';
                      const isCorrect = userLetter === cell && userLetter !== '';
                      const isBlocked = clueKey ? completedWords.has(clueKey) : false;
                      
                      return (
                         <div
                           key={`${rowIndex}-${colIndex}`}
                             className={`
                              w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 flex items-center justify-center text-xs font-bold relative
                             border
                             ${!hasLetter 
                               ? 'bg-orange-200 border-orange-200' 
                               : isBlocked
                                 ? 'bg-green-200 border-green-600 text-green-800 cursor-not-allowed'
                                 : isSelected 
                                   ? 'bg-blue-200 border-orange-600 cursor-pointer' 
                                   : isCorrect
                                     ? 'bg-green-100 border-orange-600 text-green-800 cursor-pointer'
                                     : userLetter
                                       ? 'bg-yellow-100 border-orange-600 text-yellow-800 cursor-pointer'
                                       : 'bg-white border-orange-600 hover:bg-orange-100 cursor-pointer'
                             }
                             ${(rowIndex + 1) % 3 === 0 ? 'border-b-2 border-b-orange-300' : ''}
                             ${(colIndex + 1) % 3 === 0 ? 'border-r-2 border-r-orange-300' : ''}
                           `}
                           onClick={(e) => {
                             e.stopPropagation(); // Evitar que se propague al contenedor
                             handleCellClick(rowIndex, colIndex);
                           }}
                         >
                           {/* Número de pista */}
                           {hasLetter && clue && clue.row === rowIndex && clue.col === colIndex && (
                              <div className="absolute top-0 left-0 text-xs font-bold text-gray-600 bg-white rounded-br-sm px-0.5 leading-none">
                               {clue.number}
                             </div>
                           )}
                           {/* Letra */}
                           {userLetter || ''}
                         </div>
                      );
                    })
                  )}
                </div>

                {/* Instrucciones de teclado */}
                <div className="text-center text-gray-600 text-sm">
                  <p>Usa las teclas del alfabeto para ingresar letras</p>
                  <p>Se mueve automáticamente dentro de la palabra seleccionada</p>
                  <p>Usa las flechas para navegación manual opcional</p>
                  {currentClue && writingMode && (
                    <p className="mt-2 text-blue-600 font-semibold">
                      Modo de escritura: {currentClue.number} {currentClue.direction === 'across' ? '→' : '↓'} - {currentClue.definition}
                    </p>
                  )}
                  {!writingMode && (
                    <p className="mt-2 text-orange-600 font-semibold">
                      Haz clic en una celda para comenzar a escribir
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Panel derecho - Información del juego */}
      <GameSidebar {...rightSidebarConfig} />
    </div>
  );
});

export default CrosswordPuzzle;

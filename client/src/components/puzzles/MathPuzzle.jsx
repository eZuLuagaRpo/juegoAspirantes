import React, { useState, useEffect, useImperativeHandle, forwardRef, useCallback } from 'react';
import { 
  Calculator, 
  Lightbulb, 
  CheckCircle, 
  X, 
  Clock, 
  Star,
  DollarSign,
  Percent,
  TrendingUp,
  Target,
  Award,
  BookOpen
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import GameSidebar from '../GameSidebar';
import ProgressBar from '../ProgressBar';

const MathPuzzle = forwardRef(({ onComplete, onHintUsed, onError }, ref) => {
  // Estados principales
  const [currentProblem, setCurrentProblem] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [gameCompleted, setGameCompleted] = useState(false);
  const [hintCount, setHintCount] = useState(0);
  const [errors, setErrors] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [isInitialized, setIsInitialized] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [currentHint, setCurrentHint] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [achievements, setAchievements] = useState(new Set());
  const [calculatorValue, setCalculatorValue] = useState('0');
  const [completedProblems, setCompletedProblems] = useState(new Set());
  const [attemptsPerProblem, setAttemptsPerProblem] = useState({});
  const [problemsWithErrors, setProblemsWithErrors] = useState(new Set());

  // Banco de problemas financieros estudiantiles (8 ejercicios con dificultad progresiva)
  const financialProblems = [
    // NIVEL 1: MUY FÁCIL (2 problemas)
    {
      id: 1,
      category: 'Pagos y Matrículas',
      level: 'Muy Fácil',
      title: 'Cálculo de Descuento Simple',
      problem: `Tu matrícula cuesta $1,000,000. Si pagas antes de la fecha límite, tienes un descuento del 5%. ¿Cuánto pagarías con descuento? (Respuesta: solo el número, sin comas ni puntos)`,
      answer: 950000,
      tolerance: 0.01,
      concept: 'Porcentajes básicos',
      tips: [
        'El descuento del 5% significa que pagas el 95% del valor original',
        'Fórmula: $1,000,000 × 0.95 = ?',
        'Multiplica 1,000,000 por 0.95 para obtener la respuesta'
      ],
      educationalTip: 'Los descuentos por pronto pago son una excelente forma de ahorrar dinero.',
      curiosity: 'Un descuento del 5% puede parecer poco, pero en una matrícula de $1,000,000 significa $50,000 de ahorro.'
    },
    {
      id: 2,
      category: 'Becas y Subsidios',
      level: 'Muy Fácil',
      title: 'Beca de Excelencia Básica',
      problem: `Tu promedio es 4.2/5.0. La beca cubre 10% por cada 0.1 sobre 4.0. ¿Qué porcentaje de beca recibes? (Respuesta: solo el número del porcentaje, sin el símbolo %)`,
      answer: 20,
      tolerance: 0.01,
      concept: 'Proporciones simples',
      tips: [
        'Tienes 0.2 puntos sobre 4.0 (4.2 - 4.0 = 0.2)',
        'Cada 0.1 te da 10% de beca',
        '0.2 ÷ 0.1 = 2, entonces 2 × 10% = 20%'
      ],
      educationalTip: 'Mantener un buen promedio desde el inicio te da acceso a becas automáticamente.',
      curiosity: 'Las becas por excelencia académica se otorgan automáticamente según tu promedio.'
    },
    
    // NIVEL 2: FÁCIL (2 problemas)
    {
      id: 3,
      category: 'Descuentos Especiales',
      level: 'Fácil',
      title: 'Descuentos Acumulativos',
      problem: `Matrícula: $1,500,000. Descuento pronto pago: 8%. Descuento hermanos: 5%. ¿Cuánto ahorras con ambos descuentos? (Respuesta: solo el número del ahorro en pesos, sin comas ni puntos)`,
      answer: 195000, // 13% de $1,500,000
      tolerance: 0.01,
      concept: 'Descuentos acumulativos',
      tips: [
        'Suma los porcentajes: 8% + 5% = 13%',
        'Calcula el 13% de $1,500,000',
        'Fórmula: $1,500,000 × 0.13 = ?'
      ],
      educationalTip: 'Los descuentos se pueden acumular, ¡aprovecha todas las opciones disponibles!',
      curiosity: 'Los descuentos por hermanos pueden ahorrarte mucho dinero si tienes familiares en la universidad.'
    },
    {
      id: 4,
      category: 'Presupuesto Estudiantil',
      level: 'Fácil',
      title: 'Ahorro Mensual Simple',
      problem: `Ganas $600,000 mensuales y gastas $400,000 en gastos fijos. ¿Cuánto puedes ahorrar por mes? (Respuesta: solo el número en pesos, sin comas ni puntos)`,
      answer: 200000,
      tolerance: 0.01,
      concept: 'Aritmética básica',
      tips: [
        'Ahorro = Ingresos - Gastos',
        'Ahorro = $600,000 - $400,000',
        'Realiza la resta: 600,000 - 400,000 = ?'
      ],
      educationalTip: 'La regla de oro: siempre gasta menos de lo que ganas para poder ahorrar.',
      curiosity: 'Ahorrar $200,000 mensuales te da $2,400,000 al año, suficiente para una matrícula universitaria.'
    },
    
    // NIVEL 3: INTERMEDIO (2 problemas)
    {
      id: 5,
      category: 'Pagos y Matrículas',
      level: 'Intermedio',
      title: 'Descuentos Sucesivos',
      problem: `Matrícula: $2,000,000. Descuento pronto pago: 10%. Descuento hermanos: 5%. ¿Cuál es el valor final a pagar? (Respuesta: solo el número en pesos, sin comas ni puntos)`,
      answer: 1710000, // Descuentos sucesivos
      tolerance: 0.01,
      concept: 'Descuentos sucesivos',
      tips: [
        'Primer descuento: $2,000,000 × 0.90 = $1,800,000',
        'Segundo descuento: $1,800,000 × 0.95 = ?',
        'Multiplica 1,800,000 por 0.95 para obtener la respuesta final'
      ],
      educationalTip: 'Los descuentos sucesivos se aplican uno sobre el otro, no se suman.',
      curiosity: 'Los descuentos sucesivos pueden ser más beneficiosos que un descuento único equivalente.'
    },
    {
      id: 6,
      category: 'Becas y Subsidios',
      level: 'Intermedio',
      title: 'Beca Combinada con Límite',
      problem: `Matrícula: $2,500,000. Beca académica: 25%. Beca socioeconómica: 20%. Límite máximo: 40%. ¿Cuánto pagas finalmente? (Respuesta: solo el número en pesos, sin comas ni puntos)`,
      answer: 1500000, // 60% de $2,500,000
      tolerance: 0.01,
      concept: 'Límites y combinaciones',
      tips: [
        'Suma las becas: 25% + 20% = 45%',
        'Como 45% > 40%, solo puedes usar el 40%',
        'Pagas el 60% restante: $2,500,000 × 0.60 = ?'
      ],
      educationalTip: 'Las becas tienen límites máximos para evitar que excedan el 100% de la matrícula.',
      curiosity: 'Algunas universidades permiten combinar hasta 3 tipos diferentes de becas.'
    },
    
    // NIVEL 4: AVANZADO (2 problemas)
    {
      id: 7,
      category: 'Presupuesto Estudiantil',
      level: 'Avanzado',
      title: 'Planificación Semestral',
      problem: `Ingresos mensuales: $800,000. Gastos fijos: $500,000. Matrícula semestral: $2,400,000. ¿En cuántos meses puedes ahorrar para la matrícula? (Respuesta: solo el número de meses)`,
      answer: 8, // Meses (redondeado hacia arriba)
      tolerance: 0.1,
      concept: 'Planificación financiera',
      tips: [
        'Ahorro mensual: $800,000 - $500,000 = $300,000',
        'Meses necesarios: $2,400,000 ÷ $300,000 = 8 meses',
        'Redondea hacia arriba si el resultado no es exacto'
      ],
      educationalTip: 'La planificación financiera es clave para el éxito universitario.',
      curiosity: 'Los estudiantes que planifican sus finanzas tienen 3x más probabilidades de graduarse.'
    },
    {
      id: 8,
      category: 'Pagos y Matrículas',
      level: 'Avanzado',
      title: 'Comparación de Planes de Pago',
      problem: `Plan A: $3,000,000 al contado con 12% descuento. Plan B: $1,000,000 inicial + 4 cuotas de $550,000. ¿Qué plan es más económico y por cuánto? (Respuesta: solo el número de la diferencia en pesos, sin comas ni puntos)`,
      answer: 140000, // Diferencia a favor del Plan A
      tolerance: 0.01,
      concept: 'Análisis comparativo',
      tips: [
        'Plan A: $3,000,000 × 0.88 = $2,640,000',
        'Plan B: $1,000,000 + (4 × $550,000) = $3,200,000',
        'Diferencia: $3,200,000 - $2,640,000 = $560,000 (Plan A es mejor)',
        'La respuesta es la diferencia a favor del plan más económico'
      ],
      educationalTip: 'Siempre compara el costo total, no solo las cuotas mensuales.',
      curiosity: 'Los descuentos por pago al contado suelen ser más beneficiosos que las cuotas sin interés.'
    }
  ];

  // Inicializar el juego
  useEffect(() => {
    if (isInitialized) return;
    
    setStartTime(Date.now());
    setIsInitialized(true);
    
    // Scroll automático al cargar el puzzle
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, [isInitialized]);

  // Manejar eventos de teclado para la calculadora
  useEffect(() => {
    const handleKeyboardInput = (event) => {
      // Solo procesar si la calculadora está abierta
      if (!showCalculator) return;
      
      const key = event.key;
      
      // Prevenir comportamiento por defecto para teclas que manejamos
      if (['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '-', '*', '/', '.', 'Enter', 'Escape', 'Backspace', 'Delete'].includes(key)) {
        event.preventDefault();
      }
      
      // Números del teclado principal y numérico
      if (key >= '0' && key <= '9') {
        handleCalculatorInput(key);
      }
      // Operaciones matemáticas
      else if (key === '+') {
        handleCalculatorInput('+');
      }
      else if (key === '-') {
        handleCalculatorInput('-');
      }
      else if (key === '*') {
        handleCalculatorInput('*');
      }
      else if (key === '/') {
        handleCalculatorInput('/');
      }
      // Punto decimal
      else if (key === '.') {
        handleCalculatorInput('.');
      }
      // Enter para calcular
      else if (key === 'Enter') {
        handleCalculatorInput('=');
      }
      // Escape para limpiar
      else if (key === 'Escape') {
        handleCalculatorInput('C');
      }
      // Backspace para borrar
      else if (key === 'Backspace') {
        handleCalculatorInput('←');
      }
      // Delete para limpiar
      else if (key === 'Delete') {
        handleCalculatorInput('C');
      }
    };

    // Agregar event listener
    document.addEventListener('keydown', handleKeyboardInput);
    
    // Limpiar event listener al desmontar
    return () => {
      document.removeEventListener('keydown', handleKeyboardInput);
    };
  }, [showCalculator]);

  // Manejar entrada de respuesta
  const handleAnswerSubmit = (answer) => {
    if (gameCompleted) return;
    
    const problem = financialProblems[currentProblem];
    const userAnswer = parseFloat(answer);
    const correctAnswer = problem.answer;
    const tolerance = problem.tolerance;
    
    // Verificar si la respuesta está dentro del rango de tolerancia
    const isCorrect = Math.abs(userAnswer - correctAnswer) <= (correctAnswer * tolerance);
    
    if (isCorrect) {
      // Respuesta correcta
      setUserAnswers(prev => ({
        ...prev,
        [problem.id]: userAnswer
      }));
      
      setCompletedProblems(prev => new Set([...prev, problem.id]));
      
      // Limpiar intentos del problema actual
      setAttemptsPerProblem(prev => {
        const newAttempts = { ...prev };
        delete newAttempts[problem.id];
        return newAttempts;
      });
      
      // Limpiar el problema de la lista de errores si estaba ahí
      setProblemsWithErrors(prev => {
        const newErrors = new Set(prev);
        newErrors.delete(problem.id);
        return newErrors;
      });
      
      // Mensaje motivacional
      const motivationalMessages = [
        '¡Excelente! Tu conocimiento financiero está creciendo',
        '¡Perfecto! Has dominado este concepto financiero',
        '¡Genial! Cada cálculo te acerca más a ser un experto en finanzas',
        '¡Increíble! Tu habilidad matemática financiera es impresionante',
        '¡Fantástico! Has resuelto correctamente este problema financiero'
      ];
      
      const randomMessage = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
      toast.success(randomMessage, {
        duration: 3000,
        icon: '🌟'
      });
      
      // Mostrar consejo educativo
      setTimeout(() => {
        toast.success(problem.educationalTip, {
          duration: 5000,
          icon: '💡',
          style: {
            background: '#3B82F6',
            color: '#fff',
          },
        });
      }, 1000);
      
      // Mostrar curiosidad
      setTimeout(() => {
        toast(problem.curiosity, {
          duration: 4000,
          icon: '📚',
          style: {
            background: '#10B981',
            color: '#fff',
          },
        });
      }, 2000);
      
      // Verificar logros
      checkAchievements();
      
      // Avanzar al siguiente problema
      setTimeout(() => {
        if (currentProblem < financialProblems.length - 1) {
          setCurrentProblem(prev => prev + 1);
        } else {
          setGameCompleted(true);
          onComplete();
        }
      }, 3000);
      
    } else {
      // Respuesta incorrecta
      // Incrementar intentos para este problema
      const currentAttempts = attemptsPerProblem[problem.id] || 0;
      const newAttempts = currentAttempts + 1;
      
      setAttemptsPerProblem(prev => ({
        ...prev,
        [problem.id]: newAttempts
      }));
      
      if (newAttempts >= 2) {
        // Después de 2 intentos, contar como error SOLO si no se ha contado antes
        if (!problemsWithErrors.has(problem.id)) {
          setErrors(prev => prev + 1);
          onError();
          setProblemsWithErrors(prev => new Set([...prev, problem.id]));
        }
        
        toast.error('Has alcanzado el límite de intentos. Pasando al siguiente problema...', {
          duration: 3000,
          icon: '⏭️',
          style: {
            background: '#F59E0B',
            color: '#fff',
          },
        });
        
        // Marcar como completado (aunque no sea correcto) para evitar bucles
        setCompletedProblems(prev => new Set([...prev, problem.id]));
        
        // Avanzar al siguiente problema después de un breve delay
        setTimeout(() => {
          if (currentProblem < financialProblems.length - 1) {
            setCurrentProblem(prev => prev + 1);
          } else {
            setGameCompleted(true);
            onComplete();
          }
        }, 2000);
      } else {
        // Primer intento fallido, NO contar como error aún
        toast.error(`Respuesta incorrecta. Intento ${newAttempts}/2. ¡Revisa tus cálculos!`, {
          duration: 2000,
          icon: '❌'
        });
      }
    }
  };

  // Verificar logros
  const checkAchievements = () => {
    const newAchievements = new Set(achievements);
    
    // Logro: Ahorrador Experto (4 problemas correctos)
    if (completedProblems.size >= 4 && !newAchievements.has('ahorrador_experto')) {
      newAchievements.add('ahorrador_experto');
      toast.success('🏆 Logro desbloqueado: Ahorrador Experto', {
        duration: 4000,
        icon: '💰'
      });
    }
    
    // Logro: Becado Estratega (completar problemas de becas)
    const becasCompleted = financialProblems.filter(p => 
      p.category === 'Becas y Subsidios' && completedProblems.has(p.id)
    ).length;
    if (becasCompleted >= 2 && !newAchievements.has('becado_estratega')) {
      newAchievements.add('becado_estratega');
      toast.success('🏆 Logro desbloqueado: Becado Estratega', {
        duration: 4000,
        icon: '🎓'
      });
    }
    
    // Logro: Calculadora Humana (resolver problema en menos de 1 minuto)
    const timeSpent = (Date.now() - startTime) / 1000;
    if (timeSpent < 60 && !newAchievements.has('calculadora_humana')) {
      newAchievements.add('calculadora_humana');
      toast.success('🏆 Logro desbloqueado: Calculadora Humana', {
        duration: 4000,
        icon: '⚡'
      });
    }
    
    // Logro: CFO Estudiantil (7/8 problemas correctos)
    if (completedProblems.size >= 7 && !newAchievements.has('cfo_estudiantil')) {
      newAchievements.add('cfo_estudiantil');
      toast.success('🏆 Logro desbloqueado: CFO Estudiantil', {
        duration: 4000,
        icon: '🏆'
      });
    }
    
    // Logro: Máster en Finanzas (sin usar pistas)
    if (hintCount === 0 && completedProblems.size >= 6 && !newAchievements.has('master_finanzas')) {
      newAchievements.add('master_finanzas');
      toast.success('🏆 Logro desbloqueado: Máster en Finanzas', {
        duration: 4000,
        icon: '💎'
      });
    }
    
    setAchievements(newAchievements);
  };

  // Sistema de pistas progresivas
  const useHint = () => {
    if (hintCount >= 3) {
      toast.error('Ya has usado todas las pistas disponibles (3/3)', {
        duration: 3000,
        icon: '⚠️',
        style: {
          background: '#EF4444',
          color: '#fff',
        },
      });
      return;
    }

    const problem = financialProblems[currentProblem];
    const hintLevel = hintCount + 1;
    
    let hintMessage = '';
    
    switch (hintLevel) {
      case 1:
        hintMessage = `💡 PISTA BÁSICA: ${problem.tips[0]}`;
        break;
      case 2:
        hintMessage = `💡 PISTA INTERMEDIA: ${problem.tips[1]}`;
        break;
      case 3:
        hintMessage = `💡 PISTA AVANZADA: ${problem.tips[2]}`;
        break;
      default:
        hintMessage = `💡 PISTA FINAL: La respuesta es aproximadamente $${problem.answer.toLocaleString()}`;
    }
    
    setCurrentHint(hintMessage);
    setShowHint(true);
    setHintCount(prev => prev + 1);
    onHintUsed();
    
    // Mostrar feedback de pista usada
    const hintsRemaining = 3 - hintCount;
    toast.success(`Pista activada! Te quedan ${hintsRemaining} pistas`, {
      duration: 2000,
      icon: '💡',
      style: {
        background: '#3B82F6',
        color: '#fff',
      },
    });
    
    setTimeout(() => {
      setShowHint(false);
      setCurrentHint('');
    }, 5000);
  };

  // Exponer métodos al componente padre
  useImperativeHandle(ref, () => ({
    useHint: useHint
  }));

  // Funciones de la calculadora
  const handleCalculatorInput = (value) => {
    if (value === 'C') {
      setCalculatorValue('0');
    } else if (value === '=') {
      try {
        const result = eval(calculatorValue);
        setCalculatorValue(result.toString());
      } catch (error) {
        setCalculatorValue('Error');
      }
    } else if (value === '←') {
      setCalculatorValue(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
    } else {
      setCalculatorValue(prev => prev === '0' ? value : prev + value);
    }
  };

  // Calcular progreso
  const progress = (completedProblems.size / financialProblems.length) * 100;
  const currentProblemData = financialProblems[currentProblem];

  // Configuración de las columnas laterales
  const leftSidebarConfig = {
    type: 'left',
    title: 'Base de Cartera',
    subtitle: 'Gestión Financiera Estudiantil',
    sections: [
      {
        title: '🎯 ¡Todo bajo control para que nada te frene!',
        type: 'text',
        content: 'Desde acá, nos encargamos de gestionar los pagos de matrícula y ofrecer opciones de financiamiento. Durante el proceso, te informamos sobre los plazos y facilidades de pago para que puedas concentrarte en tus estudios, sin preocupaciones. ¡Así que no te preocupes, tu matrícula está en buenas manos!'
      },
      {
        title: '💳 ¿Qué hacemos en Cartera?',
        type: 'list',
        items: [
          'Gestión de pagos de matrícula',
          'Opciones de financiamiento flexible',
          'Información sobre plazos de pago',
          'Facilidades de pago personalizadas',
          'Asesoría financiera estudiantil'
        ]
      },
      {
        title: '💰 Servicios Financieros',
        type: 'list',
        items: [
          'Pagos en línea seguros',
          'Planes de financiación ICETEX',
          'Descuentos por pronto pago',
          'Créditos educativos',
          'Control de gastos estudiantiles'
        ]
      },
      {
        title: '💡 Beneficios para ti',
        type: 'list',
        items: [
          'Flexibilidad en métodos de pago',
          'Información clara sobre costos',
          'Opciones de financiación accesibles',
          'Tranquilidad financiera',
          'Enfoque total en tus estudios'
        ]
      },
      {
        title: '🎮 Objetivos del Juego',
        type: 'list',
        items: [
          'Dominar cálculos financieros básicos',
          'Entender sistemas de becas y descuentos',
          'Aprender planificación presupuestal',
          'Desarrollar habilidades de análisis financiero'
        ]
      },
      {
        title: '📊 Progresión de Dificultad',
        type: 'list',
        items: [
          'Nivel 1: Muy Fácil (2 problemas)',
          'Nivel 2: Fácil (2 problemas)',
          'Nivel 3: Intermedio (2 problemas)',
          'Nivel 4: Avanzado (2 problemas)'
        ]
      },
      {
        title: '🏆 Logros Disponibles',
        type: 'list',
        items: [
          '💰 Ahorrador Experto: 4 problemas correctos',
          '🎓 Becado Estratega: Dominar problemas de becas',
          '⚡ Calculadora Humana: Resolver en <1 min',
          '🏆 CFO Estudiantil: 7/8 problemas correctos',
          '💎 Máster en Finanzas: Sin pistas'
        ]
      }
    ]
  };

  const rightSidebarConfig = {
    type: 'right',
    title: 'Puzzle Matemático Financiero',
    subtitle: '8 Problemas de Cálculo Financiero',
    sections: [
      {
        title: '🎮 Cómo Jugar',
        type: 'instructions',
        instructions: [
          'Lee cuidadosamente cada problema financiero',
          'Usa la calculadora integrada si necesitas',
          'Ingresa tu respuesta en el campo numérico',
          'Cada respuesta correcta te da consejos financieros'
        ]
      },
      {
        title: '📝 Formato de Respuestas',
        type: 'list',
        items: [
          '💰 Montos en pesos: Solo números (ej: 1500000)',
          '📊 Porcentajes: Solo números (ej: 25 para 25%)',
          '📅 Tiempo: Solo números (ej: 8 para 8 meses)',
          '🔢 No uses comas, puntos o símbolos',
          '💡 Usa la calculadora para operaciones complejas'
        ]
      },
      {
        title: '🧮 Calculadora Integrada',
        type: 'text',
        content: 'Usa la calculadora para realizar operaciones complejas. Haz clic en el botón "Calculadora" para abrirla. Soporta teclado numérico y teclas de operación.'
      },
      {
        title: '💡 Sistema de Pistas',
        type: 'list',
        items: [
          'Pista 1: Orientación general del problema',
          'Pista 2: Fórmula o método sugerido',
          'Pista 3: Pasos detallados de solución',
          'Pista 4: Respuesta aproximada (si es necesaria)'
        ]
      },
      {
        title: '⭐ Sistema de Puntuación',
        type: 'list',
        items: [
          '5 estrellas: Completado sin pistas y rápidamente',
          '4 estrellas: Completado con 1 pista o poco tiempo extra',
          '3 estrellas: Completado con 2 pistas o tiempo moderado',
          '2 estrellas: Completado con 3 pistas o mucho tiempo',
          '1 estrella: Completado con muchas pistas y tiempo excesivo'
        ]
      }
    ],
    showHints: showHint,
    hintMessage: currentHint || 'Usa las pistas para obtener ayuda sobre la solución del problema.',
    stats: [
      { label: 'Problemas Completados', value: `${completedProblems.size}/${financialProblems.length}`, color: 'text-green-600' },
      { label: 'Problema Actual', value: `${currentProblem + 1}`, color: 'text-blue-600' },
      { label: 'Intentos Actuales', value: `${attemptsPerProblem[financialProblems[currentProblem]?.id] || 0}/2`, color: 'text-orange-600' },
      { label: 'Pistas Usadas', value: `${hintCount}/3`, color: 'text-yellow-600' },
      { label: 'Problemas con Error', value: `${problemsWithErrors.size}`, color: 'text-red-600' },
      { label: 'Logros', value: achievements.size.toString(), color: 'text-purple-600' }
    ]
  };

  if (!isInitialized) {
    return (
      <div className="flex h-full w-full">
        <GameSidebar {...leftSidebarConfig} />
        <div className="flex-1 flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando Puzzle Matemático Financiero...</p>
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
        <div className="flex-1 p-6">
          <div className="h-full flex flex-col">
            {/* Barra de progreso estándar */}
            <ProgressBar
              progress={progress}
              current={completedProblems.size}
              total={financialProblems.length}
              label="Progreso"
              unit="problemas"
              gradientColors="from-orange-500 to-red-600"
            />

            {/* Pista actual */}
            {showHint && (
              <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-400 rounded-lg shadow-md">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <Lightbulb className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-yellow-800 font-medium text-sm leading-relaxed">
                      {currentHint}
                    </p>
                  </div>
                </div>
              </div>
            )}

             {/* Área de juego */}
             <div className="flex-1 flex items-start justify-center pt-4">
               <div className="w-full max-w-4xl">
                {/* Información del problema actual */}
                <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800 mb-2">
                        {currentProblemData.title}
                      </h2>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center space-x-1">
                          <Target className="w-4 h-4" />
                          <span>{currentProblemData.category}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Star className="w-4 h-4" />
                          <span>Nivel {currentProblemData.level}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <BookOpen className="w-4 h-4" />
                          <span>{currentProblemData.concept}</span>
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-orange-600">
                        {currentProblem + 1}/{financialProblems.length}
                      </div>
                      <div className="text-sm text-gray-500">Problema</div>
                    </div>
                  </div>

                  {/* Enunciado del problema */}
                  <div className="bg-gray-50 rounded-lg p-6 mb-6">
                    <p className="text-lg text-gray-800 leading-relaxed">
                      {currentProblemData.problem}
                    </p>
                  </div>

                  {/* Campo de respuesta */}
                  <div className="flex items-end space-x-4">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tu respuesta:
                      </label>
                      <input
                        type="number"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-lg"
                        placeholder="Solo números (ej: 1500000, 25, 8)"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleAnswerSubmit(e.target.value);
                            e.target.value = '';
                          }
                        }}
                      />
                    </div>
                    <button
                      onClick={() => {
                        const input = document.querySelector('input[type="number"]');
                        if (input.value) {
                          handleAnswerSubmit(input.value);
                          input.value = '';
                        }
                      }}
                      className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
                    >
                      <CheckCircle className="w-5 h-5 inline mr-2" />
                      Verificar
                    </button>
                  </div>
                </div>

                {/* Botón de calculadora */}
                <div className="text-center">
                  <button
                    onClick={() => setShowCalculator(!showCalculator)}
                    className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
                  >
                    <Calculator className="w-5 h-5 inline mr-2" />
                    {showCalculator ? 'Ocultar' : 'Mostrar'} Calculadora
                  </button>
                </div>

                {/* Calculadora */}
                {showCalculator && (
                  <div className="mt-6 bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2 text-center">
                      Calculadora Integrada
                    </h3>
                    <p className="text-sm text-gray-600 text-center mb-4">
                      💡 Puedes usar el teclado numérico o las teclas: +, -, *, /, Enter, Escape, Backspace
                    </p>
                    <div className="max-w-xs mx-auto">
                      {/* Pantalla */}
                      <div className="bg-gray-900 text-white p-4 rounded-lg mb-4 text-right text-2xl font-mono">
                        {calculatorValue}
                      </div>
                      
                      {/* Teclado */}
                      <div className="grid grid-cols-4 gap-2">
                        {['C', '←', '%', '/'].map((btn) => (
                          <button
                            key={btn}
                            onClick={() => handleCalculatorInput(btn)}
                            className="p-3 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium"
                          >
                            {btn}
                          </button>
                        ))}
                        {['7', '8', '9', '*'].map((btn) => (
                          <button
                            key={btn}
                            onClick={() => handleCalculatorInput(btn)}
                            className="p-3 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium"
                          >
                            {btn}
                          </button>
                        ))}
                        {['4', '5', '6', '-'].map((btn) => (
                          <button
                            key={btn}
                            onClick={() => handleCalculatorInput(btn)}
                            className="p-3 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium"
                          >
                            {btn}
                          </button>
                        ))}
                        {['1', '2', '3', '+'].map((btn) => (
                          <button
                            key={btn}
                            onClick={() => handleCalculatorInput(btn)}
                            className="p-3 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium"
                          >
                            {btn}
                          </button>
                        ))}
                        {['0', '.', '='].map((btn, index) => (
                          <button
                            key={`${btn}-${index}`}
                            onClick={() => handleCalculatorInput(btn)}
                            className={`p-3 rounded-lg font-medium ${
                              btn === '0' ? 'col-span-2 bg-gray-200 hover:bg-gray-300' :
                              btn === '=' ? 'bg-orange-600 hover:bg-orange-700 text-white' :
                              'bg-gray-200 hover:bg-gray-300'
                            }`}
                          >
                            {btn}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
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

MathPuzzle.displayName = 'MathPuzzle';

export default MathPuzzle;

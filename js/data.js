/**
 * Configuración de personajes y niveles progresivos de DIXT.
 */

const AWS_CONFIG = {
  lambdaEndpoint: "" // Configurar con Function URL de AWS Lambda cuando esté activa
};

const CHARACTERS = [
  { name: "Musgo", color: 0x6dbf6a, acc: "rosas", label: "Corona de rosas",
    q: "Encuentras un jardín marchito. ¿Qué haces?",
    opts: [
      { t: "Lo riego en silencio, día tras día.", trait: "es paciente y cuida cada detalle." },
      { t: "Planto algo nuevo y lleno de color.", trait: "es soñador y siempre empieza con ilusión." },
      { t: "Investigo por qué se secó.", trait: "es curioso: necesita entender la raíz de las cosas." }
    ] },
  { name: "Nube", color: 0x7cc0ee, acc: "capa", label: "Capa roja",
    q: "Una tormenta cubre el cielo. ¿Qué piensas?",
    opts: [
      { t: "Salgo a verla, me encanta.", trait: "es valiente y se lanza sin miedo." },
      { t: "Preparo un plan y espero.", trait: "es estratega: piensa antes de actuar." },
      { t: "Ayudo a quien no tiene refugio.", trait: "es noble y pone a los demás primero." }
    ] },
  { name: "Brasa", color: 0xf2a65a, acc: "farol", label: "Farol de luz",
    q: "Estás en una cueva oscura. ¿Qué haces?",
    opts: [
      { t: "Avanzo despacio con mi luz.", trait: "es cuidadoso y no se rinde." },
      { t: "Busco una salida corriendo.", trait: "es veloz y decidido." },
      { t: "Me siento a escuchar la cueva.", trait: "es tranquilo y aprende observando." }
    ] },
  { name: "Luna", color: 0xb79cf0, acc: "sombrero", label: "Sombrero de paja",
    q: "Encuentras un mapa viejo. ¿Qué haces?",
    opts: [
      { t: "Lo sigo hasta el final.", trait: "es aventurera y perseverante." },
      { t: "Lo dibujo de nuevo, mejorado.", trait: "es creativa: todo lo quiere hacer suyo." },
      { t: "Se lo muestro a mis amigos.", trait: "es sociable: disfruta compartir." }
    ] }
];

const GAME_LEVELS = [
  { difficulty: "Nivel 1 · Básico", topic: "Limpieza de Datos", title: "El Filtro del Primer Umbral",
    concept: "Antes de entrenar un modelo es indispensable depurar valores nulos, duplicados o fuera de rango.",
    tip: "Corregir valores ilógicos antes del análisis evita sesgos y errores en los resultados.",
    questions: [
      { question: "¿Qué es un valor nulo en una tabla de datos?", ok: "Un campo sin información registrada.", bad: ["Un número igual a cero.", "Una fila repetida."] },
      { question: "La columna 'edad' contiene el valor -5. ¿Qué haces?", ok: "Corregirlo o descartarlo: es un dato inválido.", bad: ["Dejarlo: el modelo lo ignorará solo.", "Multiplicarlo por 10."] },
      { question: "'Lima', 'lima ' y 'LIMA' aparecen como ciudades distintas. ¿Solución?", ok: "Normalizar: minúsculas y sin espacios sobrantes.", bad: ["Contarlas como tres ciudades.", "Eliminar la columna."] },
      { question: "Un sensor marca 999 °C entre valores de 20 a 25 °C. ¿Cómo lo tratas?", ok: "Como outlier: lo revisas y lo corriges o descartas con criterio.", bad: ["Lo promedias con todo sin revisarlo.", "Duplicas la fila para equilibrar."] }
    ] },
  { difficulty: "Nivel 2 · Intermedio", topic: "Detección de Patrones", title: "La Secuencia Oculta",
    concept: "El análisis exploratorio permite identificar tendencias y anticipar comportamientos.",
    tip: "Observa la razón de cambio entre valores consecutivos para descubrir el patrón.",
    questions: [
      { question: "Ventas por mes: 10, 20, 30, 40. ¿Qué tendencia hay?", ok: "Crecimiento lineal (+10 por mes).", bad: ["Decrecimiento exponencial.", "No hay ningún patrón."] },
      { question: "Latencias en ms: 12, 24, 48, 96. ¿Cuál sigue?", ok: "192 ms: se duplica (crecimiento exponencial).", bad: ["108 ms: suma constante.", "10 ms: reinicio de caché."] },
      { question: "Las ventas de helados suben cada verano. Eso es…", ok: "Estacionalidad.", bad: ["Un error de captura.", "Sobreajuste."] },
      { question: "Al subir la publicidad suben las ventas. ¿Qué puedes afirmar con seguridad?", ok: "Que hay correlación; la causalidad requiere más análisis.", bad: ["Que la publicidad causa siempre las ventas.", "Que ambas variables son aleatorias."] }
    ] },
  { difficulty: "Nivel 3 · Avanzado", topic: "Arquitectura Cloud", title: "Escalabilidad bajo Demanda",
    concept: "Las arquitecturas Serverless en AWS ajustan su capacidad según el tráfico real, optimizando costos.",
    tip: "El enfoque Serverless elimina la gestión manual de servidores ante picos de demanda.",
    questions: [
      { question: "¿Qué servicio de AWS ejecuta tu código sin administrar servidores?", ok: "AWS Lambda.", bad: ["Un servidor físico propio.", "Amazon Glacier."] },
      { question: "¿Dónde guardas puntajes con baja latencia y escalado automático?", ok: "Amazon DynamoDB.", bad: ["Un Excel enviado por correo.", "Un archivo en la PC de cada jugador."] },
      { question: "Pasas de 10 a 5,000 usuarios y vuelves a 10. ¿Qué arquitectura conviene?", ok: "Serverless (Lambda + DynamoDB): escala y cobra por uso.", bad: ["Servidores dedicados al máximo todo el año.", "Un solo servidor pequeño sin escalado."] },
      { question: "¿Para qué sirve IAM en AWS?", ok: "Controlar quién accede a qué recursos, con permisos mínimos.", bad: ["Entrenar modelos de inteligencia artificial.", "Aumentar el ancho de banda."] }
    ] },
  { difficulty: "Nivel 4 · Experto", topic: "Evaluación de Modelos IA", title: "Generalización del Modelo",
    concept: "El sobreajuste ocurre cuando un modelo memoriza los datos de entrenamiento pero falla con datos nuevos.",
    tip: "Valida siempre con un conjunto independiente que no se usó para entrenar.",
    questions: [
      { question: "¿Para qué se divide el dataset en entrenamiento y prueba?", ok: "Para medir si el modelo generaliza con datos nuevos.", bad: ["Para entrenarlo más rápido.", "Para ahorrar almacenamiento."] },
      { question: "99% de exactitud en entrenamiento y 60% con datos nuevos. ¿Diagnóstico?", ok: "Overfitting: memorizó en lugar de generalizar.", bad: ["Underfitting: es demasiado simple.", "El hardware es lento."] },
      { question: "Un detector de fraude acierta 99%, pero solo 1% de los casos es fraude. ¿Qué revisas?", ok: "Precisión y recall: la exactitud sola engaña.", bad: ["Nada: 99% siempre es excelente.", "Solo el tiempo de entrenamiento."] },
      { question: "Tu modelo perjudica a un grupo porque los datos de entrenamiento estaban sesgados. ¿Qué haces?", ok: "Auditar y balancear los datos, y evaluar por grupos.", bad: ["Entrenar más épocas con los mismos datos.", "Ocultar las métricas por grupo."] }
    ] }
];

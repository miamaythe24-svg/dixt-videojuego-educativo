# DIXT — Descubre, Imagina, eXplora y Transforma

DIXT es una aventura educativa web en la que el jugador explora un mundo 3D acompañado por un personaje-gato y aprende conceptos de datos, inteligencia artificial y arquitectura Cloud.

## Mejoras incluidas en esta versión

- Transición de niveles sincronizada entre la lógica y la escena 3D.
- Movimiento manual: el gato no camina solo; el jugador lo guía con WASD, flechas, clic en el terreno o controles táctiles.
- Sistema de repaso adaptativo: las preguntas falladas se guardan y vuelven a aparecer antes de avanzar al siguiente nivel.
- Pistas relacionadas con el tema que necesita refuerzo.
- Bloqueo contra respuestas duplicadas durante una misma pregunta.
- Registro de temas no dominados en el resultado final.
- Paleta visual cálida y natural, con personajes más reconocibles como gatos.
- Conservación de los modos Acompañado y Supervivencia.
- Persistencia local y conexión opcional con AWS Lambda + DynamoDB.

## Ejecutar localmente

El proyecto es estático y puede abrirse con cualquier servidor HTTP local. Por ejemplo:

```bash
python3 -m http.server 8080
```

Después abre `http://localhost:8080`.

No se recomienda abrir `index.html` directamente con `file://`, porque algunos navegadores restringen recursos WebGL y audio en ese modo.

## Arquitectura AWS

```text
Jugador → Página web → AWS Lambda Function URL → Amazon DynamoDB
```

La función ubicada en `backend-aws/lambda_function.py` recibe el resultado de la partida y guarda:

- jugador y personaje;
- modo de juego;
- puntaje;
- tiempo promedio;
- área que requiere refuerzo;
- fecha de la sesión.

Para activar la sincronización, configura en `js/data.js` la URL pública de la Lambda:

```js
const AWS_CONFIG = {
  lambdaEndpoint: "https://TU-FUNCTION-URL.lambda-url.TU-REGION.on.aws/"
};
```

La tabla utilizada por defecto se llama `DixtScores`; también puede definirse mediante la variable de entorno `DYNAMODB_TABLE`.

## Estructura

- `index.html`: interfaz y pantallas del juego.
- `css/`: estilos base y capa visual cálida.
- `js/data.js`: personajes, niveles y preguntas.
- `js/world.js`: escena Three.js y movimiento.
- `js/app.js`: flujo de juego, repaso y analítica.
- `js/music.js`: música ambiental generativa.
- `backend-aws/lambda_function.py`: persistencia en DynamoDB.

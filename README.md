# Práctica 3 — Agente Inteligente: Gato 4×4

**Instituto Politécnico Nacional**  
**Escuela Superior de Cómputo**  
**Unidad de Aprendizaje:** Inteligencia Artificial  
**Grupo:** 6CV4  
**Maestro:** García Floriano Andrés  

---

## Descripción

Implementación de un agente inteligente capaz de jugar de manera óptima al gato (Tic-Tac-Toe) en un tablero de 4×4, empleando los algoritmos **Minimax** y **Minimax con poda Alfa-Beta**. La interfaz es una aplicación web desarrollada en HTML, CSS y JavaScript puro que no requiere instalación de dependencias ni servidor.

---

## Estructura del proyecto

```
practica_3/
├── index.html        # Estructura de la interfaz
├── css/
│   └── styles.css    # Estilos y diseño visual
├── js/
│   └── game.js       # Lógica del juego y algoritmos de IA
└── README.md         # Documentación del proyecto
```

---

## ¿Cómo ejecutarlo?

Al no requerir dependencias externas ni servidor, basta con abrir el archivo `index.html` directamente en cualquier navegador moderno (Chrome, Firefox, Edge). No es necesario instalar Python, Node.js ni Docker.

---

## Algoritmos implementados

### Minimax estándar

Algoritmo de búsqueda adversarial que explora el árbol de posibilidades de forma exhaustiva, alternando entre el turno maximizador de la IA y el turno minimizador del humano. En cada nivel evalúa todos los movimientos posibles hasta alcanzar la profundidad límite o un estado terminal, eligiendo siempre la jugada con el mayor valor garantizado.

### Minimax con poda Alfa-Beta

Optimización del Minimax estándar que mantiene dos valores durante la búsqueda: **alpha**, el mejor valor que puede garantizar el jugador maximizador, y **beta**, el mejor valor que puede garantizar el minimizador. Cuando en algún punto `beta ≤ alpha`, el algoritmo interrumpe la exploración de esa rama porque sabe que ningún resultado en esa dirección afectará la decisión final, reduciendo drásticamente el número de nodos explorados sin alterar la calidad de la decisión.

Ambos algoritmos corren en cada turno de la IA para permitir la comparación de nodos explorados en tiempo real.

---

## Función heurística

Dado que el tablero 4×4 tiene un espacio de estados demasiado grande para explorar completamente, se diseñó una función heurística que evalúa la calidad de una posición cuando se alcanza el límite de profundidad. La función considera tres criterios:

**1. Fichas propias en líneas abiertas**  
Recorre todas las líneas posibles del tablero (filas, columnas y diagonales) y suma puntos por cada línea donde la IA tiene fichas y el oponente no tiene ninguna. El puntaje aumenta proporcionalmente a cuántas fichas propias hay en esa línea: 2 puntos por una ficha, 10 puntos por dos fichas y 50 puntos por tres fichas.

**2. Bloqueo de líneas del oponente con 3 fichas**  
Detecta cuando el oponente tiene exactamente 3 fichas en una línea con un espacio vacío restante, lo que representa una amenaza inmediata de victoria. En ese caso asigna 200 puntos de prioridad al bloqueo, forzando a la IA a defender antes que atacar.

**3. Control del centro del tablero**  
Las celdas centrales del tablero (posiciones 5, 6, 9 y 10) ofrecen más oportunidades de formar líneas en distintas direcciones. La heurística suma 15 puntos por cada celda central que ocupe la IA y resta 10 puntos por cada celda central que ocupe el oponente.

---

## Interfaz

La interfaz está dividida en tres paneles. El panel izquierdo contiene los controles de configuración: selector de algoritmo, slider de profundidad (1–6), selector de rol (X u O) y botones de nueva partida y resetear puntos. El panel central muestra el tablero 4×4 interactivo con un indicador de estado en tiempo real. El panel derecho muestra las estadísticas de la partida: marcador acumulado, conteo de nodos explorados por cada algoritmo con barras comparativas, porcentaje de reducción logrado por la poda Alfa-Beta, desglose de los tres criterios de la función heurística del último movimiento de la IA e historial completo de movimientos.

---

## Tecnologías utilizadas

- **HTML5** — estructura de la interfaz
- **CSS3** — estilos, animaciones y diseño responsivo
- **JavaScript (ES6)** — lógica del juego, algoritmos de IA y manipulación del DOM

---

## Referencias

- Russell, S., & Norvig, P. (2020). *Artificial Intelligence: A Modern Approach* (4th ed.). Pearson.
- Knuth, D. E., & Moore, R. W. (1975). An analysis of alpha-beta pruning. *Artificial Intelligence*, 6(4), 293–326.

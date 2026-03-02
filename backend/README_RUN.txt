╔══════════════════════════════════════════════╗
║         INTEGRAL GRAPHER PRO - README        ║
╚══════════════════════════════════════════════╝

¿CÓMO CORRER EL PROGRAMA?
El programa tiene dos partes: backend (Python) y frontend (HTML).
Ambas deben estar activas al mismo tiempo.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 PARTE 1 — BACKEND (Python + Flask)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1) Abrir terminal en la carpeta backend/

2) Crear entorno virtual:
   python -m venv .venv

3) Activar el entorno:
   Windows:    .venv\Scripts\activate
   Mac/Linux:  source .venv/bin/activate

4) Instalar dependencias:
   pip install -r requirements.txt

5) Ejecutar el servidor:
   python app.py

6) Verificar que esté funcionando:
   Abrir en el navegador: http://127.0.0.1:5000/api/health
   Debe aparecer: {"status": "ok"}

       IMPORTANTE: No cierres esta terminal.
      Si la cierras, el programa deja de funcionar.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 PARTE 2 — FRONTEND (HTML/CSS/JS)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

7) Abrir una segunda terminal en la carpeta frontend/

8) Abrir el archivo index.html:
   - Opción A (recomendada): Usar la extensión "Live Server" en VS Code
     → Click derecho en index.html → "Open with Live Server"

   - Opción B: Abrir el archivo directamente en el navegador
     → Doble click en index.html
     → O arrastrar el archivo al navegador

       El programa ya está listo para usar.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 NOTAS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

- El backend debe estar corriendo ANTES de usar el frontend.
- Si ves un error al calcular, revisa que la terminal con
  "python app.py" siga abierta.
- Ejemplos de funciones válidas:
    x^2           → x al cuadrado
    sin(x)        → seno de x
    x^3 - 4*x     → polinomio
    exp(-x^2)     → gaussiana
    1/x           → hipérbola
    sqrt(x)       → raíz cuadrada

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 TECNOLOGÍAS UTILIZADAS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Frontend : HTML, CSS, JavaScript
  Backend  : Python, Flask
  Librerías: SymPy (cálculo), Plotly (gráficas),
             MathJax (renderizado LaTeX), NumPy
  IA usada : Claude (Anthropic)
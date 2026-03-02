from flask import Flask, request, jsonify
from flask_cors import CORS
import sympy as sp
import numpy as np
import plotly.graph_objs as go
import json

app = Flask(__name__)
CORS(app)

x = sp.Symbol('x')

def parse_expr(expr_str: str):
    """Parsea la expresión matemática de forma segura."""
    expr_str = expr_str.strip()
    expr_str = expr_str.replace("^", "**")
    # Soporte para e^x y exp
    expr_str = expr_str.replace("e**x", "exp(x)")
    local_dict = {
        "x": x,
        "pi": sp.pi,
        "e": sp.E,
        "sin": sp.sin, "cos": sp.cos, "tan": sp.tan,
        "asin": sp.asin, "acos": sp.acos, "atan": sp.atan,
        "sinh": sp.sinh, "cosh": sp.cosh, "tanh": sp.tanh,
        "exp": sp.exp, "log": sp.log, "ln": sp.ln if hasattr(sp, 'ln') else sp.log,
        "sqrt": sp.sqrt, "abs": sp.Abs,
    }
    return sp.sympify(expr_str, locals=local_dict)

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "message": "Integral Grapher PRO backend running"})

@app.route("/api/integrate", methods=["POST"])
def integrate():
    data = request.get_json()
    expr_str = data.get("expr", "").strip()
    mode     = data.get("mode", "indef")
    a_str    = data.get("a", "")
    b_str    = data.get("b", "")

    if not expr_str:
        return jsonify({"error": "Expresión vacía"}), 400

    try:
        expr = parse_expr(expr_str)
    except Exception as e:
        return jsonify({"error": f"No se pudo parsear la expresión: {e}"}), 400

    # ---------- INTEGRACIÓN ----------
    try:
        if mode == "indef":
            integral  = sp.integrate(expr, x)
            result_tx = sp.latex(integral)
            numeric   = None
        else:
            a_val = float(a_str)
            b_val = float(b_str)
            val   = sp.integrate(expr, (x, a_val, b_val))
            result_tx = sp.latex(val)
            try:
                numeric = float(val.evalf())
            except:
                numeric = None
    except Exception as e:
        return jsonify({"error": f"Error al integrar: {e}"}), 400

    # ---------- GRÁFICA ----------
    try:
        f = sp.lambdify(x, expr, "numpy")

        xs  = np.linspace(-10, 10, 1000)
        # Evitar divisiones por cero silenciosas
        with np.errstate(divide='ignore', invalid='ignore'):
            ys = f(xs)
        ys = np.where(np.isfinite(ys), ys, np.nan)

        traces = []
        traces.append({
            "x": xs.tolist(),
            "y": ys.tolist(),
            "type": "scatter",
            "mode": "lines",
            "name": "f(x)",
        })

        if mode == "def":
            a_val = float(a_str)
            b_val = float(b_str)
            xs_fill = np.linspace(a_val, b_val, 500)
            with np.errstate(divide='ignore', invalid='ignore'):
                ys_fill = f(xs_fill)
            ys_fill = np.where(np.isfinite(ys_fill), ys_fill, np.nan)
            traces.append({
                "x": xs_fill.tolist(),
                "y": ys_fill.tolist(),
                "type": "scatter",
                "mode": "lines",
                "fill": "tozeroy",
                "name": "Área",
            })

        graph_json = json.dumps({
            "data": traces,
            "layout": {
                "hovermode": "x unified",
                "xaxis": {"title": "x"},
                "yaxis": {"title": "f(x)"},
            }
        })
    except Exception as e:
        return jsonify({"error": f"Error al graficar: {e}"}), 400

    return jsonify({
        "parsed":  str(expr),
        "result":  result_tx,
        "numeric": numeric,
        "graph":   graph_json
    })

if __name__ == "__main__":
    import os
    port = int(os.environ.get("PORT", 5000))
    print(f"🚀 Integral Grapher PRO backend iniciado en puerto {port}")
    app.run(host="0.0.0.0", port=port, debug=False)
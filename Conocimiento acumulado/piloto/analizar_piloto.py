# -*- coding: utf-8 -*-
"""Analiza las respuestas del piloto psicométrico y produce el informe de reactivos.

Uso:
    python analizar_piloto.py respuestas.csv [--simular N]

CSV de entrada (una fila por folio y reactivo):
    folio, forma, item, puntaje, marcadas, tiempo_s, sexo, carrera
    - puntaje : 0 a 1 (calificación del motor; en opción múltiple 0 / 0.5 / 1)
    - marcadas: índices elegidos separados por «;» (vacío si no aplica)
"""
import io, os, sys, json, csv, random, math
from collections import Counter, defaultdict

R = r"C:\Users\thigareda\Mi unidad\Mi trabajo escolar\ITZ\Cursos tomados\2026 Puebla - Electromovilidad"
K = os.path.join(R, "Conocimiento acumulado")
OUT = os.path.join(R, "_work", "piloto")
BANK = json.load(io.open(os.path.join(K, "banco_preguntas.json"), encoding="utf-8"))
IDX = {q["id"]: q for q in BANK["preguntas"]}
FORMAS = json.load(io.open(os.path.join(OUT, "formas.json"), encoding="utf-8"))


def leer(path):
    with io.open(path, encoding="utf-8-sig", newline="") as fh:
        return list(csv.DictReader(fh))


def simular(n_por_forma=40, seed=7):
    """Genera respuestas sintéticas con habilidad latente para probar el análisis."""
    rnd = random.Random(seed)
    filas = []
    for forma in FORMAS["meta"]["forms"]:
        items = [a["item"] for a in FORMAS["asignacion"] if a["forma"] == forma]
        for k in range(n_por_forma):
            theta = rnd.gauss(0, 1)                      # habilidad del alumno
            folio = f"{forma}{k+1:03d}"
            for qid in items:
                q = IDX[qid]
                # dificultad simulada: los negativos y de imagen cuestan más
                b = {"negative_choice": 0.4, "image_hotspot": 0.5, "matching_columns": 0.3,
                     "scenario_branching": 0.3}.get(q["tipo"], 0.0)
                p = 1 / (1 + math.exp(-(theta - b)))
                acierto = rnd.random() < p
                n_correctas = len([x for x in (q.get("respuesta_correcta") if isinstance(q.get("respuesta_correcta"), list) else [0,1,2]) if isinstance(x,int)]) or 3
                rc = q.get("respuesta_correcta")
                correctas = {x for x in rc if isinstance(x, int)} if isinstance(rc, list) else set()
                marcadas = []
                if acierto:
                    marcadas = sorted(correctas)
                    puntaje = 1.0
                else:
                    # marca una correcta y una incorrecta, o solo incorrectas
                    if rnd.random() < 0.5 and correctas:
                        marcadas = sorted(list(correctas)[: max(1, n_correctas - 1)])
                    marcadas += [i for i in range(10) if i not in correctas][: rnd.randint(1, 2)]
                    marcadas = sorted(set(marcadas))[:10]
                    puntaje = 0.5 if len(set(marcadas) & correctas) else 0.0
                filas.append({"folio": folio, "forma": forma, "item": qid,
                              "puntaje": puntaje, "marcadas": ";".join(map(str, marcadas)),
                              "tiempo_s": int(rnd.gauss(75, 25)), "sexo": rnd.choice("MF"),
                              "carrera": rnd.choice(["Mecánica", "Electrónica", "Industrial"])})
    return filas


def guardar(filas, path):
    with io.open(path, "w", encoding="utf-8", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(filas[0].keys()))
        w.writeheader()
        w.writerows(filas)


def pearson(x, y):
    n = len(x)
    if n < 3:
        return 0.0
    mx, my = sum(x) / n, sum(y) / n
    sx = math.sqrt(sum((a - mx) ** 2 for a in x))
    sy = math.sqrt(sum((b - my) ** 2 for b in y))
    if sx == 0 or sy == 0:
        return 0.0
    return sum((a - mx) * (b - my) for a, b in zip(x, y)) / (sx * sy)


def alfa(matriz):
    """matriz: lista de listas (alumnos × reactivos)."""
    k = len(matriz[0]) if matriz else 0
    if k < 2:
        return 0.0
    var_items = []
    for j in range(k):
        col = [fila[j] for fila in matriz]
        m = sum(col) / len(col)
        var_items.append(sum((v - m) ** 2 for v in col) / len(col))
    total = [sum(fila) for fila in matriz]
    mt = sum(total) / len(total)
    vt = sum((v - mt) ** 2 for v in total) / len(total)
    if vt == 0:
        return 0.0
    return k / (k - 1) * (1 - sum(var_items) / vt)


def analizar(filas):
    # puntaje por alumno
    por_folio = defaultdict(list)
    for r in filas:
        por_folio[r["folio"]].append(float(r["puntaje"]))
    total = {f: sum(v) for f, v in por_folio.items()}

    # por reactivo
    por_item = defaultdict(list)
    for r in filas:
        por_item[r["item"]].append(r)

    reactivos = []
    for qid, rs in por_item.items():
        q = IDX.get(qid, {})
        puntajes = [float(r["puntaje"]) for r in rs]
        p = sum(puntajes) / len(puntajes)
        # rbis: correlación reactivo–total del resto
        xs, ys = [], []
        for r in rs:
            t = total[r["folio"]] - float(r["puntaje"])
            xs.append(1.0 if float(r["puntaje"]) >= 0.999 else 0.0)
            ys.append(t)
        rbis = pearson(xs, ys)
        # D de Kelley (27 %)
        orden = sorted(por_folio, key=lambda f: total[f], reverse=True)
        n27 = max(3, int(len(orden) * 0.27))
        top, bot = set(orden[:n27]), set(orden[-n27:])
        pt = [float(r["puntaje"]) for r in rs if r["folio"] in top]
        pb = [float(r["puntaje"]) for r in rs if r["folio"] in bot]
        D = (sum(pt) / len(pt) if pt else 0) - (sum(pb) / len(pb) if pb else 0)
        tiempos = [float(r["tiempo_s"]) for r in rs if r.get("tiempo_s")]
        # distractores
        dist = Counter()
        for r in rs:
            for x in (r.get("marcadas") or "").split(";"):
                if x.strip().isdigit():
                    dist[int(x)] += 1
        correctas = set(q.get("respuesta_correcta") or [])
        falsas = sorted([k for k in dist if k not in correctas])
        muertas = [k for k in falsas if dist[k] / len(rs) < 0.05]
        reactivos.append({
            "item": qid, "tipo": q.get("tipo"), "modulo": q.get("modulo"), "n": len(rs),
            "p": round(p, 3), "rbis": round(rbis, 3), "D": round(D, 3),
            "tiempo_medio": round(sum(tiempos) / len(tiempos), 1) if tiempos else None,
            "distractores_muertos": muertas,
            "veredicto": veredicto(p, rbis, muertas),
        })
    reactivos.sort(key=lambda x: (x["tipo"] or "", x["modulo"] or "", x["item"]))

    # alfa por forma y global
    alfas = {}
    for forma in FORMAS["meta"]["forms"]:
        items = [a["item"] for a in FORMAS["asignacion"] if a["forma"] == forma]
        folios = sorted({r["folio"] for r in filas if r["forma"] == forma})
        if len(folios) < 3:
            continue
        mat = []
        for f in folios:
            fila = []
            for qid in items:
                v = [float(r["puntaje"]) for r in filas if r["folio"] == f and r["item"] == qid]
                fila.append(v[0] if v else 0.0)
            mat.append(fila)
        alfas[forma] = round(alfa(mat), 3)

    return reactivos, alfas


def veredicto(p, rbis, muertas):
    if rbis < 0:
        return "revisar clave"
    if p < 0.20 and rbis < 0.15:
        return "retirar o reescribir"
    if p > 0.95:
        return "techo: convertir en ejemplo"
    if rbis < 0.20:
        return "revisar discriminación"
    if muertas:
        return "sustituir distractores"
    return "conservar"


def informe(reactivos, alfas, n_filas, n_folios):
    por_tipo = defaultdict(list)
    for r in reactivos:
        por_tipo[r["tipo"]].append(r)
    lineas = ["# Informe del piloto psicométrico\n",
              f"Respuestas analizadas: **{n_filas}** de **{n_folios}** aplicaciones.\n",
              "\n## Consistencia\n",
              "| Forma | Alfa de Cronbach |\n|---|---:|"]
    for f, a in alfas.items():
        lineas.append(f"| {f} | {a} |")
    lineas.append("\n## Por tipo de reactivo\n")
    lineas.append("| Tipo | n | p medio | rbis medio | Tiempo medio (s) |\n|---|---:|---:|---:|---:|")
    for t, rs in sorted(por_tipo.items()):
        lineas.append(f"| {t} | {len(rs)} | {sum(r['p'] for r in rs)/len(rs):.2f} | "
                      f"{sum(r['rbis'] for r in rs)/len(rs):.2f} | "
                      f"{sum((r['tiempo_medio'] or 0) for r in rs)/len(rs):.0f} |")
    lineas.append("\n## Veredictos\n")
    cnt = Counter(r["veredicto"] for r in reactivos)
    lineas.append("| Veredicto | Reactivos |\n|---|---:|")
    for v, c in cnt.most_common():
        lineas.append(f"| {v} | {c} |")
    malos = [r for r in reactivos if r["veredicto"] != "conservar"]
    lineas.append(f"\n## Reactivos a revisar ({len(malos)})\n")
    lineas.append("| Item | Tipo | Módulo | p | rbis | D | Veredicto |\n|---|---|---|---:|---:|---:|---|")
    for r in malos[:40]:
        lineas.append(f"| {r['item']} | {r['tipo']} | {r['modulo']} | {r['p']} | {r['rbis']} | {r['D']} | {r['veredicto']} |")
    if len(malos) > 40:
        lineas.append(f"\n… y {len(malos)-40} más en `reactivos.csv`.")
    return "\n".join(lineas) + "\n"


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        return 2
    if args[0] == "--simular":
        n = int(args[1]) if len(args) > 1 else 40
        filas = simular(n)
        path = os.path.join(OUT, "respuestas_simuladas.csv")
        guardar(filas, path)
        print("respuestas simuladas:", len(filas), "->", path)
        datos = filas
    else:
        datos = leer(args[0])
    reactivos, alfas = analizar(datos)
    with io.open(os.path.join(OUT, "reactivos.csv"), "w", encoding="utf-8", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=["item", "tipo", "modulo", "n", "p", "rbis", "D",
                                            "tiempo_medio", "distractores_muertos", "veredicto"])
        w.writeheader()
        for r in reactivos:
            r = dict(r)
            r["distractores_muertos"] = ";".join(map(str, r["distractores_muertos"]))
            w.writerow(r)
    txt = informe(reactivos, alfas, len(datos), len({r["folio"] for r in datos}))
    io.open(os.path.join(OUT, "informe_piloto.md"), "w", encoding="utf-8", newline="\n").write(txt)
    print("reactivos analizados:", len(reactivos), "| alfa por forma:", alfas)
    print("informe:", os.path.join(OUT, "informe_piloto.md"))
    return 0


if __name__ == "__main__":
    sys.exit(main())

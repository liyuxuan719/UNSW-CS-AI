"""Estimate wait time in seconds on the accompanying synthetic print queue."""
import argparse
import csv
from pathlib import Path

import numpy as np


DATA = Path(__file__).with_name("queue.csv")
FIELDS = ["order", "pages_ahead", "jobs_ahead", "wait_s"]
MODELS = ("mean", "pages", "pages+jobs")


def load_queue(path=DATA):
    rows = []
    with Path(path).open(encoding="utf-8", newline="") as f:
        reader = csv.reader(f)
        if next(reader, None) != FIELDS:
            raise ValueError("Check the CSV header")
        for expected, row in enumerate(reader, start=1):
            if len(row) != 4:
                raise ValueError(f"Expected 4 fields at record {expected}")
            order, pages, jobs, seconds = map(int, row)
            if order != expected or not 1 <= jobs <= pages <= 1000:
                raise ValueError(f"Invalid order or queue at record {expected}")
            if not 0 <= seconds <= 3600:
                raise ValueError(f"Invalid time at record {expected}")
            rows.append((pages, jobs, seconds))
    if len(rows) != 48:
        raise ValueError("This experiment needs 48 records")
    table = np.asarray(rows, dtype=float)
    return table[:, :2], table[:, 2]


def design(x, model):
    columns = MODELS.index(model)
    return np.column_stack((np.ones(len(x)), x[:, :columns]))


def fit(x, y, model):
    matrix = design(x, model)
    weights, _, rank, _ = np.linalg.lstsq(matrix, y, rcond=None)
    if rank < matrix.shape[1]:
        raise ValueError("Training columns are linearly dependent")
    return weights


def mae(y, predicted):
    if y.shape != predicted.shape or y.ndim != 1 or y.size == 0:
        raise ValueError("Expected matching nonempty vectors")
    return float(np.mean(np.abs(y - predicted)))


def choose(x_train, y_train, x_valid, y_valid):
    weights = {}
    scores = {}
    for model in MODELS:
        weights[model] = fit(x_train, y_train, model)
        predicted = design(x_valid, model) @ weights[model]
        scores[model] = mae(y_valid, predicted)
    best = min(MODELS, key=scores.get)
    return best, weights, scores


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--final", action="store_true", help="evaluate held-out data")
    args = parser.parse_args()
    x, y = load_queue()
    best, weights, scores = choose(x[:24], y[:24], x[24:36], y[24:36])
    for name in MODELS:
        print(f"valid {name} MAE={scores[name]:.3f} s")
    print("selected", best)
    print("weights", " ".join(f"{v:.4f}" for v in weights[best]))
    if not args.final:
        return

    target = y[36:]
    prediction = design(x[36:], best) @ weights[best]
    baseline = design(x[36:], "mean") @ weights["mean"]
    print(f"test mean MAE={mae(target, baseline):.3f} s")
    print(f"test selected MAE={mae(target, prediction):.3f} s")
    for label, part in [("early", slice(0, 6)), ("late", slice(6, 12))]:
        error = prediction[part] - target[part]
        print(f"{label} MAE={mae(target[part], prediction[part]):.3f} s"
              f" bias={np.mean(error):+.3f} s")
    print(f"first prediction={prediction[0]:.2f} actual={target[0]:.0f} s")


if __name__ == "__main__":
    main()

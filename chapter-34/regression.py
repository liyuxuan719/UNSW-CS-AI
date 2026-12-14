"""A synthetic walking-time experiment. All times are in minutes."""

import numpy as np


def predict(x, center, w, b):
    return w * (x - center) + b


def mse(actual, prediction):
    if actual.shape != prediction.shape or actual.size == 0:
        raise ValueError("Expected non-empty arrays of identical shape")
    return float(np.mean((prediction - actual) ** 2))


def fit(x, y, rate=0.2, steps=40):
    if x.ndim != 1 or x.shape != y.shape or x.size == 0:
        raise ValueError("Expected two non-empty vectors of equal length")
    center = float(x.mean())
    u = x - center
    w, b = 0.0, 0.0
    for _ in range(steps):
        error = predict(x, center, w, b) - y
        dw = 2.0 * np.mean(error * u)
        db = 2.0 * np.mean(error)
        w, b = w - rate * dw, b - rate * db
    return center, float(w), float(b)


def main():
    train_x = np.array([1.0, 2.0, 3.0, 4.0])
    train_y = np.array([4.0, 5.0, 7.0, 8.0])
    valid_x = np.array([1.5, 3.5])
    valid_y = np.array([5.0, 7.0])

    baseline = float(train_y.mean())
    model = fit(train_x, train_y)
    print("center=%.3f w=%.3f b=%.3f" % model)
    for name, x, y in [("train", train_x, train_y),
                       ("valid", valid_x, valid_y)]:
        flat = np.full_like(y, baseline, dtype=float)
        line = predict(x, *model)
        print(f"{name} baseline={mse(y, flat):.3f} line={mse(y, line):.3f}")

    # Fix the choice before looking at the test labels.
    use_line = mse(valid_y, predict(valid_x, *model)) < mse(
        valid_y, np.full_like(valid_y, baseline, dtype=float)
    )
    print("selected=" + ("line" if use_line else "baseline"))
    test_x = np.array([2.5, 5.0])
    test_y = np.array([6.5, 10.0])
    final = (predict(test_x, *model) if use_line
             else np.full_like(test_x, baseline, dtype=float))
    print(f"test selected_mse={mse(test_y, final):.3f}")


if __name__ == "__main__":
    main()

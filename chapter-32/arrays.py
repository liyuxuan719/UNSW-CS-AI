"""A two-column NumPy lab. Run with Python 3.9+ and NumPy 1.24+."""

import numpy as np


def minutes_table(data):
    x = np.asarray(data, dtype=np.float64)
    if x.ndim != 2 or x.shape[1] != 2:
        raise ValueError("expected two columns")
    if np.isinf(x).any() or (x < 0).any() or (x > 1440).any():
        raise ValueError("minutes out of range")
    return x


def fit_means(training):
    x = minutes_table(training)
    if np.isnan(x).all(axis=0).any():
        raise ValueError("empty training column")
    return np.nanmean(x, axis=0)


def fill_missing(data, means):
    x = minutes_table(data)
    m = np.asarray(means, dtype=np.float64)
    if m.shape != (2,) or not np.isfinite(m).all():
        raise ValueError("expected two finite means")
    if (m < 0).any() or (m > 1440).any():
        raise ValueError("means out of range")
    return np.where(np.isnan(x), m, x)


def main():
    train = [[10, 30], [30, np.nan], [50, 70]]
    valid = [[90, np.nan], [np.nan, 20]]
    means = fit_means(train)
    clean_train = fill_missing(train, means)
    clean_valid = fill_missing(valid, means)
    weights = np.array([0.25, 0.75])
    print("Means:", means.tolist())
    print("Train:", clean_train.tolist())
    print("Valid:", clean_valid.tolist())
    print("Centered:", (clean_valid - means).tolist())
    print("Scores:", (clean_valid @ weights).tolist())


if __name__ == "__main__":
    main()

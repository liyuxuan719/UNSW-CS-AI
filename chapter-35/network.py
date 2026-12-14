"""Full-batch XOR with an analytic and numerical gradient check."""

import numpy as np


def loss_grad(theta, x, y):
    if (theta.shape != (9,) or x.ndim != 2 or x.shape[1] != 2
            or len(x) == 0 or y.shape != (len(x),)):
        raise ValueError("Check parameter, input and label shapes")
    w = theta[:4].reshape(2, 2)
    b = theta[4:6]
    v = theta[6:8]
    c = theta[8]
    hidden = np.tanh(x @ w + b)
    logits = hidden @ v + c
    prob = np.exp(-np.logaddexp(0.0, -logits))
    loss = np.mean(np.logaddexp(0.0, logits) - y * logits)

    delta = (prob - y) / len(x)
    dv = hidden.T @ delta
    dc = delta.sum()
    dz = (delta[:, None] * v) * (1.0 - hidden ** 2)
    dw = x.T @ dz
    db = dz.sum(axis=0)
    return float(loss), np.concatenate((dw.ravel(), db, dv, [dc])), prob


def check_gradient(theta, x, y):
    step = 1e-5
    numeric = np.empty_like(theta)
    for j in range(theta.size):
        offset = np.zeros_like(theta)
        offset[j] = step
        plus = loss_grad(theta + offset, x, y)[0]
        minus = loss_grad(theta - offset, x, y)[0]
        numeric[j] = (plus - minus) / (2 * step)
    analytic = loss_grad(theta, x, y)[1]
    return float(np.max(np.abs(numeric - analytic)))


def main():
    x = np.array([[0., 0.], [0., 1.], [1., 0.], [1., 1.]])
    y = np.array([0., 1., 1., 0.])
    theta = np.array([0., 0.5, 0.5, -0.5, 0., -0.5, 1., -1., 0.])

    error = check_gradient(theta, x, y)
    if not np.isfinite(error) or error > 1e-7:
        raise ArithmeticError("Check the gradient")
    print("gradient check passed")
    print(f"initial loss={loss_grad(theta, x, y)[0]:.6f}")
    for _ in range(2000):
        _, grad, _ = loss_grad(theta, x, y)
        theta -= 0.5 * grad
    loss, _, prob = loss_grad(theta, x, y)
    print(f"final loss={loss:.6f}")
    for pair, p in zip(x.astype(int), prob):
        print(f"{pair[0]}{pair[1]} p={p:.4f} label={int(p >= 0.5)}")


if __name__ == "__main__":
    main()

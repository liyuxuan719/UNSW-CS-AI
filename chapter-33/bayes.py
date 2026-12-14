"""Synthetic LED quality checks with Python's standard library."""

from random import Random


def posterior(prior, hit, false_alarm):
    if not all(0 <= p <= 1 for p in (prior, hit, false_alarm)):
        raise ValueError("probabilities must be in [0, 1]")
    flagged = prior * hit + (1 - prior) * false_alarm
    if flagged == 0:
        raise ValueError("no flags are possible")
    return prior * hit / flagged


def simulate(n, prior, hit, false_alarm, seed):
    if not isinstance(n, int) or isinstance(n, bool) or n <= 0:
        raise ValueError("n must be a positive integer")
    posterior(prior, hit, false_alarm)
    rng = Random(seed)
    true_flags = 0
    false_flags = 0
    for _ in range(n):
        defective = rng.random() < prior
        rate = hit if defective else false_alarm
        flagged = rng.random() < rate
        if flagged:
            if defective:
                true_flags += 1
            else:
                false_flags += 1
    return true_flags, false_flags


def main():
    prior, hit, false_alarm = 0.02, 0.90, 0.03
    exact = posterior(prior, hit, false_alarm)
    print(f"Theory: {exact:.6f}")
    for n in (3, 10, 1000, 100000):
        good_call, bad_call = simulate(n, prior, hit, false_alarm, seed=3)
        total = good_call + bad_call
        estimate = f"{good_call / total:.6f}" if total else "undefined"
        print(f"n={n} true={good_call} false={bad_call} estimate={estimate}")


if __name__ == "__main__":
    main()

import re
import sys

CAPACITY = 300
PASS_MARK = 50


def parse_score(token):
    if re.fullmatch(r"[+-]?[0-9]+", token) is None:
        raise ValueError("Invalid score")
    digits = token.lstrip("+-").lstrip("0") or "0"
    if len(digits) > 3:
        raise ValueError("Invalid score")
    score = int(digits)
    if token.startswith("-"):
        score = -score
    if not 0 <= score <= 100:
        raise ValueError("Invalid score")
    return score


def read_scores(stream):
    scores = []
    for line in stream:
        for token in line.split():
            score = parse_score(token)
            if len(scores) >= CAPACITY:
                raise ValueError("Too many scores")
            scores.append(score)
    if not scores:
        raise ValueError("No scores")
    return scores


def summarize(scores):
    passed = 0
    for score in scores:
        if score >= PASS_MARK:
            passed += 1
    return {"passed": passed, "min": min(scores), "max": max(scores)}


def main():
    try:
        scores = read_scores(sys.stdin)
    except (OSError, UnicodeError):
        print("Invalid score")
        return 1
    except ValueError as error:
        print(error)
        return 1
    result = summarize(scores)
    print("Passed:", result["passed"])
    print("Min:", result["min"])
    print("Max:", result["max"])
    return 0


if __name__ == "__main__":
    sys.exit(main())

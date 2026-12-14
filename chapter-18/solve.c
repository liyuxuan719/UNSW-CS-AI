#include <ctype.h>
#include <stdio.h>

#define LIMIT 1000

int skip_space(void) {
    int ch = getchar();
    while (ch != EOF && isspace(ch)) {
        ch = getchar();
    }
    return ch;
}

int read_integer(long *out) {
    int ch = skip_space();
    int sign = 1;
    if (ch == '+' || ch == '-') {
        if (ch == '-') {
            sign = -1;
        }
        ch = getchar();
    }
    if (ch < '0' || ch > '9') {
        return 0;
    }
    long value = 0;
    while (ch >= '0' && ch <= '9') {
        value = value * 10 + (ch - '0');
        if (value > LIMIT) {
            return 0;
        }
        ch = getchar();
    }
    if (ch != EOF && !isspace(ch)) {
        return 0;
    }
    *out = sign * value;
    return 1;
}

void swap(long *x, long *y) {
    long temp = *x;
    *x = *y;
    *y = temp;
}

double ratio(long numerator, long denominator) {
    if (numerator == 0) {
        return 0.0;
    }
    return (double)numerator / denominator;
}

void solve(long a, long b, long r, long c, long d, long s) {
    if (a == 0 && c == 0) {
        if (b == 0 && d == 0) {
            puts(r == 0 && s == 0 ? "Infinite solutions" : "No solution");
        } else {
            puts(b * s == d * r ? "Infinite solutions" : "No solution");
        }
        return;
    }
    if (a == 0) {
        swap(&a, &c);
        swap(&b, &d);
        swap(&r, &s);
    }

    long pivot = a * d - c * b;
    long rhs = a * s - c * r;
    if (pivot == 0) {
        puts(rhs == 0 ? "Infinite solutions" : "No solution");
        return;
    }
    double y = ratio(rhs, pivot);
    double x = ratio(d * r - b * s, pivot);
    printf("Unique: x=%.6f y=%.6f\n", x, y);
}

int main(void) {
    long values[6];
    for (int i = 0; i < 6; i++) {
        if (!read_integer(&values[i])) {
            puts("Invalid input");
            return 1;
        }
    }
    if (skip_space() != EOF || ferror(stdin)) {
        puts("Invalid input");
        return 1;
    }
    solve(values[0], values[1], values[2], values[3], values[4], values[5]);
    return 0;
}

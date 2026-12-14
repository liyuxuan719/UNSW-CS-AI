#include <stdio.h>

double rate(double t) {
    return 1.0 + t * t;
}

int main(void) {
    int parts[] = {3, 6, 30};
    for (int k = 0; k < 3; k++) {
        int n = parts[k];
        double dt = 3.0 / n;
        double left = 0.0;
        double right = 0.0;
        for (int i = 0; i < n; i++) {
            left += rate(i * dt) * dt;
            right += rate((i + 1) * dt) * dt;
        }
        printf("%d %.3f %.3f\n", n, left, right);
    }
    return 0;
}

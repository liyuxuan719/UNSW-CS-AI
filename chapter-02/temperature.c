#include <stdio.h>

int main(void) {
    double celsius;
    if (scanf("%lf", &celsius) != 1) {
        printf("Invalid input\n");
        return 1;
    }

    double fahrenheit = celsius * (9.0 / 5.0) + 32.0;
    printf("Fahrenheit: %.2f\n", fahrenheit);
    return 0;
}

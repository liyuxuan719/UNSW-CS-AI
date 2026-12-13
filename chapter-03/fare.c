#include <stdio.h>

#define FREE_MINUTES 10
#define DISCOUNT_AFTER 30
#define MAX_MINUTES 1440
#define STANDARD_RATE 20
#define DISCOUNT_RATE 10

int main(void) {
    int minutes;
    if (scanf("%d", &minutes) != 1 || minutes < 0 || minutes > MAX_MINUTES) {
        printf("Invalid input\n");
        return 1;
    }

    int cents;
    if (minutes <= FREE_MINUTES) {
        cents = 0;
    } else if (minutes <= DISCOUNT_AFTER) {
        cents = (minutes - FREE_MINUTES) * STANDARD_RATE;
    } else {
        int standard_minutes = DISCOUNT_AFTER - FREE_MINUTES;
        int extra_minutes = minutes - DISCOUNT_AFTER;
        cents = standard_minutes * STANDARD_RATE + extra_minutes * DISCOUNT_RATE;
    }

    printf("Fare: %d cents\n", cents);
    return 0;
}

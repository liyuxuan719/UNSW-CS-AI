#include <stdio.h>

#define CAPACITY 300
#define WIDTH 20
#define BANDS 5

int main(void) {
    int scores[CAPACITY];
    int count = 0;
    int score;
    int result = scanf("%d", &score);

    while (result == 1) {
        if (score < 0 || score > 100) {
            printf("Invalid score\n");
            return 1;
        }
        if (count >= CAPACITY) {
            printf("Too many scores\n");
            return 1;
        }
        scores[count] = score;
        count++;
        result = scanf("%d", &score);
    }
    if (result != EOF || ferror(stdin)) {
        printf("Invalid score\n");
        return 1;
    }
    if (count == 0) {
        printf("No scores\n");
        return 1;
    }

    int frequency[BANDS] = {0};
    for (int i = 0; i < count; i++) {
        int band = scores[i] / WIDTH;
        if (scores[i] == 100) {
            band = BANDS - 1;
        }
        frequency[band]++;
    }

    for (int band = 0; band < BANDS; band++) {
        int low = band * WIDTH;
        int high = low + WIDTH - 1;
        if (band == BANDS - 1) {
            high = 100;
        }
        printf("%d-%d: %d", low, high, frequency[band]);
        if (frequency[band] > 0) {
            printf(" ");
        }
        for (int star = 0; star < frequency[band]; star++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}

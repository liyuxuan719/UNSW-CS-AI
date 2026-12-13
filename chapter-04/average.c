#include <stdio.h>

int main(void) {
    const int max_scores = 300;
    int count = 0;
    int sum = 0;
    int score;
    int result = scanf("%d", &score);

    while (result == 1) {
        if (score < 0 || score > 100) {
            printf("Invalid score\n");
            return 1;
        }
        if (count >= max_scores) {
            printf("Too many scores\n");
            return 1;
        }

        sum += score;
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

    double average = (double) sum / count;
    printf("Average: %.2f\n", average);
    return 0;
}

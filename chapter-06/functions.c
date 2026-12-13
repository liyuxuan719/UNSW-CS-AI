#include <stdio.h>

#define CAPACITY 300
#define PASS_MARK 50

int is_pass(int score);
int count_passes(const int scores[], int count);
int minimum(const int scores[], int count);
int maximum(const int scores[], int count);
void print_summary(const int scores[], int count);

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

    print_summary(scores, count);
    return 0;
}

int is_pass(int score) {
    return score >= PASS_MARK;
}

int count_passes(const int scores[], int count) {
    int passed = 0;
    for (int i = 0; i < count; i++) {
        if (is_pass(scores[i])) {
            passed++;
        }
    }
    return passed;
}

// Both minimum and maximum require at least one score.
int minimum(const int scores[], int count) {
    int low = scores[0];
    for (int i = 1; i < count; i++) {
        if (scores[i] < low) {
            low = scores[i];
        }
    }
    return low;
}

int maximum(const int scores[], int count) {
    int high = scores[0];
    for (int i = 1; i < count; i++) {
        if (scores[i] > high) {
            high = scores[i];
        }
    }
    return high;
}

void print_summary(const int scores[], int count) {
    int passed = count_passes(scores, count);
    int low = minimum(scores, count);
    int high = maximum(scores, count);
    printf("Passed: %d\n", passed);
    printf("Min: %d\n", low);
    printf("Max: %d\n", high);
}

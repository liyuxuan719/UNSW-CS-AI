#include <ctype.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

// Read one unsigned decimal token. Call with 0 <= limit <= 1000.
int read_number(int *out, int limit) {
    int ch = getchar();
    while (ch != EOF && isspace(ch)) {
        ch = getchar();
    }
    if (ch == EOF) {
        return 0;
    }

    int value = 0;
    while (ch != EOF && !isspace(ch)) {
        if (ch < '0' || ch > '9') {
            return 0;
        }
        value = value * 10 + (ch - '0');
        if (value > limit) {
            return 0;
        }
        ch = getchar();
    }
    if (ferror(stdin)) {
        return 0;
    }
    *out = value;
    return 1;
}

void print_reverse(const int *scores, int count) {
    for (int i = count; i > 0; i--) {
        printf("%d", scores[i - 1]);
        if (i > 1) {
            printf(" ");
        }
    }
    printf("\n");
}

int main(void) {
    int count;
    if (!read_number(&count, 1000)) {
        printf("Invalid count\n");
        return 1;
    }
    if (count == 0) {
        printf("Empty\n");
        return 0;
    }

    int *scores = NULL;
    if ((size_t) count > SIZE_MAX / sizeof *scores) {
        printf("Allocation failed\n");
        return 1;
    }
    scores = malloc((size_t) count * sizeof *scores);
    if (scores == NULL) {
        printf("Allocation failed\n");
        return 1;
    }

    for (int i = 0; i < count; i++) {
        if (!read_number(&scores[i], 100)) {
            free(scores);
            printf("Invalid score\n");
            return 1;
        }
    }

    print_reverse(scores, count);
    free(scores);
    return 0;
}

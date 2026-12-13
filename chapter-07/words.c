#include <stdint.h>
#include <stdio.h>

int is_separator(char c) {
    return c == ' ' || c == '\t' || c == '\n'
        || c == '\r' || c == '\v' || c == '\f';
}

int main(void) {
    char text[8];
    size_t words = 0;
    int in_word = 0;

    while (fgets(text, sizeof text, stdin) != NULL) {
        for (size_t i = 0; text[i] != '\0'; i++) {
            if (is_separator(text[i])) {
                in_word = 0;
            } else if (!in_word) {
                if (words == SIZE_MAX) {
                    printf("Too many words\n");
                    return 1;
                }
                words++;
                in_word = 1;
            }
        }
    }

    if (ferror(stdin)) {
        printf("Input error\n");
        return 1;
    }
    printf("Words: %zu\n", words);
    return 0;
}

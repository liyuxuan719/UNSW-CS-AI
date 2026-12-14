#include <limits.h>
#include <stdio.h>

_Static_assert(CHAR_BIT == 8, "This viewer needs 8-bit bytes");

void print_bits(unsigned int byte) {
    for (int bit = 7; bit >= 0; bit--) {
        putchar('0' + ((byte >> bit) & 1u));
    }
}

int main(void) {
    int ch;
    while ((ch = getchar()) != EOF) {
        unsigned int byte = (unsigned int)ch;
        int signed_value = (ch < 128) ? ch : ch - 256;
        printf("%02X ", byte);
        print_bits(byte);
        printf(" %u %d\n", byte, signed_value);
    }
    if (ferror(stdin)) {
        puts("Read error");
        return 1;
    }
    return 0;
}

#include <ctype.h>
#include <stdio.h>

#define CAPACITY 64
#define MAX_ID 9999

int first_index(const int a[], int n, int target) {
    int lo = 0;
    int hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    if (lo < n && a[lo] == target) {
        return lo;
    }
    return -1;
}

// 1 = one ID, 0 = clean end of input, -1 = malformed input or read error.
int read_id(int *out) {
    int ch = getchar();
    while (ch != EOF && isspace(ch)) {
        ch = getchar();
    }
    if (ch == EOF) {
        return ferror(stdin) ? -1 : 0;
    }
    if (ch < '0' || ch > '9') {
        return -1;
    }

    int value = 0;
    while (ch >= '0' && ch <= '9') {
        int digit = ch - '0';
        if (value > (MAX_ID - digit) / 10) {
            return -1;
        }
        value = value * 10 + digit;
        ch = getchar();
    }
    if (ferror(stdin) || (ch != EOF && !isspace(ch))) {
        return -1;
    }
    *out = value;
    return 1;
}

int main(void) {
    int target;
    if (read_id(&target) != 1) {
        puts("Invalid input");
        return 1;
    }

    int a[CAPACITY];
    int n = 0;
    int x;
    int status;
    while ((status = read_id(&x)) == 1) {
        if (n == CAPACITY) {
            puts("Too many values");
            return 1;
        }
        if (n > 0 && x < a[n - 1]) {
            puts("Not sorted");
            return 1;
        }
        a[n++] = x;
    }
    if (status < 0) {
        puts("Invalid input");
        return 1;
    }
    printf("%d\n", first_index(a, n, target));
    return 0;
}

#include <ctype.h>
#include <stdio.h>

enum { CAPACITY = 4 };

struct desk {
    char queue[CAPACITY];
    char stack[CAPACITY];
    int front;
    int count;
};

void arrive(struct desk *d, char name) {
    if (d->count == CAPACITY) {
        puts("Full");
        return;
    }
    int tail = (d->front + d->count) % CAPACITY;
    d->queue[tail] = name;
    d->stack[d->count] = name;
    d->count++;
}

void serve(struct desk *d) {
    if (d->count == 0) {
        puts("Empty");
        return;
    }
    printf("FIFO: %c LIFO: %c\n",
           d->queue[d->front], d->stack[d->count - 1]);
    d->front = (d->front + 1) % CAPACITY;
    d->count--;
}

void show(const struct desk *d) {
    printf("Queue:");
    for (int i = 0; i < d->count; i++) {
        printf(" %c", d->queue[(d->front + i) % CAPACITY]);
    }
    printf("\nStack:");
    for (int i = d->count - 1; i >= 0; i--) {
        printf(" %c", d->stack[i]);
    }
    printf("\n");
}

int main(void) {
    struct desk d = {0};
    int ch;
    while ((ch = getchar()) != EOF) {
        if (isspace(ch)) {
            continue;
        }
        if (ch >= 'A' && ch <= 'Z') {
            arrive(&d, (char)ch);
        } else if (ch == '-') {
            serve(&d);
        } else if (ch == '?') {
            show(&d);
        } else {
            puts("Invalid input");
            return 1;
        }
    }
    if (ferror(stdin)) {
        puts("Input error");
        return 1;
    }
    return 0;
}

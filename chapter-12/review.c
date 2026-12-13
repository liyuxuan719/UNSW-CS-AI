#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>

#define TOPICS 5
#define LIMIT 300

struct topic {
    int attempts;
    int correct;
};

struct node {
    int id;
    struct node *next;
};

int pending(const struct node *head, int id) {
    for (const struct node *p = head; p != NULL; p = p->next) {
        if (p->id == id) {
            return 1;
        }
    }
    return 0;
}

struct node *mark_done(struct node *head, int id) {
    struct node *prev = NULL;
    struct node *p = head;
    while (p != NULL && p->id != id) {
        prev = p;
        p = p->next;
    }
    if (p != NULL) {
        if (prev == NULL) {
            head = p->next;
        } else {
            prev->next = p->next;
        }
        free(p);
    }
    return head;
}

void report(const struct topic topics[], const struct node *head) {
    for (int i = 0; i < TOPICS; i++) {
        if (topics[i].attempts > 0) {
            printf("%d: %d/%d\n", i + 1, topics[i].correct, topics[i].attempts);
        }
    }
    printf("Review:");
    if (head == NULL) {
        printf(" none");
    }
    for (const struct node *p = head; p != NULL; p = p->next) {
        printf(" %d", p->id);
    }
    printf("\n");
}

int main(void) {
    struct topic topics[TOPICS] = {0};
    struct node *head = NULL;
    int total = 0;
    int status = 0;
    int event;

    while ((event = getchar()) != EOF) {
        if (isspace(event)) {
            continue;
        }
        int digit = getchar();
        if ((event != 'F' && event != 'P') ||
            digit < '1' || digit > '0' + TOPICS) {
            status = 1;
            break;
        }
        if (total == LIMIT) {
            status = 2;
            break;
        }

        int id = digit - '0';
        if (event == 'P') {
            head = mark_done(head, id);
            topics[id - 1].correct++;
        } else if (!pending(head, id)) {
            struct node *fresh = malloc(sizeof *fresh);
            if (fresh == NULL) {
                status = 3;
                break;
            }
            fresh->id = id;
            fresh->next = head;
            head = fresh;
        }
        topics[id - 1].attempts++;
        total++;
    }

    if (ferror(stdin)) {
        status = 1;
    }
    if (status == 0) {
        report(topics, head);
    } else if (status == 1) {
        puts("Invalid input");
    } else if (status == 2) {
        puts("Too many events");
    } else {
        puts("Out of memory");
    }

    while (head != NULL) {
        struct node *next = head->next;
        free(head);
        head = next;
    }
    return status;
}

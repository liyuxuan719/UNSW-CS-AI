#include <stdio.h>
#include <stdlib.h>

struct node {
    int id;
    struct node *next;
};

struct node *push_front(struct node *head, int id) {
    struct node *fresh = malloc(sizeof *fresh);
    if (fresh == NULL) {
        return NULL;
    }
    fresh->id = id;
    fresh->next = head;
    return fresh;
}

void print_list(const struct node *head) {
    if (head == NULL) {
        puts("Empty");
        return;
    }
    printf("Tasks:");
    const struct node *cur = head;
    while (cur != NULL) {
        printf(" %d", cur->id);
        cur = cur->next;
    }
    putchar('\n');
}

struct node *remove_first(struct node *head, int id) {
    struct node *prev = NULL;
    struct node *cur = head;
    while (cur != NULL && cur->id != id) {
        prev = cur;
        cur = cur->next;
    }
    if (cur == NULL) {
        return head;
    }
    if (prev == NULL) {
        head = cur->next;
    } else {
        prev->next = cur->next;
    }
    free(cur);
    return head;
}

void free_list(struct node *head) {
    while (head != NULL) {
        struct node *next = head->next;
        free(head);
        head = next;
    }
}

int line_end(int c) {
    return c == '\n' || (c == EOF && !ferror(stdin));
}

// IDs have one to four digits and no leading zero.
int read_id(void) {
    int c = getchar();
    if (c < '1' || c > '9') {
        return 0;
    }
    int id = 0;
    while (c >= '0' && c <= '9') {
        if (id > 999) {
            return 0;
        }
        id = id * 10 + (c - '0');
        c = getchar();
    }
    if (!line_end(c)) {
        return 0;
    }
    return id;
}

int main(void) {
    struct node *head = NULL;
    int status = 0;
    int cmd;
    while ((cmd = getchar()) != EOF) {
        if (cmd == '?' || cmd == 'q') {
            if (!line_end(getchar())) {
                status = 1;
                break;
            }
            if (cmd == 'q') {
                break;
            }
            print_list(head);
        } else if (cmd == '+' || cmd == '-') {
            int id = read_id();
            if (id == 0) {
                status = 1;
                break;
            }
            if (cmd == '+') {
                struct node *new_head = push_front(head, id);
                if (new_head == NULL) {
                    status = 2;
                    break;
                }
                head = new_head;
            } else {
                head = remove_first(head, id);
            }
        } else {
            status = 1;
            break;
        }
    }
    if (ferror(stdin)) {
        status = 1;
    }
    free_list(head);
    if (status == 1) {
        puts("Invalid input");
    } else if (status == 2) {
        puts("Out of memory");
    }
    return status;
}

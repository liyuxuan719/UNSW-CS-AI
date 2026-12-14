#include <stdio.h>

enum { SIDE = 20, LIMIT = SIDE * SIDE, UNSEEN = -1 };

struct grid {
    char cell[LIMIT];
    int width;
    int size;
    int start;
    int goal;
};

int read_grid(struct grid *g) {
    int cols = 0;
    int ch;
    while ((ch = getchar()) != EOF) {
        if (ch == '\r') {
            ch = getchar();
            if (ch != '\n') {
                return 0;
            }
        }
        if (ch == '\n') {
            if (cols == 0) {
                return 0;
            }
            if (g->width == 0) {
                g->width = cols;
            }
            if (cols != g->width) {
                return 0;
            }
            cols = 0;
            continue;
        }
        if (cols == SIDE || g->size == LIMIT ||
            (g->width > 0 && g->size == SIDE * g->width)) {
            return 0;
        }
        if (ch == 'S' && g->start == UNSEEN) {
            g->start = g->size;
        } else if (ch == 'G' && g->goal == UNSEEN) {
            g->goal = g->size;
        } else if (ch != '.' && ch != '#') {
            return 0;
        }
        g->cell[g->size++] = (char)ch;
        cols++;
    }
    if (g->width == 0) {
        g->width = cols;
    }
    return !ferror(stdin) && g->start != UNSEEN && g->goal != UNSEEN
        && (cols == 0 || cols == g->width);
}

void search(const struct grid *g) {
    const int dr[] = {0, 1, 0, -1};
    const int dc[] = {1, 0, -1, 0};
    const char moves[] = "RDLU";
    int parent[LIMIT];
    char via[LIMIT];
    int queue[LIMIT];
    int front = 0;
    int end = 0;
    int rows = g->size / g->width;

    for (int i = 0; i < g->size; i++) {
        parent[i] = UNSEEN;
    }
    parent[g->start] = g->start;
    queue[end++] = g->start;

    while (front < end && parent[g->goal] == UNSEEN) {
        int u = queue[front++];
        for (int k = 0; k < 4; k++) {
            int r = u / g->width + dr[k];
            int c = u % g->width + dc[k];
            if (r < 0 || r >= rows || c < 0 || c >= g->width) {
                continue;
            }
            int v = r * g->width + c;
            if (g->cell[v] == '#' || parent[v] != UNSEEN) {
                continue;
            }
            parent[v] = u;
            via[v] = moves[k];
            queue[end++] = v;
        }
    }

    if (parent[g->goal] == UNSEEN) {
        puts("No path");
        return;
    }

    char reversed[LIMIT];
    int steps = 0;
    for (int v = g->goal; v != g->start; v = parent[v]) {
        reversed[steps++] = via[v];
    }
    printf("Steps: %d\nPath: ", steps);
    while (steps > 0) {
        putchar(reversed[--steps]);
    }
    putchar('\n');
}

int main(void) {
    struct grid g = {.start = UNSEEN, .goal = UNSEEN};
    if (!read_grid(&g)) {
        puts("Invalid maze");
        return 1;
    }
    search(&g);
    return 0;
}

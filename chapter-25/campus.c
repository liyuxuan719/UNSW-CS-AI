#include <stdio.h>

enum { A, B, C, D, E, F, G, N };

int main(void) {
    const char labels[] = "ABCDEFG";
    const int adj[N][N] = {
        {0, 1, 0, 1, 0, 0, 0},
        {1, 0, 1, 0, 1, 0, 0},
        {0, 1, 0, 0, 0, 1, 0},
        {1, 0, 0, 0, 1, 0, 0},
        {0, 1, 0, 1, 0, 1, 0},
        {0, 0, 1, 0, 1, 0, 1},
        {0, 0, 0, 0, 0, 1, 0}
    };
    int degree[N] = {0};
    int edges = 0;
    int sum = 0;

    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            int entry = adj[i][j];
            if ((entry != 0 && entry != 1) ||
                (i == j && entry != 0) || entry != adj[j][i]) {
                printf("Invalid matrix at %c-%c\n", labels[i], labels[j]);
                return 1;
            }
            degree[i] += entry;
            if (i < j) {
                edges += entry;
            }
        }
        sum += degree[i];
    }

    printf("Degrees:");
    for (int i = 0; i < N; i++) {
        printf(" %c=%d", labels[i], degree[i]);
    }
    printf("\nEdges: %d\nDegree sum: %d\n", edges, sum);
    printf("A-B: %s\n", adj[A][B] ? "yes" : "no");
    printf("A-F: %s\n", adj[A][F] ? "yes" : "no");
    if (sum != 2 * edges || adj[A][B] != 1 || adj[A][F] != 0) {
        puts("Checks: failed");
        return 1;
    }
    puts("Checks: passed");
    return 0;
}

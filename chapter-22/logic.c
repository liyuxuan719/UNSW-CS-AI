#include <stdio.h>

#define STUDENTS 3
#define SLOTS 3

int main(void) {
    const int free_at[STUDENTS][SLOTS] = {
        {1, 1, 0},
        {0, 1, 1},
        {1, 0, 1}
    };

    int each_has_a_slot = 1;
    for (int s = 0; s < STUDENTS; s++) {
        int found = 0;
        for (int t = 0; t < SLOTS; t++) {
            if (free_at[s][t]) {
                found = 1;
                break;
            }
        }
        if (!found) {
            each_has_a_slot = 0;
            break;
        }
    }

    int shared_slot_exists = 0;
    for (int t = 0; t < SLOTS; t++) {
        int all_free = 1;
        for (int s = 0; s < STUDENTS; s++) {
            if (!free_at[s][t]) {
                all_free = 0;
                break;
            }
        }
        if (all_free) {
            shared_slot_exists = 1;
            break;
        }
    }

    printf("Each: %d\n", each_has_a_slot);
    printf("Shared: %d\n", shared_slot_exists);
    return 0;
}

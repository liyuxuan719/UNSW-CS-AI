#include <stdio.h>

#define CAPACITY 5

struct student {
    int id;
    int score;
};

struct student make_student(int id, int score) {
    struct student record = {.id = id, .score = score};
    return record;
}

int find_index(const struct student students[], int count, int id) {
    for (int i = 0; i < count; i++) {
        if (students[i].id == id) {
            return i;
        }
    }
    return -1;
}

void print_student(struct student record) {
    printf("ID %d: %d\n", record.id, record.score);
}

int main(void) {
    struct student students[CAPACITY];
    int count = 0;
    int id;
    int score;
    int result = scanf("%d %d", &id, &score);

    while (result == 2) {
        if (id <= 0 || score < 0 || score > 100) {
            printf("Invalid record\n");
            return 1;
        }
        if (find_index(students, count, id) != -1) {
            printf("Duplicate ID\n");
            return 1;
        }
        if (count >= CAPACITY) {
            printf("Too many records\n");
            return 1;
        }
        students[count] = make_student(id, score);
        count++;
        result = scanf("%d %d", &id, &score);
    }

    if (result != EOF || ferror(stdin)) {
        printf("Invalid record\n");
        return 1;
    }
    if (count == 0) {
        printf("No records\n");
        return 1;
    }

    for (int i = 0; i < count; i++) {
        print_student(students[i]);
    }
    return 0;
}

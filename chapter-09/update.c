#include <stdio.h>

#define CAPACITY 5

struct student {
    int id;
    int score;
};

struct student *find_student(struct student students[], int count, int id) {
    for (int i = 0; i < count; i++) {
        if (students[i].id == id) {
            return &students[i];
        }
    }
    return NULL;
}

int set_score(struct student *target, int score) {
    if (target == NULL || score < 0 || score > 100) {
        return 0;
    }
    target->score = score;
    return 1;
}

int main(void) {
    struct student students[CAPACITY] = {
        {101, 70}, {205, 82}, {309, 91}
    };
    int count = 3;
    int id;
    int score;
    char extra;

    if (scanf("%d%d %c", &id, &score, &extra) != 2 || ferror(stdin)
        || id <= 0 || score < 0 || score > 100) {
        printf("Invalid input\n");
        return 1;
    }

    struct student *target = find_student(students, count, id);
    if (!set_score(target, score)) {
        printf("Not found\n");
        return 1;
    }

    for (int i = 0; i < count; i++) {
        printf("%d %d\n", students[i].id, students[i].score);
    }
    return 0;
}

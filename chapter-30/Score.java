public final class Score {
    private final int value;

    public Score(int value) {
        if (value < 0 || value > 100) {
            throw new IllegalArgumentException("Invalid score");
        }
        this.value = value;
    }

    public boolean passed() {
        return value >= 50;
    }

    public static void main(String[] args) {
        Score first = new Score(49);
        Score second = new Score(50);
        System.out.println("49: " + first.passed());
        System.out.println("50: " + second.passed());
    }
}

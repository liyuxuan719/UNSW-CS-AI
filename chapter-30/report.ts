type Summary =
    | { ok: true; passed: number; min: number; max: number }
    | { ok: false; reason: string };

function report(result: Summary): string {
    if (!result.ok) {
        return result.reason;
    }
    return "Passed: " + result.passed;
}

console.log(report({ ok: true, passed: 2, min: 49, max: 51 }));
console.log(report({ ok: false, reason: "Invalid score" }));

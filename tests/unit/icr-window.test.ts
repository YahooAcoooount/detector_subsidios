import { describe, expect, it } from "vitest";
import { icrWindowEnded, icrWindowText } from "../../src/services/icr-window";

describe("ventana ICR de la Circular 140", () => {
  it("mantiene el texto vigente hasta el fin del 30 de diciembre de 2026 en Colombia", () => {
    const lastMoment = new Date("2026-12-30T23:59:59-05:00");
    expect(icrWindowEnded(lastMoment)).toBe(false);
    expect(icrWindowText(lastMoment)).toContain("hasta el 30 de diciembre de 2026, lo que ocurra primero");
  });

  it("indica que la fecha pasó sin afirmar nuevas ventanas", () => {
    const after = new Date("2026-12-31T00:00:00-05:00");
    expect(icrWindowEnded(after)).toBe(true);
    const text = icrWindowText(after);
    expect(text).toContain("ya pasó");
    expect(text).toContain("no confirma recursos ni ventanas posteriores");
  });
});

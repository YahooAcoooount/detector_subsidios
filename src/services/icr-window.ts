// La Circular Externa 140 de 2026 fija la recepción hasta el 30 de diciembre de 2026 (hora de Colombia).
const windowEndsAt = Date.parse("2026-12-31T00:00:00-05:00");

export const icrWindowActiveText = "Las inscripciones se reciben en orden de llegada hasta agotar recursos o hasta el 30 de diciembre de 2026, lo que ocurra primero; FINAGRO puede trasladar recursos para priorizar la bolsa ICR Fenómeno de El Niño.";

export const icrWindowEndedText = "La recepción de la Bolsa 1 ICR Nacional de la Circular Externa 140 estaba prevista hasta el 30 de diciembre de 2026 y esa fecha ya pasó. Consulta con tu intermediario financiero o en FINAGRO si hay una nueva circular o bolsa; esta guía no confirma recursos ni ventanas posteriores.";

export function icrWindowEnded(now: Date) {
  return now.getTime() >= windowEndsAt;
}

export function icrWindowText(now: Date) {
  return icrWindowEnded(now) ? icrWindowEndedText : icrWindowActiveText;
}

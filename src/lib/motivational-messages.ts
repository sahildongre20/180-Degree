export const MOTIVATIONAL_MESSAGES = [
  "Nice work. Momentum matters.",
  "One more promise kept.",
  "Consistency beats motivation.",
  "Small wins become big results.",
  "Future you will thank you.",
  "You showed up today.",
  "Another step forward.",
  "Keep collecting stars.",
] as const;

export function getRandomMotivationalMessage(): string {
  const index = Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length);
  return MOTIVATIONAL_MESSAGES[index];
}

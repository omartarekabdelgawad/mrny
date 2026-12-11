export const NICKNAME_LENGTH = 20;

const WORKOUT = ['Nice workout', 'Well done', 'Great work', 'Strong session', 'Good job'];
const RECORD = ['New record', 'Stronger than ever', 'That was heavy'];
const AWARD = ['Well done', 'Congratulations', 'You earned it', 'Keep it up', 'Amazing'];

/** Always the same line for the same id, so the text doesn't change when I open the page again. */
function pick(lines: string[], id: string): string {
  const sum = [...id].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return lines[sum % lines.length] ?? '';
}

/** "Nice workout, Sam!", or "Nice workout!" without a nickname. */
const address = (line: string, nickname = '') => `${line}${nickname && `, ${nickname}`}!`;

export const praiseWorkout = (sessionId: string, prs: number, nickname?: string) =>
  address(pick(prs > 0 ? RECORD : WORKOUT, sessionId), nickname);

export const praiseAward = (awardId: string, nickname?: string) => address(pick(AWARD, awardId), nickname);

export const cleanNickname = (text: string) => text.trim().replace(/\s+/g, ' ').slice(0, NICKNAME_LENGTH);

/**
 * A name another player wrote, made fit to show (Playgama 4.1.12: obscene
 * words in nicknames are filtered, and the player cannot turn the filter
 * off). The portal's board shows the platform's own account names, which the
 * game never chose, so a name carrying one of these is shown as `Player`.
 *
 * Read with the usual disguises folded away: capitals, accents, digits and
 * signs stood in for letters, repeats and the marks put between letters. The
 * build speaks English, so the list is English's commonest.
 */
const OBSCENE = [
  'fuck', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'asshole', 'bastard', 'slut', 'whore', 'wank', 'twat', 'prick',
  'nigger', 'nigga', 'faggot', 'retard', 'rape', 'porn', 'penis', 'vagina', 'boob', 'tits', 'anal', 'cum', 'dildo', 'jizz',
];
/** The words short or common enough to sit inside innocent ones (Scunthorpe, analyst, cucumber): matched whole only. */
const WHOLE = new Set(['anal', 'cum', 'tits', 'rape', 'dick', 'cock', 'prick', 'twat', 'cunt']);
const LOOKALIKE: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's', '!': 'i' };

const fold = (text: string) => text.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[013457@$!8]/g, ch => LOOKALIKE[ch] ?? ch);

/** Whether a name carries an obscene word. */
export function obscene(name: string): boolean {
  const folded = fold(name);
  const words = folded.split(/[^a-z]+/).filter(Boolean);
  // Run together with what was put between the letters taken out, and with repeats pressed to one.
  const joined = folded.replace(/[^a-z]/g, ''), pressed = joined.replace(/(.)\1+/g, '$1');
  return OBSCENE.some(word => {
    const tight = word.replace(/(.)\1+/g, '$1');
    if (WHOLE.has(word)) return words.some(one => one === word || one === `${word}s` || one.replace(/(.)\1+/g, '$1') === tight);
    return joined.includes(word) || pressed.includes(tight);
  });
}

/** The name as it may be shown: itself, trimmed, or `Player` in an obscene one's place or an empty one's. */
export function shownName(name: string, fallback = 'Player'): string {
  const said = name.replace(/\s+/g, ' ').trim().slice(0, 24);
  return said && !obscene(said) ? said : fallback;
}

// Which messages the word lists in decide.mjs can't be trusted with. No language detection and no per-language lists:
// if too few words are ones the lists know, the message goes to the user's own model with a short note.

const COMMON = new Set(`the and or of to for from with without into onto over under about after before between through by as at if then than but not just only also too very more most less some any all each every other another same new old big small good bad best better first last next one two three four five six ten
i you we they he she it my your our their his her its this that these those there here what when where who why how which whose can could should would will shall may might must do does did done am are was were be been being have has had get got go going gone want wants wanted need needs like likes let lets please pls plz thanks thank ok okay yes yeah hey hi hello bro sir
make makes making made build builds building built create creates design draw write code run use uses using add put show tell give take turn turns keep start stop open close move play look looks looking work works working change fix update remove check find help try think know see say send set
game world city night day light dark water fire rain snow sky sun moon star space car road house room door people person man woman kid cat dog bird fish tree hand eye head face music sound color colour red blue green black white yellow time second seconds minute minutes hour screen button text image picture video file page word name thing things stuff idea ideas style simple cool nice real fast slow full empty inside outside up down left right out off back away around where's it's i'm don't can't let's
error bug install npm git test tests email list aa hota hoti rahe gaya diya
app website site online phone mobile desktop computer data user users server api html css js react node python three.js webgl
ek mujhe mera meri mere jisme hai ho ka ki ke ko aur wala wali jaisa jaisi karna chahiye kuch bhai yaar sirf bas banao banado kar karo kardo do de nahi kya kaise isko isme pe par se me mein ab toh bhi raha rahi wahan yahan tak jao`.split(/\s+/));
// Short words that many languages share, so they say nothing either way.
const NEUTRAL = new Set('a an in on is no so me do de la le o e y i u en da di un am as at to per via for bana'.split(' '));

const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'word' }) : null;
/** Words in any script. Chinese, Japanese and Thai have no spaces, so spaces alone would count a whole line as one word. */
export function wordsOf(text) {
  if (!segmenter) return text.split(/\s+/).filter(Boolean);
  return [...segmenter.segment(text)].filter((s) => s.isWordLike).map((s) => s.segment);
}

const share = (text, re) => { const all = text.match(/\p{L}/gu) || []; return all.length ? (text.match(re) || []).length / all.length : 0; };
export const mostlyLatin = (text) => share(text, /\p{Script=Latin}/gu) >= 0.7;

/** True when the word lists can't judge this message. `known` adds the lists' own words to the common ones. */
export function beyondLists(text, known = () => false) {
  if (!mostlyLatin(text)) return true;
  const words = text.toLowerCase().match(/[\p{L}\p{M}][\p{L}\p{M}\p{N}'’.]*[\p{L}\p{M}\p{N}]|[\p{L}]/gu) || [];
  const telling = words.filter((x) => !NEUTRAL.has(x));
  if (!telling.length) return false;
  const seen = telling.filter((x) => COMMON.has(x) || COMMON.has(x.replace(/s$/, '')) || known(x)).length;
  // Accented letters are rare in English and Hinglish, so each such word counts against.
  const accented = telling.filter((x) => /[^\x00-\x7f’]/.test(x)).length;
  return (seen - accented) / telling.length < 0.34;
}

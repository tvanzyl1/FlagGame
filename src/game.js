export const MODES = [
  { id: "casual", title: "CASUAL GUESS", detail: "Think it. Flip it. Own it.", icon: "↻" },
  { id: "flag-to-country", title: "PICK THE COUNTRY", detail: "One flag. Four names. One shot.", icon: "◉" },
  { id: "country-to-flag", title: "PICK THE FLAG", detail: "Read the name. Spot the flag.", icon: "▤" },
];

export function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function makeRound(countries, size) {
  return shuffled(countries).slice(0, size).map((country) => ({
    country,
    choices: shuffled([country, ...shuffled(countries.filter((item) => item.code !== country.code)).slice(0, 3)]),
    result: null,
  }));
}

export function score(round) {
  const correct = round.filter((q) => q.result === true).length;
  const incorrect = round.filter((q) => q.result === false).length;
  const total = correct + incorrect;
  return { correct, incorrect, total, percent: total ? Math.round((correct / total) * 100) : 0 };
}

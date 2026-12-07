const fs = require('fs');

const html = fs.readFileSync('sample.html', 'utf8');

function extractVotes(partyName) {
  const index = html.indexOf(partyName);
  
  if (index === -1) return 0;

  const section = html.substring(index, index + 2000);
  
  const matches = section.match(/td_numeric[^>]*>([\d,]+)</);

  if (!matches) return 0;

  return parseInt(matches[1].replace(/,/g, ''), 10);
}

const liberalVotes = extractVotes('Liberal');
const conservativeVotes = extractVotes('Conservative');
const ndpVotes = extractVotes('NDP-New Democratic Party');
const greenVotes = extractVotes('Green Party');

console.log("LIB", liberalVotes);
console.log("CON", conservativeVotes);
console.log("NDP", ndpVotes);
console.log("GRN", greenVotes);

const totalVotes =
  liberalVotes +
  conservativeVotes +
  ndpVotes +
  greenVotes;

const results = {
  Liberal: {
    votes: liberalVotes,
    percent: +(liberalVotes / totalVotes * 100).toFixed(1)
  },
  Conservative: {
    votes: conservativeVotes,
    percent: +(conservativeVotes / totalVotes * 100).toFixed(1)
  },
  NDP: {
    votes: ndpVotes,
    percent: +(ndpVotes / totalVotes * 100).toFixed(1)
  },
  Green: {
    votes: greenVotes,
    percent: +(greenVotes / totalVotes * 100).toFixed(1)
  },
  Other: {
    votes: 0,
    percent: 0
  }
};

fs.writeFileSync(
  'results.json',
  JSON.stringify(results, null, 2)
);

console.log(results);

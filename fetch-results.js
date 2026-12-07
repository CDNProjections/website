const fs = require('fs');

const html = fs.readFileSync('sample.html', 'utf8');

function getVotes(party) {
  const regex = new RegExp(
    party + '[\\s\\S]*?td_numeric[^>]*>([0-9,]+)<',
    'i'
  );

  const match = html.match(regex);

  if (!match) return 0;

  return parseInt(
    match[1].replace(/,/g, ''),
    10
  );
}

const liberalVotes = getVotes('Liberal');
const conservativeVotes = getVotes('Conservative');
const ndpVotes = getVotes('NDP-New Democratic Party');
const greenVotes = getVotes('Green Party');

const total =
  liberalVotes +
  conservativeVotes +
  ndpVotes +
  greenVotes;

const results = {
  Liberal: {
    votes: liberalVotes,
    percent: +(100 * liberalVotes / total).toFixed(1)
  },
  Conservative: {
    votes: conservativeVotes,
    percent: +(100 * conservativeVotes / total).toFixed(1)
  },
  NDP: {
    votes: ndpVotes,
    percent: +(100 * ndpVotes / total).toFixed(1)
  },
  Green: {
    votes: greenVotes,
    percent: +(100 * greenVotes / total).toFixed(1)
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

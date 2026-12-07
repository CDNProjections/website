const fs = require('fs');

const response = await fetch(
  'https://enr.elections.ca/ElectoralDistricts.aspx?ed=2393&lang=e'
);

const html = await response.text();
function extractVotes(partyName) {
  const rowRegex = new RegExp(
    `<td class="td_firstcolumn[^"]*">(?:<strong>)?${partyName}(?:<\\/strong>)?<\\/td>[\\s\\S]*?<td class="td_numeric[^"]*">(.*?)<\\/td>`,
    'i'
  );

  const match = html.match(rowRegex);

  if (!match) {
    console.log(`Could not find ${partyName}`);
    return 0;
  }

  const votes = match[1]
    .replace(/<[^>]*>/g, '')
    .replace(/,/g, '')
    .trim();

  return parseInt(votes, 10);
}

const liberalVotes = extractVotes('Liberal');
const conservativeVotes = extractVotes('Conservative');
const ndpVotes = extractVotes('NDP-New Democratic Party');
const greenVotes = extractVotes('Green Party');

console.log("LIB", liberalVotes);
console.log("CON", conservativeVotes);
console.log("NDP", ndpVotes);
console.log("GRN", greenVotes);

const totalValidVotes = 33137;

const otherVotes =
  totalValidVotes -
  liberalVotes -
  conservativeVotes -
  ndpVotes -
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
    votes: otherVotes,
    percent: +(otherVotes / totalValidVotes * 100).toFixed(1)
  }
  pollsReporting: {
    reported: 258,
    total: 258,
    percent: 100
  },

  turnout: {
    votes: totalVotes,
    electors: 104008,
    percent: 31.9
  }
};

fs.writeFileSync(
  'results.json',
  JSON.stringify(results, null, 2)
);

console.log(results);

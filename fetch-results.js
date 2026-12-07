const fs = require('fs');



const ridings = [
  { id: '2393', name: 'Brantford-Brant South' },
  { id: '2336', name: 'Laurier-Sainte-Marie' },
  { id: '2365', name: 'Rosemont-La Petite-Patrie' },
  { id: '2366', name: 'Saint-Hyacinthe-Bagot-Acton' },
  { id: '2474', name: 'Scarborough North' },
  { id: '2528', name: 'Yorkton-Melville' }
];

function extractVotes(html, partyName) {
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

const liberalVotes = extractVotes(html, 'Liberal');
const conservativeVotes = extractVotes(html, 'Conservative');
const ndpVotes = extractVotes(html, 'NDP-New Democratic Party');
const greenVotes = extractVotes(html, 'Green Party');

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

const totalVotes = totalValidVotes;

const results = {
  ridings: []
};

for (const riding of ridings) {
  const html = fs.readFileSync(
  `sample${riding.id}.html`,
  'utf8'
);

  results.ridings.push({
    name: riding.name,

    pollsReporting: {
      reported: 258,
      total: 258,
      percent: 100
    },

    turnout: {
      votes: totalValidVotes,
      electors: 104008,
      percent: 31.9
    },

    parties: [
      {
        candidate: "Joy O'Donnell",
        party: "Liberal",
        votes: liberalVotes,
        percent: +(liberalVotes / totalVotes * 100).toFixed(1)
      },
      {
        candidate: "Kevin Davis",
        party: "Conservative",
        votes: conservativeVotes,
        percent: +(conservativeVotes / totalVotes * 100).toFixed(1)
      },
      {
        candidate: "Brad Ward",
        party: "NDP",
        votes: ndpVotes,
        percent: +(ndpVotes / totalVotes * 100).toFixed(1)
      },
      {
        candidate: "Kathryn Kissinger",
        party: "Green",
        votes: greenVotes,
        percent: +(greenVotes / totalVotes * 100).toFixed(1)
      },
      {
        candidate: "All Others",
        party: "Other",
        votes: otherVotes,
        percent: +(otherVotes / totalValidVotes * 100).toFixed(1)
      }
    ]
  });

}

fs.writeFileSync(
  'results.json',
  JSON.stringify(results, null, 2)
);

console.log(results);

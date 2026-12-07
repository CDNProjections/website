const fs = require('fs');

const https = require('https');

const ridings = [
  { id: '2393', name: 'Brantford-Brant South' },
  { id: '2336', name: 'Laurier-Sainte-Marie' },
  { id: '2365', name: 'Rosemont-La Petite-Patrie' },
  { id: '2366', name: 'Saint-Hyacinthe-Bagot-Acton' },
  { id: '2474', name: 'Scarborough North' },
  { id: '2528', name: 'Yorkton-Melville' }
];

function downloadPage(url) {
  return new Promise((resolve, reject) => {

    https.get(url, (res) => {

      let data = '';

      res.on('data', chunk => {
        data += chunk;
      });

      res.on('end', () => {
        resolve(data);
      });

    }).on('error', reject);

  });
}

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

function extractPollsReporting(html) {
  const match = html.match(
    /Polls Reporting:[\s\S]*?>(\d+) of (\d+) \((\d+)\s*%\)</i
  );

  if (!match) {
    return {
      reported: 0,
      total: 0,
      percent: 0
    };
  }

  return {
    reported: parseInt(match[1], 10),
    total: parseInt(match[2], 10),
    percent: parseInt(match[3], 10)
  };
}

function extractTurnout(html) {
  const match = html.match(
    /(\d[\d,]*) of (\d[\d,]*) registered electors \((\d+(?:\.\d+)?)\s*%\)/i
  );

  if (!match) {
    return {
      votes: 0,
      electors: 0,
      percent: 0
    };
  }

  return {
    votes: parseInt(match[1].replace(/,/g, ''), 10),
    electors: parseInt(match[2].replace(/,/g, ''), 10),
    percent: parseFloat(match[3])
  };
}

function extractTotalValidVotes(html) {
  const match = html.match(
    /Total number of valid votes:[\s\S]*?<td[^>]*class="td_numeric[^"]*"[^>]*>([\s\S]*?)<\/td>/i
  );

  if (!match) {
    console.log('Could not find Total number of valid votes');
    return 0;
  }

  const votes = match[1]
    .replace(/<[^>]*>/g, '')
    .replace(/,/g, '')
    .trim();

  return parseInt(votes, 10) || 0;
}

async function buildResults() {

const results = {
  ridings: []
};

for (const riding of ridings) {

const html = await downloadPage(
  `https://enr.elections.ca/ElectoralDistricts.aspx?ed=${riding.id}&lang=e`
);

  const polls = extractPollsReporting(html);
  const turnout = extractTurnout(html);
  const totalValidVotes = extractVotes(html);
  const liberalVotes = extractVotes(html, 'Liberal');
  const conservativeVotes = extractVotes(html, 'Conservative');
  const ndpVotes = extractVotes(html, 'NDP-New Democratic Party');
  const greenVotes = extractVotes(html, 'Green Party');

  const otherVotes =
    totalValidVotes -
    liberalVotes -
    conservativeVotes -
    ndpVotes -
    greenVotes;

  const totalVotes = totalValidVotes;

  console.log(riding.name);
  console.log("LIB", liberalVotes);
  console.log("CON", conservativeVotes);
  console.log("NDP", ndpVotes);
  console.log("GRN", greenVotes);
  
  results.ridings.push({
    name: riding.name,

  pollsReporting: polls,
  turnout: turnout,

    parties: [
      {
        candidate: "Liberal Candidate",
        party: "Liberal",
        votes: liberalVotes,
        percent: +(liberalVotes / totalVotes * 100).toFixed(1)
      },
      {
        candidate: "Conservative Candidate",
        party: "Conservative",
        votes: conservativeVotes,
        percent: +(conservativeVotes / totalVotes * 100).toFixed(1)
      },
      {
        candidate: "NDP Candidate",
        party: "NDP",
        votes: ndpVotes,
        percent: +(ndpVotes / totalVotes * 100).toFixed(1)
      },
      {
        candidate: "Green Candidate",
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

}

buildResults();

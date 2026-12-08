const fs = require('fs');
const https = require('https');

const ridings = [
  {
    id: '2393',
    name: 'Brantford-Brant South',
    parties: [
      { key: 'Liberal', label: 'Liberal', ecName: 'Liberal', candidate: "Joy O'Donnell" },
      { key: 'Conservative', label: 'Conservative', ecName: 'Conservative', candidate: 'Kevin Davis' },
      { key: 'NDP', label: 'NDP', ecName: 'NDP-New Democratic Party', candidate: 'Brad Ward' },
      { key: 'Green', label: 'Green', ecName: 'Green Party', candidate: 'Kathryn Kissinger' }
    ]
  },
  {
    id: '2336',
    name: 'Laurier-Sainte-Marie',
    parties: [
      { key: 'Liberal', label: 'Liberal', ecName: 'Liberal', candidate: 'Guy Cormier' },
      { key: 'Bloc', label: 'Bloc', ecName: 'Bloc Québécois', candidate: 'Zumretay Arkin' },
      { key: 'Conservative', label: 'Conservative', ecName: 'Conservative', candidate: 'Mathieu Fournier' },
      { key: 'NDP', label: 'NDP', ecName: 'NDP-New Democratic Party', candidate: 'Nimâ Machouf' }
    ]
  },
  {
    id: '2365',
    name: 'Rosemont-La Petite-Patrie',
    parties: [
      { key: 'Liberal', label: 'Liberal', ecName: 'Liberal', candidate: 'Jean-Sébastien Vallée' },
      { key: 'Bloc', label: 'Bloc', ecName: 'Bloc Québécois', candidate: 'Alexandre Curzi' },
      { key: 'Conservative', label: 'Conservative', ecName: 'Conservative', candidate: 'Osmar Llanos Martinez' },
      { key: 'NDP', label: 'NDP', ecName: 'NDP-New Democratic Party', candidate: 'Pierre Céré' },
      { key: 'Green', label: 'Green', ecName: 'Green Party', candidate: 'Yahia Ghzala' }
    ]
  },
  {
    id: '2366',
    name: 'Saint-Hyacinthe-Bagot-Acton',
    parties: [
      { key: 'Bloc', label: 'Bloc', ecName: 'Bloc Québécois', candidate: 'Caroline Émond' },
      { key: 'Liberal', label: 'Liberal', ecName: 'Liberal', candidate: 'Chantal Soucy' },
      { key: 'Conservative', label: 'Conservative', ecName: 'Conservative', candidate: 'Luc Brodeur-Jourdain' },
      { key: 'NDP', label: 'NDP', ecName: 'NDP-New Democratic Party', candidate: 'Mathieu Boisvert' },
      { key: 'Green', label: 'Green', ecName: 'Green Party', candidate: 'Martin Grenier' }
    ]
  },
  {
    id: '2474',
    name: 'Scarborough North',
    parties: [
      { key: 'Liberal', label: 'Liberal', ecName: 'Liberal', candidate: 'James Li' },
      { key: 'Conservative', label: 'Conservative', ecName: 'Conservative', candidate: 'Dameon Halstead' },
      { key: 'NDP', label: 'NDP', ecName: 'NDP-New Democratic Party', candidate: 'Kingsley Kwok' },
      { key: 'Green', label: 'Green', ecName: 'Green Party', candidate: 'Victoria Jewt' }
    ]
  },
  {
    id: '2528',
    name: 'Yorkton-Melville',
    parties: [
      { key: 'Conservative', label: 'Conservative', ecName: 'Conservative', candidate: 'Nelson Pohl' },
      { key: 'Liberal', label: 'Liberal', ecName: 'Liberal', candidate: 'Aaron Kienle' },
      { key: 'NDP', label: 'NDP', ecName: 'NDP-New Democratic Party', candidate: 'Tammy Bobyk-Jacquemart' },
      { key: 'Green', label: 'Green', ecName: 'Green Party', candidate: 'Valerie Brooks' }
    ]
  }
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

  return parseInt(votes, 10) || 0;
}

function extractPollsReporting(html) {
  const match = html.match(
    /Polls Reporting:[\s\S]*?(\d[\d,]*)\s+of\s+(\d[\d,]*)\s*\((\d+(?:\.\d+)?)\s*%\)/i
  );

  if (!match) {
    return {
      reported: 0,
      total: 0,
      percent: 0
    };
  }

  return {
    reported: parseInt(match[1].replace(/,/g, ''), 10),
    total: parseInt(match[2].replace(/,/g, ''), 10),
    percent: parseFloat(match[3])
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

function extractTotalValidVotes(html, fallbackVotes = 0) {
  const match = html.match(
    /Total number of valid votes[\s\S]{0,300}?>\s*([\d,]+)\s*</i
  );

  if (match) {
    const parsed = parseInt(match[1].replace(/,/g, ''), 10);
    if (!isNaN(parsed) && parsed > 0) {
      return parsed;
    }
  }

  console.log('Could not find Total number of valid votes, using turnout votes fallback:', fallbackVotes);
  return fallbackVotes;
}

async function buildResults() {
  const results = {
    ridings: []
  };

  let previousRidings = {};
  try {
    if (fs.existsSync('results.json')) {
      const existing = JSON.parse(fs.readFileSync('results.json', 'utf8'));
      if (Array.isArray(existing.ridings)) {
        existing.ridings.forEach(r => {
          previousRidings[r.name] = r;
        });
      }
    }
  } catch (err) {
    console.log('No valid previous results.json found, starting fresh');
  }

  for (const riding of ridings) {
    const html = await downloadPage(
      `https://enr.elections.ca/ElectoralDistricts.aspx?ed=${riding.id}&lang=e`
    );

    const polls = extractPollsReporting(html);
    const turnout = extractTurnout(html);
    const totalValidVotes = extractTotalValidVotes(html, turnout.votes);
    const divisor = totalValidVotes || 1;

    const partyResults = riding.parties.map(p => {
      const votes = extractVotes(html, p.ecName);
      return {
        candidate: p.candidate || p.label,
        party: p.key,
        votes,
        percent: totalValidVotes ? +(votes / divisor * 100).toFixed(1) : 0
      };
    });

    const trackedVotesSum = partyResults.reduce((sum, p) => sum + p.votes, 0);
    const otherVotes = Math.max(0, totalValidVotes - trackedVotesSum);

    partyResults.push({
      candidate: 'All Others',
      party: 'Other',
      votes: otherVotes,
      percent: totalValidVotes ? +(otherVotes / divisor * 100).toFixed(1) : 0
    });

    console.log(riding.name);
    partyResults.forEach(p => {
      console.log(p.party, p.votes);
    });

    const prev = previousRidings[riding.name];

    const hasChanged =
      !prev ||
      JSON.stringify(prev.pollsReporting) !== JSON.stringify(polls) ||
      JSON.stringify(prev.turnout) !== JSON.stringify(turnout) ||
      JSON.stringify(prev.parties) !== JSON.stringify(partyResults);

    const lastChanged = hasChanged
      ? new Date().toISOString()
      : (prev.lastChanged || new Date().toISOString());

    results.ridings.push({
      name: riding.name,
      lastChanged,
      pollsReporting: polls,
      turnout: turnout,
      parties: partyResults
    });
  }

  fs.writeFileSync('results.json', JSON.stringify(results, null, 2));
  console.log(results);
}

buildResults();

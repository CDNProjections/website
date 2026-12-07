const fs = require('fs');

const results = {
  Liberal: {
    percent: 55.8,
    votes: 18504
  },
  Conservative: {
    percent: 15.5,
    votes: 5142
  },
  NDP: {
    percent: 25.6,
    votes: 8496
  },
  Green: {
    percent: 1.8,
    votes: 581
  },
  Other: {
    percent: 1.3,
    votes: 414
  }
};

fs.writeFileSync(
  "results.json",
  JSON.stringify(results, null, 2)
);

console.log("results.json updated");

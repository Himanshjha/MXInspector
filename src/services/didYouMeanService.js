const levenshtein = require("fast-levenshtein");
const { COMMON_DOMAINS } = require("../config/constants");

function getDidYouMean(email) {
  if (!email || !email.includes("@")) return null;

  const [local, domain] = email.split("@");

  let suggestion = null;
  let minDistance = Infinity;

  for (const correctDomain of COMMON_DOMAINS) {
    const distance = levenshtein.get(domain, correctDomain);

    // IMPORTANT FIX:
    if (distance > 0 && distance <= 2 && distance < minDistance) {
      minDistance = distance;
      suggestion = `${local}@${correctDomain}`;
    }
  }

  return suggestion;
}

module.exports = { getDidYouMean };

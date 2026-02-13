const dns = require("dns").promises;

async function getMXRecords(domain) {
  try {
    const records = await dns.resolveMx(domain);
    return records
      .sort((a, b) => a.priority - b.priority)
      .map((r) => r.exchange);
  } catch (error) {
    throw new Error("MX lookup failed");
  }
}

module.exports = { getMXRecords };

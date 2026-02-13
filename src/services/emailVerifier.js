const { isValidSyntax } = require("../utils/validators");
const { getMXRecords } = require("./dnsService");
const { checkMailbox } = require("./smtpService");
const { getDidYouMean } = require("./didYouMeanService");
const { formatResponse } = require("../utils/responseFormatter");

async function verifyEmail(email) {
  const start = Date.now();

  try {
    if (!isValidSyntax(email)) {
      const suggestion = getDidYouMean(email);

      return formatResponse({
        email,
        status: "invalid",
        subresult: suggestion ? "typo_detected" : "invalid_syntax",
        domain: null,
        mxRecords: [],
        executionTime: (Date.now() - start) / 1000,
        error: null,
        didYouMean: suggestion
      });
    }

    // 🔥 NEW: Check typo BEFORE DNS lookup
    const suggestion = getDidYouMean(email);
    if (suggestion) {
      return formatResponse({
        email,
        status: "invalid",
        subresult: "typo_detected",
        domain: email.split("@")[1],
        mxRecords: [],
        executionTime: (Date.now() - start) / 1000,
        error: null,
        didYouMean: suggestion
      });
    }

    const domain = email.split("@")[1];

    const mxRecords = await getMXRecords(domain);

    if (!mxRecords.length) {
      return formatResponse({
        email,
        status: "invalid",
        subresult: "no_mx_records",
        domain,
        mxRecords: [],
        executionTime: (Date.now() - start) / 1000,
        error: null
      });
    }

    const smtpResult = await checkMailbox(mxRecords[0], email);

    return formatResponse({
      email,
      status: smtpResult.status,
      subresult: smtpResult.subresult,
      domain,
      mxRecords,
      executionTime: (Date.now() - start) / 1000,
      error: null
    });
  } catch (error) {
    return formatResponse({
      email,
      status: "unknown",
      subresult: "verification_failed",
      domain: null,
      mxRecords: [],
      executionTime: (Date.now() - start) / 1000,
      error: error.message
    });
  }
}

module.exports = { verifyEmail };

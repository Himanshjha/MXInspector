const { RESULT_CODES } = require("../config/constants");

function formatResponse({
  email,
  status,
  subresult,
  domain,
  mxRecords,
  executionTime,
  error,
  didYouMean
}) {
  let resultCode;

  if (status === "valid") resultCode = RESULT_CODES.VALID;
  else if (status === "invalid") resultCode = RESULT_CODES.INVALID;
  else resultCode = RESULT_CODES.UNKNOWN;

  return {
    email,
    result: status,
    resultcode: resultCode,
    subresult,
    domain,
    mxRecords,
    executiontime: executionTime,
    error,
    didyoumean: didYouMean || null,
    timestamp: new Date().toISOString()
  };
}

module.exports = { formatResponse };

const { SMTPClient } = require("smtp-client");
const { SMTP_PORT, SMTP_TIMEOUT } = require("../config/constants");

async function checkMailbox(mxHost, email) {
  const client = new SMTPClient({
    host: mxHost,
    port: SMTP_PORT,
    timeout: SMTP_TIMEOUT
  });

  try {
    await client.connect();
    await client.greet({ hostname: "mxinspector.local" });
    await client.mail({ from: "verify@mxinspector.local" });

    const response = await client.rcpt({ to: email });

    await client.quit();

    if (response.code === 250) {
      return { status: "valid", subresult: "mailbox_exists" };
    }

    if (response.code === 450) {
      return { status: "unknown", subresult: "greylisted" };
    }

    if (response.code === 550) {
      return { status: "invalid", subresult: "mailbox_does_not_exist" };
    }

    return { status: "unknown", subresult: "smtp_unknown_response" };
  } catch (error) {
    return { status: "unknown", subresult: "connection_error" };
  }
}

module.exports = { checkMailbox };

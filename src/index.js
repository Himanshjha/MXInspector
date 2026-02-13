require("dotenv").config();
const { verifyEmail } = require("./services/emailVerifier");

async function run() {
  const email = process.argv[2];

  if (!email) {
    console.log("Usage: node src/index.js user@example.com");
    process.exit(1);
  }

  const result = await verifyEmail(email);
  console.log(JSON.stringify(result, null, 2));
}

run();

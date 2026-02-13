MXInspector – Email Verification Module (Node.js)
📌 Overview

MXInspector is a production-ready Email Verification Module built using Node.js.
It validates email syntax, detects domain typos, performs DNS MX lookup, and verifies mailbox existence using the SMTP protocol.

The module is designed with clean architecture, proper error handling, and comprehensive unit tests.

🚀 Features
✅ Email Syntax Validation

Regex-based validation

Rejects:
Missing @
Multiple @
Double dots
Empty / null values

✅ DNS MX Record Lookup

Resolves MX records using Node.js dns module
Sorts by priority
Returns mail server list

✅ SMTP Mailbox Verification
Connects to SMTP server
Executes MAIL FROM
Executes RCPT TO

Handles SMTP response codes:
250 → Valid
450 → Unknown (Greylisted)
550 → Invalid
Connection errors → Unknown

✅ “Did You Mean?” Typo Detection

Detects common domain typos:
gmial.com → gmail.com
yahooo.com → yahoo.com
hotmial.com → hotmail.com
outlok.com → outlook.com
Uses Levenshtein Distance (≤ 2 edit distance)
Returns correction suggestion

✅ Structured Response Format
{
  "email": "user@example.com",
  "result": "valid | invalid | unknown",
  "resultcode": 1,
  "subresult": "mailbox_exists | mailbox_does_not_exist | greylisted | connection_error | typo_detected",
  "domain": "example.com",
  "mxRecords": ["mx1.example.com"],
  "executiontime": 1.2,
  "error": null,
  "didyoumean": null,
  "timestamp": "2026-02-11T10:30:00.000Z"
}

🏗 Project Structure
MXInspector/
│
├── src/
│   ├── config/
│   │   └── constants.js
│   │
│   ├── services/
│   │   ├── emailVerifier.js
│   │   ├── dnsService.js
│   │   ├── smtpService.js
│   │   └── didYouMeanService.js
│   │
│   ├── utils/
│   │   ├── validators.js
│   │   └── responseFormatter.js
│   │
│   └── index.js
│
├── tests/
│   └── emailVerifier.test.js
│
├── package.json
├── jest.config.js
└── README.md

🛠 Installation
npm install
▶ Run Email Verification
node src/index.js user@example.com

Example:
node src/index.js user@gmial.com

🧪 Run Tests
npm test

16+ unit test cases
Covers syntax validation
Covers SMTP response scenarios
Covers edge cases
DNS & SMTP layers are mocked for deterministic testing

📊 Test Coverage

Business logic and decision branches are covered.
External DNS and SMTP calls are mocked using Jest
Ensures stable, fast, and reliable unit tests.

🧠 Design Decisions

Typo detection is performed before DNS lookup to avoid unnecessary network calls.
DNS and SMTP interactions are separated into service layers for modularity.
Structured response formatter ensures consistent API output.
External dependencies are mocked in tests to avoid real mail server interaction.

📦 Technologies Used

Node.js (CommonJS)
SMTP Protocol
DNS MX Resolution
Jest (Unit Testing)
fast-levenshtein

👨‍💻 Author
Himanshu Jha
Email Verification Module Assignment Submission
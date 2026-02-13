jest.mock("../src/services/dnsService");
jest.mock("../src/services/smtpService");

const { verifyEmail } = require("../src/services/emailVerifier");
const { isValidSyntax } = require("../src/utils/validators");
const { getDidYouMean } = require("../src/services/didYouMeanService");

const dnsService = require("../src/services/dnsService");
const smtpService = require("../src/services/smtpService");

describe("Syntax Validation", () => {
  test("Valid email passes", () => {
    expect(isValidSyntax("test@gmail.com")).toBe(true);
  });

  test("Missing @ rejected", () => {
    expect(isValidSyntax("testgmail.com")).toBe(false);
  });

  test("Double dots rejected", () => {
    expect(isValidSyntax("test..123@gmail.com")).toBe(false);
  });

  test("Multiple @ rejected", () => {
    expect(isValidSyntax("a@b@c.com")).toBe(false);
  });

  test("Empty string handled", () => {
    expect(isValidSyntax("")).toBe(false);
  });

  test("Null handled", () => {
    expect(isValidSyntax(null)).toBe(false);
  });
});

describe("Did You Mean", () => {
  test("Detects gmail typo", () => {
    const suggestion = getDidYouMean("user@gmial.com");
    expect(suggestion).toBe("user@gmail.com");
  });

  test("No suggestion for correct domain", () => {
    const suggestion = getDidYouMean("user@gmail.com");
    expect(suggestion).toBe(null);
  });
});

describe("verifyEmail - Core Flow", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("Invalid syntax returns invalid", async () => {
    const result = await verifyEmail("bademail");
    expect(result.result).toBe("invalid");
  });

  test("Typo detected returns suggestion", async () => {
    const result = await verifyEmail("user@gmial.com");
    expect(result.subresult).toBe("typo_detected");
    expect(result.didyoumean).toBe("user@gmail.com");
  });

  test("No MX records → invalid", async () => {
    dnsService.getMXRecords.mockResolvedValue([]);
    const result = await verifyEmail("user@test.com");
    expect(result.result).toBe("invalid");
  });

  test("SMTP 250 → valid", async () => {
    dnsService.getMXRecords.mockResolvedValue(["mx.test.com"]);
    smtpService.checkMailbox.mockResolvedValue({
      status: "valid",
      subresult: "mailbox_exists"
    });

    const result = await verifyEmail("user@test.com");
    expect(result.result).toBe("valid");
    expect(result.resultcode).toBe(1);
  });

  test("SMTP 550 → invalid", async () => {
    dnsService.getMXRecords.mockResolvedValue(["mx.test.com"]);
    smtpService.checkMailbox.mockResolvedValue({
      status: "invalid",
      subresult: "mailbox_does_not_exist"
    });

    const result = await verifyEmail("user@test.com");
    expect(result.result).toBe("invalid");
    expect(result.resultcode).toBe(6);
  });

  test("SMTP 450 → unknown", async () => {
    dnsService.getMXRecords.mockResolvedValue(["mx.test.com"]);
    smtpService.checkMailbox.mockResolvedValue({
      status: "unknown",
      subresult: "greylisted"
    });

    const result = await verifyEmail("user@test.com");
    expect(result.result).toBe("unknown");
    expect(result.resultcode).toBe(3);
  });

  test("DNS failure handled", async () => {
    dnsService.getMXRecords.mockRejectedValue(new Error("DNS fail"));

    const result = await verifyEmail("user@test.com");
    expect(result.result).toBe("unknown");
  });

  test("Very long email handled", async () => {
    const longEmail = "a".repeat(100) + "@gmail.com";
    dnsService.getMXRecords.mockResolvedValue(["mx.gmail.com"]);
    smtpService.checkMailbox.mockResolvedValue({
      status: "valid",
      subresult: "mailbox_exists"
    });

    const result = await verifyEmail(longEmail);
    expect(result.email).toBe(longEmail);
  });
});

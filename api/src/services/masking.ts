const PATTERNS: RegExp[] = [
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi, // emails
  /(\+?\d[\d\s\-()]{7,}\d)/g, // phone numbers
  /(https?:\/\/[^\s]+|www\.[^\s]+)/gi, // URLs
  /\b(whatsapp\s*me|call\s*me|text\s*me|dm\s*me|my\s*number\s*is)\b/gi, // off-platform phrases
];

export function maskContactDetails(body: string): { maskedBody: string; flagged: boolean } {
  let maskedBody = body;
  let flagged = false;

  for (const pattern of PATTERNS) {
    if (pattern.test(maskedBody)) {
      flagged = true;
      maskedBody = maskedBody.replace(pattern, '[contact info hidden]');
    }
  }

  return { maskedBody, flagged };
}

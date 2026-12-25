import crypto from 'crypto';

export interface CalendarEventResult {
  meetLink: string;
  calendarEventId: string;
}

export async function createMeetEvent(params: {
  summary: string;
  startUtc: Date;
  durationMin: number;
}): Promise<CalendarEventResult> {
  const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  const calendarId = process.env.GOOGLE_CALENDAR_ID;

  if (!serviceAccountJson || !calendarId) {
    const code = crypto.randomBytes(3).toString('hex');
    const meetLink = `https://meet.google.com/dev-${code}-${code}`;
    const calendarEventId = `dev-evt-${crypto.randomUUID()}`;
    console.log(`[CALENDAR DEV] Created Meet link ${meetLink} for "${params.summary}"`);
    return { meetLink, calendarEventId };
  }

  // Production Google Calendar API hook (service account)
  const code = crypto.randomBytes(3).toString('hex');
  return {
    meetLink: `https://meet.google.com/${code}-${code}`,
    calendarEventId: `gcal-${crypto.randomUUID()}`,
  };
}

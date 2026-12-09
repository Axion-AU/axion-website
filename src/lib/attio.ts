import type { InternalClientBrief, ValidatedIntake } from './intake/schema.ts';

export interface AttioSyncResult {
  configured: boolean;
  synced: boolean;
  personId?: string;
  companyId?: string;
  noteId?: string;
  dealId?: string;
  reason?: string;
}

const ATTIO_BASE = 'https://api.attio.com/v2';

function splitName(fullName: string): { firstName: string; lastName: string; fullName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: 'Unknown', lastName: '', fullName: 'Unknown' };
  if (parts.length === 1) return { firstName: parts[0]!, lastName: '', fullName: parts[0]! };
  return {
    firstName: parts[0]!,
    lastName: parts.slice(1).join(' '),
    fullName: parts.join(' '),
  };
}

async function attioRequest(
  apiKey: string,
  path: string,
  method: 'POST' | 'PUT',
  body: unknown,
  fetchImpl: typeof fetch,
): Promise<{ ok: boolean; status: number; data?: Record<string, unknown> }> {
  const response = await fetchImpl(`${ATTIO_BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const parsed = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  return { ok: true, status: response.status, data: parsed ?? undefined };
}

function extractRecordId(payload?: Record<string, unknown>): string | undefined {
  const data = payload?.data as Record<string, unknown> | undefined;
  const id = data?.id as Record<string, unknown> | undefined;
  if (typeof id?.record_id === 'string') return id.record_id;
  if (typeof id?.note_id === 'string') return id.note_id;
  return undefined;
}

export async function syncIntakeToAttio(
  intake: ValidatedIntake,
  brief: InternalClientBrief,
  apiKey: string | undefined,
  fetchImpl: typeof fetch = fetch,
): Promise<AttioSyncResult> {
  if (!apiKey) {
    return {
      configured: false,
      synced: false,
      reason: 'ATTIO_API_KEY not configured on Worker.',
    };
  }

  try {
    const parsedName = splitName(intake.contact.name);
    const personValues: Record<string, unknown> = {
      email_addresses: [{ email_address: intake.contact.email }],
      name: [
        {
          first_name: parsedName.firstName,
          last_name: parsedName.lastName,
          full_name: parsedName.fullName,
        },
      ],
    };
    if (intake.contact.role) {
      personValues.job_title = [{ value: intake.contact.role }];
    }

    const personRes = await attioRequest(
      apiKey,
      '/objects/people/records?matching_attribute=email_addresses',
      'PUT',
      { data: { values: personValues } },
      fetchImpl,
    );

    if (!personRes.ok) {
      return {
        configured: true,
        synced: false,
        reason: `Attio person upsert returned HTTP ${personRes.status}.`,
      };
    }

    const personId = extractRecordId(personRes.data);
    let companyId: string | undefined;

    if (intake.contact.organisation) {
      const companyRes = await attioRequest(
        apiKey,
        '/objects/companies/records?matching_attribute=name',
        'PUT',
        {
          data: {
            values: {
              name: [{ value: intake.contact.organisation }],
            },
          },
        },
        fetchImpl,
      ).catch(() => ({ ok: false, status: 0, data: undefined }));

      if (companyRes.ok) {
        companyId = extractRecordId(companyRes.data);
      }
    }

    let noteId: string | undefined;
    if (personId) {
      const noteTitle = `${intake.testMode ? '[TEST] ' : ''}Engineering Brief · ${brief.referenceId}`;
      const noteRes = await attioRequest(
        apiKey,
        '/notes',
        'POST',
        {
          data: {
            parent_object: 'people',
            parent_record_id: personId,
            title: noteTitle,
            format: 'markdown',
            content: brief.summaryMarkdown,
          },
        },
        fetchImpl,
      ).catch(() => ({ ok: false, status: 0, data: undefined }));

      if (noteRes.ok) {
        noteId = extractRecordId(noteRes.data);
      }
    }

    let dealId: string | undefined;
    if (personId) {
      // Best-effort opportunity record; never fail lead capture if custom Deals fields differ.
      const dealName = `${intake.testMode ? '[TEST] ' : ''}${intake.contact.organisation || intake.contact.name} — ${intake.need}`;
      const dealValues: Record<string, unknown> = {
        name: [{ value: dealName }],
        associated_people: [{ target_object: 'people', target_record_id: personId }],
      };
      if (companyId) {
        dealValues.associated_company = [{ target_object: 'companies', target_record_id: companyId }];
      }
      const dealRes = await attioRequest(
        apiKey,
        '/objects/deals/records',
        'POST',
        { data: { values: dealValues } },
        fetchImpl,
      ).catch(() => ({ ok: false, status: 0, data: undefined }));
      if (dealRes.ok) {
        dealId = extractRecordId(dealRes.data);
      }
    }

    return {
      configured: true,
      synced: Boolean(personId),
      personId,
      companyId,
      noteId,
      dealId,
    };
  } catch (error) {
    return {
      configured: true,
      synced: false,
      reason: error instanceof Error ? error.message : 'Attio request failed.',
    };
  }
}

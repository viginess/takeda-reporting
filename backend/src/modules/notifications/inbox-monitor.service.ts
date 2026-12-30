import { ImapFlow } from 'imapflow';
import { db } from '../../db/core/index.js';
import { companyNotifications } from '../../db/company/company.schema.js';
import { eq, sql } from 'drizzle-orm';
import { convert } from 'html-to-text';

/**
 * InboxMonitorService
 * Automatically monitors the IONOS inbox for bounce-back emails (Delivery Status Notifications).
 * When a bounce is detected, it parses the report ID and updates the dashboard status to 'failed'.
 */
class InboxMonitorService {
  private isScanning = false;

  async scanForBounces() {
    if (this.isScanning) {
      console.log('[InboxMonitor] Scan already in progress. Skipping duplicate trigger.');
      return;
    }
    this.isScanning = true;
    console.log('[InboxMonitor] Starting bounce scan...');

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (!smtpUser || !smtpPass) {
      console.warn('[InboxMonitor] Imap credentials SMTP_USER or SMTP_PASS missing. Skipping bounce scan.');
      this.isScanning = false;
      return;
    }

    const client = new ImapFlow({
      host: 'imap.ionos.com',
      port: 993,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass
      },
      logger: false
    });

    try {
      await client.connect();
      const lock = await client.getMailboxLock('INBOX');

      try {
        const sinceDate = new Date();
        sinceDate.setDate(sinceDate.getDate() - 2);

        console.log(`[InboxMonitor] Deep Scanning ALL emails since ${sinceDate.toLocaleDateString()}...`);

        const uids = await client.search({
          since: sinceDate
        });

        if (!uids || uids.length === 0) {
          console.log('[InboxMonitor] Inbox is empty or no emails today.');
          return;
        }

        console.log(`[InboxMonitor] Analyzing ${uids.length} emails for bounce patterns...`);

        let matchCount = 0;
        const bounceDiagnostics = new Map<string, string>();

        for (const uid of uids) {
          const content = await client.fetchOne(uid, { source: true, envelope: true });
          if (!content || !content.source) continue;
          
          const subject = (content.envelope?.subject || "").toLowerCase();
          const from = (content.envelope?.from?.[0]?.address || "").toLowerCase();
          const bodyRaw = content.source.toString();
          const text = convert(bodyRaw).toLowerCase();

          console.log(`[InboxMonitor] Checking email: "${content.envelope?.subject}" from <${from}>`);

          // Broad failure pattern matching (Vocabulary)
          const failureKeywords = [
            "failure", "undelivered", "bounce", "returned", "rejected", 
            "access denied", "quota", "mailbox full", "unrouteable", "unsuccessful"
          ];
          
          const isTechnicalSender = from.includes("mailer-daemon") || from.includes("postmaster") || from.includes("noreply") || from.includes("cisco");
          const hasFailureKeyword = failureKeywords.some(kw => subject.includes(kw) || text.includes(kw));
          const hasDiagnostic = text.includes("diagnostic-code") || text.includes("reason for the problem");

          if (isTechnicalSender || hasFailureKeyword || hasDiagnostic) {
            console.log(`[InboxMonitor]   MATCH: This looks like a bounce report. Scanning for ID...`);
            
            // Look for our specific Report ID format (REP-[6 chars])
            const repMatches = text.match(/REP-[A-Z0-9]{6}/gi);
          
            if (repMatches) {
              const uniqueMatches: string[] = Array.from(new Set(repMatches.map((m: string) => m.toUpperCase())));

              let failReason = "Unknown delivery failure";
              const diagnosticMatch = text.match(/diagnostic-code:[^]*?(?=\n\n|\n[a-z-]*:|$)/i);
              const reasonMatch = text.match(/reason for the problem:[^]*?(?=\n\n|\n[a-z-]*:|$|\[)/i);

              if (diagnosticMatch) {
                failReason = diagnosticMatch[0].replace(/diagnostic-code:\s*(smtp;)?\s*/i, '').trim();
              } else if (reasonMatch) {
                failReason = reasonMatch[0].replace(/reason for the problem:/i, '').trim();
              }

              const fullDiagnostic = `FROM: ${content.envelope?.from?.[0]?.address}\nSUBJECT: ${content.envelope?.subject}\n\nREASON: ${failReason}`;
              for (const referenceId of uniqueMatches) {
                bounceDiagnostics.set(referenceId, fullDiagnostic);
              }
            }
          }
          // Mark as seen
          await client.messageFlagsAdd(uid, ['\\Seen']);
        }

        if (bounceDiagnostics.size > 0) {
          const refIds = Array.from(bounceDiagnostics.keys());
          const reportQuery = sql`
            SELECT id, reference_id FROM (
              SELECT id, reference_id FROM patient_reports
              UNION ALL
              SELECT id, reference_id FROM hcp_reports
              UNION ALL
              SELECT id, reference_id FROM family_reports
            ) AS r WHERE r.reference_id IN (${sql.join(refIds.map((id) => sql`${id}`), sql`, `)})
          `;
          const reportRows = ((await db.execute(reportQuery)).rows ?? []) as Array<{ id: string; reference_id: string }>;
          const now = new Date();

          for (const row of reportRows) {
            const fullDiagnostic = bounceDiagnostics.get(row.reference_id);
            if (!fullDiagnostic) continue;

            const updateResult = await db.update(companyNotifications)
              .set({
                status: 'failed',
                lastError: fullDiagnostic,
                bouncedAt: now
              })
              .where(eq(companyNotifications.reportId, row.id));

            if (updateResult && updateResult.rowCount && updateResult.rowCount > 0) {
              console.log(`[InboxMonitor] Successfully flipped status to FAILED for ${row.reference_id}`);
              matchCount++;
            }
          }
        }
        console.log(`[InboxMonitor] Scan complete. Updated ${matchCount} reports.`);
      } finally {
        lock.release();
      }
    } catch (err) {
      console.error('[InboxMonitor] Error during scan:', err);
    } finally {
      try {
        await client.logout();
      } catch (logoutErr) {
        console.warn('[InboxMonitor] Error during IMAP logout:', logoutErr);
      } finally {
        this.isScanning = false;
      }
    }
  }
}

export const inboxMonitorService = new InboxMonitorService();

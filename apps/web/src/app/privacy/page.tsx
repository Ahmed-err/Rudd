import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/legal-page";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Rudd collects, uses and protects business and customer data.",
  alternates: { canonical: "/privacy" },
  openGraph: { type: "website", siteName: "Rudd", url: "/privacy", title: "Privacy Policy — Rudd", description: "How Rudd collects, uses and protects business and customer data." },
};

const { company, product, contactEmail, privacyUpdated } = LEGAL;
const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://rudd.sarmadax.com";

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated={privacyUpdated}>
      <LegalSection title="1. Who we are">
        <p>
          {product} is a WhatsApp AI booking assistant operated by {company} (&quot;we&quot;, &quot;us&quot;) at{" "}
          <a href={appUrl}>{appUrl}</a>. This policy explains what we collect, why, and the choices you have.
        </p>
        <p>
          For the personal data of a business&apos;s customers, that business is the controller and we process the data
          on its behalf. If you messaged a business that uses {product}, contact that business about your data; we will
          help them respond.
        </p>
      </LegalSection>

      <LegalSection title="2. Information we collect">
        <ul>
          <li><strong>Account information</strong>: your name, email and organisation, through our authentication provider Clerk.</li>
          <li><strong>Business settings</strong>: business name, services, working hours, timezone, reminder settings and assistant instructions.</li>
          <li><strong>WhatsApp messages</strong>: messages your customers send to your business number and the replies sent, with the customer&apos;s phone number and WhatsApp display name.</li>
          <li><strong>Voice messages</strong>: audio notes are transcribed to text so the assistant can understand them; we store the transcript, not the audio.</li>
          <li><strong>Appointments</strong>: service, date, time, notes, status (scheduled, completed, cancelled or no-show) and whether a reminder was sent.</li>
          <li><strong>Lead information</strong>: name, phone number and details that you or your connected lead tools send to {product}.</li>
          <li><strong>Google Calendar</strong>: free/busy times and the events {product} creates, when you connect a calendar.</li>
          <li><strong>Technical data</strong>: error reports and logs needed to keep the service running.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. How we use it">
        <ul>
          <li>To reply to customers on WhatsApp, offer available times, and book, reschedule and cancel appointments.</li>
          <li>To send appointment reminders and track attendance so you can see no-show rates.</li>
          <li>To show conversations, contacts, appointments and statistics in your dashboard.</li>
          <li>To email you when a conversation needs a person.</li>
          <li>To secure, debug and improve the service.</li>
        </ul>
        <p>We do not sell personal data and do not use it for advertising.</p>
      </LegalSection>

      <LegalSection title="4. Google API Services">
        <p>
          {product}&apos;s use of information received from Google APIs adheres to the{" "}
          <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </p>
        <ul>
          <li>
            We request <code>calendar.readonly</code> to check when you are busy and <code>calendar.events</code> to
            create, move and delete the appointments {product} books. We only request access when you connect a calendar.
          </li>
          <li>Calendar data is used only to schedule your appointments. It is never used for advertising, sold, or shared beyond the sub-processors below.</li>
          <li>We store only the OAuth refresh token, encrypted with AES-256-GCM. We do not store your calendar&apos;s events.</li>
          <li>
            You can disconnect at any time in Settings → Integrations. This revokes our access with Google and deletes the
            stored token. You can also revoke access from your{" "}
            <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer">Google Account</a>.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Storage and security">
        <ul>
          <li>Data is stored in a PostgreSQL database run by Neon in the EU (Frankfurt).</li>
          <li>Google and WhatsApp access tokens are encrypted at rest with AES-256-GCM.</li>
          <li>All connections use HTTPS/TLS, and every database query is scoped to a single business.</li>
          <li>Access to production data is limited to authorised personnel.</li>
        </ul>
      </LegalSection>

      <LegalSection title="6. Sub-processors">
        <p>We share data only with providers that help us run the service:</p>
        <ul>
          <li><strong>Meta (WhatsApp Business Platform)</strong>: sending and receiving messages</li>
          <li><strong>Groq or OpenAI</strong>: generating replies and transcribing voice messages (message content is sent to them)</li>
          <li><strong>Google</strong>: calendar availability and events, when connected</li>
          <li><strong>Vercel</strong>: hosting</li>
          <li><strong>Neon</strong>: database</li>
          <li><strong>Clerk</strong>: sign-in and organisation management</li>
          <li><strong>Inngest</strong>: background jobs such as replies and reminders</li>
          <li><strong>Resend</strong>: notification emails</li>
          <li><strong>Sentry</strong>: error reports</li>
        </ul>
      </LegalSection>

      <LegalSection title="7. Retention and deletion">
        <ul>
          <li>We keep conversations, contacts and appointments while your organisation exists.</li>
          <li>
            When you delete your organisation, its data is deleted from our database immediately, and from backups within
            30 days.
          </li>
          <li>Disconnecting Google Calendar or WhatsApp deletes the stored token immediately.</li>
          <li>You can ask us to delete specific contacts or conversations by emailing us.</li>
        </ul>
      </LegalSection>

      <LegalSection title="8. Your rights">
        <p>
          Depending on where you live, you may have the right to access, correct, export or delete your personal data,
          and to object to or restrict its processing. Email <a href={`mailto:${contactEmail}`}>{contactEmail}</a> and we
          will respond within 30 days. You can also complain to your local data protection authority.
        </p>
      </LegalSection>

      <LegalSection title="9. Changes">
        <p>
          We will post updates here and change the date above. If a change is material, we will notify account owners by
          email. See also our <Link href="/terms">Terms of Service</Link>.
        </p>
      </LegalSection>

      <LegalSection title="10. Contact">
        <p>
          Questions about privacy: <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}

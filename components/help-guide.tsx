import Link from "next/link";

/**
 * The "How to use" guides. The page picks a guide by role: staff, attendee,
 * and an extra section for alums. Plain content, no data beyond the help email.
 */

function Section({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group rounded-lg border bg-card [&_li]:mt-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-bold text-primary [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden className="text-muted-foreground transition-transform group-open:rotate-90">›</span>
      </summary>
      <div className="border-t px-4 pb-4 pt-1 text-sm leading-relaxed">{children}</div>
    </details>
  );
}

function PageLink({ href, children, plain = false }: { href: string; children: React.ReactNode; plain?: boolean }) {
  if (plain) return <strong>{children}</strong>;
  return <Link href={href} className="text-primary underline">{children}</Link>;
}

function Mail({ to }: { to: string }) {
  return <a href={`mailto:${to}`} className="text-primary underline">{to}</a>;
}

/** linkPages=false: shown to staff as a reference, where attendee links would lead nowhere useful. */
export function AttendeeGuide({ helpEmail, alum, linkPages = true }: { helpEmail: string; alum: boolean; linkPages?: boolean }) {
  const plain = !linkPages;
  return (
    <div className="grid gap-3">
      <Section title="Getting Started" open>
        <ol>
          <li>Find your HERS invitation email. It has an <strong>access key</strong> for your program.</li>
          <li>Choose <strong>Sign Up</strong> on the sign-in page and enter the email address the invitation was sent to, plus the access key.</li>
          <li>Choose a password (at least 10 characters). You&rsquo;re signed in and your program is on your dashboard.</li>
        </ol>
        <p>
          Invited to another HERS program later? Don&rsquo;t sign up again. Open <PageLink href="/dashboard" plain={plain}>My Events</PageLink>,
          choose <strong>Add an Event</strong> and enter the new access key.
        </p>
      </Section>

      <Section title="My Events">
        <ul>
          <li><strong>Current &amp; Upcoming</strong> shows the programs you&rsquo;re in now. A red badge counts announcements you haven&rsquo;t read.</li>
          <li><strong>My Past Programs</strong> lists every HERS program you&rsquo;ve been part of. After a program ends you can still open it, but nothing can be changed.</li>
        </ul>
      </Section>

      <Section title="Inside a Program">
        <ul>
          <li><strong>Home:</strong> pinned announcements, the next sessions, links from HERS staff, and your subcommittees&rsquo; GroupMe groups.</li>
          <li><strong>Agenda:</strong> every session by day, filterable by track. Times are in the program&rsquo;s own time zone. Use <strong>Print</strong> for a paper copy.</li>
          <li><strong>Directory:</strong> everyone in the program. Speakers are labelled <strong>Speaker</strong>; select one to see their bio and sessions. Participants are labelled <strong>Participant</strong>, with their title, organization and LinkedIn. Email addresses are never shown.</li>
          <li><strong>Announcements:</strong> messages from HERS staff. Opening the tab marks them read.</li>
        </ul>
      </Section>

      <Section title="My Profile">
        <p>Your profile is how you appear in program directories: display name, title, organization and LinkedIn.</p>
        <ul>
          <li>Saving updates every <strong>active</strong> program. Past programs keep the details you had at the time.</li>
          <li>To change the email you sign in with, email <Mail to={helpEmail} />.</li>
        </ul>
        <p>Edit it on <PageLink href="/profile" plain={plain}>My Profile</PageLink>.</p>
      </Section>

      {alum && (
        <Section title="For HERS alums" open={linkPages}>
          <p>HERS staff marked you as an alum of a program you completed. That gives you two extra things:</p>
          <ul>
            <li>
              The <PageLink href="/alums" plain={plain}>alum directory</PageLink>: fellow alums, their institutions and cohort years, and
              contact emails they chose to share.
            </li>
            <li>
              <strong>Alum Details</strong> at the bottom of <PageLink href="/profile#alum" plain={plain}>My Profile</PageLink>: your current
              institution, HERS cohort year, your institution during the cohort, and a work or personal contact email. These stay editable
              after your programs end.
            </li>
          </ul>
          <p>Leave the contact email empty if you&rsquo;d rather other alums didn&rsquo;t see one.</p>
        </Section>
      )}

      <Section title="Password and Account">
        <ul>
          <li>Change your password under <PageLink href="/account" plain={plain}>Account</PageLink>.</li>
          <li>
            Forgot it? Email <Mail to={helpEmail} />. Staff will clear it, then you choose a new one through <strong>Sign Up</strong> with
            any of your access keys.
          </li>
        </ul>
      </Section>

      <Section title="Need help?">
        <p>
          Each program&rsquo;s Home tab has a <strong>Questions?</strong> box to message HERS staff. You can always email <Mail to={helpEmail} />.
        </p>
      </Section>
    </div>
  );
}

export function StaffGuide() {
  return (
    <div className="grid gap-3">
      <Section title="1. Set Up an Event" open>
        <ol>
          <li>Choose <PageLink href="/admin/events/new">+ New Event</PageLink>. Enter the name, dates, time zone, location and description.</li>
          <li><strong>Access expiry</strong> defaults to the end date. After it, attendees can still look but can&rsquo;t change anything.</li>
          <li>
            <strong>Banner:</strong> upload a wide image (about 1600px × 400px) to the HERS website, copy the image&rsquo;s address, and paste it
            into <strong>Banner Image Link</strong>. A preview appears below the field. Only the link is saved, so if the image is removed
            from the website the banner disappears.
          </li>
          <li>Copy the <strong>access key</strong> from the Details tab into the Salesforce invitation. Regenerate it if it leaks; the old key stops working.</li>
        </ol>
      </Section>

      <Section title="2. Build the Guest List">
        <ul>
          <li>
            <strong>Attendees → Import CSV</strong> takes the Salesforce export. Columns: <code>email, display_name, title, organization,
            linkedin, subcommittees</code> (subcommittees separated by <code>;</code>). The preview flags bad emails, duplicates and unknown
            subcommittees before anything is saved.
          </li>
          <li><strong>Add one</strong> adds a single person. Only people on the list can sign up, using the email they were invited with.</li>
          <li><strong>Edit</strong> changes someone&rsquo;s details or subcommittees, or gives them an individual access expiry.</li>
          <li><strong>Revoke</strong> removes the event from their dashboard but keeps their record. Remember to remove them from GroupMe too.</li>
          <li><strong>Delete</strong> removes them from the guest list for good, with their check-ins. Use it for mistakes; use Revoke to keep history.</li>
          <li>People don&rsquo;t need an account to be tracked. Check-in, attendance export and alum status all work for guests who never sign up.</li>
        </ul>
      </Section>

      <Section title="3. Add the Program Content">
        <ul>
          <li>
            <strong>Tracks</strong> first, then <strong>Speakers</strong>, then <strong>Agenda</strong> sessions (pick the track and
            speakers). &ldquo;Save &amp; duplicate&rdquo; speeds up repeating sessions, and you&rsquo;ll be warned about overlaps.
          </li>
          <li><strong>Links</strong> appear on the event Home. Set &ldquo;visible from/until&rdquo; to schedule them.</li>
          <li><strong>Subcommittees</strong> hold each group&rsquo;s GroupMe link. Attendees only see their own.</li>
          <li><strong>Announcements</strong> show an unread count; a pinned one sits at the top of Home.</li>
        </ul>
      </Section>

      <Section title="4. During the Program: Check-In">
        <ul>
          <li><strong>Check-In</strong> lists everyone on the guest list, signed up or not. One tap checks someone in; a second tap does nothing.</li>
          <li>Every event starts with an &ldquo;Arrival&rdquo; point. Add more under <strong>Manage points</strong> (for example &ldquo;Month 1&rdquo; to &ldquo;Month 6&rdquo; for the WHLI).</li>
          <li><strong>Export</strong> downloads attendance as a spreadsheet, one column per point.</li>
        </ul>
      </Section>

      <Section title="5. Near the End: Mark Alums">
        <ol>
          <li>Open the event&rsquo;s <strong>Attendees</strong> tab.</li>
          <li>Tick the people who completed the program (or <strong>Select everyone shown</strong>, then untick anyone who didn&rsquo;t).</li>
          <li>Choose <strong>Mark as alums</strong>. Use the <strong>Alums</strong> filter to check, and <strong>Remove alum status</strong> to undo.</li>
        </ol>
        <p>
          Alums get the alum directory and can add their institution, cohort year and contact email on their profile. Staff can add or
          correct these too, including for alums without an account: open the <PageLink href="/admin/people">Directory</PageLink>, choose{" "}
          <strong>Alums</strong> in the filter, pick the person and choose <strong>Edit Alum Details</strong>.
        </p>
      </Section>

      <Section title="6. After the Program">
        <ul>
          <li>After access expiry the event becomes read-only for attendees. It stays on their dashboard under past programs.</li>
          <li>The dashboard reminds you when it&rsquo;s time to close the event&rsquo;s GroupMe groups (set the number of days on the event&rsquo;s Details tab; 30 by default).</li>
        </ul>
      </Section>

      <Section title="Directory, Passwords and Staff">
        <ul>
          <li>
            <PageLink href="/admin/people">Directory</PageLink>: everyone, with or without an account. <strong>Add Person</strong> puts someone
            new on an event&rsquo;s guest list. Pick anyone to <strong>Edit Details</strong>, <strong>Add to an Event</strong>, mark or
            remove alum status per event, edit alum details, or remove them from an event. Guests without an account can be deleted
            entirely; accounts are deactivated instead, so their history stays.
          </li>
          <li>
            For accounts, <strong>Reset password</strong> clears it, and they set a new one through Sign Up with any of their access keys.
            You can also change a login email or deactivate an account.
          </li>
          <li><PageLink href="/admin/staff">Staff</PageLink>: invite colleagues (they get a one-time link), clear a staff password, or deactivate.</li>
          <li><PageLink href="/admin/settings">Settings</PageLink>: the help email shown to attendees. Each event&rsquo;s &ldquo;Message HERS Staff&rdquo; GroupMe link and GroupMe cleanup reminder are on its Details tab.</li>
          <li><PageLink href="/admin/activity">Activity Log</PageLink>: who did what, including alum changes.</li>
        </ul>
      </Section>

      <Section title="See What Attendees See">
        <p>
          Choose <strong>View as Attendee</strong> (in the sidebar, on the dashboard or next to an event&rsquo;s name). It opens the
          attendee home page with every event as a card, under a blue &ldquo;Attendee View&rdquo; bar. A few differences: staff see every
          event and every subcommittee, and opening announcements doesn&rsquo;t mark them read. Choose <strong>Back to Staff Pages</strong>
          to return.
        </p>
      </Section>
    </div>
  );
}

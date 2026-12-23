# Setting up professional accounts (one time, about 15 minutes)

Professional sign-up, the admin page and evidence uploads use **Supabase** (free plan) for
accounts, the database and private file storage.

## 1. Create the Supabase project

1. Sign up at https://supabase.com (you can use "Continue with GitHub").
2. Click **New project**. Name: `iran-canada-immigration`. Choose a strong database password
   and keep it somewhere safe. **Region: Canada (Central)** so data stays in Canada.
3. Wait about 2 minutes for the project to start.

## 2. Create the tables and storage

1. In the project, open **SQL Editor** > **New query**.
2. Paste the whole content of [`schema.sql`](schema.sql) and click **Run**. It should say "Success".

## 3. Email links

1. Open **Authentication** > **URL Configuration**.
2. Set **Site URL** to `https://www.iranflynorth.com`.
3. Under **Redirect URLs** click **Add URL** and add `https://www.iranflynorth.com/**`
   (with the two stars at the end, so the confirmation link can come back to any page of the site).

You do **not** need to change the email templates. The site works with Supabase's default
"Confirm your email address" email.

The free plan sends only a few emails per hour, from a Supabase address. Before launch, add your
own email sender under **Authentication** > **Emails** > **SMTP settings** (this also lets you
edit the email text).

## 4. Connect the website

1. In Supabase open **Project Settings** > **API**. Copy the **Project URL** and the
   **anon / publishable** key. (Never copy the `service_role` key anywhere.)
2. In Vercel open the project > **Settings** > **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL` = the Project URL, ending in `.supabase.co` (without `/rest/v1/`)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = the anon key
3. In Vercel open **Deployments**, click the three dots on the latest one > **Redeploy**.

## 5. Make yourself the administrator

1. On the website, go to `/fa/pro/login/`, sign up with your own email and confirm it.
2. In Supabase **SQL Editor**, run (with your email):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'YOUR-EMAIL@example.com';
   ```
3. Open `/fa/admin/` on the website. You will see accounts and cases waiting for review.

## How the data is protected

- Every table has row-level security: professionals see only their own profile and cases;
  only admins can approve accounts or verify cases; the public sees only approved profiles and
  verified counts through read-only views (no phone numbers, notes or files).
- Evidence files go to a private bucket (10 MB, PDF/JPG/PNG), readable only by their uploader and
  admins through 10-minute links, and are **deleted as soon as a case is reviewed**. Only the
  program, decision, month and a verification code are kept.
- Professionals must confirm client consent and that names, UCI, application numbers, dates of
  birth, passport numbers and addresses are blacked out before uploading.

# Score check sign-ups (one time, about 20 minutes)

The score check at `/fa/score/` and `/en/score/` shows a score range to everyone and the exact
score after a free, passwordless sign-up. Sign-ups appear in **Admin › Leads**. Until the steps
below are done, the form still works and shows the range, but nobody can sign up.

## A. Add the tables

Supabase › **SQL Editor** › New query › paste the whole of `supabase/members.sql` › **Run**.
It adds `members`, `assessments` and `members_consent_log`, each protected so a person sees only
their own rows and only admins see everyone. Safe to run again.

## B. Email sign-in (needs your own email sender)

Supabase's built-in email only reaches addresses on your Supabase team, at most 2 an hour, so real
visitors would never get their sign-in email. Use a free sender, for example Brevo (300 emails a day free):

1. Create a Brevo account, add and verify your sender address (best: an address on your own domain,
   once the domain is connected), then **SMTP & API › SMTP** › create an SMTP key.
2. Supabase › **Authentication › Emails › SMTP Settings** › enable custom SMTP:
   host `smtp-relay.brevo.com`, port `587`, username = your Brevo login, password = the SMTP key,
   sender email = the verified address, sender name `FLYNORTH`.
3. Supabase › **Authentication › Emails › Templates**: in both **Magic link** and **Confirm signup**,
   add a line with the 6-digit code so people can type it instead of clicking:
   `Your code: {{ .Token }}` (keep the existing link too).
4. Supabase › **Authentication › Rate limits**: raise "emails sent per hour" to about 100.

## C. Google sign-in (optional, recommended: one tap, no email needed)

1. Google Cloud Console › APIs & Services › **Credentials** › Create credentials › OAuth client ID ›
   Web application. Authorised redirect URI: `https://<your-project>.supabase.co/auth/v1/callback`
   (Supabase shows the exact address on its Google provider page).
2. Supabase › **Authentication › Sign In / Providers › Google** › enable, paste the client ID and secret.
3. Vercel › Project › Settings › **Environment Variables**: add `NEXT_PUBLIC_AUTH_GOOGLE` = `on`, then redeploy.
   (The Google button stays hidden until this is set.)

## D. Delete inactive accounts after 2 years (the privacy page promises it)

Supabase › SQL Editor, once:

```sql
create extension if not exists pg_cron;
select cron.schedule('purge-inactive-members', '0 3 1 * *', 'select public.purge_inactive_members()');
```

## Keep Supabase awake

The free plan pauses a project that gets too little database activity for 7 days. While paused,
sign-up and saved results stop working. The **Keep Supabase awake** GitHub Actions job prevents
this: every 6 hours it opens `/api/keep-alive/` on the site, which reads the database. It needs no
extra keys. If the job fails, the database is not answering.

If the project does get paused: Supabase dashboard › the project › **Resume project** (possible for
1 year, data is kept). Then GitHub › **Actions** › Keep Supabase awake › **Run workflow** to check it.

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
2. Set **Site URL** to `https://iran-canada-immigration.vercel.app`.
3. Under **Redirect URLs** click **Add URL** and add `https://iran-canada-immigration.vercel.app/**`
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
   - `NEXT_PUBLIC_SUPABASE_URL` = the Project URL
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

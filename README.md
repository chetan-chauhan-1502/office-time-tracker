# Office Time Tracker (Next.js)

Timer, history, reports, team and settings. All data is stored in the browser (localStorage).
The live online counter uses Supabase Realtime Presence; it does not store visitor data in a database.
Add or edit a day's start, end, and break times using AM/PM controls; work and break totals recalculate automatically. Each calendar day is tracked separately. **End Day** resets the timer view while keeping the completed day in History; the next day starts with a fresh timer.

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production
```

## Structure
- `app/` – layout, page, global CSS
- `components/` – App shell + one component per tab + edit modal
- `lib/` – types, helpers, state provider (localStorage)

## Live online users

1. Create a project at [supabase.com](https://supabase.com/).
2. In the Supabase dashboard, open **Project Settings → API** and copy the **Project URL** and the public **anon** or **publishable** key. Never use a `service_role` or secret key in this app.
3. Add the values to the root `.env.local` file:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
   ```
   Existing deployments using `NEXT_PUBLIC_SUPABASE_ANON_KEY` continue to work.
4. Ensure Realtime is enabled for your Supabase project. The counter uses a public Realtime Presence channel and needs no database table, SQL migration, or custom domain.
5. Restart the dev server after changing `.env.local`, then open the site in multiple browser profiles/devices to verify the count. Tabs in the same browser share one anonymous session ID and count as one user.

For a Vercel deployment, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the Vercel project's **Settings → Environment Variables** and redeploy. `NEXT_PUBLIC_SUPABASE_URL` must be the actual project URL (for example, `https://your-project.supabase.co`), not blank or a placeholder. These values are required for the browser to connect to Realtime.

The connection status appears in the header. If Supabase is not configured or Realtime cannot connect, the counter reports that it is unavailable instead of showing a fabricated count. Presence disappears when a client disconnects; Supabase Realtime handles heartbeat timeouts for abruptly closed browsers or lost connections.

## Deploy to Vercel

1. Push the project to a GitHub repository. `.env.local` is ignored and must not be committed.
2. In Vercel, choose **Add New → Project**, import the repository, and keep the detected Next.js settings.
3. In the project’s **Settings → Environment Variables**, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` with the same public values as `.env.local`. Select **Production**, **Preview**, and **Development** as needed.
4. Deploy or redeploy the project. The counter works on the default `*.vercel.app` address; no custom domain or URL allowlist is required.

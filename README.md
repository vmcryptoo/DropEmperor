# Project Hub (Free starter)

A public project directory with large 3D-style project cards and a private admin area.

## Free services
- GitHub: source code
- Vercel Hobby: hosting
- Supabase Free: database and email/password authentication

Free plans have usage limits. This project is designed to stay within free tiers for a small personal site, but usage is not guaranteed to remain free if limits are exceeded.

## 1. Create Supabase project
1. Create a free project at https://supabase.com.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Authentication > Users, create your admin user with your email and a strong password.
4. In Authentication settings, disable public sign-ups if the setting is available. You only need the admin user you created.

## 2. Add environment variables
1. Copy `.env.example` to `.env.local`.
2. In Supabase > Project Settings > API, copy the Project URL and anon/public key.
3. Put them into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Never put the Supabase `service_role` key in this website or in a public repository.

## 3. Run locally
Install Node.js 20 or newer, then run:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## 4. Deploy free on Vercel
1. Push this folder to a GitHub repository.
2. Import the repository at https://vercel.com.
3. Add the two environment variables from `.env.local` in Vercel Project Settings > Environment Variables.
4. Deploy.
5. Connect your own domain in Vercel > Project Settings > Domains. Domain registration/renewal may cost money; connecting an already-owned domain does not require a paid Vercel plan.

## 5. Use the admin
- Open `/admin/login` and sign in with the Supabase user you created.
- Add projects from `/admin`.
- Open a project with “Edit details” to update its logo URL, links, notes and guides.
- Public visitors can browse projects and their details. Only signed-in users can modify data.

## Important security note
The starter uses Supabase Row Level Security. Its write policies allow authenticated users, so keep public sign-ups disabled and create only your own admin account. For a multi-admin setup, tighten policies to a dedicated admin role before adding other accounts.

## Customization
Change the site title in `src/app/layout.tsx`. Replace the demo project names in `src/app/page.tsx` after connecting Supabase. Add official logo image URLs in the Admin panel.

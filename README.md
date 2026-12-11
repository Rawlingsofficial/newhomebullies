# New Home Bully

American Bully puppy website. Next.js 16 on Netlify, Neon Postgres for data,
Neon Object Storage (public-read `uploads` bucket) for photos, FormSubmit for
contact-form email. Neon services are declared in `neon.ts`.

## What's in it

- **Public site** (`/`): hero, available puppies, meet the parents, happy
  families, blog teaser, contact (call / text / email + buy-or-reserve form).
- **Puppy pages** (`/puppies/<id>`): photo gallery, details, buy/reserve form.
- **Blog** (`/blog`): 11 posts in `src/content/blog/`. To add one, copy a post
  object in `posts-1.ts` or `posts-2.ts` and change the slug, title, date and body.
- **Admin** (`/admin`): add/edit/delete puppies and photos, edit parents
  (sire/dam photos and info), phone number and location, and read messages from
  the contact form.

## Run locally

```bash
npm install
npm run dev
```

`neon deploy` writes the Neon database and storage settings to `.env.local`.
Without them, local changes save to `.data/`. Locally the admin password is
`bully` until `ADMIN_PASSWORD` is set.

## Deploy on Netlify

1. Push this folder to GitHub and import it in Netlify (build settings come
   from `netlify.toml`).
2. In **Site configuration → Environment variables**, add:
   - `DATABASE_URL`: from `.env.local` (tables are created automatically)
   - `NEON_STORAGE_ENDPOINT`, `NEON_STORAGE_ACCESS_KEY_ID`,
     `NEON_STORAGE_SECRET_ACCESS_KEY`, `NEON_STORAGE_REGION`: the values of
     `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` and
     `AWS_REGION` in `.env.local`. Use the `NEON_STORAGE_` names on Netlify,
     because AWS Lambda overrides the `AWS_` ones.
   - `ADMIN_PASSWORD`: the password for `/admin`
   - `SESSION_SECRET`: any long random string
3. Deploy.

Contact-form messages are always saved in the admin inbox, and also emailed to
newhomebullies@gmail.com through formsubmit.co (no key needed). The first
message sends a one-time "Activate Form" email to that inbox: click it once.

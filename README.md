# New Home Bully

American Bully puppy website. Next.js 16 on Netlify, Neon Postgres for data,
Netlify Blobs for uploaded photos, Resend for contact-form email.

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

Without `DATABASE_URL`, local changes save to `.data/` and the admin password
is `bully`.

## Deploy on Netlify

1. Push this folder to GitHub and import it in Netlify (build settings come
   from `netlify.toml`).
2. In **Site configuration → Environment variables**, add:
   - `DATABASE_URL`: Neon connection string (tables are created automatically)
   - `ADMIN_PASSWORD`: the password for `/admin`
   - `SESSION_SECRET`: any long random string
   - `RESEND_API_KEY`: from resend.com (sign up with newhomebullies@gmail.com)
3. Deploy. Photos uploaded in the admin are stored in Netlify Blobs, so no
   extra setup is needed for them.

Contact-form messages are always saved in the admin inbox, and also emailed to
newhomebullies@gmail.com once `RESEND_API_KEY` is set.

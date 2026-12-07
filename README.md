# Vibnex

A link shortener where you choose the short code. Paste a long link, pick a code like `team-offsite`, and share `your-domain/team-offsite`.

Live: [vibnex-539c.vercel.app](https://vibnex-539c.vercel.app/)

## Features

- Custom short codes (letters, numbers, `-` and `_`), or a random 6-character code
- Live preview of the short link while you type, with how many characters it saves
- Copy and open buttons once the link is created
- Clear messages when a code is taken or the input isn't valid
- A "this short link doesn't exist" page for unknown codes
- Light and dark mode

## How it works

Two route handlers do the work:

| Request | Response |
| --- | --- |
| `POST /api/create` with `{"long": "...", "code": "..."}` | `200` created, `400` invalid input, `409` code already taken, `500` database error |
| `GET /:code` | `302` redirect to the long link, or `404` with the not-found page |

The create route adds `https://` when the link has no scheme and checks that the code is free before inserting it.

## Project structure

```
app/
  page.js               home page: form, live preview and result
  api/create/route.js   POST /api/create: validates and saves a link
  [code]/route.js       GET /:code: redirects, or shows the not-found page
  undefined/page.js     the "this short link doesn't exist" page
  lib/db.js             Supabase client
  layout.js             font and page shell
  globals.css           styles, light and dark
  icon.svg              favicon
```

## Tech stack

- Next.js 15 (App Router, route handlers) and React 19
- Supabase (PostgreSQL) through `@supabase/supabase-js`
- Tailwind CSS base styles with plain CSS
- Deployed on Vercel

## Run locally

1. Clone and install:

   ```bash
   git clone https://github.com/vibhuthespeedst/Vibnex.git
   cd Vibnex
   npm install
   ```

2. Create a `links` table in Supabase:

   ```sql
   create table links (
     id bigint generated always as identity primary key,
     original_url text not null,
     short_code text not null unique
   );
   ```

   If row level security is on, allow the `anon` role to select and insert rows in `links`.

3. Add your Supabase project URL and anon key to `.env.local`:

   ```
   SUPABASE_URL=your-supabase-url
   SUPABASE_ANON_KEY=your-anon-key
   ```

4. Start the dev server and open http://localhost:3000:

   ```bash
   npm run dev
   ```

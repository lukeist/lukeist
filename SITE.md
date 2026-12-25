# luke.ist, the website

`README.md` is your GitHub profile page, so notes about the website live here.

## Add a project

1. Open `content/projects.js` and copy the block at the top.
2. Optional: save a picture as `content/images/<address>.jpg` and a silent clip as `content/clips/<address>.mp4`.
3. Commit. The project gets its own page at `luke.ist/<address>`, its categories update, and it joins the sitemap.

Everything else about you (bio, jobs, links, resume file) is in `content/me.js`.

## See it

```bash
npm install
```

```bash
npm run dev
```

It prints one address for your computer and one for your phone on the same Wi-Fi.
`npm run samples` shows it with 200 made-up projects. They never reach the real build.
`npm run check` tests every link; `node tools/check.mjs --web` also tests outside links.

## Switch designs

Content never mentions design. The whole look is the `design/` folder, so to try another one:

```bash
git checkout <other-branch> -- design
```

## What has to keep working

| What | Why | How it is kept |
| --- | --- | --- |
| `README.md` | It is the public page at github.com/lukeist | Untouched |
| `images/*.gif` | The README and the current luke.ist load these files from this repo's `main` branch | Untouched, and not part of the site build |
| `luke.ist` | Main domain. Older one: `hiluan.dev` | Domain settings live at the host, not in this repo. No `CNAME` or verification file exists in any branch |
| `/resume` | Linked from the GitHub profile | Real page |
| `/apps`, `/designs`, `/about`, `/contact` | Pages of the current site | Forward to the matching section |
| `/IntroVid.mp4`, `/favicon.ico`, `/manifest.json`, `/robots.txt` | Files of the current site | Same addresses, new contents |
| Netlify `_redirects`, one old Vercel deployment (2023) | Traces of past hosting | `netlify.toml` and `vercel.json` both build the site, so either host works |

The current luke.ist is built from a separate repo, not from this one.
To launch, point the host at this repo: build command `node build.mjs`, output folder `dist`.

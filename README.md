# Hi Busan

Hi Busan is a mobile travel guide in development for people exploring Busan, South Korea. The first goal is to help visitors find their way from a subway exit to the right bus stop and on to their destination.

**Project status · Early research**

The Next.js app currently displays a welcome screen. We're studying how visitors navigate unfamiliar transfers before building the first route guide.

## Why Jangsan Station?

The idea began at Jangsan Station, where visitors heading to Cheongsapo for the Haeundae Blueline Park were struggling to find the local bus stop. They knew where they wanted to go. The question was **“Where do I stand to catch the right bus?”**

Our first field test will follow that journey from Jangsan Station (장산역) to Cheongsapo (청사포). Can a first-time visitor find the stop and confirm the direction of travel without asking for help?

## The first route guide

We're exploring three ways to help travelers match directions on a phone to what they see on the street.

| Along the route | What we plan to show |
| --- | --- |
| Leaving the station | A photo taken from the exit, with the first turn marked |
| Finding the bus | The stop sign, Korean destination name and a landmark on the correct side of the street |
| Arriving and returning | The walk from the bus stop to the entrance and where to catch the bus back |

Initial coverage will focus on **Haeundae, Jangsan, Cheongsapo and Songjeong**. We plan to walk the routes, take original photos and check the directions on site.

## Roadmap

- [x] Set up the web app and choose the first four areas.
- [ ] Compare existing travel guides and maps with travelers' experiences.
- [ ] Test a photo-based route prototype on the ground and assess live bus data coverage.
- [ ] Build a mobile-first progressive web app (PWA) with English as the default and Korean as a language option.
- [ ] Run a pilot with visitors and revise the guide based on where they hesitate or take a wrong turn.

Longer term, Hi Busan aims to connect transit directions with local food, events and itineraries across the city. Japanese and Traditional Chinese are planned for later releases.

## Local development

Built with Next.js, React, TypeScript and Tailwind CSS. Use Node.js 24 and npm.

```sh
git clone https://github.com/jooho2055/hi-busan.git
cd hi-busan
npm ci
npm run dev
```

Open [the local welcome screen](http://127.0.0.1:3000). The home page lives in [src/app/page.tsx](src/app/page.tsx).

### Project checks

```sh
npm run format:check
npm run lint
npm run typecheck
npm run build
```

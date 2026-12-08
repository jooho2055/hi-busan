# Hi Busan

Hi Busan is a mobile-first, multilingual travel platform in development for visitors to Busan, South Korea. Our goal is to help travelers plan a trip, discover what makes each neighborhood special, and find their way around the city once they arrive.

Imagine spending a morning in Cheongsapo. You might start with a ride on the coastal railway, stop for lunch near the harbor, then decide whether to walk along the coast or head to Songjeong Beach. We want Hi Busan to help you make those choices as the day unfolds.

**Project status · Early research**

The web app currently shows a welcome screen. We're researching how visitors explore Busan and deciding what to include in the first release.

## Our story

Hi Busan grew out of a local resident’s love for the city and a small moment at Jangsan Station (장산역). Visitors on their way to Haeundae Blueline Park in Cheongsapo (청사포) knew where they wanted to go, but they couldn’t find the right bus stop.

That moment shaped our first priority. When a traveler finds a place worth visiting, the guide should also explain how to get there. We plan to walk the routes ourselves, photograph confusing turns, and pair English directions with the Korean names travelers see on signs.

## What we're exploring

| Area | How it could help travelers |
| --- | --- |
| Neighborhood guides | Discover landmarks, coastal walks, and quieter places nearby. |
| Food and cafés | Find local restaurants, learn about Busan dishes, and see how to order them in Korean. |
| Festivals and events | See what’s happening nearby on the dates of a visit. |
| Trip planning | Save favorite places and combine them into a realistic day out. |
| Getting around | Follow subway lines and transfers step by step, find the right bus stop using street photos, and check bus routes and live arrival estimates where available. |
| Travel essentials | Find luggage storage and show a useful Korean phrase to a driver or shopkeeper. |

## Product roadmap

| Stage | Focus |
| --- | --- |
| **Now · Research** | Study visitor experiences in Haeundae, Jangsan, Cheongsapo, and Songjeong. Compare existing guides and maps, starting with the journey from Jangsan Station to Cheongsapo. |
| **Next · Prototype** | Test a subway-to-bus journey with visitors. Check whether bilingual station names, exit photos, and boarding directions help them find the right stop, and verify live arrival data for the route. |
| **First release · Pilot** | Build a progressive web app (PWA) with English as the default and Korean as a language option. Test the guide with visitors in the first four areas. |
| **Longer term · Citywide coverage** | Expand across Busan, add Japanese and Traditional Chinese, and explore partnerships with local businesses and tourism organizations. |

## Technology stack

The web app uses Next.js, React, TypeScript, and Tailwind CSS.

## Getting started

Use Node.js 24 and npm.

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

# Hi Busan

Hi Busan is a mobile travel guide in development for people visiting Busan, South Korea. A traveler spending an afternoon by the sea should be able to pick a neighborhood, find a place to eat or explore, and open its location on a map. Guides will pair English and Korean place names so visitors can match what they read on their phones to signs on the street.

## Current status

The repository runs a local welcome page. The first working guide is the next development milestone. English will be the default language, with Korean supported from the first guide.

## The first guide

Initial coverage will focus on Haeundae, Cheongsapo and Songjeong. Development starts with one verified place and a short journey through the app:

1. Open the discovery home on a phone and choose a place.
2. Read its description, local name, address and practical tips. Switch languages while staying on the same place.
3. Open the location in a map, then return to the guide.

For a place in Cheongsapo, useful arrival details might include a photo showing where to transfer from the subway to a village bus at Jangsan Station. Other guides might pair a beach visit with a nearby café or a coastal walk. Photos, translations and directions will be checked before publication.

## Release plan

| Stage | Deliverable |
| --- | --- |
| First working version | A mobile home, one bilingual place page and a verified map link tested on a phone. |
| Regional guide | Browse attractions, restaurants and cafés across the first three areas. Open and share a place directly. |
| Feature candidates | Saved places, seasonal events, suggested itineraries and transit information. Scope will depend on usefulness and how reliably the information can be maintained. |
| Public beta | A responsive progressive web app (PWA), with home-screen installation tested on iPhone and Android. |
| Longer term | Expand across Busan and explore Japanese and Traditional Chinese editions and partnerships with local businesses and tourism organizations. |

## Run locally

The project uses Next.js App Router, React, TypeScript and Tailwind CSS. Use Node.js 24 and npm. For a fresh checkout:

```sh
git clone https://github.com/jooho2055/hi-busan.git
cd hi-busan
npm ci
npm run dev
```

For an existing checkout with dependencies installed, run `npm run dev` from the project folder. Open [the local site](http://127.0.0.1:3000). Press Control+C in the terminal to stop the server.

The current home page lives in [src/app/page.tsx](src/app/page.tsx). The [root layout](src/app/layout.tsx) defines the shared page structure, and [globals.css](src/app/globals.css) contains the global styles.

## Check a change

```sh
npm run format:check
npm run lint
npm run typecheck
npm run build
```

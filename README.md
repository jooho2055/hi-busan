# Hi Busan

Hi Busan is a mobile travel guide for people visiting Busan, South Korea. It helps travelers discover places to visit, find food and itineraries, and work out how to get around. The first guides focus on Haeundae, Cheongsapo, and Songjeong.

## What's in the prototype

- A welcome screen, a discovery home with featured places, and five menus for places, food, itineraries, transit, and travel tips.
- English by default, with Korean, Japanese, Traditional Chinese (Taiwan), and Simplified Chinese available. Place pages show the Korean name so travelers can match it to signs.
- A Beach Train guide for Mipo, Cheongsapo, and Songjeong. Choose a destination, your current location or a preset starting point, and then a route to open its map. The Cheongsapo guide offers Haeundae-gu 2 and 7 from Jangsan, showing BIMS arrival estimates when available alongside walking options.
- Open **Live bus map** directly from the Beach Train guide to see Haeundae-gu 2, 7, and 10 on NAVER Map. Tap a stop to see the services and available arrival estimates for that platform. The map can keep following a selected bus while you inspect a stop on its route.

### Finding the Cheongsapo bus at Jangsan

Choose **Jangsan · Exit 5** as your starting point to see the short walk to the boarding area. For Haeundae-gu 2, look for **부산은행장산지점** (Busan Bank Jangsan Branch) as the next stop. Boarding markers are approximate. Check the direction on the stop sign before boarding.

### Following a bus

Select a bus to follow it. The lines use BIMS stop order and OpenStreetMap roads via FOSSGIS OSRM. Arrows show the direction of travel and the 3D bus icons follow the corresponding line when their direction can be estimated.

- **Updates.** The visible tab checks the selected line about every three seconds while recent positions are available. The server shares requests within a single process. Positions older than 60 seconds are hidden.
- **Movement.** After two consistent GPS fixes, the prototype uses speed and stop sequence to estimate movement. It limits estimates to 30 seconds and 120 metres beyond the last fix. The icon can still appear ahead or behind when reports are sparse.
- **Stops and turns.** Fresh fixes help distinguish stops, departures and passes. Two consecutive intervals of sustained movement allow an estimate up to 35 metres past a stop. The icon catches up faster around bends and after departure.

### Map and location data

The station guide uses NAVER Dynamic Map. The Beach Train line is derived from OpenStreetMap. If the map client ID is missing or NAVER fails to load or authorize the site, the guide falls back to Leaflet and OpenStreetMap. When travelers allow browser location access, Hi Busan sends the starting coordinates through its server to FOSSGIS OSRM for walking directions. The separate Busan BIMS arrival lookup uses stop and route IDs. Prototype photos include AI-generated placeholders. [OpenStreetMap attribution](https://www.openstreetmap.org/copyright) · [FOSSGIS routing service](https://routing.openstreetmap.de/about.html) · [Busan BIMS bus arrival API](https://www.data.go.kr/data/15092750/openapi.do)

## Run locally

The project uses Next.js App Router, React, TypeScript, and Tailwind CSS. Use Node.js 24 and npm.

```sh
git clone https://github.com/jooho2055/hi-busan.git
cd hi-busan
npm ci
npm run dev
```

Open the [welcome screen](http://localhost:3000), the [discovery home](http://localhost:3000/home), or the [Beach Train station guide](http://localhost:3000/blueline). Use HTTPS to test browser geolocation from a phone. The station guide also offers a manual starting point for previews over a local Wi-Fi HTTP address.

To enable NAVER Maps, select Dynamic Map in NAVER Cloud and register the web origin you use for development (`http://localhost` for the links above). Add the public client ID to `.env.local` and restart the dev server. Never use the client secret here. Station labels follow the language picker immediately. Reload the page to update the base map language.

```dotenv
NEXT_PUBLIC_NAVER_MAP_CLIENT_ID=your_public_client_id
```

To enable bus arrivals and vehicle positions, request access to the Busan BIMS bus arrival API on the public data portal. Put the decoded service key in `.env.local` at the project root and restart the server. Keep the key in this local file. Existing installations can use the previous TAGO_ARRIVAL_API_KEY variable for the shared data.go.kr key with BIMS access. The app only queries BIMS.

```dotenv
BIMS_API_KEY=your_decoded_service_key
```

Run `node --test tests/*.test.mjs` to check BIMS parsing and display states. Open the [Beach Train guide in developer mode](http://localhost:3000/blueline?debug=1) on the development server to inspect reported GPS fixes, vehicle identifiers, and delay indicators. [Request Busan BIMS API access](https://www.data.go.kr/data/15092750/openapi.do)

## Release plan

| Stage | Deliverable |
| --- | --- |
| Prototype validation | Verify the Jangsan boarding direction on site, compare Busan BIMS predictions with actual bus arrivals, and test location and map readability on an iPhone. |
| Regional guide | Expand verified attractions, restaurants, and itineraries across Haeundae, Cheongsapo, and Songjeong. |
| Public beta | Review photography and translations, confirm requirements for public GPS guidance, and test PWA installation on iPhone and Android. |
| Longer term | Expand coverage across Busan and evaluate saved places, seasonal events, and collaboration with local businesses and tourism organizations. |

## Check a change

```sh
npm run format:check
npm run lint
npm run typecheck
npm run build -- --webpack
```

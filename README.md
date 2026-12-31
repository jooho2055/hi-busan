# Hi Busan

Hi Busan is a mobile travel guide for people visiting Busan, South Korea. It helps travelers discover places to visit, find food and itineraries, and work out how to get around. The first guides focus on Haeundae, Cheongsapo, and Songjeong.

## What's in the prototype

- A welcome screen, a discovery home with featured places, and five menus for places, food, itineraries, transit, and travel tips.
- English by default, with Korean, Japanese, Traditional Chinese (Taiwan), and Simplified Chinese available. Place pages show the Korean name so travelers can match it to signs.
- An interactive Beach Train map with Mipo, Cheongsapo, and Songjeong stations. Choose a station to read its access guide and see a walking route from your current location or a manually selected starting station.
- Busan BIMS arrival estimates for the Cheongsapo-bound Haeundae-gu 2 village bus at Jangsan. The panel checks every 20 seconds while visible and shows reported minutes, stops remaining and vehicle numbers. After two minutes without a change, it flags the estimate as delayed. An empty prediction list does not establish that service has ended. “Checked” shows the last successful lookup time.
- In **Cheongsapo → Public transit**, NAVER Map shows Haeundae-gu 2 buses and 50 stops across both directions. Tap a stop or select it from the list to check the direction and next stop.

### Finding the Cheongsapo bus at Jangsan

Choose **Jangsan · Exit 5** as your starting point to see the short walk to the boarding area. Look for **부산은행장산지점** (Busan Bank Jangsan Branch) as the next stop. Boarding markers are approximate. Check the direction on the stop sign before boarding.

### Following a bus

Select a bus to follow it and see its approximate route. The route uses BIMS stop order and OpenStreetMap roads via FOSSGIS OSRM. The 3D icon faces the estimated direction of travel when available. The blue dot shows the selected bus's last reported GPS position while the icon shows its estimated position.

- **Updates.** The visible tab checks for positions about every three seconds. The server shares requests within a single process. Reports are marked delayed after 30 seconds and hidden after 60 seconds.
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

Run `node --test tests/*.test.mjs` to check BIMS parsing and display states. In the Beach Train guide, select **Cheongsapo → Public transit** to see arrivals and vehicle locations. [Request Busan BIMS API access](https://www.data.go.kr/data/15092750/openapi.do)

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

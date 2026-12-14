# Hi Busan

Hi Busan is a mobile travel guide for people visiting Busan, South Korea. It helps travelers discover places to visit, find food and itineraries, and work out how to get around. The first guides focus on Haeundae, Cheongsapo, and Songjeong.

## What's in the prototype

- A welcome screen, a discovery home with featured places, and five menus for places, food, itineraries, transit, and travel tips.
- English by default, with Korean, Japanese, Traditional Chinese (Taiwan), and Simplified Chinese available. Place pages show the Korean name so travelers can match it to signs.
- An interactive Beach Train map with Mipo, Cheongsapo, and Songjeong stations. Choose a station to read its access guide and see a walking route from your current location or a manually selected starting station.
- A TAGO bus arrival integration for the Cheongsapo-bound Haeundae-gu 2 village bus at Jangsan. The integration requires a local API key. An actual arrival response for this route remains to be verified.

The map uses Leaflet and OpenStreetMap data. When travelers allow browser location access, Hi Busan sends the starting coordinates through its server to FOSSGIS OSRM for walking directions. The separate TAGO arrival lookup uses stop and route IDs. Prototype photos include AI-generated placeholders. [OpenStreetMap attribution](https://www.openstreetmap.org/copyright) · [FOSSGIS routing service](https://routing.openstreetmap.de/about.html) · [TAGO bus arrival API](https://www.data.go.kr/data/15098530/openapi.do)

## Run locally

The project uses Next.js App Router, React, TypeScript, and Tailwind CSS. Use Node.js 24 and npm.

```sh
git clone https://github.com/jooho2055/hi-busan.git
cd hi-busan
npm ci
npm run dev
```

Open the [welcome screen](http://127.0.0.1:3000), the [discovery home](http://127.0.0.1:3000/home), or the [Beach Train station guide](http://127.0.0.1:3000/blueline). Use HTTPS to test browser geolocation from a phone. The station guide also offers a manual starting point for previews over a local Wi-Fi HTTP address.

To enable bus arrivals, request access to the TAGO bus arrival API on the public data portal. Put the decoded service key in `.env.local` at the project root and restart the server. Keep the key in this local file.

```dotenv
TAGO_ARRIVAL_API_KEY=your_decoded_service_key
```

In the Beach Train guide, select **Cheongsapo → Public transit → Check bus arrivals**. [Request TAGO API access](https://www.data.go.kr/data/15098530/openapi.do)

## Release plan

| Stage | Deliverable |
| --- | --- |
| Prototype validation | Verify the Jangsan boarding direction on site, check live TAGO arrivals, and test location and map readability on an iPhone. |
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

# Adafruit CLUE Web Serial Demo

Embed URL: `https://adafruit.github.io/Adafruit_Learning_System_Embeds/webserial-demo/`
oEmbed JSON: `https://adafruit.github.io/Adafruit_Learning_System_Embeds/webserial-demo/oembed.json`

Browser-based console for an Adafruit CLUE (nRF52840) over Web Serial: live sensor readout, 3D tilt view, mood control, NeoPixel + tone.

Notes:
- Requires `allow="serial"` on the host iframe; Web Serial also requires a user click and HTTPS.
- Needs a CLUE flashed with a matching firmware that speaks the line-delimited JSON protocol over USB serial at 115200 baud.
- All assets are local under `assets/`; no external network dependencies.

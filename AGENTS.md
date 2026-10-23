# AGENTS.md

How to add a new oEmbed to this repository.

## Steps

1. Create a folder named after the embed (kebab-case): `<embed-name>/`.
2. Add `index.html` with a discovery link in `<head>`:

   ```html
   <link rel="alternate"
         type="application/json+oembed"
         href="https://adafruit.github.io/Adafruit_Learning_System_Embeds/<embed-name>/oembed.json"
         title="<Title>">
   ```

3. Add `oembed.json` next to it:

   ```json
   {
     "version": "1.0",
     "type": "rich",
     "provider_name": "Adafruit",
     "provider_url": "https://adafruit.github.io/Adafruit_Learning_System_Embeds/",
     "title": "<Title>",
     "html": "<iframe src=\"https://adafruit.github.io/Adafruit_Learning_System_Embeds/<embed-name>/\" style=\"display:block;width:100%;aspect-ratio:16/9;border:0;\" loading=\"lazy\" title=\"<Title>\"></iframe>",
     "width": 1200,
     "height": 675
   }
   ```

4. Add `README.md` so the folder is self-documenting:

   ```markdown
   # <Title>

   Embed URL: `https://adafruit.github.io/Adafruit_Learning_System_Embeds/<embed-name>/`
   oEmbed JSON: `https://adafruit.github.io/Adafruit_Learning_System_Embeds/<embed-name>/oembed.json`

   <One- or two-line description.>

   Notes: any required hardware, non-default `allow` tokens (e.g. `serial`, `usb`), or external resources the embed depends on.
   ```

## Requirements

- All URLs use `https://`. `http://`, `javascript:`, and `data:` schemes are rejected by the consumer's sanitizer.
- The `html` field's outermost element must be an `<iframe>`. Wrapper elements (`<div>`, `<section>`, etc.) are stripped.
- The iframe `src` must point to a page in this repository.
- The iframe is rendered with `sandbox="allow-scripts"` enforced by the consumer. Scripts run, but the iframe gets a unique opaque origin — no access to cookies or `localStorage` on its own host. Build self-contained content; load data inline or from public CDNs with permissive CORS.

## Allowed iframe attributes

`src`, `width`, `height`, `title`, `loading`, `allowfullscreen`, `allow`, `frameborder`, `style`. Anything else is stripped.

## Browser-feature APIs (Web Serial, WebUSB, etc.)

These APIs are gated by Permissions Policy via the `allow` attribute. Without the matching token, the call throws `SecurityError` even with otherwise-correct code. Common tokens:

- `allow="serial"` — `navigator.serial` (Web Serial)
- `allow="usb"` — `navigator.usb` (WebUSB)
- `allow="hid"` — `navigator.hid` (WebHID)
- `allow="bluetooth"` — Web Bluetooth
- `allow="midi"`, `allow="microphone"`, `allow="camera"`

Combine with `; ` separators: `allow="serial; usb"`. All also require a user gesture (a click) and HTTPS (`localhost` counts).

## Sandbox CORS gotcha

The iframe runs at a `null` opaque origin (sandbox without `allow-same-origin`), so every cross-origin `fetch()` sends `Origin: null`. Targets must respond with `Access-Control-Allow-Origin: *` or `null` — servers with an origin allow-list will reject the request, even if they accept the same fetch from `adafruit.github.io` directly. Verify before depending on a remote resource:

```sh
curl -sS -I -H "Origin: null" <url> | grep -i access-control
```

## Content Security Policy

The sandbox controls what the embed can do to the host page. It doesn't stop the embed from sending data anywhere (`fetch`, `<img>`, beacons). Every `index.html` must include a CSP meta tag in `<head>`. GitHub Pages can't set response headers, so the meta tag is the only option. Start from deny-all and allow only what the embed needs:

```html
<meta http-equiv="Content-Security-Policy"
      content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
```

- Same-repo assets: add `'self'` to the matching directive (`script-src 'self'`, `img-src 'self'`).
- CDN or remote data: name the exact host (`script-src https://cdn.jsdelivr.net`, `connect-src https://api.example.com`). Don't use wildcards or bare `https:`.
- Always keep `base-uri 'none'`, `form-action 'none'`, and (if you loosen `default-src`) `object-src 'none'`.

Check the browser console for `Content-Security-Policy` violations after loading the page.

## postMessage

No embed currently talks to the parent page. If one needs to (e.g. auto-resize), the consumer must identify the sender by `event.source === iframe.contentWindow`, never by `event.origin`. Every sandboxed frame reports the same `"null"` origin, so `"null"` can't be allowlisted. The consumer must also check the payload's shape and clamp its values (e.g. a finite height inside a min/max). Document any messages an embed sends in its `README.md`.

## Allowed inline CSS properties

`display`, `width`, `height`, `max-width`, `min-width`, `aspect-ratio`, `border`, `margin`. Other properties are dropped from the `style` attribute. Use `aspect-ratio` for responsive sizing.

## JSON requirements

- Must be valid JSON. The `html` value is a single-line string — no raw newlines inside string literals (escape as `\n` if you genuinely need one).
- `width` / `height` are advisory dimensions for consumers that ignore `aspect-ratio`. `1200 × 675` is a 16:9 default.

## Verify before committing

```sh
curl -sS https://adafruit.github.io/Adafruit_Learning_System_Embeds/<embed-name>/oembed.json | python3 -m json.tool
curl -sS https://adafruit.github.io/Adafruit_Learning_System_Embeds/<embed-name>/ | grep oembed
```

The JSON should print cleanly. The HTML page should show the discovery `<link>`.



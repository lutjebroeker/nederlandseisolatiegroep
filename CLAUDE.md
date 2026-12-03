# Nederlandse Isolatiegroep – website

Statische website van nederlandseisolatiegroep.nl. Geen build-stap, geen framework: losse HTML-bestanden met inline CSS en JavaScript.

## Live zetten
- Elke push naar `main` gaat automatisch live via Vercel (project van Jelle, `lutjebroekers-projects`).
- De repo is openbaar; daardoor worden pushes zonder goedkeuring gedeployed. Wordt de repo weer privé, dan moet Jelle elke deploy goedkeuren.
- `vercel.json`: `cleanUrls` staat aan (`/subsidie.html` is ook bereikbaar als `/subsidie`). Bestanden in `img/` en `video/` worden een jaar gecachet: vervang je een foto of video, geef hem dan een nieuwe bestandsnaam en pas de verwijzing aan.

## Structuur
- 17 pagina's in de hoofdmap: `index.html`, de isolatiepagina's (spouwmuur, vloer, bodem, dak, isolatieglas), `subsidie`, `werkwijze`, `over-ons`, `contact`, `kennisbank` + 3 artikelen (`kosten-spouwmuurisolatie`, `kruipruimte-isoleren`, `wat-levert-isolatie-op`), en de juridische pagina's `privacy`, `voorwaarden`, `cookies`.
- Header, footer en het script onderaan staan in elke pagina apart. Pas je iets aan in de header, footer of het script, doe dat dan in alle 17 bestanden.
- Navigatie: elk menu-item en elke knop gaat naar een eigen pagina. Alleen de uitklapkopjes bij "Direct naar" op de homepage klappen open. "Isolatie", "Services" en "Over ons" zijn uitklapmenu's.
- Subsidiecheck: `subsidiecheck/index.html`, bereikbaar op `/subsidiecheck`. Losse landingspagina zonder menu (voor advertenties). Knoppen ernaartoe: menu (naast Subsidie), homepage-hero, blok op de subsidiepagina en de 5 isolatiepagina's, en een vaste knop onderin op mobiel (alle pagina's). Advertentielinks: `/subsidiecheck?bron=facebook`, optioneel `&type=tussenwoning|hoekwoning|twee-onder-een-kap|vrijstaand|appartement` en `&utm_campaign=...`.
- Werken bij: `werken-bij/index.html`, bereikbaar op `/werken-bij`. Sollicitatiecheck voor verkopers (alleen verkopers, geen monteurs), in dezelfde stijl als de subsidiecheck en zonder menu. Spreekt sollicitanten aan met "je". Drie klikvragen (ervaring met verkoop, dagen per week, leeftijd) en daarna naam, telefoon, woonplaats, optioneel e-mail en motivatie. Verstuurt via Web3Forms (zelfde sleutel als de subsidiecheck); verstuurt alleen op het eigen domein, niet in een voorbeeld. Geen verdiensten of percentages op de pagina. Advertentielinks: `/werken-bij?bron=facebook` en optioneel `&utm_campaign=...`. Links ernaartoe: menu "Over ons" (desktop en mobiel, `?bron=menu`), footer onder "Belangrijke pagina's" (`?bron=footer`) op alle 17 pagina's, en een blok op de over-ons-pagina (`?bron=over-ons`).
- ISDE-bedragen in de subsidiecheck staan in `RATES` (bron: RVO, isolatiemaatregelen woningeigenaren, uitvoering 2025 of later). Gemiddelde oppervlaktes per woningtype in `AREA`. Controleer de bedragen bij een wijziging van de ISDE.
- Media: `img/` (6 foto's) en `img/isolatie/` (WebP-fotorijen op de 5 isolatiepagina's, 960×720, lazy loading; Unsplash/Pexels-licentie; bodem gebruikt voorlopig de vloerfoto's), `video/nig-5-stappen.mp4` (uitlegvideo met voice-over) en `video/poster.jpg`, `logo.svg`, `logo-icoon.svg`.
- Beweging: `beweging.css` en `beweging.js` in de hoofdmap, ingeladen in de `<head>` van alle 17 pagina's (niet in de subsidiecheck en werken-bij, die hebben hun eigen animaties). Hoofdfoto zoomt langzaam (Ken Burns), elementen onder de vouw schuiven in bij scrollen (IntersectionObserver, klasse `bw-reveal`/`bw-in`), kaarten/foto's/knoppen komen iets omhoog bij aanwijzen. Op de homepage staat na "Direct naar" een rollende fotostrook (`.bw-strip`/`.bw-track`) met de 10 foto's uit `img/isolatie/`, twee keer achter elkaar (tweede set met `aria-hidden`); dit zijn rechtenvrije foto's, dus geen tekst als "ons werk" erbij. Bij "minder beweging" (prefers-reduced-motion) staat alles stil. Een nieuwe pagina krijgt dezelfde twee regels in de `<head>`. Mobiel (max 760px), ook in `beweging.css`/`beweging.js`: rasters met kaarten (`.dienstkaart`, `.artikel`, `.stappen5`, `.fotorij` en de "Waarom"-rasters met losse tekstblokken) worden een swipe-rij (`.m-swipe`, kaart 84% breed, puntjes `.m-dots` eronder); kaarten binnen een swipe-rij krijgen geen inschuif-animatie. Het aanvraagformulier (`#aanvraagForm`, homepage en contact) zet op mobiel voornaam/tussenvoegsel en postcode/huisnummer/toevoeging naast elkaar; de nieuwsbrief (`#nbForm`) is op mobiel ingeklapt tot een knop "Inschrijven voor de nieuwsbrief". Op de computer verandert hier niets aan.
- `index.html` begint direct met `<!doctype html>`; er stond eerder een overbodige extra pagina-opmaak omheen (daardoor stonden canonical en meta in de body). Voeg geen tweede doctype of html/head/body toe, en zet niets na `</html>`.
- Favicon (ook voor het logo in Google): `favicon.ico` (48 px), `favicon-48.png`, `favicon-192.png`, `favicon-512.png` en `apple-touch-icon.png` in de hoofdmap. Alle pagina's en de subsidiecheck verwijzen in de `<head>` naar `/favicon.ico`, `/favicon-192.png` en `/apple-touch-icon.png`. Gebruik geen `data:`-URL als favicon; die ondersteunt Google niet.

- SEO in de `<head>` van elke pagina: een eigen `<meta name="description">` (120–155 tekens) en een `<link rel="canonical">` naar het adres zonder `.html` op https://www.nederlandseisolatiegroep.nl (homepage `/`, subsidiecheck `/subsidiecheck`). Geef een nieuwe pagina ook allebei. Zet een nieuwe pagina ook in `sitemap.xml`; `robots.txt` verwijst naar die sitemap. Daarnaast heeft elke pagina Open Graph-tags (og:title, og:description, og:url, og:image) voor het voorbeeld bij delen via WhatsApp/Facebook: `img/og-nederlandseisolatiegroep.jpg` (1200×630) op alle pagina's, `img/og-werken-bij.jpg` op werken-bij. De homepage heeft schema.org-gegevens (HomeAndConstructionBusiness, zonder adres of werkgebied), en de pagina's met een `.faq`-blok (5 isolatiepagina's en subsidie) een FAQPage-schema met dezelfde vragen en antwoorden als op de pagina. Pas je een FAQ-vraag aan, pas dan ook het schema in de `<head>` aan.

## Vaste gegevens
- Telefoon: op de site zichtbaar als 085 250 1410 (niet +31 85); de bel-links blijven `tel:+31852501410`. Bellen maandag t/m vrijdag 09:00–17:00.
- WhatsApp: 24/7 via het mobiele nummer +31 6 85235975 (https://wa.me/31685235975).
- E-mail: info@nederlandseisolatiegroep.nl
- KvK: 42106969
- Facebook: https://www.facebook.com/profile.php?id=61596782371164
- Instagram: https://www.instagram.com/nederlandseisolatiegroep/
- Bedrijfsnaam: "Nederlandse Isolatiegroep" (Isolatiegroep altijd als één woord, nooit als twee losse woorden). In het logo staat "NEDERLANDSE" met daaronder "Isolatiegroep".
- Footer: "© 2026 Nederlandse Isolatiegroep". De naam van de B.V. staat bewust nergens op de site.
- Let op: `video/nig-5-stappen.mp4` toont nog de oude schrijfwijze met twee losse woorden in beeld (logo, ondertitels, busje). Bij een nieuwe versie de naam aanpassen, en de video een nieuwe bestandsnaam geven vanwege de cache.
- Huisstijl: navy #0F2A47, blauw #1B75BB, lichtblauw #8EC8F2, achtergrond #EAF3FB.

## Formulieren
- Aanvraagformulier (homepage en contact) en nieuwsbrief versturen via Web3Forms naar info@nederlandseisolatiegroep.nl. Zie `W3F_KEY` in het script onderaan elke pagina.
- De subsidiecheck verstuurt ook via Web3Forms: `w3fKey` in `CONFIG` in `subsidiecheck/index.html`.
- Daarnaast zet de subsidiecheck elke aanvraag in de Google Sheet 'NIG · Overzicht agents', tabblad Leads (daar volgt de agent Anouk de leads op). Dat gaat via een Apps Script-web-app van Aimon: `sheetUrl` en `sheetKey` in `CONFIG`. Het verzoek is `fetch` met `mode: "no-cors"` en `Content-Type: text/plain`, met velden sleutel, naam, telefoon, email, postcode, plaats, woningtype, bouwjaar, isoleren en bron (plus straat, gemeente, eigenaar en indicatie_isde). Lukt dat niet, dan gaat de mail via Web3Forms gewoon door. `sheetUrl` leeg = alleen de mail. Google staat hiervoor in `privacy.html`.
- De Web3Forms-sleutel staat ingevuld (aangevraagd met info@nederlandseisolatiegroep.nl). Lukt versturen niet, dan opent als terugval het mailprogramma van de bezoeker. Pas je de sleutel aan, doe dat dan in alle 17 pagina's én in de subsidiecheck.

## Afspraken
- Laat Daan eerst zien wat er verandert voordat iets live gaat.
- Geen cookies, analytics, Meta Pixel of andere tracking toevoegen zonder overleg met Daan. Anders kloppen de cookie- en privacyverklaring niet meer.
- Voeg je een externe dienst toe (zoals een formulierdienst of lettertypen), werk dan ook `privacy.html` bij.
- Teksten: u-vorm, rustig en feitelijk. Geen besparingsbedragen of subsidiepercentages zonder bron.
- Geen placeholders zoals [TELEFOONNUMMER] of [TIJD] live zetten.
- Controleer na een wijziging dat alle interne links en afbeeldingen nog naar bestaande bestanden wijzen.

- Homepage, naast het aanvraagformulier: alleen het blok "Liever direct contact?" (`.contact-blok`) met een belknop en een WhatsApp-knop. Het blok "Benieuwd wat isolatie u oplevert?" is op verzoek weggehaald.

## Nog open
- Echte reviews toevoegen zodra die er zijn (de reviewblokken zijn verwijderd).

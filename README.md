# Liputuspäivät

Suomen viralliset ja vakiintuneet liputuspäivät ICS-kalenterisyötteenä ja HTML-kalenterina.

Syöte sisältää kuluvan ja seuraavan vuoden liputuspäivät. [GitHub Action](.github/workflows/update-ics.yml) ajaa generoinnin kerran kuukaudessa, joten `feed.ics`-tiedoston [URL:n](https://www.jukkapajarinen.com/liputuspaivat/feed.ics) voi lisätä esim. Google Kalenteriin.

Syötteen voi generoida myös paikallisesti (Node.js 20+):

```sh
node scripts/generate-ics.js
```

Sivun kalenteri rakennetaan suoraan `feed.ics`-tiedostosta. Sivua voi katsella paikallisesti HTTP-palvelimen kautta (esim. `python3 -m http.server`).

Syöte ja kalenteri eivät sisällä vaali- eikä presidentin virkaanastujaispäiviä, koska niiden ajankohta ei ole kiinteä.

Viralliset liputuspäivät
- 28.2. Kalevalan päivä eli suomalaisen kulttuurin päivä
- 1.5. Vappu eli suomalaisen työn päivä
- toukokuun toinen sunnuntai eli äitienpäivä
- 4.6. puolustusvoimain lippujuhlan päivä eli Suomen marsalkka C.G.E. Mannerheimin syntymäpäivä
- kesäkuun 20. ja 26. päivän välinen lauantai eli juhannuspäivä, Suomen lipun päiväksi
- marraskuun toinen sunnuntai eli isänpäivä
- 6.12. itsenäisyyspäivä
- päivä, jolloin Suomessa toimitetaan valtiolliset vaalit, aluevaalit, kuntavaalit, Euroopan parlamentin edustajien vaalit tai neuvoa-antava kansanäänestys
- päivä, jolloin tasavallan presidentti astuu toimeensa.

Vakiintuneet liputuspäivät
- 5.2. J. L. Runebergin päivä
- 19.3. Minna Canthin päivä eli tasa-arvon päivä
- 9.4. Mikael Agricolan päivä eli suomen kielen päivä, joka on myös Elias Lönnrotin syntymäpäivä
- 27.4. kansallinen veteraanipäivä
- 9.5. Eurooppa-päivä
- 12.5. J. V. Snellmanin päivä eli suomalaisuuden päivä
- toukokuun kolmas sunnuntai, kaatuneitten muistopäivä
- 6.7. Eino Leinon päivä eli runon ja suven päivä
- elokuun viimeinen lauantai, Suomen luonnon päivä
- 1.10. Miina Sillanpään ja kansalaisvaikuttamisen päivä
- 10.10. Aleksis Kiven päivä eli suomalaisen kirjallisuuden päivä
- 24.10. Yhdistyneiden Kansakuntien päivä
- 6.11. svenska dagen, ruotsalaisuuden päivä
- 20.11. Lapsen oikeuksien päivä
- 8.12. Jean Sibeliuksen päivä eli suomalaisen musiikin päivä

Kalenterin verkkosivu löytyy täältä:
[jukkapajarinen.com/liputuspaivat](https://www.jukkapajarinen.com/liputuspaivat)

## Author

- [Jukka Pajarinen](https://www.jukkapajarinen.com)

## [License](LICENSE.md)

Copyright (c) 2026 Jukka Pajarinen

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

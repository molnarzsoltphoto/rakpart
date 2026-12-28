# Rakpart

Kikötői merge-játék iPadre (és bármilyen böngészőre). Koppints a generátorokra, húzd egymásra a két egyforma tárgyat, és szolgáld ki a vendégeket.

## Telepítés iPadre

1. Nyisd meg Safariban: https://molnarzsoltphoto.github.io/rakpart/
2. Megosztás gomb → **Főképernyőhöz adás**
3. Ettől kezdve saját ikonnal, teljes képernyőn indul, és offline is működik.

## Szabályok röviden

- **Energia:** egy koppintás egy generátoron 1 ⚡. A maximum a szinttel nő (1. szinten 160, szintenként +12, legfeljebb 400), és nulláról 6 óra alatt telik fel.
- **Napszak-ládák:** reggel 5–10, délben 11–15 és este 17–23 óra között jár egy-egy láda: a maximum 25%-a energiában, érme és két ajándékdoboz.
- **Érmeváltó:** 8 🪙 = 1 ⚡, bármikor.
- **Generátor-fejlesztés:** érméért; a magasabb fokozatú generátor gyakrabban ad jobb tárgyat.
- **Kombó:** 2,5 másodpercen belüli egyesítésekért bónuszérme jár, minden 5. kombónál ajándékdoboz.
- **VIP vendég:** dupla érme és ajándékdoboz.
- **Kikötő felújítás:** a ★-ot (rendelésekből, feladatokból) és érmét helyszínek felújítására költheted: A móló → Halászbüfé → Jelzőtorony → Vasúti megálló → Halpiac → Vitorláskikötő, utána végtelen fesztiválok. Minden kész helyszín nagy jutalommal jár.
- **Napi feladatok:** napszakonként (0–11, 11–17, 17–24) 3 feladat; mind a 3 után +25 ⚡ és 2 ajándékdoboz.
- **Raktár:** húzd a tárgyat a raktársávba, koppintással visszakerül. 4 helyről indul, érméért 12-ig bővíthető.
- **Láncok:** 9 fokozatúak; új generátor a 6. (🚉 Vasút), 10. (🛒 Piac) és 15. szinten (🧰 Hajóépítés).

- **Album (📖):** minden új tárgy első létrehozásáért érme és ★ jár; teljes láncért +40 ⚡, +150 🪙, 2 ajándékdoboz.
- **Ködös tábla:** a tábla alsó része köd alatt van. Egy szomszédos ködös mezőre húzz egy ugyanolyan tárgyat: jobb tárgyként szabadul fel, +2 ★. Ha elakadsz, ★-ért fel is tárhatod.
- **Advent (dec. 1–26):** 🛷 Mikulásszán generátor téli lánccal, kék „Advent” vendégek ❄️ pontért, 5 mérföldkő (az utolsó: karácsonyi díszkivilágítás a kikötőbe), 24 ablakos naptár. Tesztelni a címhez fűzött `#advent-teszt` résszel lehet.
- **Statisztika (📊):** napi játékidő, körök, energia, ★; az „Adatok másolása” gombbal kimásolható a tempó hangolásához.

A játékállás az eszközön, a böngésző tárhelyén mentődik. A főképernyőre tett app és a Safari külön mentést használ.

## Kilencnyilas (darts)

Lendítős 501-es darts, karrierrel: https://molnarzsoltphoto.github.io/rakpart/darts/

- `engine.js`: tábla, szabályok, kiszállók, gépi dobás
- `career.js`: játékosok, naptár, ranglista, pénzdíjak (a tornák és a versenynaptár egyszerűsítettek)
- `players.js`: 200 valódi játékos a PDC élő világranglistájáról (dartsrankings.com, 2026. dec. 28.); az erősségük a pénzdíjukból számolódik
- Rajongói játék, nem áll kapcsolatban a PDC-vel vagy a játékosokkal
- `stage.js`: rajzolás és hangok
- `game.js`: dobásmechanika, meccsmenet, képernyők

A betűkészlet (Saira) SIL OFL licencű, lásd `darts/fonts/OFL.txt`.

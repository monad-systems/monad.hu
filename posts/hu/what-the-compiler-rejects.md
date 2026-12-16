---
title: 'Amit a fordító nem enged át, avagy kinek írjuk a kódot'
date: '2026-12-15'
image: '/images/posts/what-the-compiler-rejects.jpg'
lead: "Ha a kódot agent írja, számít-e még, hogy az ember mennyire kényelmesen ír és olvas egy nyelvet? Megnézzük, hogy egy nagy, agentekkel végzett átírásban mit fogott meg, illetve mit engedett át a Rust fordítója. Azt is leírjuk, hogy a saját TypeScript-kódunkban mit bízunk a típusokra, a property-based tesztekre és a CI-ra, hogy a reviewernek több ideje maradjon arra, amit csak ember tud megítélni."
metaDescription: "Karbantartható marad-e az AI-val írt kód? Mit fog meg a fordító, mit tanulhatunk egy Rust-átírásból, mit talál meg egy property-based teszt, hogyan zárja be a CI a kiskapukat, mi marad az emberi review-ra? Saját példákkal, nyelvváltás nélkül."
tags:
    - Agentic development
    - Kódminőség
    - Típusrendszerek
    - Property-based testing
    - Code review
---

## Miért pont a Rust és az Effect

Agentekkel ma olyan átírásokba is bele lehet vágni, amelyekre korábban senki nem kapott volna időt. A GitHub például Rustra írta át a Copilot runtime-ját, vagyis olyan nyelvre, amelynek a fordítója közismerten szigorú. A TypeScript-fejlesztők körében eközben az Effect nevű library terjed, amelynél már a függvény típusából látszanak a várható hibák és a futáshoz szükséges dependency-k. A [havi npm-letöltéseinek száma](https://www.npmjs.com/package/effect) 2025 novembere és 2026 novembere között 25 millióról 290 millióra nőtt. Ebben persze azok a letöltések is benne vannak, amelyeknél egy másik csomag húzta be dependency-ként. Ugyanebben az időszakban a TypeScripté is 4x-esére nőtt.

Sem a Rustot, sem az Effectet nem azért szokták választani, mert gyorsan lehet bennük kódot írni. Ha a kód nagy részét már nem mi írjuk, felmerül, hogy kell-e még egyáltalán az emberre optimalizálni.

Szerintünk igen, csak már másra kell fókuszálni, mint eddig. Az tényleg kevesebbet számít, hogy valamit mennyire kényelmes leírni. A kódot olvasni viszont továbbra is nekünk kell, ahogy a hibáiért is mi felelünk.

## Egyre több az átnéznivaló

A Harvard két kutatója [655 cég adatain](https://fion.ac/jellyfish.pdf) vizsgálta meg, hogy mi változik, amikor egy cég kódoló agenteket vezet be. A pull requestek száma közel 36%-kal nőtt, a review kérésétől a merge-ig viszont átlagosan 56%-kal több idő telt el. Az egy változtatásra jutó megjegyzések száma is 39%-kal nőtt. A tanulmányt szakmailag még nem lektorálták, de akinek mostanában megtelt a review-listája, annak az eredmény valószínűleg ismerős.

A LeadDev [idei felmérésében](https://leaddev.com/wp-content/uploads/2026/06/ENGINEERING_LEADERSHIP_REPORT_2026_FINAL.pdf) 600 fejlesztési vezetőt kérdeztek meg. Az AI-alapú fejlesztőeszközökkel kapcsolatban a legtöbben a karbantarthatóság miatt aggódtak, ezt a válaszadók 73%-a említette.

Ha a reviewernek azt is magának kell észrevennie, hogy valaki elírt egy mezőnevet, vagy hogy egy függvény olyan hibát ad vissza, amelyre a hívó nem számít, akkor kevesebb figyelme marad arra, amit csak ember tud megítélni. Emiatt érdemes minél több mindent olyan ellenőrzésre bízni, amely ugyanarra a kódra mindig ugyanazt az eredményt adja.

Maga a modell ettől még nem lesz determinisztikus, hiszen ugyanarra a feladatra holnap más megoldást írhat, mint ma. Az ellenőrzések viszont leszűkítik, hogy a lehetséges megoldások közül melyik kerülhet be a kódba. Minél több szabályt ellenőrzünk, annál több dologban lehetünk biztosak bármelyik elfogadott megoldásnál, amitől a végeredmény is kiszámíthatóbb lesz.

## Mit fogott meg a Rust fordítója

A GitHub [átírásában](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) a kód nagy részét agentek írták. 128 pull requestben több mint 800 ezer sornyi Rust-kód készült. A Rustot főleg azért választották, mert kisebb erőforrásigényű, gyorsabban induló és más alkalmazásokba is beágyazható runtime-ot akartak. A cikk szerzője, Stephen Toub emellett azt is összesítette, hogy a fordító milyen hibákkal dobta vissza az agentek kódját.

A fordító hibajelzéseinek 84%-a 4 csoportba tartozott:

- rossz név vagy import
- hiányzó metódus vagy mező
- nem egyező típus
- hiányzó trait-implementáció (a trait nagyjából a TypeScript interface-ének felel meg)

A Rust saját szabályaiból, vagyis az ownershipből, a borrowingból és a lifetime-okból, a hibajelzéseknek mindössze 1,7%-a adódott. Toub szerint a gyakori hibákat egy C#-, Java- vagy Go-fordító ugyanígy megfogta volna.

Egy szigorú fordító tehát sokat segít az agentnek, mert azonnal megmutatja a hiba helyét és okát. Ehhez azonban nem kell Rustra váltani, ilyen visszajelzést egy jól beállított TypeScript-projekt is adhat.

Kifejezetten arról, hogy a fordító visszajelzése mennyit segít egy modellnek, egyelőre kevés kutatás készült. [Ezek egyikében](https://arxiv.org/html/2606.01522) szándékosan elrontott programokat kellett kijavítania egy kisebb modellnek. Ha a type checker legrészletesebb üzeneteit is megkapta, az esetek 53%-ában járt sikerrel, ha kizárólag a tesztek eredményét látta, akkor viszont csak 34%-ában. Egy erősebb modell mindkét esetben 90% fölött teljesített. Csakhogy amikor a kódban szereplő neveket értelmetlen, kétbetűs nevekre cserélték, ugyanez a modell a legrészletesebb üzenetekkel az esetek 70%-ában, pusztán a tesztek eredménye alapján pedig 63%-ában járt sikerrel. A szerzők maguk is nagyon korai eredménynek tartják ezt, amelyből szerintük nem lehet általánosítani.

## Ami a típusba belefér, azt ne a review-ban keressük

Mi a TypeScriptnél maradtunk, és néhány olyan elvet követünk, amely bármelyik típusos nyelvben használható.

- **A hiba is része a típusnak:** az ERP-platformunkban minden művelet felsorolja, hogy milyen üzleti hibával térhet vissza. Ha a kód olyan hibát ad vissza, amely nincs a lehetőségek között, akkor le se fordul. A HTTP-státusz és az API-dokumentáció is ebből a listából készül. A frontend API-kliensének típusait pedig már az API-dokumentációból generáljuk, úgyhogy egy elírt mezőnév vagy egy kihagyott kötelező paraméter ott sem fordul le, hacsak valaki szándékosan meg nem kerüli a típusokat.
- **A pénznek saját típusa van:** az összeg és a pénznem egy típusban van, így pénznem nélküli számot nem lehet megadni helyette. A két összeget közvetlenül összeadó kódot (`a.amount + b.amount`) egy saját ellenőrzés már a CI-ban elutasítja, mert összegekkel csak a saját, közös library-nkön keresztül szabad számolni. A library futás közben azt is validálja, hogy a két pénznem megegyezik-e, hiszen ez sokszor csak az adatokból derül ki.
- **A domain-kód nem fér hozzá se az adatbázishoz, se a rendszeridőhöz:** ha szüksége van az aktuális időre, paraméterként kapja meg. Egy számítás eredménye emiatt nem függ attól, hogy mikor futtatjuk, ami a tesztelést is megkönnyíti.

Az első elv a kódban leegyszerűsítve így néz ki:

```ts
const approveRequest = defineOperation({
  errors: { APPROVAL_NOT_FOUND: 404, NOT_ASSIGNEE: 403 },
  handler: async (input, ctx) => {
    const approval = await approvals.find(input.id);
    if (!approval) return err('APPROVAL_NOT_FOUND');
    if (approval.assignee !== ctx.userId) return err('FORBIDDEN');
    //                                               ^ nem fordul le: nincs a listán
    return ok(await approvals.save(approve(approval, ctx.now)));
  },
});
```

Az Effect és a hozzá hasonló library-k ugyanezt viszik tovább. Az ilyen kód olvasása viszont eleinte nagy cognitive loaddal jár, hiszen az Effect saját fogalmakkal dolgozik, amelyekhez időbe telik hozzászokni. Ezen az sem segít, ha a kódot agent írja, mert a csapatnak továbbra is értenie kell azt, amit átnéz. Szerintünk ezért egy ilyen library-t csak abban az ütemben érdemes bevezetni, ahogy a csapat meg tudja tanulni.

## Amit a fordító átenged

A GitHubnál több tucat olyan hibát találtak az átírás során, amelyet a fordító nem jelzett. Az egyik azonosító például 42 helyett 42.0 alakban ment ki, amit a Go-kliens nem tudott integerként beolvasni. A fordító ebben semmi kivetnivalót nem talált, hiszen a típusa szerint ez egy rendes szám volt.

Az árrésszámításunkban december 12-én mi is találtunk egy hasonló hibát, amelyet azóta kijavítottunk. Az árrés itt arányt jelent, nem pénzösszeget. Az ilyen arányokhoz a közös library-nkben akkor még nem volt függvény, ezért a képletet külön írtuk meg. A képlet bázispontban, vagyis a százalék századrészében adja meg az eredményt. Korábban csak néhány konkrét példával teszteltük, ezek a tesztek mind átmentek.

Éppen ezért írtunk hozzá property-based teszteket is. Ezekben nem példákat adunk meg, hanem egy állítást, amelynek minden bemenetre igaznak kell lennie. A bemeneteket egy library állítja elő, mi ehhez a fast-checket használjuk. Az alábbi, leegyszerűsített példában a `saleLine` írja le, hogy milyen eladási tételek jöhetnek szóba:

```ts
it('az árrést a legközelebbi bázispontra kerekíti', () => {
  fc.assert(
    fc.property(saleLine, (line) => {
      expect(isNearestBps(marginBps(line), line)).toBe(true);
    }),
    { seed: 65, numRuns: 500 },
  );
});
```

Az `isNearestBps` azt ellenőrzi, hogy a kerekített érték legfeljebb fél bázispontra van-e a pontos aránytól. Ehhez nem oszt, csak egész számokat szoroz és hasonlít össze, úgyhogy a képlet kerekítési hibáját nem ismételheti meg.

A veszteséges tételeknél ez a feltétel nem mindig teljesült. A kód `BigInt` értékekkel osztott, ami levágja a törtrészt, majd a maradékból döntötte el, hogy kell-e kerekíteni. Veszteségnél azonban a maradék is negatív, amire nem gondoltunk, ezért például a -6666,67-ből -6667 helyett -6666 lett. A nyereséges tételeket a kód jól kerekítette, a korábbi példák között pedig csak olyan veszteséges tétel volt, amelynél nem kellett kerekíteni.

Amikor a library hibát talál, megpróbálja egyre egyszerűbb bemenettel megismételni. Nálunk végül egy 9 ¥-es eladásnál állt meg, amelyhez 674 549 564 ¥ kezelési költség tartozott. Ilyen példát valószínűleg egyikünk sem írt volna a tesztbe. A hibás és a helyes eredmény között legfeljebb egy bázispont volt a különbség, és egy ekkora eltérés fölött review-ban könnyen átsiklik az ember. A javított képletet a tesztjeivel együtt a közös library-nkbe tettük át, így a következő árrésszámításnál már nem kell újra megírni.

A `seed` a véletlenszám-generátor kiindulóértéke. Ha rögzítjük, ugyanaz a teszt minden futásnál ugyanazt az 500 bemenetet kapja. Így a hiba megismételhető, és a CI eredménye sem függ attól, hogy éppen milyen bemeneteket sorsolt a generátor. Ennek az az ára, hogy amíg a kód nem változik, ugyanaz a teszt új hibát sem talál. Ezen egy olyan ütemezett futás segíthet, amely mindig más `seed`-del indul.

Ha egy API-hoz van JSON Schema, a bemenetek szerkezetét nem is kell külön definiálni, hiszen a séma már tartalmazza. Egy korábbi projektünkben olyan seedert írtunk, amely a séma alapján állított elő tesztadatokat. Az adatok szerkezete mindig megfelelt a sémának, a tartalmuk pedig az ott megadott szabályokon belül véletlenszerű volt. Ugyanez az ötlet a property-based teszteknél is használható.

Ilyen teszteket agent is tud írni, az eredményt viszont ellenőrizni kell. Egy [októberi tanulmány](https://arxiv.org/html/2610.34487v1) szerzői 180 hibát jelentettek be ismert projektekben egy agent property-based tesztjei alapján. Ebből 156 esetben a program nem állt le, csak rossz eredményt adott. Egy külön mérésben azonban 30 jelzésnek mindössze 30%-a bizonyult valódi hibának, tehát bejelentés előtt mindet ellenőrizni kell. Azt is embernek kell mérlegelnie, hogy tényleg elvárás-e az, amit a teszt állít.

Ha a teszteket is agent írta, azt sem árt megnézni, hogy azok mennyire „jók”. Erre mutation testinget használunk. Az eszköz apró hibákat tesz a kódba, például megfordít egy feltételt, aztán megnézi, hogy elbukik-e tőle valamelyik teszt. Mivel ez lassú, csak ott futtatjuk, ahol egy hiba a legnagyobb kárt okozná, vagyis a pénzt, az áfát, a jogosultságokat és a főkönyvet kezelő kódon.

## A kiskapukat a CI zárja be

A típusokat meg is lehet kerülni, TypeScriptben ehhez egyetlen `any` is elég. Egy [open source pull requesteket vizsgáló tanulmány](https://arxiv.org/abs/2602.17955) szerint a típusokat érintő pull requestekben az agentek átlagosan 9x annyi új `any`-t adtak a kódhoz, mint az emberek. Ez érthető is, hiszen ha egy agentnek az a dolga, hogy eltüntessen egy típushibát, az `any`-vel ez valóban sikerül.

Nálunk ezért az éles kódban az `any` hibának számít, amitől a CI elbukik. Ha valaki a domain-kódban mégis el akar némítani egy típushibát, le kell írnia, hogy miért. A CI akkor is hibát jelez, ha egy ilyen kivételre már nincs szükség, úgyhogy a régiek nem maradnak benne a kódban.

Hasonló kiskapu a non-null assertion (`user!.name`) is. A felkiáltójellel a fejlesztő azt jelzi a fordítónak, hogy egy érték biztosan létezik, a fordító pedig ellenőrzés nélkül elhiszi. Ahol indokolt, ezt is szabállyal tiltjuk.

Ha egy ilyen szabályt meglévő kódbázisban kapcsolunk be, elsőre sok régi esetet is jelezhet. Ilyenkor mi minden olyan fájlban bekapcsoljuk, amelyben nincs mit javítani, a többinél pedig rögzítjük az aktuális darabszámot. Ha ez bármelyikben nő, a CI elbukik. Így nem kell előtte minden régi esetet kijavítani, elég arra figyelni, hogy ne legyen több.

## Vizuál: melyik ellenőrzés mit szűr ki

```mermaid
flowchart TD
    A[Generált változtatás] --> B{Fordító}
    B -->|rossz név, rossz típus, listán kívüli hiba| X[Vissza az agenthez]
    B -->|lefordul| C{Tesztek}
    C -->|rossz eredmény| X
    C -->|átmegy| D{CI-szabályok}
    D -->|any, indoklás nélküli elnémítás, hiányzó bizonyíték a PR-ben| X
    D -->|átmegy| E[Emberi review]
    E -->|más volt a feladat, vagy nem érthető a kód| X
    E -->|rendben| F[Merge]
    X --> A
```

## Mi marad a review-ra

Mire egy változtatás a reviewerhez kerül, az elírások és a rossz típusok nagy részét már kiszűrték a korábbi ellenőrzések. Azt pedig, hogy a megoldás helyes-e, nálunk a pull requestnek kell megmutatnia. A leírásában szerepelnie kell, hogy mit várunk el a változtatástól, és melyik teszt vagy kézi ellenőrzés bizonyítja, hogy ez teljesül. Hibajavításnál az a teszt a legjobb bizonyíték, amely a javítás nélkül elbukik.

Ha ez a rész hiányzik a leírásból, a CI azt is hibának veszi. Arról persze nem tud dönteni, hogy a bizonyíték meggyőző-e. A reviewernek viszont nem magának kell utánajárnia, hogy mi igazolja a megoldást, így több ideje jut azokra a kérdésekre, amelyekre egyik eszköz sem tud válaszolni:

- Azt a feladatot oldja-e meg a változtatás, amelyet kértünk?
- Tényleg azt bizonyítják-e a megadott tesztek, amit a leírás állít?
- Valóban elvárás-e az, amit a property-based tesztek ellenőriznek?
- Fél év múlva az is megérti-e a kódot, aki most nem dolgozott rajta?
- Kell-e egyáltalán ennyi kód?

Az olvashatóságról és a rövidségről tehát akkor sem mondanánk le, ha a kódot agent írja.

Érdemben az tud átnézni egy változtatást, aki ismeri a kódot. A harvardi adatok szerint a review-k 83%-át eleve olyan ember végezte, aki korábban már dolgozott az adott kódbázisban. Ha egy csapat csak átengedi, amit az agent írt, akkor szerintünk egy idő után kevesen maradnak, akik igazán ismerik a kódot.

## Nyelvváltás nélkül is el lehet kezdeni

Ha ma állnánk neki egy meglévő TypeScript-kódbázisnak, ezzel a 3 lépéssel kezdenénk:

1. Bekapcsolnánk az `any`-t és a non-null assertiont tiltó szabályokat, a meglévő eseteket pedig fájlonként rögzítenénk, hogy a számuk ne nőhessen.
2. Property-based tesztet írnánk egy olyan számításra, ahol a tévedés pénzbe kerül.
3. Az új műveleteknél a visszatérési típusba is beleírnánk a várható hibákat.

Ezekhez nem kell új nyelv, ráadásul akkor is hasznosak, ha a kódot végül ember írja.

Arról, hogy az ilyen ellenőrzések hogyan illeszkednek az agent munkájába, a [„Token be, token ki”](/hu/posts/checks-inside-the-agent-loop) című cikkünkben írtunk. Ha egy meglévő rendszernél nem világos, hogy hol érdemes szigorítani, a [kéthetes architektúrareview](/hu/platform-modernization-review) erre is választ ad. A végén rangsorolt, 90 napos roadmapet adunk át, amelyből az is kiderül, hogy mi legyen az első lépés.

---
title: 'Architektúrareview a modernizáció előtt: mit nézzünk meg egy legacy rendszeren'
date: '2026-10-21'
image: '/images/posts/architecture-review-before-modernization.jpg'
lead: 'Sok modernizációs program célarchitektúrával indul, és félbehagyott migrációval végződik. A kéthetes architektúrareview során először azt derítjük ki, hol lassítja a legacy rendszer a delivery-t, melyik technikai adósság hordoz üzleti kockázatot, illetve mit kell elsőként megváltoztatni. A roadmapet csak ezután írjuk meg.'
metaDescription: 'Hogyan zajlik egy legacy rendszer szoftverarchitektúra-review-ja: a négy kérdés, amelyre választ ad, a kéthetes módszer (interjúk, rendszerbejárás, CI/CD-áttekintés, célzott code review), és mit tartalmaz a rangsorolt, 90 napos modernizációs roadmap.'
tags:
    - Szoftverarchitektúra-review
    - Legacy modernizáció
    - Monolit bontása
    - Technikai adósság
    - Modernizációs roadmap
    - Egyedi szoftverfejlesztés
---

## Az újraírás, amely elakad

Sok modernizációs program ésszerűnek hangzó döntéssel kezdődik. Le kell cserélni a monolitot, ezért a csapat megtervezi az utódját. Elkészül a célarchitektúra szolgáltatásokkal, event busszal és új adatmodellel. Egy-két évvel később az ügyfelek nagy részét még mindig a régi rendszer szolgálja ki, az új csak a töredéküket, karbantartani viszont már mindkettőt kell.

Szerintünk ilyenkor ritkán a célarchitektúrával van a baj. Inkább az a gond, hogy a csapat a meglévő rendszer felmérése előtt tervezte meg az újat.

Az évek óta növekvő rendszer tele van olyan döntésekkel, amelyekre már senki nem emlékszik. A határok a szervezeti ábrán léteznek, a kódban nem. Két szolgáltatás közös adatbázist használ, mert egyszer az volt a gyorsabb. Az integrációt, amelytől mindenki függ, csak egyetlen kolléga ismeri. Aki ezek ismerete nélkül tervez célarchitektúrát, az csak találgat, a rendszer valódi korlátai pedig a migráció közben, egy-egy incidens után derülnek ki.

Az architektúrareview ezért a felméréssel kezdődik. Leírjuk, hogyan működik jelenleg a rendszer, megkeressük, hol lassítja a csapatot, vagy hol jelent üzleti kockázatot, majd meghatározzuk a teendők sorrendjét. Nálunk ez két hetet vesz igénybe. Az eredményt írásban rögzítjük, hogy a későbbi döntéseket össze lehessen vetni vele.

## Mikor térül meg a review

A review szükségességét többnyire olyan tünetek jelzik, amelyekkel a csapat megtanult együtt élni:

- A release napokig tart. Kézi jóváhagyások, hosszú regressziós tesztkörök vagy egyetlen deployolható egység, amely mindenkit blokkol.
- A csapatok akadályozzák egymást. Ütköző módosítások, közös adatbázis és tisztázatlan felelősségi körök miatt minden sprint egyeztetéssé válik.
- Az integrációs hibák továbbgyűrűznek. Ha egy szolgáltatás leáll, magával ránt még hármat, mert nincs circuit breaker, és nincsenek tiszta contractok.
- Az éles hibákról a felhasználóktól értesül a csapat. Az incidens első órája azzal telik, hogy kiderüljön, melyik szolgáltatás a hibás.
- Az új kollégák lassan kapcsolódnak be. A kódbázist a régi fejlesztők segítsége nélkül nem lehet megérteni, a dokumentáció hiányos vagy elavult.
- A skálázás mindent érint. A leginkább terhelt részeket nem lehet külön skálázni, az egész monolitnak együtt kell nőnie.

Ha ezek közül több gond is fennáll egyszerre, akkor a delivery ütemét már a rendszer korlátai szabják meg, a csapat pedig tervezés helyett csak reagál a problémákra. Ilyenkor érdemes független szemmel is ránézni a rendszerre.

Nem minden helyzetben van szükség review-ra. Ha a rendszer egyszerű, és az architektúrája nem akadályozza a fejlesztést, elég a backlog. Ha a csapatnak csak több fejlesztői kapacitásra van szüksége, akkor fejlesztőket érdemes keresnie. Ahol pedig a legalacsonyabb ár dönt, ott a review alulmarad az újraírást ígérő árajánlattal szemben.

## Négy kérdés, amelyre a review válaszol

A review 4 kérdésre épül.

### Hol vannak a határok valójában?

Az első napokban a rendszer jelenlegi állapotát tárjuk fel. Beszélünk azokkal, akik ismerik a rendszert, és megvizsgáljuk a kódot, az infrastruktúrát, valamint a data flow-kat. Ebből rendszertérkép készül a szolgáltatásokkal és modulokkal, a köztük lévő függőségekkel, a közös adattárakkal és a hibák terjedési útjaival.

A térképet bizonyítékok alapján rajzoljuk meg. A hívási gráfokból, a deployment manifestekből, az adatbázissémákból és az üzenettopicokból kiderül, hol vannak a határok, az interjúkból pedig az, hogy miért ott vannak. Az első megállapítás rendszerint abból születik, hogy a bizonyítékok mást mutatnak, mint amit a csapat a határokról gondol.

### Hol lassul le a delivery?

A második kérdés megválaszolásához végigkövetünk egy módosítást a fejlesztő branchétől az éles üzemig. Megnézzük, hol kell várnia review-ra, környezetre, kézi tesztkörre vagy a következő ütemezett release-re. Azt is összegyűjtjük, mely lépések automatizáltak, illetve melyek múlnak egyetlen emberen. Ebből készül el a delivery pipeline folyamattérképe, amelyen látszik, hol lassulnak le vagy akadnak el a release-ek.

Gyakran a review-nak ebből a részéből jönnek a legolcsóbban megvalósítható lépések. Egy szűk keresztmetszetet a pipeline-ban hetek alatt is meg lehet szüntetni, míg egy service boundary áthelyezése negyedévekig is tarthat.

### Melyik adósság hordoz üzleti kockázatot?

Minden legacy rendszerben van technikai adósság, de nem kell az egészet megszüntetni. A review-nak el kell különítenie azt az adósságot, amelyik pénzbe kerül, attól, amelyik csak a mérnököket zavarja. Az első csoportba tartoznak az egyetlen hibaponttól függő részek, a dokumentálatlan integrációk, a rendszerek közti adatkonzisztencia-hiányok és az olyan komponensektől való függés, amelyeket már senki nem tud javítani. A másodikba az a modul, amelyik régebbi mintát követ, de működik, és ritkán változik.

A kockázatokat listába gyűjtjük, és minden tételnél leírjuk az üzleti hatását is. Ilyen például a leállás alatt kieső bevétel, a szabályozói kitettség vagy egy release, amelyet nem lehet kiadni. A listát üzleti hatás szerint rangsoroljuk, így azok is tudják használni, akik nem olvasnak kódot.

### Mi legyen az első?

Az utolsó kérdésnél a megállapításokból elkészítjük a következő 90 nap roadmapjét. A tételeit prioritás, függőség és végrehajtási kockázat szerint állítjuk sorba, és mindegyiknél leírjuk, milyen tünetet szüntet meg, illetve mely korábbi tételektől függ.

A 90 napos tervben olyan munka szerepel, amelyet akár hétfőn el lehet kezdeni, és amelynek az eredményét a negyedév végén ellenőrizni lehet.

## Vizuál: a tünetektől a sorba állított tervig

```mermaid
flowchart LR
    S[Tünetek, amelyekkel a csapat együtt él] --> A[Az architektúra átvilágítása<br/>rendszertérkép]
    A --> B[A szűk keresztmetszetek feltérképezése<br/>a delivery folyamattérképe]
    B --> R[Kockázatértékelés<br/>üzleti hatás szerint rangsorolva]
    R --> P[Rangsorolt 90 napos roadmap]
    P --> D{Mi a következő?}
    D -->|házon belül| T[A csapat végrehajtja]
    D -->|segítséggel| E[Fejlesztési megbízás]
```

## Hogyan telik a két hét

Először interjút készítünk a kulcsfejlesztőkkel. Mindenkitől ugyanazt kérdezzük:

- Mit kellene először megváltoztatni?
- Mi romlik el a leggyakrabban?
- Mihez nem nyúl senki szívesen?

A válaszok a vártnál hamarabb összecsengenek. Ahol mégis eltérnek, ott érdemes közelebbről megnézni a rendszert.

Ezután bejárjuk a rendszert, vagyis átnézzük a kritikus szolgáltatások kódját, az infrastruktúra definícióit, a CI/CD-konfigurációt és a data flow-kat. Az interjúk alapján kiválasztott szolgáltatásokban célzott code review-val ellenőrizzük, hogy valóban ott van-e a probléma, ahol a csapat gondolja.

A delivery pipeline áttekintésekor egyetlen módosítást követünk végig a CI/CD-n, a környezeteken és a csapatok közti átadásokon.

A megállapításokat rögtön leírjuk, így a második héten már a rendszert ismerő kollégákkal ellenőrizhetjük őket, majd összeállíthatjuk a roadmapet. A munka végén írásos review-anyagot és záró vezetői összefoglalót adunk át.

A csapattól a következőkre van szükség:

- olvasási hozzáférés a repókhoz, az infrastruktúrához és a pipeline-okhoz
- néhány óra a kulcsfejlesztők idejéből
- valaki, aki meg tudja mondani, melyik üzleti következmény számít a legjobban

## Milyen a használható roadmap

Mielőtt elfogadnánk egy roadmapet, nézzük át 4 szempont szerint:

1. Minden tétel megnevezi a tünetet, amelyet megszüntet. Az „Event bus bevezetése” tételből nem derül ki, milyen gondot old meg. A „Ne bukjon el a rendelés frissítése, ha a készletszolgáltatás lassú” viszont megnevezi a tünetet.
2. Az első tétel kicsi és mérhető. Néhány hét alatt elkészül, a végén pedig a csapat meg tudja mondani, hogy bevált-e.
3. A függőségek explicitek. Látszik belőlük, mely contractokat kell formalizálni egy szolgáltatás leválasztása előtt, és hol kell observability ahhoz, hogy a migrációt mérni lehessen.
4. Minden tételhez külön ráfordításbecslés tartozik, amely mellett az is szerepel, milyen feltételezésekre épül.

A legacy rendszer roadmapje többnyire azzal kezdődik, ami egy szolgáltatás leválasztását biztonságossá teszi:

- explicit contract azon a határon, amelyet át fogunk helyezni
- a határon átívelő tracing, hogy a migrációt mérni lehessen
- pipeline, amely az új részt önállóan tudja release-elni

A strangler fig-minta azért működik, mert a régi rendszer tovább üzemel, miközben az új fokozatosan átveszi a funkcióit.

## Ha magunk csináljuk

A csapat a saját rendszerén is elvégezheti ezt a review-t a fenti kérdések alapján, csak belülről nehezebb. Akik a rendszert építették, ismerik a korábbi döntések okait, emiatt kevésbé veszik észre a mai kockázatokat. A review vezetőjének ráadásul a saját kollégáival kell közölnie, hogy a munkájuk melyik része vált kockázattá.

Egy külső szakértő főleg azért tud segíteni, mert nem vett részt a korábbi döntésekben. A módszer mindkét esetben ugyanaz:

1. Bizonyítékok alapján térképezzük fel a rendszert.
2. Kövessünk végig egy módosítást a pipeline-on.
3. Rangsoroljuk az adósságot üzleti hatás szerint.
4. Írjunk 90 napos tervet, amelynek az első tétele kicsi.

Ha ehhez külső segítségre van szükség, a kéthetes [architektúrareview](/hu/platform-modernization-review) feladatát előre rögzítjük, a végén pedig írásos megállapításokat és rangsorolt, 90 napos roadmapet adunk át.

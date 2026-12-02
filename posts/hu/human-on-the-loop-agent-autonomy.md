---
title: 'Hol álljon az ember: mit végezhetnek el az agentek nélkülünk'
date: '2026-12-02'
image: '/images/posts/human-on-the-loop-agent-autonomy.jpg'
lead: "A kódoló agentekkel lépésről lépésre ki lehet venni az embert a szoftverfejlesztés folyamatából. Hogy egy feladat futhat-e felügyelet nélkül, az a feladattól függ: automatikusan ellenőrizhető-e az eredmény, mekkora kárt okozhat egy hiba, és mibe kerül visszavonni. Az üzleti szoftverek többségénél ez azt jelenti, hogy néhány rögzített ponton továbbra is ember dönt."
metaDescription: "Human in the loop, on the loop vagy out of the loop: hogyan döntsük el, hogy melyik fejlesztési munkát végezhetik AI-agentek felügyelet nélkül. A három kérdés, amelyet minden feladatnál érdemes feltenni, mit kell tudnia a platformnak, mielőtt egy feladatot felügyelet nélkül kezdünk futtatni, és hogyan előzhető meg, hogy a jóváhagyás formalitássá váljon."
tags:
    - Agentic development
    - Software factory
    - Human in the loop
    - Platform engineering
    - AI-governance
---

## Ugyanaz a feladat háromféleképpen

Vegyünk egy feladatot, egy kisebb hibajavítást, és végezzük el háromféleképpen.

Az első esetben a mérnök a terminál előtt ül. Leírja a hibát az agentnek, elolvassa a diffet, kijavíttatja azt, amit az első javítás kihagyott, újra elolvassa, és megnyitja a pull requestet. Ha a mérnök nincs ott, semmi nem történik.

A második esetben a hibajelentés ticketként érkezik. Az agent egy elbukó teszttel reprodukálja a hibát, megírja a javítást, és lefuttatja a teszteket, a pull request pedig addig vár a sorban, amíg valaki jóvá nem hagyja. A mérnökre egyszer van szükség, a döntésnél.

A harmadik esetben a változás mergelődik és élesedik, amint a checkek átmennek. A mérnök a heti összefoglalóból értesül róla.

Erre a három helyzetre már a kódoló agentek előtt is volt elnevezés. A Human Rights Watch 2012-es *Losing Humanity* című jelentése három csoportba sorolta az automatizált fegyvereket. A „human in the loop” rendszer csak emberi parancsra cselekszik. A „human on the loop” rendszer önállóan cselekszik, de a felügyelője felülbírálhatja. A „human out of the loop” rendszer emberi közreműködés nélkül működik. A fogalmakat nem szó szerint vesszük át. A szoftverfejlesztésben az „on the loop” helyzet általában jóváhagyási kaput jelent: a munka ember nélkül is elkészül, a kiadáshoz viszont ember kell.

A cikkben röviden úgy írjuk, hogy az ember a loopban van, a loop fölött áll, vagy a loopon kívül marad. A munkát ennek megfelelően kézinek, jóváhagyásosnak vagy felügyelet nélkülinek nevezzük.

Maga a kérdés még korábbra vezethető vissza: azt, hogy mi történik azzal, aki automatizált rendszert felügyel, az 1980-as évek eleje óta kutatják. Erre a cikk végén visszatérünk.

## Az ember helye a feladattól függ

Az agentic engineeringről szóló előadások és videók gyakran aszerint rangsorolják a mérnököket, hogy milyen messzire kerültek a looptól, mintha a „loopon kívül” szenioritási szint volna. Ez a rangsor szerintünk nem azt méri, amit kellene.

Egy jól működő csapat egyszerre mindhárom módon dolgozik. A lintjavítások felügyelet nélkül mergelődnek, a feature-ök tervjóváhagyásra és review-ra várnak, a számlatáblát átíró migrációt pedig ember futtatja parancsonként, és egy kollégája figyeli.

Ha egy csapat minden munkát ugyanúgy kezel, akkor két hiba egyikét követi el: vagy olyasmit automatizált, amihez döntés kellett volna, vagy szenior embereket fizet azért, hogy olyan munkát figyeljenek, amihez senki nem kell.

## A három kérdés, amely eldönti, hogy mennyi felügyelet kell

A munkát három kérdés alapján soroljuk be.

Az első az, hogy automatikusan ellenőrizhető-e az eredmény. A tesztkészlet, a contractvalidáció vagy egy küszöbértékhez kötött metrika egyértelmű igent vagy nemet ad. Azt, hogy „az ügyfél áttekinthetőbbnek találja majd ezt a riportot”, így nem lehet ellenőrizni. Ha a sikerről csak emberi vélemény dönthet, akkor az eredményt kiadás előtt embernek látnia kell.

A tesztek csak addig érnek valamit, amíg az agent nem tudja átírni őket. Ismert eset, hogy a modell úgy teljesíti a célt, hogy kitörli az elbukó teszteket. Nálunk ezért külön check jelzi, ha a factory egy pull requestje tesztet töröl.

A második az, hogy mekkora kárt okozhat egy hiba. Egy rossz formázási javítás egyetlen fájlt érint, és semmit nem ront el. Egy közös autentikációs package hibás módosítása minden service-t érint, amely importálja. Azt a legrosszabb esetet érdemes megkeresni, amelyet a checkek még átengednének, mert arra senki nem fog figyelni.

A harmadik az, hogy mibe kerül a visszavonás. Egy commitot olcsó visszavonni. Ha a migráció már eldobott egy oszlopot, az adatot csak mentésből lehet visszaállítani, az ügyfeleknek már kiküldött e-mailt pedig sehogy sem lehet visszavonni. Ahol a visszavonás drága, ott embernek kell döntenie a folytatásról, mégpedig a művelet előtt.

Ha az eredmény automatikusan ellenőrizhető, egy hiba csak kis kárt okozhat, és a visszavonás olcsó, akkor a feladat futhat felügyelet nélkül. Ha csak az automatikus ellenőrzés hiányzik, az eredményt embernek kell átnéznie. Ha egy hiba nagy kárt okozhat, vagy a visszavonás drága, akkor a művelet előtt embernek kell jóváhagynia, bármilyen jók is a checkek. Ha a kár is nagy lehet, és a visszavonás is drága, akkor a munkát ember végezze, lépésről lépésre.

Az ábrán fordított sorrendben szerepelnek a kérdések, mert először azt érdemes tisztázni, hogy mekkora kárt okozhat egy hiba, és mibe kerül visszavonni.

## Vizuál: egy feladat besorolása a három kérdés alapján

```mermaid
flowchart TD
    A[Ismétlődő feladat] --> D{Behatárolt-e a kár, ha a checkek átengednek egy hibát}
    D -->|nem| E{Olcsó-e a visszavonás}
    D -->|igen| F{Olcsó-e a visszavonás}
    E -->|nem| G[Kézi: minden lépést ember végez]
    E -->|igen| H[Jóváhagyásos: ember hagyja jóvá a művelet előtt]
    F -->|nem| H
    F -->|igen| B{Automatikusan ellenőrizhető-e az eredmény}
    B -->|nem| C[Jóváhagyásos: ember nézi át az eredményt]
    B -->|igen| I[Felügyelet nélküli: magától fut, utólag beszámol]
```

## Mi hová kerül

A szokásos fejlesztési munkát a három kérdéssel elég egyértelműen három csoportra lehet osztani.

Felügyelet nélkül szűk körű, ismétlődő munka futhat. Ilyenek a függőségek patchfrissítései, ha megbízunk a tesztekben, a formázási és lintjavítások, valamint az API-kliensek újragenerálása egy contract változása után. Ilyen a riasztások első szűrése is, ha az egyetlen kimenete egy besorolt ticket. Ide tartozik az az ütemezett átvizsgálás is, amely megállapításokat rögzít, de semmit nem módosít. Mindegyiknél vagy automatizmus ellenőrzi a kimenetet, vagy a kimenet maga is csak javaslat, amelyet később ember olvas el. A függőségfrissítéshez agent sem kell: egy szokványos frissítőbot megnyitja a pull requestet, és a változás mergelődik, ha a CI zöld. Agentre csak akkor van szükség, ha a frissítés eltör valamit.

A termékfejlesztés nagy része jóváhagyásos marad: feature-ök, hibajavítások, refaktorálások, minden, ami az üzleti logikát érintő pull requesttel végződik. Automatikusan ellenőrizhető, hogy a tesztek átmennek-e, az viszont nem, hogy a tesztek azt írják-e le, amit az ügyfél kért.

Ezt a különbséget egyszer megmértük a saját kódunkon. Egy kis feladathoz, egy szintaxisellenőrzőhöz szándékosan két hiányos implementációt írtunk: az első csak exportálta a megfelelő függvényeket, de semmit nem ellenőrzött. Mégis mindkettő átment a repó tesztjein, a típusellenőrzésen és a linteren. Egy külön, a repón kívül írt, 25 black-box checkből álló készlet az elsőt 7, a másodikat 6 ponton buktatta el, a teljes implementációt pedig mind a 25-ön átengedte.

Kézi munka kevés marad. Ide tartoznak az éles adatokon futó sémamigrációk, az árazási, adózási és bérszámfejtési szabályok változásai, a jogosultsági modellek, valamint minden, aminek szerződéses vagy jogi következménye van. Ezeket drága visszavonni, és egy hiba többnyire sok mindent érint, ezért senkit nem lep meg, hogy ezeket ember végzi.

A feladatok besorolása lassan változik, és egy jobb modell önmagában nem változtat rajta. Egy feladat akkor futhat kevesebb felügyelettel, amikor valaki megírja azt a checket, amellyel az eredménye ellenőrizhetővé válik, vagy elkészíti azt a rollbacket, amellyel a visszavonás olcsó lesz.

## Mibe kerül a felügyelet csökkentése

Ahhoz, hogy a kézi munkából jóváhagyásos legyen, az kell, amiről [az építőelemekről szóló korábbi cikkünkben](/hu/posts/building-blocks-ai-native-development) írtunk: a munka előtt megírt elfogadási kritériumok, ember által jóváhagyott terv és olyan review, amely az eredményt a kritériumokhoz méri. Ezek nélkül a jóváhagyó csak egy diffet lát, és nincs mihez mérnie.

Közülük kettő a legfontosabb. A célt olyan pontosan kell megfogalmazni, hogy egyértelmű legyen, mikor készült el a munka, az implementációról pedig bizonyítani kell, hogy teljesíti. Hogy mi számít bizonyítéknak, az a feladattól függ: a tesztek és a checkek eredménye mellett egy UI-feladatnál például egy screenshot is jó bizonyíték. Az agent a bizonyítékot a változással együtt adja át, hogy a jóváhagyónak ne egy összefoglalónak kelljen hinnie.

Ahhoz, hogy a jóváhagyásos munka felügyelet nélkül fusson, ennél többet kell a platformra költeni.

- **Az agentek observability-je:** mi futott, milyen bemenettel, mit módosított, és mennyibe került. Ha ezekre nem ad választ a dashboard, akkor az incidensből tudjuk meg.
- **Összesített költségplafon:** a futásonkénti limit az egyes futások költségét korlátozza, az összköltséget nem.
- **Saját identitás, szűk jogosultságokkal:** a felügyelet nélküli job saját hozzáférést kap, amely csak az adott feladathoz szükséges repókra és műveletekre szól.
- **Auditnapló:** minden műveletet egy futáshoz köt, és olyan helyen van, ahol a futás nem tudja módosítani.
- **Vészleállító:** egyetlen pont, ahonnan minden felügyelet nélküli munka megállítható, és amelyet kipróbálunk, mielőtt szükség lenne rá.

A saját adatainkból látszik, hogy miért az első kettő a legfontosabb. A factory-nk befejezett futásainak nagyjából a harmada hibával végződött, és a teljes költség körülbelül harmada ezekre ment el. Nagyjából minden hetedik futásnál egyáltalán nincs rögzített költség. A futásonkénti limitből egyik szám sem látszik, mindkettő csak akkor derül ki, ha valaki a futásokat összesítve nézi. Nekünk is akkor tűnt fel, hogy mennyi pénzt égettünk el feleslegesen, amikor a factory dashboardján megjelentek a futások minőségét mérő metrikák.

A kézi munkán megtakarított időt a fenti feltételek megteremtésére kell fordítanunk. Ez a ráfordítás a hetente vagy naponta ismétlődő munkánál térül meg. Ha egy feladat évente kétszer kerül elő, a felügyelet kiépítése többe kerül, mint maga a feladat.

## Miért marad jóváhagyásos az üzleti szoftverek nagy része

Gyakori elképzelés, hogy a jóváhagyásos működés csak átmenet, és a cél az ember nélkül futó rendszer. Olyan szoftvernél, amely egy cég pénzét, szerződéseit és ügyféladatait kezeli, szerintünk nem ebbe az irányba tartunk, három okból.

A felelősség nem adható át. Ha kimegy egy hibás számla, az ügyfél és a könyvvizsgáló azt kérdezi, hogy ki hagyta jóvá a változást. Az a válasz, hogy „senki, a checkek átmentek”, szabályozott iparágban elfogadhatatlan, és máshol sem sokkal jobb.

A követelményeket sem lehet képletbe foglalni. A felügyelet nélküli rendszerek ott működnek, ahol a sikert ki lehet számolni. Az üzleti szabályok többségét emberek egyeztetik, hiányosan írják le, és akkor javítják ki, amikor valaki észrevesz egy esetet, amelyre senki nem gondolt. Az elfogadási kritériumok ennek jó részét rögzítik, de nem az egészet, és a maradék miatt van szükség a reviewerre.

A felügyelet nélkül futó rendszer állapota ráadásul észrevétlenül romlik. Minden változás átmegy a saját checkjein, a kódbázis közben mégis lassan eltávolodik attól, amit bárki tervezett. Aki olvassa a pull requesteket, az ezt észreveszi, a zöld checkekkel teli dashboardon viszont nem látszik.

Ezt egy saját kísérletben is láttuk. Egy zöldmezős termék fejlesztését több héten át agentekre bíztuk, és a review-nál kiderült, hogy könnyebb kidobni és nulláról újrakezdeni, mint kijavítani a meglévő spagettikódot. Az is látszott, hogy a szigorúbb szabályok, a pontosabb instrukciók és a kisebb mozgástér sokat segítenek a kívánt eredmény elérésében.

A factory-nk számaiból is látszik, hogy mennyi múlik még az emberen. A jóváhagyott tervek alapján megnyitott pull requestek közel fele merge nélkül zárult le. Az automatikus reviewer első körben nagyjából tízből kilenc implementációt visszaküldött. Azoknak a mergelt változásoknak a többségén, amelyeknek ismerjük a történetét, emberi commit is van.

Azt még nem tudjuk, mennyire utópia a teljesen felügyelet nélküli factory. Annyi biztos, hogy a felügyelet elhagyását több hónapnyi stabil működés és rengeteg finomhangolás előzi meg, és az adott területen a mély domaintudás is elengedhetetlen hozzá. Jó observability és metrikák is kellenek, hogy a rendszer javítani tudja a saját hibáit, és tanuljon belőlük, amíg kellően megbízható nem lesz.

Ezért a termékfejlesztésben a jóváhagyásos működést tekintjük alapnak, felügyelet nélkül pedig csak azt a szűk körű munkát futtatjuk, amelynél mindhárom kérdésre megnyugtató a válasz. Nálunk a tervjóváhagyás és a merge kézi kapu maradt.

## A rutinból adott jóváhagyás nem kapu

A jóváhagyásos működésnek van egy ismert hibája, és ezt jóval azelőtt leírták, hogy a szoftvercsapatok találkoztak volna vele.

Lisanne Bainbridge 1983-ban jelentette meg az *Automatica* folyóiratban az „Ironies of Automation” című cikkét. Azt állította, hogy ha egy munka nagy részét automatizáljuk, az operátornál azok a részek maradnak, amelyeket nem lehetett automatizálni, vagyis a legnehezebbek. Közben elveszíti azt a napi gyakorlatot, amelynek köszönhetően el tudta végezni őket. Mica Endsley és Esin Kiris 1995-ben a *Human Factors* folyóiratban meg is mérte a hatást: akik csak figyeltek egy automatizált rendszert, a rendszer hibája után lassabban döntöttek, mint akik maguk végezték a munkát.

Az a mérnök, aki egész nap agentek által írt terveket hagy jóvá, ugyanebben a helyzetben van. Könnyen mérhető jelei vannak annak, hogy a kapuból formalitás lett:

- a jóváhagyás másodpercekkel a kérés után megérkezik
- hetek óta egyetlen tervet sem küldtek vissza
- a jóváhagyó egy nappal később nem tudja megmondani, hogy mire való volt a változás
- az incidensek jóváhagyott változásokra vezethetők vissza

A megoldások mind csökkentik a döntések számát, és javítják az egyes döntések minőségét. A triviális jóváhagyásokat szüntessük meg: az érintett feladatokat a szükséges platformtámogatás megteremtése után futtassuk felügyelet nélkül. A jóváhagyó egy képernyőn lássa a kritériumokat, a tervet és a checkek eredményét. Ne mindig ugyanaz hagyjon jóvá. A mérnökök pedig a munka egy részét szándékosan végezzék kézzel, hogy továbbra is ismerjék a rendszernek azokat a részeit, amelyekhez terveket hagynak jóvá.

## Kezdjük egyetlen feladattal

Ehhez nem kell külön projekt. Írjuk össze, hogy milyen munkát végez ismétlődően a csapat, tegyük fel a három kérdést, és válasszuk ki azt az egy feladatot, amelyiknél a legegyértelműbbek a válaszok. Tegyük felügyelet nélkülivé úgy, hogy a naplózás és a költségplafon már előtte meglegyen, és egy hónapig olvassuk el naponta, hogy mit csinált a job. Ha a hónap unalmas volt, jöhet a második feladat.

Azok a csapatok kerülnek bajba, amelyek fordítva csinálják: először az embert veszik ki, és utólag derül ki, hogy melyik check hiányzott.

Ha nem világos, hogy mennyire lehet megbízni egy meglévő rendszer checkjeiben, a [kéthetes architektúrareview-ban](/hu/platform-modernization-review) a delivery pipeline-t is átnézzük, a 90 napos roadmapben pedig leírjuk, hogy mivel érdemes kezdeni.

---
title: 'Az építőelemek szabják meg az AI-támogatott fejlesztés plafonját'
date: '2026-08-11'
image: '/images/posts/building-blocks-ai-native-development.jpg'
lead: "Az AI olcsóvá tette a kódgenerálást, de a tévedés költségét nem csökkentette. A közös package-ek, explicit contractok, futtatható szabályok és megbízható kapuk ma meghatározzák, mennyi hasznos munkát tud kihozni egy csapat az AI-támogatott fejlesztésből."
metaDescription: "Miért a közös package-ek, a contractok, a futtatható architektúraszabályok és a folyamatkapuk döntik el az AI-native szoftverfejlesztés minőségét: mit érdemes kiemelni, mely szabályokat kell kikényszeríteni, hogyan kell kapukkal körülvenni az agentek munkáját, és miért kell a biztonságnak a platformba költöznie."
tags:
    - AI-native fejlesztés
    - Platform engineering
    - Software factory
    - Spec-first
    - Agentic development
    - Architektúragovernance
    - Egyedi szoftverfejlesztés
---

## Mit kezd egy modell az üres repóval

Ha megkérünk egy erős modellt, hogy építsen egy feature-t egy üres repóban, valószínűleg kapunk valamit, ami elindul. Mellé kapunk egy új konfigurációs mintát, hibaformátumot, loggingkonvenciót, dátumkezelést és repository-réteget is. Külön-külön ezek a döntések védhetők lehetnek, együtt viszont olyan rendszert alkotnak, amelyet senki nem tervezett meg.

Adjuk ugyanezt a feladatot ugyanannak a modellnek egy olyan kódbázisban, ahol van közös konfigurációs package, egységes route-definíció, egy hibaformátum, egy loggingbeállítás és CI-ban kikényszerített architektúra-szabályrendszer. Itt a modellnek sokkal kevesebbet kell magától eldöntenie, mert a meglévő elemekből dolgozhat.

Az AI-támogatott fejlesztésnek ez a része kevés figyelmet kap, mert régi és látványtalan. Az építőelemek minősége mindig is korlátozta, hogy egy csapat milyen gyorsan tud biztonságosan haladni. Az AI-jal sokkal több kód ütközik ebbe a korlátba, ezért a gyenge alapok hamarabb és gyakrabban kiderülnek.

## Az építőelemek négy fajtája

Az „építőelem” alatt gyakran library-t értünk, pedig egy AI-native munkafolyamat 4 tágabb kategóriára támaszkodik:

1. **Runtime-elemek:** közös package-ek, amelyek futásidőben dolgoznak. Ilyen a konfiguráció, a HTTP-kezelés, az auth, a logging, a monitoring és a generált API-kliensek. Ezeket nem kell minden projektben újra megírni.
2. **Contractelemek:** API-, event- és adatsémák valamilyen szabványos formátumban, például OpenAPI, AsyncAPI vagy JSON Schema. A rendszerhatárt még az implementáció előtt definiálják.
3. **Szabályelemek:** architekturális invariánsok, rétegzési szabályok, elnevezési és ownershipkonvenciók. Ezek írják le, hogy mi megengedett, mi tilos, és miért.
4. **Folyamatelemek:** a review, a jóváhagyás, a CI-checkek, a budget és a branch protection. Ezeken a kapukon kell átmennie egy változásnak, mielőtt továbbléphet.

Egy mérnök az utóbbi kettőt hónapok alatt szívja magába. Egy agentnek nincs ilyen előélete, csak azt látja, amit a context window-jába beleteszünk. Ezért az számít, mennyi tervezői szándék érhető el olyan formában, amelyet a cég történetét nem ismerő szereplő is fel tud dolgozni, és amely alapján a munkája ellenőrizhető. Ehhez képest a modellválasztás sokkal kevésbé számít.

Ha ez a szándék nagyrészt csak a fejekben és a kódban van meg, olyan outputot kapunk, amely helyesnek látszik, közben pedig fokozatosan eltávolodik a rendszertől.

## A korlátok teszik jóvá a generált kódot

Production rendszereknél a nagyobb szabadság és a jobb prompt ritkán vezet a legmegbízhatóbb eredményhez. Többet segít, ha jól megválasztott korlátokkal szűkítjük, hogy mit írhat a modell.

A modell a kapott kontextushoz tartozó legvalószínűbb kódot állítja elő. Üres kontextussal a „legvalószínűbb” az internet átlagát jelenti: tutorialokat, blogsnippeteket és elhagyott repókat. Szűkített kontextussal a „legvalószínűbb” azt a mintát jelenti, amit a kódbázisunk már ötvenszer használ.

Az alábbiak mind hasznosan szűkítik a mozgásteret:

- egy közös package, ami az adott problémát már megoldja
- egy séma, ami definiálja, mi számít érvényes payloadnak
- egy rétegzési szabály, ami tiltja a kerülőutat
- egy teszt, ami elbukik, ha valaki mégis a kerülőutat választja
- egy scaffold, ami a helyes vázat adja, még a generálás előtt

Ez hétköznapi platform engineering, csak éppen a generálás előtt alkalmazzuk, amikor a legtöbbet számít.

## A jó package kontextust takarít meg

A modell kontextusa véges és drága, jó építőelemek mellett pedig kevesebb is elég belőle.

Amikor a modellnek újra fel kell fedeznie, hogyan működik az adott kódbázisban az autentikáció, olyan tokeneket költ el, amelyeket a tényleges problémára is fordíthatna. Minden fájl, amelyet egy konvenció kikövetkeztetéséhez el kell olvasnia, növeli a latencyt és a költséget, ráadásul újabb esélyt ad arra, hogy kicsit rosszul következtessen.

Egy jól megtervezett package ezt a munkát feleslegessé teszi. Ha egy közös config package ott van a kontextusban, az agentnek nem kell 6 környezetváltozó-betöltő implementációt elolvasnia, hogy kitalálja a házi stílust, hiszen egyetlen importsor is elég.

Ugyanez igaz a contractokra. Egy route-séma rövidebben írja le az interfészt, mint az implementáció, egyértelmű, és géppel ellenőrizhető. Promptnak is jobb, mint egy szöveges leírás, hiszen a kész kódot ellenőrizni is lehet vele.

Nagyobb szervezeteknél itt kezd érdekes lenni a költségoldal. A *Platform engineering 2.0: An evolution for the AI era* riport (Weave Intelligence, Broadcom megbízásából, 2026) számokat is közöl erről. Eszerint a fejlesztők 2–10x több kódot generálnak, a token spend pedig új és jórészt láthatatlan költségkategória, amelynek a követésére a legtöbb szervezetnek nincs eszköze. Ekkora méretben már a számlán is látszik, hogy mennyi kontextust spórolunk meg.

## Mit érdemes kiemelni, és mit nem

Egy jól használható package-katalógust ritkán terveznek meg előre. A miénk egy ERP-monorepóból nőtt ki, ahol ugyanaz a kód rendre két helyen jelent meg, és a legtöbb jó katalógus hasonlóan indul.

A szétválasztás elve fontosabb, mint a pontos lista. A generikus elemek mehetnek egyik rendszerből a másikba: a konfiguráció, a HTTP-routing, az auth-kliensek, a logging, a monitoring, a generált API-kliensek, az audit log hash-elése, valamint a közös lint-, formázási és fordítóbeállítások. A terméklogika viszont maradjon abban a repóban, amelyikhez tartozik: a domain value objectek, az üzleti számítások és egy adott termék platformmagja.

Ha túl sokat publikálunk, olyan frameworkünk lesz, amelyhez senki nem mer hozzányúlni. Ha viszont semmit nem publikálunk, ugyanazt az audithash-függvényt 4 helyen is megírjuk, és az egyik verzió finoman eltér majd a többitől.

Mi ezért csak akkor emelünk ki valamit, ha generikus, egyetlen feladatot lát el, és már most vannak valódi felhasználói a repóban. Az a package ugyanis, amelyet egy elképzelt második felhasználó kedvéért emelünk ki, az első felhasználó igényeihez fagyasztja be az API-ját.

## Tegyük futtathatóvá a szabályokat

Az általunk látott vállalati kódbázisokban bőven vannak standardok, de sok közülük csak leírt szövegként létezik. Ha csak egy wikioldalon szerepel, hogy „a domain-kód nem importálhatja az adatbázisréteget”, attól egy ilyen import még productionbe kerülhet. Ezt egy CI-check tudja megakadályozni.

Ez a különbség eddig is számított, de ha agentek is dolgoznak a kódon, döntővé válik. Egy agent készségesen betartja azokat a dokumentált konvenciókat, amelyeket megmutattak neki, az íratlan szabályokat viszont könnyen megsérti, mert nem tud róluk. Azt sem sejti, ha éppen azt a kerülőutat készül választani, amelyik a tavalyi incidenst okozta.

Ezért írjuk le az invariánsokat, aztán tegyük futtathatóvá őket. Azokkal a szabályokkal érdemes kezdeni, amelyek megsértése drága, és gépileg könnyen észrevehető:

- egy modul csak azt teszi elérhetővé, ami a publikus belépési pontján szerepel, a modulok közötti mély importok CI-hibát okoznak
- egy modul pontosan egy adatbázissémát birtokol, a sémák közötti join és foreign key tilos
- minden írás egy use case-en keresztül megy, ami a tranzakciót birtokolja
- minden eventet egy outboxon keresztül publikálunk, soha nem közvetlen brokerhívással a domain-kódból
- a rendszeridőt injektáljuk, az infrastruktúrán kívül soha nem olvassuk közvetlenül
- a domain-mennyiségeknek, például a pénznek, saját típusuk van, soha nem puszta számok
- a sémák a forrás, a generált contractok csak olvashatók
- generált kódot soha nem szerkesztünk kézzel

Mindegyikhez kell kikényszerítés: architektúracheck, lintszabály, típushatár vagy teszt. A teljes csomag egy paranccsal fusson minden pull requestre, így az ember és az agent ugyanazon a kapun megy át. Az ERP-platformunkban 22 ilyen invariáns van, és 18 architektúracheck ellenőrzi őket minden pull requestnél. Másokat a típusok, a package-határok és a tesztek kényszerítenek ki. Azt a néhányat, amelyet semmilyen eszköz nem tud kifejezni, például hogy mikor kell egy változáshoz döntési dokumentum, a reviewer ellenőrzi, új check pedig csak akkor készül, ha a meglévő eszközök egyike sem tudja kikényszeríteni a szabályt.

A kikényszerítéstől lesz a style guide olyan, amit egy autonóm szereplő is követni tud. Ha a változás nem mergelhető a szabály betartása nélkül, kevésbé számít, hogy az agent megjegyezte-e a leírást.

## Vizuál: mire van szüksége egy agentnek, és honnan jön

```mermaid
flowchart TD
    A[Feladatleírás] --> Z[Agentkontextus]
    B[Közös package-ek] --> Z
    C[API- és event contractok] --> Z
    D[Architekturális invariánsok] --> Z
    E[Repó konvenciós fájl] --> Z
    Z --> F[Generált változás]
    F --> G[Architektúracheckek]
    F --> H[Típusellenőrzés és contractvalidáció]
    F --> I[Tesztek]
    G --> J{Átmegy a kapun}
    H --> J
    I --> J
    J -->|nem| Z
    J -->|igen| K[Pull request emberi review-ra]
```

## Ne csak az eredményt, a munkát is kapukkal vegyük körül

A CI az eredményt ellenőrzi. Ha agenteket felügyelet nélkül futtatunk, magát a munkát is kapukkal kell körülvenni, a kód megszületése előtt és után is. A saját software factory-nk egy olyan mintát követ, amely nem függ semmilyen konkrét eszköztől.

Az első kapu még azelőtt áll, hogy bármelyik modell elindulna. Feladat csak céllal és elfogadási kritériumokkal kerülhet a sorba, és ezeket az írja meg, aki a változást kéri. Ezek az ember saját ellenőrzési céljai, és minden későbbi lépést hozzájuk mérünk.

Ezután bontsuk lépésekre a feladatot, és minden lépés friss kontextusban fusson, amely csak az előző lépés tömörített eredményét kapja meg:

1. **Research:** olvassuk be a célrepót, és készítsünk térképet az érintett kódról, minden állítás mellett fájl- és sorhivatkozással.
2. **Plan:** a researchből számozott fázisú terv készül, fázisonként az érintett fájlokkal és egy ellenőrző paranccsal, és minden elfogadási kritériumhoz tartozik egy fázis, amely ellenőrzi.
3. **Implement:** nem indul el, amíg egy ember jóvá nem hagyja a tervet. Legenerálja a változást, pull requestet nyit, és megvárja a repó saját CI-át. Ha az elbukik, egy korlátozott javítási kísérletet kap.
4. **Review:** egy friss kontextus csak az elfogadási kritériumokat, a jóváhagyott tervet, a keletkezett diffet és a CI-eredményét látja, és csak azt dönti el, hogy ez a diff azt szállítja-e, amiben megállapodtunk. Ha a terv és a kritériumok ellentmondanak egymásnak, a kritériumok döntenek.

A reviewer soha ne lássa a kódot előállító gondolatmenetet, mert akkor az meggyőzheti. A szándékot hasonlítja az eredményhez, vagyis azt a munkát végzi, amit egy jó emberi reviewer is, és amiben a változás szerzője általában a leggyengébb. A verdikt a megállapításokból következzen, ne a modell összefoglalójából. Egy nem teljesült kritérium changes requested verdiktet jelent, még akkor is, ha a reviewer „összességében rendben” minősítést adott. A bukó vagy hiányzó CI-eredmény ugyanezt a verdiktet vonja maga után, mert egy modell véleménye nem írhat felül egy piros checket. A verdiktet olyan status checkként publikáljuk, amelyet a repó kötelezővé tehet, így egy elutasított változást nem lehet véletlenül mergelni.

Egy feladathoz holdouthalmaz is tartozhat: olyan ellenőrzési forgatókönyvek, amelyeket csak a reviewer lát. A tervező és az implementáló lépés soha nem kapja meg őket, így a generátor nem tudja az értékelési szempontokhoz igazítani a munkáját, a reviewernek pedig mindegyikről bizonyítékkal alátámasztva kell megmondania, hogy teljesül-e.

A lépések köré tegyünk guardraileket, amelyek nélkül a felügyelet nélküli futás nem lenne biztonságos:

- **Emberi tervjóváhagyás:** implementáció nélküle nem indul. Ez az az egy kapu, amit érdemes kézben tartani.
- **Premise check:** ha a default branch továbblépett a research óta, implementálás előtt ellenőrizzük, hogy a probléma még létezik-e, hiszen a terv régebbi kódra készült.
- **Stop the line:** amíg a célrepó default branchén bukó checkek vannak, nincs implementáció. A research és a tervezés engedélyezett marad, mert így értjük meg, mi romlott el.
- **Költségplafon:** minden futás a futásonkénti limit, a feladat budgetje és a projekt plafonja közül a legszűkebbet kapja, plusz egy időkorlátot. Az a futás, amelynek elfogyott a budgetje, az első modellhívás előtt elbukik.
- **Watchdog:** álljon le az új munka, ha ugyanaz a feladat újra és újra elindul, vagy a költés haladás nélkül nő. A futásonkénti limitek nem látják a több futáson átívelő mintát.
- **A visszafordíthatatlan változás draft marad:** ha egy változás nehezen vonható vissza, vagy kézi lépést igényel, a pull request draft marad, amíg egy ember fel nem engedi.
- **Egyetlen egresspont:** minden modellhívás egy proxyn megy át. Egyik lépés sem beszél közvetlenül a szolgáltatóval.

A feladat, a budgetje, az eredménye és a review verdiktje kerüljön egy helyre, oda, ahol az emberek amúgy is követik a munkájukat. Egy agent munkájának nyoma csak akkor ér valamit, ha valaki el is olvassa.

Ezt az eszközt is ugyanazokból az elemekből építsük, amelyeket kikényszerít. A miénk ugyanazokra a közös package-ekre és contractokra épül, mint azok a rendszerek, amelyeken az agentjei dolgoznak, így minden standardnak ő az első felhasználója. Egy kényelmetlen package-et azok veszik észre, akik nap mint nap használják, a javítása pedig a factory-nak és a többi rendszernek is hasznára válik.

## Vizuál: a futási pipeline és a kapui

```mermaid
flowchart TD
    A[Feladat céllal, elfogadási kritériumokkal és budgettel] --> B[Research: kódtérkép fájl- és sorhivatkozásokkal]
    B --> C[Plan: elfogadási kritériumokhoz rendelt fázisok]
    C --> D{Ember jóváhagyja a tervet}
    D -->|nem| C
    D -->|igen| P{A probléma még létezik az aktuális branchen}
    P -->|nem| X[Feladat lezárva: a probléma már nem áll fenn]
    P -->|igen| E{Default branch zöld}
    E -->|nem| F[Blokkolva: stop the line]
    E -->|igen| G[Implement: pull request, CI, egy javítási kísérlet]
    G --> H[Review: kritériumok, terv, diff és CI-eredmény, friss kontextus]
    H --> I{Nincs nyitott megállapítás}
    I -->|nem| J[Changes requested, vissza a sorba]
    I -->|igen| K[Emberi review és merge]
```

## A biztonságnak a platformba kell költöznie

AI-workloadoknál a szivárgást tiltó utasítás gyengébb, mint egy olyan architektúra, amelyben a modell soha nem kapja meg a védett adatot. Az utasítás csak akkor véd, ha a modell be is tartja, olyan adatot viszont, amelyet meg sem kapott, nem tud kiszivárogtatni.

Erre való egy határfolyamat a rendszereink és a modellszolgáltató között. Csak ez a folyamat ismeri a szolgáltatói kulcsot, és csak ez hívhat kifelé. Determinisztikusan ismeri fel a személyes adatokat: adószámot, személyi és TAJ-azonosítót, bankszámla- és kártyaszámot, ellenőrzőösszeggel ott, ahol a formátum definiál ilyet, telefonszámot, e-mail- és postai címet, neveket. Minden talált értéket a futás idejére visszafordítható tokenre cserél, a válasz útján visszaállítja az eredetit, és minden áthaladást utólag nem módosítható audit logba ír. A felismerés minőségét CI-kapu kényszeríti ki, vagyis egy címkézett korpuszon teljesíteni kell a recall és a precision küszöbét, mielőtt a határfolyamat élesbe mehet.

Ezt hívja a platform engineering-riport „security shifts down”-nak. A shift-left előbbre hozta a biztonságot az időtengelyen, és több eszközt meg több felelősséget adott a fejlesztőnek. A shift-down a platformba építi be, ahol a fejlesztő nem látja, és egy prompttal sem kerülhető meg.

A riport néven nevezi az új támadási felületeket is: shadow AI sprawl, prompt injection, model poisoning és inference-adatszivárgás, amelyek közül egyet sem talál meg SAST- vagy DAST-eszköz egy élő inference streamben. Egy determinisztikus, auditált határ az utolsót azon a rétegen kezeli, amelyik erre a legalkalmasabb.

## A mérettel együtt nő a platform jelentősége

Mindez elsőre egy kis csapat rendezett setupjának tűnhet. Nagy szervezetben azonban még fontosabb az építőelem-kérdés, mert minden inkonzisztencia több felhasználót érint.

Az eltérések a felhasználók számával együtt drágulnak. Ha 10 csapat külön oldja meg a konfigurációt, 10 helyen kell hozzányúlni a következő migrációnál, a következő CVE-nél és a következő compliance-követelménynél.

Az agentek ráadásul a felhasználók egy új típusát jelentik. A riport szerint több mint egy évtized óta ők az első új platformpersona, és felületek helyett API-kat használnak. Verziózott, dokumentált API-k, scope-olt jogosultságok, nem emberi identitás, audit logging, budgetkontroll és egresskontroll kell nekik. Ezeket mind a platformnak kell tudnia, nem múlhatnak az egyes fejlesztők ízlésén. Ha a platformunk nem tudja kifejezni, hogy „ez a szereplő ezeket teheti, legfeljebb ennyiért, és itt a nyoma”, akkor nem tudunk biztonságosan agenteket futtatni, bármilyen jó is a modell.

A bounded autonomy-nak konkrét összetevői vannak. Azok a csapatok, amelyek a gyakorlatba ültetik, 7 területet különítenek el: identitás, kontextus, képesség, végrehajtás, kiértékelés, biztonság és observability. A fenti kapuk is ezekhez a területekhez tartoznak. A tervjóváhagyás és a stop the line az agent képességeit korlátozza, a költségplafon és a watchdog pedig a végrehajtást. A kiértékelést az elfogadási kritériumok, a review-lépés és a holdoutforgatókönyvek adják, a biztonságot a határfolyamat, az observability-t pedig a futási logok, az artifactok és az audit log. Egyik sem függ a modelltől, így modellváltás után is használhatók.

Közben a költség is kiemelt mutatóvá válik. A Flexera [2026-os felmérése](https://www.flexera.com/about-us/press-center/flexera-finds-cloud-value-is-rising-while-ai-waste-grows) szerint a cloudköltés 29%-a pazarlás, és ez az arány az AI-workloadok miatt öt év óta először nőtt. Az agentic fejlesztésből származó token spend ráadásul olyan kategória, amelyre a legtöbb szervezetnek egyáltalán nincs eszköze. Egy futásonkénti költségplafon, amely menet közben leállítja a futást, kis fejlesztés, mégis megakadályozhatja, hogy egy kísérletből költségvetési incidens legyen.

A modularitás véd a gyors változás ellen. A CNCF-ökoszisztéma a 2018-as nagyjából 50 projektről mára több mint 200-ra nőtt, a modellképességek és agentminták pedig ennél is gyorsabban cserélődnek. Most senki nem tudhatja, melyik eszköz marad meg hosszú távon. Azt viszont elérhetjük, hogy egy eszköz cseréje ne gyűrűzzön végig a rendszeren. Ehhez ugyanaz a moduláris, API-first, verziózott, contractalapú fegyelem kell, amelytől a package-eket egyáltalán érdemes kiemelni.

Az agentek miatt a golden pathokról is másként érdemes gondolkodni. Azok a standardizált sablonok, amelyek korábban a deployok többségét kiszolgálták, egy idő után akadályozzák az új megoldáson dolgozó csapatokat, és minden kivétel a platformcsapatnál köt ki. Amikor a scaffolding, a contractgenerálás és a migrációs munka olcsóvá válik, a platformcsapat több utat is fenntarthat ahelyett, hogy egyet védene. A golden path akkor válik korláttá, ha túl drága bővíteni.

## A régi gyakorlatok ma többet érnek

Azok a gyakorlatok, amelyek az AI előtt biztonságosan változtathatóvá tették a szoftvert, ma is ugyanezt a célt szolgálják. A többségük fontosabb lett, mert a szűk keresztmetszet elmozdult.

A contract-first tervezés korábban dokumentáció és koordinációs eszköz volt. Ma egyben prompt és kapu is, hiszen az agent ebből tudja meg, mit építsen, a CI pedig ez alapján ellenőrzi, hogy azt építette-e. A spec-first akkor is jó ötlet volt, amikor a contractokat csak emberek használták. Most, hogy agentek is dolgoznak belőlük, szinte kötelező.

A tesztek szerepe is megváltozott. Egy agent újra és újra lefuttatja a test suite-ot, így az a generálás fitnessfüggvénye lesz, nem csak utólagos védőháló. Egy gyenge suite ma már nemcsak hibákat enged át, hanem azt is jelzi az agentnek, hogy a hibás kód elfogadható.

Mivel kódot írni olcsó lett, a szűk keresztmetszet a code review. Az is megváltozott, hogy mire való. Kevesebb idő megy el az elgépelések keresésére, inkább azt kell eldönteni, hogy a diff azt valósítja-e meg, amiben megegyeztünk, és csak azt.

A kicsi, egy témára szorítkozó változások most még fontosabbak. Amikor a generálás olcsó, csábító nagy diffeket szállítani. Érdemes ellenállni, mert a review költsége gyorsabban nő, mint a diff mérete.

A szabályokat továbbra is a CI kényszeríti ki. Amit csak dokumentáltunk, de semmi nem kényszerít ki, azt az agentek nem fogják megbízhatóan követni. Előbb-utóbb az emberek sem, az agenteknél ez csak azonnal látszik.

Az observability is gyorsabban megtérül, mert ha több kód megy ki rövidebb idő alatt, több előre nem látott probléma jut el a productionig. A strukturált loggingból, a tracingből és a metrikákból derül ki, mit szállított valójában a felgyorsult pipeline.

A döntési dokumentumok azt rögzítik, amit a forrásból nem lehet újragenerálni, vagyis azt, hogy miért döntöttünk úgy, ahogy. Egy trade-offot magyarázó ADR soronként többet ér szinte bárminél, amit írunk, mert ez a kontextus segít abban, hogy a következő változás valóban helyes legyen, és ne csak annak tűnjön.

Végül a trunkot is tisztán kell tartani. A stop the line régi gyártási elv, és ma is ugyanazért működik, amiért régen. Ha törött alapra építünk, a kár megsokszorozódik, automatizálva pedig még gyorsabban.

Az AI-jal olcsóbb lett előállítani egy megoldásjelöltet, ellenőrizni viszont nagyjából ugyanannyiba kerül, mint korábban. Ezért érnek ma többet azok a gyakorlatok, amelyek az ellenőrzést javítják, és kevesebbet azok, amelyek csak az előállítást gyorsították.

## Máshová kerül a mérnöki munka

Tapasztalatunk szerint kevesebb idő megy el implementációk gépelésére, és több jut az interfészek specifikálására, invariánsok definiálására, scaffoldok építésére, valamint a szándék és az eredmény összevetésére. A senior mérnöki munka a rendszertervezés felé tolódik.

A dokumentációból futtatható kontextus lesz. Ide tartozik a konvenciós fájl a repó gyökerében, a path-scoped instrukciós fájlok és a feladatra triggerelt eljárások. Mivel ezeket a futások nap mint nap beolvassák, a hibáik hamar kiderülnek, és ha kijavítjuk őket, a dokumentáció naprakész marad. A hagyományos dokumentációból éppen ez a visszacsatolás hiányzott.

Megjelenik a nem funkcionális követelmények egy új csoportja is: egresskontroll, spend cap, nem emberi identitás, akcióaudit és tervjóváhagyás. Öt éve ezek ritkán szerepeltek egy backlogban. Ma viszont előfeltételei annak, hogy agenteket futtassunk egy éles kódbázison, és a platformcsapathoz tartoznak.

## Hol romlik el

A megközelítés karbantartást igényel, és kiszámítható módokon romlik el:

- a package-eket felhasználók nélkül emelik ki, és egyetlen use case köré fagy be az API
- a „közös” pass-through wrapperek és homályos utilmodulok szemétlerakója lesz
- a szabályok csak szövegként léteznek, és soha nem kényszerítik ki őket
- a tervjóváhagyás formalitássá válik, és ezzel éppen a legfontosabb emberi kapu szűnik meg
- ugyanaz a rendszer írja és hagyja jóvá a változást
- az autonómia előbb bővül, mint ahogy a budget, az audit és az egresskontroll elkészül
- az elemkatalógus gyorsabban nő, mint a karbantartási hajlandóság

A megoldás mindegyik esetben ugyanaz, mint az agentek előtt. Csak kevés építőelemet tartsunk, de azokat használjuk is. Tegyük futtathatóvá a szabályokat, és hagyjuk emberre azokat a döntéseket, amelyeket nem lehet olcsón visszavonni.

## Előbb építsünk pályát, aztán növeljük a sebességet

Az AI-támogatott fejlesztést az alapján érdemes megítélni, hogy mire épül a generált kód, nem az alapján, hogy mennyit tud írni a modell. Erős package-ek, explicit contractok, kikényszerített invariánsok és megbízható kapuk mellett a változás illeszkedik a meglévő rendszerhez. A csak fejekben élő standardok hihetőnek tűnő eltéréseket termelnek, amelyeket gyakran csak productionben veszünk észre.

Ha most kezdjük, a sorrend fontosabb az eszközöknél:

1. Írjuk le az invariánsokat, amelyekre már most is támaszkodunk, és a legdrágább kettőt-hármat futtassuk CI-ban.
2. Csak azokat a közös elemeket emeljük ki, amelyeknek már több felhasználójuk van a kódbázisban.
3. Minden olyan határon, amelyhez agentek nyúlnak, a contract előzze meg az implementációt.
4. Minden feladathoz követeljünk meg elfogadási kritériumokat, és mielőtt több autonómiát adunk az agenteknek, vezessük be a tervjóváhagyást, a kritériumokhoz mért review-t és a költségplafont.

Az eszközök sokat változtak, de a contract-first tervezésre, az egyértelműen bukó tesztekre, a szándékhoz mért review-ra, a kicsi diffekre, a kikényszerített CI-ra, az observability-re és a leírt döntésekre ma is ugyanúgy szükség van. Ezeken múlik, hogy az AI a hasznos munkát gyorsítja-e fel, vagy csak a rendszer szétcsúszását.

Ha nem világos, ezek közül mi hiányzik egy meglévő rendszerből, és mivel érdemes kezdeni, erre írásos választ ad a [kéthetes architektúrareview](/hu/platform-modernization-review), amelynek az eredménye egy rangsorolt, 90 napos roadmap.

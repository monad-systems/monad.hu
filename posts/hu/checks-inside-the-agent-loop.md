---
title: 'Token be, token ki, avagy mit ad a loop'
date: '2026-12-10'
image: '/images/posts/checks-inside-the-agent-loop.jpg'
lead: "Agentnek ebben a cikkben a nyelvi modellt és az őt futtató keretprogramot együtt hívjuk. A keretprogram ciklusban futtatja a modellt, és végre is hajtja, amit az kér. Ugyanebben a ciklusban lehet ellenőrizni is. Leírjuk, hogy a saját software factory-nkban mit ellenőrzünk a lépések között, melyik lépésnél érte meg a loop, és mit mutattak a futások adatai."
metaDescription: "Mi az agent loop, mit csinál a harness, és hol lehet ellenőrzést tenni a lépések közé: a loop előtt, a kör elején, a tool hívása előtt és a loop után. Saját mérésekkel arról, hogy mikor éri meg a loop, mibe kerül, és mit érdemes rögzíteni a sikertelen futásokról."
tags:
    - Agentic development
    - Software factory
    - Agent harness
    - Guardrailek
    - Platform engineering
---

## A modell önmagában csak szöveget ad vissza

Az AI körüli viták egy része arról szól, hogy a modellek egyszer átveszik az irányítást. Csakhogy ezekben a vitákban ritkán válik külön a modell és a program, amely futtatja.

A modell egy kérésre ad egy választ. Tokeneket kap, és tokeneket ad vissza, közben pedig a modellen kívül semmi nem történik. A modell nem olvas fájlt, nem futtat parancsot, és az előző kérésből is csak azt látja, amit újra megkap. Ha a válaszában mondjuk az áll, hogy le kell futtatni a teszteket, attól még egyetlen teszt sem fut le.

Ahhoz, hogy a válaszból művelet legyen, kell egy program, amely elolvassa a választ, és végrehajtja, ami benne áll. Ez a harness. A harness határozza meg, hogy a modell milyen toolokat kap, melyik hívását futtatja le, és hogy a modell mit lát az eredményből.

## Mit tesz hozzá a loop

A harness közepén egy ciklus van. A harness először elküldi a modellnek a feladatot és a használható toolok leírását. A modell erre vagy kész válasszal felel, vagy azzal, hogy melyik toolt milyen paraméterekkel kell meghívni. A harness ilyenkor meghívja a toolt, az eredményt hozzáfűzi a beszélgetéshez, és újra elküldi az egészet. Ez addig ismétlődik, amíg a modell azt nem válaszolja, hogy elkészült, vagy a harness le nem állítja.

Aki programozott már, tudja, mennyit számít egy ciklus. Corrado Böhm és Giuseppe Jacopini 1966-ban bizonyította, hogy minden folyamatábrával leírható program átírható úgy, hogy csak három vezérlési szerkezetet használjon: az utasítások egymásutánját, az elágazást és a ciklust. A tétel persze programokról szól, nem modellekről, úgyhogy ez csak párhuzam. Arra viszont tökéletes, hogy megértsük, miért számít ennyit a harness ciklusa. A ciklusban a modell válasza dönti el, mi fusson le, az eredmény pedig visszakerül a modellhez. A modell például azért tud megkeresni egy hibát egy ismeretlen kódbázisban, mert körről körre többet lát belőle. Egyetlen, tool nélküli hívásban ehhez egyszerűen nem lenne elég információja.

Ebből azért még nem következik, hogy a modell bármit megtehet. Azt, hogy mihez fér hozzá, a harness szabja meg a toolokkal, a jogosultságokkal és a költségkerettel. Aki a modellektől tart, annak szerintünk azt érdemes megnéznie, hogy mit engedünk meg nekik a loopban, és mit ellenőrzünk közben.

Leegyszerűsítve így néz ki a ciklus. A megjegyzések az ellenőrzések helyét jelölik.

```ts
admit(task);                             // a loop előtt: van-e értelme elindulni
for (let repairs = 0; ; repairs++) {
  while (true) {
    budget.check(run);                   // a kör elején: költség, idő, körök száma
    const reply = await model.call(messages, tools);
    messages.push(reply);
    if (reply.toolCalls.length === 0) break;

    for (const call of reply.toolCalls) {
      const denial = policy.check(call); // a tool hívása előtt: megengedett-e
      messages.push(denial ?? (await tools.run(call)));
    }
  }
  const failure = await verify(run);     // a loop után: átmennek-e a checkek
  if (!failure) break;
  if (repairs === 2) return stop(run, failure);
  messages.push(failure);                // a hiba visszamegy a modellhez
}
await review(run);                       // ezután review, a merge-ről ember dönt
```

Ellenőrizni tehát 4 helyen lehet: a loop előtt, a kör elején, a tool hívása előtt és a loop után. A cikk ebben a sorrendben megy végig rajtuk.

## Vizuál: az agent loop és a 4 ellenőrzési pont

```mermaid
flowchart TD
    A[Feladat és toolok] --> P{A loop előtt: van-e értelme elindulni}
    P -->|nem| X[Az implementáció el sem indul]
    P -->|igen| B{A kör elején: maradt-e keret}
    B -->|nem| Y[A harness leállítja a futást]
    B -->|igen| C[Modell hívása]
    C --> D{Kér-e toolt a modell}
    D -->|igen| E{A tool hívása előtt: megengedett-e}
    E -->|nem| F[Elutasítás, az ok visszamegy a modellnek]
    E -->|igen| G[Tool futtatása, az eredmény visszamegy a modellnek]
    F --> B
    G --> B
    D -->|nem| H{A loop után: átmennek-e a checkek}
    H -->|nem, legfeljebb kétszer| B
    H -->|két javítás után sem| Y
    H -->|igen| R[Review friss kontextusban]
    R --> I[Ember dönt a merge-ről]
```

## A loop előtt: van-e értelme elindulni

Az implementáció loopja előtt 4 dolgot ellenőrzünk. Ezek a legolcsóbb ellenőrzések, mert ha megállítják a feladatot, az implementációra egyetlen modellhívás sem megy el.

- **A feladat leírása:** tartalmaznia kell a célt és az elfogadási kritériumokat. Ha valamelyik hiányzik, a factory visszautasítja a feladatot, és megírja, mit kell pótolni.
- **A terv:** ember hagyja jóvá, és az implementáció csak ezután indul el.
- **A keret:** ha a projekt költségkerete már kimerült, a futás az első modellhívás előtt leáll.
- **A probléma:** a terv jóváhagyása és az implementáció között órák vagy napok telhetnek el, és közben a fő branch változik. Ha változott, a factory megnézi, hogy fennáll-e még a hiba.

Az utolsóra friss példánk is van. A napokban éppen egy függőségi sebezhetőség javítása állt meg így, mert a hibát addigra egy másik változtatás megszüntette.

## A kör elején: pénz, idő, körszám

Semmi nem garantálja, hogy a loop magától megáll, ezért a megállás feltételeit a harness adja meg.

Minden futásnak költségkerete van. Három korlát közül a legszigorúbb érvényes: a factory általános limitje, a feladaté és a projekté. Egy hívás költsége viszont csak utólag derül ki, így a keretet egy hívás átlépheti. A futás ekkor annál a hívásnál megáll, és a túlköltés is bekerül az elszámolásba. A saját tool loopunk a keret 70%-ánál már nem indít új kört. Emellett egy futás alapértelmezés szerint legfeljebb 30 percig tarthat, a saját tool loopunk pedig legfeljebb 20 kört, körönként 6 műveletet és összesen 6 ellenőrző futtatást enged.

Az újrapróbálkozásoknak is van felső határa. A hét elején egy futásban a modell egy tesztfájl tartalmát írta, és a válasza elérte a kimeneti hosszkorlátot. A harness kétszer kért javítást, aztán leállította a futást. Az egész mindössze néhány percig tartott. Korlát nélkül ugyanez addig ismétlődött volna, amíg el nem fogy a keret.

A költség a loopban gyorsabban nő, mint elsőre gondolnánk, mert a harness minden körben újra elküldi az egész beszélgetést. Ezen a prompt cache segít, ha valóban működik. Nálunk eleinte nem is működött. A többkörös kutatási lépésen mértük meg. A hívások több szolgáltató között oszlottak meg, emiatt a lépés egy futása körülbelül 0,25 dollárba került, majdnem 4x annyiba, mint amire számítottunk. Miután a hívásokat egy szolgáltatóhoz kötöttük, a második körtől a prompt tokenjeinek 95–99%-a cache-ből jött. Az első kör körülbelül 0,07 dollárba került, a további körök egyenként 1 cent alatt maradtak.

## A tool hívása előtt: mihez fér hozzá az agent

A hívás előtti ellenőrzés a parancsokra vonatkozik. Mellé három korlát tartozik, amely azt szabja meg, hogy mit lát, és mit érhet el az agent.

- **Parancsok:** az agent kereshet, olvashat, fájlt hozhat létre és szerkeszthet. Parancsot csak a repo saját ellenőrző parancsai közül futtathat, saját maga által írt parancsot nem.
- **Elzárt forgatókönyvek:** a reviewernek fenntartott ellenőrző forgatókönyvek nem kerülhetnek be az implementáló agent promptjába.
- **Környezet:** az elindított folyamatok olyan környezeti változókat kapnak, amelyek között nincs titok.
- **Saját szabályok:** a factory által nyitott branch nem módosíthatja a CI-workflow-kat és azokat a fájlokat, amelyek a factory szabályait írják le, tesztet pedig nem törölhet.

Az utolsó szabályt a pull requesten ellenőrizzük, a loopon kívül. Ez arra való, hogy az agent ne írhassa át azt, ami őt ellenőrzi.

Ezek a korlátok szűkítik az agent mozgásterét, de nem izolálják, hiszen a tesztek futtatásával az agent közvetve saját kódot is futtat. A futásokat az választja el egymástól, hogy mindegyik saját klónban dolgozik, a folyamataik pedig nem kapnak titkot. Sandboxot ez még nem pótol, ezért a repo ellenőrző parancsát külön, eldobható konténerben futtatjuk. A konténer csak az adott klónt látja, a tesztek hálózat nélkül futnak benne, és olyan külön folyamat indítja, amelynél se adatbázis-, se modellkulcs nincs.

## A loop után: checkek, review, ember

Azt, hogy a modell szerint elkészült a munka, a factory nem fogadja el ellenőrzés nélkül. Lefuttatja a repo ellenőrző parancsát, és ha az elbukik, a hiba visszamegy a modellhez, amely legfeljebb kétszer javíthat. Azt is megnézi, hogy a commitba pontosan az a változtatás került-e, amelyet az ellenőrzések átengedtek.

A pull request draftként nyílik meg, és megvárja a CI-t. Ha közben valaki még pusholt a branchre, a factory a review előtt újra lefuttatja az ellenőrzést, hiszen a korábbi eredmény már nem arra a commitra vonatkozik. Ezután jön a review, amelyet egy másik modellhívás végez friss kontextusban. A reviewer a korábbi lépésekből csak a jóváhagyott tervet, a diffet és az elfogadási kritériumokat látja, valamint azokat az ellenőrző forgatókönyveket, amelyeket az implementáló agent elől elzártunk.

A review eredményét pedig nem a reviewer összegzéséből vesszük. Ha van nem teljesült kritérium vagy blokkoló megállapítás, a harness változtatást kér, bármit is ír a modell a végére. Minden blokkoló megállapítást egy második, szintén friss kontextusú hívás megerősít vagy elvet, és az elvetett megállapítás megjegyzéssé válik.

A merge-ről végül ember dönt. Hogy ez miért maradt így, arról a [„Hol álljon az ember”](/hu/posts/human-on-the-loop-agent-autonomy) című cikkünkben írtunk.

## Amit egyik automatikus ellenőrzés sem lát

A factory-nkat részben saját magával fejlesztjük, vagyis a feladatai között olyan is van, amely a factory kódját módosítja. Az egyik ilyen feladat a modellhívások költségének csökkentése volt.

Addig API-n keresztül, tokenenként fizettünk a modellekért. Az agent azt javasolta, hogy a saját parancssoros kliense kerüljön ki a factory szerverére, és előfizetéssel fusson, mert a jobb modellek így olcsóbbak, mint tokenenként fizetve.

A számítás helytálló volt, a megoldás mégsem került éles üzembe, két okból. Az előfizetés egy ember szokásos használatára szól, egy szerveren felügyelet nélkül futó feladatsor pedig nem az. Az API-n keresztül ráadásul olyan feltételekkel hívjuk a modelleket, hogy a szolgáltató nem őrzi meg a kéréseket, és ezt az előfizetéssel nem tudtuk volna vállalni.

Az agent végül is azt tette, amit a feladat kért, hiszen a megoldása csökkentette volna a költséget. A felhasználási feltételeket és az adatkezelési vállalást a fenti ellenőrzések egyike sem vizsgálja, így a javaslatról embernek kellett döntenie.

## A loop nem mindig éri meg

A loop többe kerül, mint egyetlen hívás, ezért lépésenként megmértük, hogy megéri-e.

Az implementációnál három változatot próbáltunk ki előre rögzített feladatokon. Sikeresnek azt a futást számoltuk, amelynek az eredménye átment a feladathoz előre megírt ellenőrzéseken. Amikor a modell toolok nélkül, egyetlen válaszban írta meg a teljes változtatást, 3 feladatból egy sem sikerült. A saját tool loopunk sem jutott 3-ból 1-nél tovább. Egy kiforrott kódoló agent viszont a saját loopjával 9 feladatból 8-at mindhárom ismétlésben megoldott, és a 27 futásból 26 sikerült.

A minta kicsi, a mérések nem ugyanannyi feladaton futottak, és a harmadik változat egy másik agent, vagyis a különbség okait nem tudjuk pontosan szétválasztani. Annyi azért látszik belőle, hogy toolok nélkül egyetlen feladat sem sikerült, és hogy ezekben a futásokban a kiforrott kódoló agent jobb eredményt ért el, mint a saját tool loopunk.

A kutatási lépésnél már nem érte meg a loop. Ott az agent azt deríti fel, hogy a feladat a kódbázis mely részeit érinti. Három összehasonlításban a többkörös változat egyszer sem adott mérhetően jobb eredményt, viszont 2-3x annyiba került, ezért kikapcsolva hagytuk.

Azt, hogy egy lépés loopban fusson-e, szerintünk nem elvi alapon kell eldönteni. Egy rögzített feladatkészleten mindkét változat lefuttatható, és a sikerarány meg a költség megmutatja, melyik éri meg.

## Mit mutattak a futások adatai

A fenti mérések előre rögzített feladatokon futottak. A factory éles futásai mást mutatnak. A korábbi több tucat implementációs futás közel 70%-a sikertelen volt, és az implementációra költött pénz csaknem 3/4-e ezekre ment el. A futások túlnyomó része abból az időből való, amikor a factory alapértelmezése még a toolok nélküli változat volt. Összegszerűen ez nem nagy pénz, elvégre ezek a saját repóinkon futottak, futásonként néhány dolláros kerettel. Ilyen arány mellett viszont nem volt értelme változtatás nélkül folytatni. A factory alapjai szerencsére egyszerűek. A feladatok szövegfájlok egy git repóban, a terv, a review és a kézi merge pedig nem függ attól, hol fut az implementáció. Egy feladaton így akár helyben is lehet dolgozni, ugyanazokkal a lépésekkel.

A sikertelen futások nem mind hibás kód miatt álltak le. Nagyjából 17%-uk azért állt le, mert a modell nem volt elérhető, 7%-uk pedig a modell kimenete miatt. A többi, vagyis mintegy 3/4-ük, még azelőtt futott, hogy a factory a leállás okát is rögzítette volna, így ezekről utólag azt sem tudjuk megmondani, hogy a kóddal volt-e baj. Október eleje óta minden sikertelen futás kap egy hibaosztályt, amelyből látszik, hogy a szolgáltatón, a modell kimenetén, a kereten, az időkorláton vagy az ellenőrzésen akadt-e el. Egy ellenőrzés ezek szerint csak akkor teljes, ha a leállítás okát is rögzíti.

## Kezdjük a loop felrajzolásával

Ha egy csapat agenteket futtat, rajzolja fel a saját loopját, és jelölje be rajta a 4 pontot: a loop előtt, a kör elején, a tool hívása előtt és a loop után. Mindegyikhez írja oda, hogy mit ellenőriz ott, és mit rögzít az ellenőrzés, amikor megállít egy futást.

Ahol egy pont üres, ott azon a ponton semmi nem ellenőrzi, amit a modell kér. Ez sok feladatnál teljesen rendben van. Annál a feladatnál viszont, amelyik sokba kerülhet, titkokhoz fér hozzá, vagy a saját ellenőrzéseit is módosíthatná, előbb az ellenőrzést kell megírni. Hogy mit bízhatunk egy agentre, az szerintünk inkább ezen a rajzon múlik, mint a modellen.

Ha nem világos, hogy egy meglévő rendszer checkjeire mennyire lehet építeni, a [kéthetes architektúrareview-ban](/hu/platform-modernization-review) a delivery pipeline-t is átnézzük.

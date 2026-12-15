import Link from 'next/link';

const worthIt = [
  'Egy kisebb módosítás is hetekig tart, mert senki nem tudja biztosan, mi mindenre hat.',
  'Csak egy-két ember ismeri a rendszert, és a távozásuk az üzemeltetést is veszélyeztetné.',
  'Olyan komponensre épül, amelyhez már nem jelenik meg biztonsági javítás.',
  'Más rendszerekkel csak fájlcserével, közös adatbázison keresztül vagy más kerülőúton lehet összekötni.',
  'A leginkább terhelt részt nem lehet külön skálázni, ezért mindig az egész rendszert kell bővíteni.',
];

const notWorthIt = [
  'A rendszer megbízhatóan működik, ritkán kell módosítani, és a komponensei még kapnak biztonsági javításokat.',
  'Az általa kiszolgált folyamat néhány éven belül egyébként is megszűnik.',
  'A feladatra egy kész termék is megfelelne, és a bevezetése kevesebbe kerülne, mint a saját rendszer korszerűsítése.',
  'Az architektúra nem akadályozza a munkát, csak több fejlesztőre lenne szükség.',
];

const options = [
  {
    title: 'Megtartjuk',
    detail:
      'A rendszernek ez a része marad, ahogy van. Legfeljebb API-t kap, hogy a többi rendszer ne közvetlenül az adatbázisát olvassa.',
    when: 'Stabil, ritkán változik, és van, aki ért hozzá.',
    watch: 'A frissítéseiről továbbra is gondoskodni kell.',
  },
  {
    title: 'Rendbe tesszük a meglévő rendszert',
    detail:
      'Teszteket írunk a kritikus folyamatokra, frissítjük a dependency-ket, automatizáljuk a release-t, és a kódon belül szétválasztjuk a modulokat.',
    when: 'Az üzleti logika megfelelő, de minden változtatás lassú vagy kockázatos.',
    watch:
      'Ha maga a technológia a korlát, a rendbetétel csak elhalasztja a cserét.',
  },
  {
    title: 'Fokozatosan kiváltjuk',
    detail:
      'A régi rendszer funkcióit egyenként váltjuk ki. A kéréseket egy köztes réteg irányítja a régi vagy az új részhez. Ezt hívják strangler fig-mintának.',
    when: 'A rendszer üzletileg kritikus, vannak leválasztható részei, és a hozzájuk érkező kéréseket át lehet irányítani.',
    watch:
      'Az átállás alatt két rendszert kell üzemeltetni, ezért a régi rész leállítását is be kell tervezni.',
  },
  {
    title: 'Újraírjuk',
    detail:
      'Teljesen új rendszer készül, a régi pedig az átállásig szolgálja ki a felhasználókat.',
    when: 'A rendszer kicsi, és pontosan le lehet írni, mit kell tudnia.',
    watch:
      'A régit közben is karban kell tartani, és csak az átálláskor derül ki, hogy az új élesben is megfelel-e. Nagy rendszernél ezért ez a legkockázatosabb út.',
  },
];

const steps = [
  {
    when: 'Az első két hét',
    title: 'Architektúrareview',
    detail:
      'Átnézzük a kód kritikus részeit, az infrastruktúrát és az adatbázisokat, és interjút készítünk azokkal, akik ismerik a rendszert. Írásos megállapításokat és rangsorolt, 90 napos roadmapet adunk át, ráfordításbecsléssel.',
    ask: 'Olvasási hozzáférés, valamint néhány óra a kulcsfejlesztők és a rendszert használó kollégák idejéből',
  },
  {
    when: 'Az első szakasz előtt',
    title: 'Előkészítés',
    detail:
      'Tesztekkel rögzítjük, hogyan működik most az a rész, amelyikkel kezdünk. Kiépítjük hozzá az observability-t is, hogy az átállás közben kiderüljön, ha valami másképp viselkedik.',
    ask: 'Döntés arról, melyik résszel kezdjünk',
  },
  {
    when: 'Szakaszonként',
    title: 'Átállás',
    detail:
      'Elkészítjük az új részt, az eredményeit összevetjük a régiével, majd fokozatosan átirányítjuk rá a forgalmat. Ahol a két rész adatai szinkronban tarthatók, a régire vissza lehet kapcsolni, amíg az új be nem válik.',
    ask: 'Egy kolléga, aki dönteni tud az üzleti szabályokról',
  },
  {
    when: 'Minden szakasz végén',
    title: 'Leállítás és átadás',
    detail:
      'A kiváltott részt leállítjuk, hogy ne kelljen tovább fenntartani, a csapatukat pedig betanítjuk az új rész üzemeltetésére.',
    ask: 'Döntés a folytatásról',
  },
];

// Every fact here is already published on the homepage's case study cards.
const references = [
  {
    title: 'Fizz',
    detail:
      'Az OTP-ökoszisztéma egyik platformján adaptermintával Azure AI Search-re cseréltünk egy lassú külső keresőszolgáltatást, ami évi több százezer dolláros megtakarítást hozott. A CI futásidejét kb. 1 óráról kb. 6 percre csökkentettük, a distributed monolitot pedig független microservice-ekre bontottuk.',
  },
  {
    title: 'Webshippy',
    detail:
      'Egy monolitikus PHP-alkalmazást backend API-ra és moduláris Vue.js-frontendre bontottunk, és teljes körűen konténerizáltunk. A két rész release-ei így kevésbé függnek egymástól.',
  },
  {
    title: 'IDBC',
    detail:
      'Egy skálázható banki platform alaparchitektúráját építettük meg Node.js- és Kafka-alapokon, összetett legacy integrációval és adatmigrációval.',
  },
];

const faq = [
  {
    question: 'Le kell állítani a rendszert az átálláshoz?',
    answer:
      'Fokozatos kiváltásnál többnyire nem, mert a régi és az új rész egy ideig egymás mellett működik. Egyes lépésekhez, például egy adatbázis költöztetéséhez, szükség lehet rövid leállásra. Ezt előre jelezzük, és az időpontját Önökkel egyeztetjük.',
  },
  {
    question:
      'Mi történik, ha nincs dokumentáció, és az eredeti fejlesztők sem érhetők el?',
    answer:
      'A kódból, az adatbázissémákból és az éles működésből a rendszer nagy részét így is fel lehet térképezni. Azt viszont, hogy egy szabályra miért van szükség, gyakran csak azok tudják, akik nap mint nap használják a rendszert, ezért velük is beszélünk.',
  },
  {
    question: 'Mennyi ideig tart?',
    answer:
      'A review két hétig tart, a roadmap pedig az utána következő 90 nap teendőit tartalmazza. A teljes modernizáció hosszára a review előtt nem adunk becslést, mert akkor még nem tudnánk mire alapozni.',
  },
  {
    question: 'Mennyibe kerül?',
    answer:
      'A review nem fix áras, a költségéről az egyeztető hívásban beszélünk. A roadmap minden tételéhez ráfordításbecslést adunk, és leírjuk, milyen feltételezésekre épül. A megvalósításról szakaszonként dönthetnek, nem kell előre elköteleződniük a teljes modernizáció mellett.',
  },
  {
    question: 'A saját csapatunk is elvégezheti a megvalósítást?',
    answer:
      'Igen, a review önálló megbízás, és a roadmapet a saját csapatuk is végrehajthatja. Ha kérik a közreműködésünket, a megvalósításban a review-t végző mérnökök is részt vesznek.',
  },
];

const content = {
  title: 'Legacy rendszerek modernizációja — MONAD SYSTEMS',
  description:
    'Két hét alatt felmérjük, mit érdemes megtartani, kiváltani vagy újraírni a legacy rendszerükben, és igény szerint szakaszokban el is végezzük a modernizációt.',
  service: {
    name: 'Legacy rendszerek modernizációja',
    serviceType: 'Szoftvermodernizáció',
    areaServed: { '@type': 'Country', name: 'Magyarország' },
  },
  cta: 'Egyeztető hívás foglalása',
  hero: {
    eyebrow: 'Legacy modernizáció',
    title: 'Legacy rendszerek fokozatos modernizációja',
    lead: 'Felmérjük, hol lassítja a régi rendszer a fejlesztést, és hol jelent üzleti kockázatot. A korszerűsítést szakaszokra bontjuk, hogy a munkatársaik és az ügyfeleik közben is használhassák a rendszert. Amit érdemes megtartani, azt nem írjuk újra.',
    secondaryCta: 'Milyen lehetőségek vannak?',
  },
  fit: {
    eyebrow: 'Mikor érdemes',
    title: 'Mikor érdemes modernizálni egy legacy rendszert, és mikor nem',
    lead: 'Egy rendszert nem kell lecserélni csak azért, mert régi. Akkor érdemes foglalkozni vele, ha a mostani állapota többletköltséget okoz, vagy kockázatot jelent a cégnek.',
    yesTitle: 'Érdemes, ha',
    yes: worthIt,
    noTitle: 'Nem érdemes, ha',
    no: notWorthIt,
  },
  options: {
    id: 'lehetosegek',
    eyebrow: 'Lehetőségek',
    title: 'Megtartás, fokozatos kiváltás vagy újraírás?',
    lead: 'Nem kell az egész rendszerről egyszerre dönteni. A felmérés alapján minden nagyobb részhez külön javaslatot adunk. Ha egy kész termék jobban megfelelne, vagy a rész el is hagyható, azt is jelezzük.',
    whenLabel: 'Mikor jó választás',
    watchLabel: 'Mire kell figyelni',
    items: options,
  },
  steps: {
    id: 'menet',
    eyebrow: 'Menet',
    title: 'Így zajlik a fokozatos kiváltás',
    lead: 'A szakaszokat úgy tervezzük, hogy mindegyik végére elkészüljön egy élesben használható rész. A folytatásról minden szakasz után Önök döntenek.',
    askLabel: 'Önöktől',
    items: steps,
    note: (
      <>
        A felmérés részleteit az{' '}
        <Link href="/hu/platform-modernization-review">
          architektúrareview oldalán
        </Link>{' '}
        találják. A módszerünket az{' '}
        <Link href="/hu/posts/architecture-review-before-modernization">
          „Architektúrareview a modernizáció előtt”
        </Link>{' '}
        című cikkben írtuk le.
      </>
    ),
  },
  references: {
    eyebrow: 'Referenciák',
    title: 'Rendszerek, amelyeken dolgoztunk',
    items: references,
  },
  faq: {
    eyebrow: 'Kérdések',
    title: 'Amit a kezdés előtt érdemes tudni',
    items: faq,
  },
  final: {
    title: 'Beszéljünk a rendszerükről',
    lead: 'Egy 30 perces hívásban átbeszéljük, mi a gond a mostani rendszerrel, és mit szeretnének elérni. Ha szerintünk nem érdemes hozzányúlni, azt is megmondjuk.',
    reviewCta: 'Az architektúrareview részletei',
  },
};

export default content;

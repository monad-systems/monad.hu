import Link from 'next/link';

import HeroStack from '../../components/HeroStack';
import Layout from '../../components/Layout';
import { SITE_URL, getCanonicalUrl, organizationJsonLd } from '../../lib/site';

const PAGE_PATH = '/legacy-rendszer-modernizacio';
const PAGE_DESCRIPTION =
  'Két hét alatt felmérjük, mit érdemes megtartani, kiváltani vagy újraírni a legacy rendszerükben, és igény szerint szakaszokban el is végezzük a modernizációt.';

/* ── Inline Icons ── */
function CheckIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function ArrowRightIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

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
    title: 'Rendbe tesszük a helyén',
    detail:
      'Teszteket írunk a kritikus folyamatokra, frissítjük a dependency-ket, automatizáljuk a release-t, és a kódon belül szétválasztjuk a modulokat.',
    when: 'Az üzleti logika megfelelő, de minden változtatás lassú vagy kockázatos.',
    watch: 'Ha maga a technológia a korlát, a rendbetétel csak elhalasztja a cserét.',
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
      'Átnézzük a kódot, az infrastruktúrát és az adatbázisokat, és interjút készítünk azokkal, akik ismerik a rendszert. Írásos megállapításokat és rangsorolt, 90 napos roadmapet adunk át, ráfordításbecsléssel.',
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
      'Elkészítjük az új részt, az eredményeit összevetjük a régiével, majd fokozatosan átirányítjuk rá a forgalmat. Ahol az adatok engedik, a régi rész visszakapcsolható marad, amíg az új be nem válik.',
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
      'A felmérés két hétig tart. A roadmap a következő 90 nap teendőit tartalmazza, és az időszak végén ellenőrizni lehet, mi valósult meg belőlük. A teljes modernizáció hosszát a felmérés előtt nem becsüljük meg, mert megalapozatlan szám lenne.',
  },
  {
    question: 'Mennyibe kerül?',
    answer:
      'A review nem fix áras, a költségéről az egyeztető hívásban beszélünk. A roadmap minden tételéhez ráfordításbecslést adunk, és leírjuk, milyen feltételezésekre épül. A megvalósításról szakaszonként dönthetnek, nem kell előre elköteleződniük a teljes modernizáció mellett.',
  },
  {
    question: 'A saját csapatunk is elvégezheti a megvalósítást?',
    answer:
      'Igen, a review önálló megbízás, és a roadmapet a saját csapatuk önállóan is végrehajthatja. Ha kérik a közreműködésünket, a megvalósításban a felmérést végző mérnökök is részt vesznek.',
  },
];

const listStyle = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'grid',
  gap: '0.9rem',
};

const cardTitleStyle = {
  fontSize: '1.1rem',
  fontWeight: 700,
  marginBottom: '0.5rem',
};

const cardTextStyle = {
  color: 'var(--text-body)',
  fontSize: '0.95rem',
  lineHeight: 1.65,
  margin: 0,
};

const cardNoteStyle = {
  margin: 0,
  fontSize: '0.9rem',
  lineHeight: 1.55,
  borderTop: '1px solid hsl(var(--border))',
  paddingTop: '0.75rem',
};

export default function LegacyModernization() {
  const pageUrl = getCanonicalUrl(PAGE_PATH, 'hu');
  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${pageUrl}#service`,
    name: 'Legacy rendszerek modernizációja',
    serviceType: 'Szoftvermodernizáció',
    url: pageUrl,
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: { '@type': 'Country', name: 'Magyarország' },
    description: PAGE_DESCRIPTION,
  };

  return (
    <Layout
      title="Legacy rendszerek modernizációja — MONAD SYSTEMS"
      description={PAGE_DESCRIPTION}
      jsonLd={[organizationJsonLd, serviceJsonLd]}
      hungarianOnly
    >
      {/* ── Hero ── */}
      <section
        className="relative overflow-hidden"
        style={{ paddingTop: '8rem', paddingBottom: '6.5rem' }}
      >
        <HeroStack />
        <div className="site-container relative z-10">
          <div style={{ maxWidth: '760px' }}>
            <div className="section-eyebrow">Legacy modernizáció</div>
            <h1 className="hero-title">
              Legacy rendszerek fokozatos modernizációja
            </h1>
            <p
              className="text-base md:text-xl leading-relaxed mb-8"
              style={{ color: 'var(--text-body)', maxWidth: '60ch' }}
            >
              Felmérjük, hol lassítja a régi rendszer a fejlesztést, és hol
              jelent üzleti kockázatot. A korszerűsítést szakaszokra bontjuk,
              hogy a munkatársaik és az ügyfeleik közben is használhassák a
              rendszert. Amit érdemes megtartani, azt nem írjuk újra.
            </p>
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <Link
                className="btn btn-hero btn-lg group"
                href="/hu/#contact"
                data-umami-event="legacy-modernization-hero-cta"
              >
                Egyeztető hívás foglalása
                <ArrowRightIcon
                  className="btn-icon transition-transform duration-300 group-hover:translate-x-1"
                  style={{ width: 18, height: 18 }}
                />
              </Link>
              <a className="btn btn-outline btn-lg" href="#lehetosegek">
                Milyen lehetőségek vannak?
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── When it is worth it ── */}
      <section
        className="section"
        style={{ background: 'hsl(var(--secondary))' }}
      >
        <div className="site-container">
          <div className="section-header">
            <div className="section-eyebrow">Mikor érdemes</div>
            <h2 className="section-title">
              Mikor érdemes modernizálni egy legacy rendszert, és mikor nem
            </h2>
            <p className="section-lead">
              Egy rendszert nem kell lecserélni csak azért, mert régi. Akkor
              érdemes foglalkozni vele, ha a mostani állapota már pénzbe kerül,
              vagy kockázatot jelent a cégnek.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card" style={{ padding: '1.75rem' }}>
              <h3 style={{ ...cardTitleStyle, marginBottom: '1rem' }}>
                Érdemes, ha
              </h3>
              <ul style={listStyle}>
                {worthIt.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckIcon
                      style={{
                        width: 20,
                        height: 20,
                        flexShrink: 0,
                        marginTop: 3,
                        color: 'hsl(var(--primary))',
                      }}
                    />
                    <span style={{ lineHeight: 1.6 }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card" style={{ padding: '1.75rem' }}>
              <h3 style={{ ...cardTitleStyle, marginBottom: '1rem' }}>
                Nem érdemes, ha
              </h3>
              <ul style={listStyle}>
                {notWorthIt.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      style={{
                        width: 20,
                        flexShrink: 0,
                        color: 'hsl(var(--muted-foreground))',
                        fontWeight: 700,
                        textAlign: 'center',
                      }}
                    >
                      –
                    </span>
                    <span style={{ lineHeight: 1.6 }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Options ── */}
      <section id="lehetosegek" className="section">
        <div className="site-container">
          <div className="section-header">
            <div className="section-eyebrow">Lehetőségek</div>
            <h2 className="section-title">
              Megtartás, fokozatos kiváltás vagy újraírás?
            </h2>
            <p className="section-lead">
              Nem kell az egész rendszerről egyszerre dönteni. A felmérés
              alapján minden nagyobb részhez külön javaslatot adunk. Ha egy
              kész termék jobban megfelelne, vagy a rész el is hagyható, azt is
              jelezzük.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {options.map((option) => (
              <div
                key={option.title}
                className="card hover-lift"
                style={{ padding: '1.75rem' }}
              >
                <div className="card-glow" />
                <h3 style={cardTitleStyle}>{option.title}</h3>
                <p style={{ ...cardTextStyle, marginBottom: '1rem' }}>
                  {option.detail}
                </p>
                <p style={{ ...cardNoteStyle, marginBottom: '0.75rem' }}>
                  <span className="mono-label" style={{ display: 'block' }}>
                    Mikor jó választás
                  </span>
                  {option.when}
                </p>
                <p style={cardNoteStyle}>
                  <span className="mono-label" style={{ display: 'block' }}>
                    Mire kell figyelni
                  </span>
                  {option.watch}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Steps ── */}
      <section
        id="menet"
        className="section"
        style={{ background: 'hsl(var(--secondary))' }}
      >
        <div className="site-container">
          <div className="section-header">
            <div className="section-eyebrow">Menet</div>
            <h2 className="section-title">Így zajlik a fokozatos kiváltás</h2>
            <p className="section-lead">
              A szakaszokat úgy tervezzük, hogy a végükre élesben használható
              rész készüljön el. A folytatásról minden szakasz után Önök
              döntenek.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step) => (
              <div
                key={step.title}
                className="card hover-lift"
                style={{ padding: '1.75rem' }}
              >
                <div className="card-glow" />
                <div
                  className="gradient-text"
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    marginBottom: '0.75rem',
                  }}
                >
                  {step.when}
                </div>
                <h3 style={cardTitleStyle}>{step.title}</h3>
                <p style={{ ...cardTextStyle, marginBottom: '1rem' }}>
                  {step.detail}
                </p>
                <p style={cardNoteStyle}>
                  <span className="mono-label" style={{ display: 'block' }}>
                    Önöktől
                  </span>
                  {step.ask}
                </p>
              </div>
            ))}
          </div>
          <p style={{ margin: '2rem 0 0', lineHeight: 1.6 }}>
            A felmérés részleteit az{' '}
            <Link href="/hu/platform-modernization-review">
              architektúrareview oldalán
            </Link>{' '}
            találják. A módszerünket az{' '}
            <Link href="/hu/posts/architecture-review-before-modernization">
              „Architektúrareview a modernizáció előtt”
            </Link>{' '}
            című cikkben írtuk le.
          </p>
        </div>
      </section>

      {/* ── References ── */}
      <section className="section">
        <div className="site-container">
          <div className="section-header">
            <div className="section-eyebrow">Referenciák</div>
            <h2 className="section-title">Rendszerek, amelyeken dolgoztunk</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {references.map((item) => (
              <div
                key={item.title}
                className="card hover-lift"
                style={{ padding: '1.75rem' }}
              >
                <div className="card-glow" />
                <h3 style={cardTitleStyle}>{item.title}</h3>
                <p style={cardTextStyle}>{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section
        className="section"
        style={{ background: 'hsl(var(--secondary))' }}
      >
        <div className="site-container">
          <div className="section-header">
            <div className="section-eyebrow">Kérdések</div>
            <h2 className="section-title">Amit a kezdés előtt érdemes tudni</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {faq.map((item) => (
              <div
                key={item.question}
                className="card"
                style={{ padding: '1.75rem' }}
              >
                <h3 style={cardTitleStyle}>{item.question}</h3>
                <p style={cardTextStyle}>{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="section">
        <div className="site-container">
          <div className="section-header">
            <h2 className="section-title">Beszéljünk a rendszerükről</h2>
            <p className="section-lead">
              Egy 30 perces hívásban átbeszéljük, mi a gond a mostani
              rendszerrel, és mit szeretnének elérni. Ha szerintünk nem érdemes
              hozzányúlni, azt is megmondjuk.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <Link
              className="btn btn-hero btn-lg"
              href="/hu/#contact"
              data-umami-event="legacy-modernization-final-cta"
            >
              Egyeztető hívás foglalása
            </Link>
            <Link
              className="btn btn-outline btn-lg"
              href="/hu/platform-modernization-review"
            >
              Az architektúrareview részletei
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

// Hungarian only: the page answers Hungarian searches, and the English site
// covers the topic on the architecture review page.
export function getStaticPaths() {
  return {
    paths: [{ params: { locale: 'hu' } }],
    fallback: false,
  };
}

export function getStaticProps() {
  return {
    props: {},
  };
}

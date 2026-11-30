import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';

import AltchaWidget from '../../components/AltchaWidget';
import HeroFabric from '../../components/HeroFabric';
import Layout from '../../components/Layout';
import { LOCALES, useTranslation } from '../../lib/i18n';
import { organizationJsonLd, webSiteJsonLd } from '../../lib/site';

const problems = [
  {
    title: 'Monolith to Modular Architecture',
    description:
      'Your monolith has outgrown your team. Releases are slow, risky, and coupled. You need a pragmatic path to modular or service-oriented architecture — without a full rewrite.',
    tags: ['Decomposition', 'Bounded Contexts', 'Strangler Fig'],
  },
  {
    title: 'Integration Complexity',
    description:
      'Systems are connected with brittle point-to-point integrations, ad hoc message formats, and no clear ownership. Failures cascade and debugging crosses team boundaries.',
    tags: ['Event-Driven', 'Kafka', 'Async Messaging'],
  },
  {
    title: 'Inconsistent APIs & Poor Contracts',
    description:
      'Every service defines its own conventions. Clients guess at payload shapes. Validation is duplicated. Breaking changes ship unnoticed.',
    tags: ['OpenAPI', 'AsyncAPI', 'Spec-First', 'JSON Schema'],
  },
  {
    title: 'Platform Friction Slowing Delivery',
    description:
      'Developers wait on infrastructure, fight unreliable CI pipelines, and work around missing tooling. The platform is a bottleneck instead of an accelerator.',
    tags: ['Custom Software Engineering', 'CI/CD', 'Developer Experience'],
  },
  {
    title: 'Weak Observability & Operational Blind Spots',
    description:
      'Production issues surface through user complaints. Distributed traces are absent or incomplete. There is no structured approach to SLOs, alerting, or incident response.',
    tags: ['OpenTelemetry', 'Grafana', 'Prometheus', 'SLOs'],
  },
  {
    title: 'Rising Cloud Cost & Architecture Inefficiency',
    description:
      'Infrastructure spend keeps climbing without a clear link to workload or value. Over-provisioned clusters, redundant services, and unoptimized data paths drive waste.',
    tags: ['Cost Optimization', 'Right-Sizing', 'Architecture Review'],
  },
  {
    title: 'AI Pilots That Never Reach Production',
    description:
      'The demo impressed everyone, then the pilot stalled. It is not connected to your real data or systems, nobody owns it, and no one can say when an answer is good enough to act on.',
    tags: ['LLM Integration', 'Evaluation', 'Data Contracts'],
  },
  {
    title: 'AI Spend Without a Measurable Return',
    description:
      'You pay per seat or per token, and the bill is easy to read. What it bought is not: no process has a recorded baseline, and nobody tracks the cost of a completed task or the hours it saves.',
    tags: ['Cost per Outcome', 'Usage Telemetry', 'ROI Baseline'],
  },
];

const engagements = [
  {
    step: '01',
    title: 'Software Architecture Review',
    what: 'A focused assessment of your current system architecture, integration patterns, delivery pipeline, and operational posture.',
    when: 'You suspect architectural debt is slowing you down but need an independent, senior perspective to confirm priorities and risks.',
    outcome:
      'A written findings report with a prioritized, actionable roadmap — not a slide deck, but concrete next steps your team can execute.',
  },
  {
    step: '02',
    title: 'Fractional Architecture Leadership',
    what: 'Ongoing senior architecture guidance embedded in your team — part-time, on a retained basis. Design reviews, decision records, and hands-on pairing.',
    when: 'You need principal-level architecture input but cannot justify or find a full-time hire. Your team is strong but needs structured technical direction.',
    outcome:
      'Sustained architecture coherence, fewer rework cycles, and a team that levels up through working alongside a senior practitioner.',
  },
  {
    step: '03',
    title: 'Delivery Engagement',
    what: 'Hands-on implementation by senior engineers who deliver production-ready code, infrastructure, and observability — not just plans.',
    when: 'You have a clear modernization scope and need experienced builders who can own delivery end-to-end or work as a tight extension of your team.',
    outcome:
      'Working, deployed software with clean contracts, tested boundaries, observability in place, and knowledge transferred to your team.',
  },
  {
    step: '04',
    title: 'Embedded AI Delivery',
    what: 'A senior engineer works inside your team for a fixed period, picks one or two processes where AI pays for itself, and builds them on your systems and data — with contracts, evaluation, and observability, like any other production service.',
    when: 'You already pay for AI tools, or a pilot looked convincing in a demo, but it is not part of daily work and nobody can show what it returns.',
    outcome:
      'Processes running in production with a recorded baseline and a measured cost per outcome, and people on your team who can run and extend them after we leave.',
  },
];

const differentiators = [
  {
    title: 'Senior Hands-On Work',
    description:
      'No bench rotation, no junior staffing. The people who assess your system are the same people who implement the changes.',
  },
  {
    title: 'Architecture + Delivery',
    description:
      'We do not just draw diagrams. We design systems and then build them — with production-grade testing, observability, and deployment.',
  },
  {
    title: 'Pragmatic Modernization',
    description:
      'We do not push rewrites for their own sake. Every recommendation is grounded in your real constraints, timelines, and team capabilities.',
  },
  {
    title: 'API & Spec-First Discipline',
    description:
      'Contracts are defined before code. OpenAPI, AsyncAPI, and JSON Schema govern boundaries — enabling generated clients, validation, and reliable integration.',
  },
  {
    title: 'Observability & Production-Readiness',
    description:
      'Every engagement ships with structured logging, distributed tracing, metrics, and alerting. Not as an afterthought — as a delivery standard.',
  },
  {
    title: 'Full-Stack Platform Depth',
    description:
      'Backend, frontend, infrastructure, CI/CD, data pipelines, event-driven integration. One team, coherent architecture, no handoff gaps.',
  },
];

const caseStudies = [
  {
    title: 'Fizz',
    category: 'Custom Software Engineering',
    description:
      'Modernized search for an OTP ecosystem platform — replacing a slow third-party provider with Azure AI Search via an adapter pattern, delivering annual savings in the hundreds of thousands of USD and dramatically faster search synchronization. Cut CI time from roughly an hour to about six minutes. Introduced spec-first API delivery, automated quality gates, and production-grade observability across a distributed monolith — then decomposed it into properly decoupled microservices with clear service boundaries, stabilizing reliability and strengthening security posture.',
    tags: [
      'API Design-First',
      'Quality Gates',
      'Observability',
      'Cost Optimization',
    ],
    highlight: true,
  },
  {
    title: 'IdomSoft',
    category: 'Cloud Architecture',
    description:
      'Provided senior architecture consulting for a government technology organization, advising on public cloud infrastructure design, operational practices, and platform evolution strategy.',
    tags: ['Cloud Architecture', 'Consulting'],
    highlight: true,
  },
  {
    title: 'Netrisk',
    category: 'Cloud Architecture',
    description:
      'Architected a high-throughput insurance purchase platform on Node.js microservices with Kafka-based event-driven messaging. Introduced resilience patterns and end-to-end distributed tracing — improving system reliability and giving operations real-time visibility into production behavior.',
    tags: ['Node.js', 'Kafka', 'Event-Driven', 'Microservices'],
  },
  {
    title: 'IDBC',
    category: 'Banking Infrastructure',
    description:
      'Built the foundational architecture for a scalable banking platform using Node.js and Kafka-based event-driven messaging. Delivered complex legacy system integrations and data migration — unifying fragmented data sources into a single, extensible platform designed for regulated financial operations.',
    tags: ['Node.js', 'Kafka', 'Event-Driven', 'Data Migration'],
  },
  {
    title: 'Webshippy',
    category: 'Backend Decomposition',
    description:
      'Decomposed a monolithic PHP application into a clean backend API and a modular Vue.js frontend. Containerized the full stack with Docker — enabling independent deployments, clearer service boundaries, and reduced delivery friction while establishing the foundation for further service-oriented evolution.',
    tags: ['Vue.js', 'PHP', 'Docker', 'API Design', 'Microservices'],
  },
];

const techStack = {
  languages: [
    'JavaScript',
    'TypeScript',
    'Node.js',
    'Fastify',
    'NoSQL',
    'SQL',
    'React.js',
    'Vue.js',
    'HTML',
    'CSS',
  ],
  infrastructure: ['Kubernetes', 'Docker', 'Terraform', 'CI/CD', 'Keycloak'],
  data: ['PostgreSQL', 'MongoDB', 'Redis', 'Kafka', 'RabbitMQ'],
  observability: ['OpenTelemetry', 'Prometheus', 'Grafana Stack', 'ELK Stack'],
};

const expertise = [
  {
    code: 'LM',
    title: 'Legacy Modernization',
    description:
      'Incremental migration from monoliths to modular, service-oriented systems',
  },
  {
    code: 'EA',
    title: 'Event-Driven Architecture',
    description: 'Scalable, loosely coupled systems with async messaging',
  },
  {
    code: 'SF',
    title: 'API & Spec-First Delivery',
    description:
      'Contract-driven development with OpenAPI, AsyncAPI, and JSON Schema',
  },
  {
    code: 'OB',
    title: 'Observability & Production-Readiness',
    description: 'Structured tracing, metrics, alerting, and SLOs from day one',
  },
  {
    code: 'CO',
    title: 'Cloud Cost Optimization',
    description:
      'Right-sizing infrastructure and eliminating architecture-level waste',
  },
  {
    code: 'CS',
    title: 'Custom Software Engineering',
    description:
      'Internal platforms, CI/CD, and developer tooling that accelerate delivery',
  },
];

const partners = [
  { name: 'OTP Ecosystem', logo: '/fizz.svg', tone: 'light' },
  { name: 'IdomSoft', logo: '/idomsoft.svg', tone: 'mono' },
  { name: 'Netrisk', logo: '/netrisk.svg', tone: 'light' },
  { name: 'IDBC', logo: '/idbc.svg', tone: 'light' },
  { name: 'Webshippy', logo: '/webshippy-dark.svg', tone: 'mono' },
];

const CheckIcon = () => (
  <svg
    className="value-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

const IconArrowRight = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14" />
    <path d="M13 6l6 6-6 6" />
  </svg>
);

export default function Home() {
  const router = useRouter();
  const { locale } = useTranslation();

  useEffect(() => {
    if (!router.isReady || locale !== 'en') return;
    const nextPath = router.asPath.replace(/^\/en(?=\/|$)/, '') || '/';
    if (nextPath !== router.asPath) {
      router.replace(nextPath);
    }
  }, [locale, router]);

  const isHu = locale === 'hu';
  const copy = isHu
    ? {
        // English falls back to Layout's default title and description.
        pageTitle:
          'MONAD SYSTEMS — Senior szoftvertanácsadás és egyedi szoftverfejlesztés',
        pageDescription:
          'Gyakorlati senior szoftvertanácsadás: egyedi szoftverfejlesztés, API-first megvalósítás, event-driven architektúra és production-ready observability.',
        heroBadge: 'Egyedi szoftverfejlesztés · Spec-first · Production-grade',
        heroLine1: 'Növekedésre tervezve.',
        heroLine2: 'Nagyvállalatok bizalmával.',
        heroIntro:
          'Elosztott rendszereket tervezünk, monolitokat bontunk microservice-ekre, és olyan belső platformokat építünk, amelyek felgyorsítják a fejlesztést. API-first tervezés, teljes observability, production-grade megoldások az első naptól.',
        heroPrimaryCta: 'Architektúrareview kérése',
        heroSecondaryCta: 'Referenciáink',
        statYears: 'Év tapasztalat',
        statProjects: 'Átadott projekt',
        statSavings: 'Éves ügyfélmegtakarítás',
        bestFitEyebrow: 'Kiknek szólunk',
        bestFitTitlePrefix: 'Összetett rendszerekkel',
        bestFitTitleAccent: 'dolgozó csapatoknak.',
        bestFitItems: [
          'Termékcégeknek, amelyek kinőtték a korai architektúrájukat',
          'Nagyvállalatoknak, amelyek monolitikus vagy széttöredezett rendszereiket modernizálják',
          'Fejlesztőcsapatoknak, amelyek gyorsabb delivery-t, nagyobb megbízhatóságot és jobb developer experience-t szeretnének',
          'Szervezeteknek, amelyeknek senior architektúra és kivitelezés egyaránt kell',
        ],
        problemsEyebrow: 'Tipikus problémák, amelyeket megoldunk',
        problemsTitlePrefix: 'Azt javítjuk, ami',
        problemsTitleAccent: 'lassítja a fejlesztést.',
        problemsLead:
          'Ezeket a visszatérő mintákat látjuk fejlesztő- és termékcsapatoknál. Ha valamelyik ismerős, tudunk segíteni.',
        engageEyebrow: 'Együttműködési formák',
        whyEyebrow: 'Miért a MONAD',
        midCtaSecondary: 'Így dolgozunk együtt',
        caseStudiesEyebrow: 'Referenciák',
        contactEyebrow: 'Kapcsolat',
      }
    : {
        heroBadge:
          'Custom Software Engineering · Spec-First · Production-Grade',
        heroLine1: 'Built for Scale.',
        heroLine2: 'Trusted by Enterprise.',
        heroIntro:
          'We architect distributed systems, migrate monoliths to microservices, and build internal platforms that accelerate delivery. API-first design. Full observability. Production-grade from day one.',
        heroPrimaryCta: 'Book a Software Architecture Review',
        heroSecondaryCta: 'View Our Work',
        statYears: 'Years Experience',
        statProjects: 'Projects Delivered',
        statSavings: 'Annual Client Savings',
        bestFitEyebrow: 'Best Fit For',
        bestFitTitlePrefix: 'Built for Teams With',
        bestFitTitleAccent: 'Complex Systems.',
        bestFitItems: [
          'Product companies scaling beyond early-stage architecture',
          'Enterprises modernizing monoliths or fragmented systems',
          'Engineering teams improving delivery speed, reliability, and developer experience',
          'Organizations needing senior hands-on architecture plus implementation',
        ],
        problemsEyebrow: 'Selected Problems We Solve',
        problemsTitlePrefix: 'We Fix What Slows',
        problemsTitleAccent: 'Engineering Down.',
        problemsLead:
          'These are the recurring patterns we see in engineering and product organizations. If any of these sound familiar, we can help.',
        engageEyebrow: 'How We Engage',
        whyEyebrow: 'Why Us',
        midCtaSecondary: 'See How We Engage',
        caseStudiesEyebrow: 'Case Studies',
        contactEyebrow: 'Get in Touch',
      };
  const homeContent = isHu
    ? {
        problems: [
          {
            title: 'Monolitból moduláris architektúra',
            description:
              'A monolit kinőtte a csapatot: a release-ek lassúak, kockázatosak és egymáshoz kötöttek. Teljes újraírás nélkül mutatunk gyakorlati utat a moduláris, service-orientált működés felé.',
            tags: ['Decomposition', 'Bounded Context', 'Strangler Fig'],
          },
          {
            title: 'Átláthatatlan integrációk',
            description:
              'A rendszereket törékeny pont-pont kapcsolatok és eseti üzenetformátumok kötik össze, egyértelmű gazda nélkül. A hibák továbbgyűrűznek, a hibakeresés több csapatot érint.',
            tags: ['Event-Driven', 'Kafka', 'Async Messaging'],
          },
          {
            title: 'Következetlen API-k, gyenge contractok',
            description:
              'Minden szolgáltatás a saját konvencióit követi. A kliensek találgatják az adatszerkezetet, a validáció ismétlődik, a visszafelé nem kompatibilis változások észrevétlenül élesednek.',
            tags: ['OpenAPI', 'AsyncAPI', 'Spec-First', 'JSON Schema'],
          },
          {
            title: 'A fejlesztői környezet lassítja a munkát',
            description:
              'A fejlesztők infrastruktúrára várnak, megbízhatatlan CI-pipeline-okkal küzdenek, és kerülőutakkal pótolják a hiányzó eszközöket. A platform gyorsítás helyett szűk keresztmetszet.',
            tags: [
              'Egyedi szoftverfejlesztés',
              'CI/CD',
              'Developer Experience',
            ],
          },
          {
            title: 'Gyenge observability, vakfoltok',
            description:
              'Az éles hibákról a felhasználói panaszokból értesülnek. A distributed tracing hiányos vagy nincs, és nincs kialakult SLO-, alerting- és incident response-gyakorlat.',
            tags: ['OpenTelemetry', 'Grafana', 'Prometheus', 'SLO-k'],
          },
          {
            title: 'Növekvő cloudköltség, architekturális pazarlás',
            description:
              'Az infrastruktúra költsége nő, de nem látszik, mit kapnak érte. Túlméretezett klaszterek, párhuzamos szolgáltatások és optimalizálatlan adatutak viszik el a keretet.',
            tags: [
              'Költségoptimalizálás',
              'Right-Sizing',
              'Architektúrareview',
            ],
          },
          {
            title: 'Az AI-pilot nem jut el az éles üzemig',
            description:
              'A demó mindenkit meggyőzött, aztán a pilot elakadt. Nincs összekötve a valós adatokkal és rendszerekkel, nincs gazdája, és senki sem tudja megmondani, mikor elég jó a válasz ahhoz, hogy döntést alapozzanak rá.',
            tags: ['LLM-integráció', 'Kiértékelés', 'Data Contract'],
          },
          {
            title: 'Fizetnek az AI-ért, de nem látszik, mit hoz',
            description:
              'Felhasználónként vagy tokenenként fizetnek, a számla könnyen olvasható. Az viszont nem, hogy mit kaptak érte: egyik folyamatnál sincs rögzítve a kiindulási állapot, és senki sem követi, mennyibe kerül egy elvégzett feladat, vagy hány munkaórát takarít meg.',
            tags: ['Feladatonkénti költség', 'Telemetria', 'Megtérülésmérés'],
          },
        ],
        engagements: [
          {
            step: '01',
            title: 'Architektúrareview',
            what: 'Célzott felmérés a jelenlegi architektúráról, az integrációkról, a delivery pipeline-ról és az üzemeltetés állapotáról.',
            when: 'Úgy érzik, hogy az architekturális adósság lassítja Önöket, de független, senior nézőpont kell a prioritások és a kockázatok tisztázásához.',
            outcome:
              'Írásos megállapítások és rangsorolt, végrehajtható roadmap konkrét lépésekkel.',
          },
          {
            step: '02',
            title: 'Részmunkaidős architektúravezetés',
            what: 'Folyamatos senior architekturális támogatás, a csapatukba beépülve, részmunkaidős, havidíjas formában.',
            when: 'Vezetőarchitekt-szintű iránymutatásra van szükség, de főállású felvétel nem reális, vagy nem oldható meg időben.',
            outcome:
              'Következetesebb architekturális döntések, kevesebb újramunka és gyorsabban fejlődő belső csapat.',
          },
          {
            step: '03',
            title: 'Fejlesztési együttműködés',
            what: 'Gyakorlati megvalósítás senior mérnökökkel: production-ready kód, infrastruktúra és observability.',
            when: 'A modernizációs feladat egyértelműen körülhatárolt, és olyan tapasztalt csapat kell, amely elejétől végéig felelősséget vállal a delivery-ért.',
            outcome:
              'Élesben futó rendszer tiszta contractokkal, tesztelt határokkal, beépített observability-vel és átadott tudással.',
          },
          {
            step: '04',
            title: 'Beágyazott AI-fejlesztés',
            what: 'Egy senior mérnök meghatározott ideig a csapatukban dolgozik. Kiválaszt egy-két folyamatot, ahol az AI megtérül, és az Önök rendszereire és adataira építve valósítja meg őket contractokkal, kiértékeléssel és observability-vel, ugyanúgy, mint bármely más éles szolgáltatást.',
            when: 'Már fizetnek AI-eszközökért, vagy van pilotjuk, amely a demón meggyőzően működött, de a napi munkának nem része, és senki sem tudja megmutatni, mit hoz.',
            outcome:
              'Élesben futó folyamatok rögzített kiindulási állapottal és mért feladatonkénti költséggel, valamint saját munkatársak, akik a távozásunk után is működtetik és bővítik őket.',
          },
        ],
        differentiators: [
          {
            title: 'Valóban gyakorlati senior kivitelezés',
            description:
              'Nincs cserélődő csapat, nincsenek junior mérnökök. Aki felméri a rendszert, az dolgozik a megvalósításon is.',
          },
          {
            title: 'Architektúra és megvalósítás egy kézben',
            description:
              'Nem csak diagramokat rajzolunk: megtervezzük és élesbe is visszük a rendszert.',
          },
          {
            title: 'Pragmatikus modernizáció',
            description:
              'Nem erőltetünk újraírást. A javaslatainkat az Önök valós korlátaihoz, ütemezéséhez és csapatához igazítjuk.',
          },
          {
            title: 'Spec-first fegyelem',
            description:
              'Előbb a contract, aztán a kód. Az OpenAPI, az AsyncAPI és a JSON Schema megbízható határokat ad.',
          },
          {
            title: 'Observability és üzembiztosság',
            description:
              'Minden munkánkban alap a strukturált logging, a tracing, a metrikák és az alerting.',
          },
          {
            title: 'A teljes platform egy kézben',
            description:
              'Backend, frontend, infrastruktúra, CI/CD, data flow-k és event-driven integráció.',
          },
        ],
        caseStudies: [
          {
            title: 'Fizz',
            category: 'Egyedi szoftverfejlesztés',
            description:
              'Modernizáltuk az OTP-ökoszisztéma egyik platformjának keresését: a lassú külső szolgáltatót adaptermintával Azure AI Search-re cseréltük, ami évi több százezer dolláros megtakarítást és jóval gyorsabb keresési szinkronizációt hozott. A CI-futásidejét kb. egy óráról kb. hat percre csökkentettük. Bevezettük a spec-first API-fejlesztést, az automatizált quality gate-eket és a production-grade observability-t, majd a distributed monolitot valóban független, lazán csatolt microservice-ekre bontottuk, tiszta service boundary-kkel.',
            tags: [
              'API Design-First',
              'Quality Gates',
              'Observability',
              'Költségoptimalizálás',
            ],
            highlight: true,
          },
          {
            title: 'IdomSoft',
            category: 'Cloudarchitektúra',
            description:
              'Senior architekturális tanácsadást nyújtottunk egy állami technológiai szervezetnek cloudinfrastruktúra, üzemeltetés és platformstratégia területén.',
            tags: ['Cloudarchitektúra', 'Tanácsadás'],
            highlight: true,
          },
          {
            title: 'Netrisk',
            category: 'Cloudarchitektúra',
            description:
              'Nagy terhelésű biztosításkötési platformot terveztünk Node.js-microservice-ekkel és Kafka-alapú event-driven kommunikációval, jobb megbízhatósággal és nyomon követhetőséggel.',
            tags: ['Node.js', 'Kafka', 'Event-Driven', 'Microservices'],
          },
          {
            title: 'IDBC',
            category: 'Banki infrastruktúra',
            description:
              'Egy skálázható banki platform alaparchitektúráját építettük meg Node.js- és Kafka-alapokon, összetett legacy integrációval és adatmigrációval.',
            tags: ['Node.js', 'Kafka', 'Event-Driven', 'Adatmigráció'],
          },
          {
            title: 'Webshippy',
            category: 'Backendszétbontás',
            description:
              'Egy monolitikus PHP-alkalmazást tiszta backend API-ra és moduláris Vue.js-frontendre bontottunk. A Docker-alapú, teljes körű konténerizálással egymástól függetlenebb release-ciklusokat tettünk lehetővé.',
            tags: ['Vue.js', 'PHP', 'Docker', 'API-tervezés', 'Microservices'],
          },
        ],
        expertise: [
          {
            code: 'LM',
            title: 'Legacy modernizáció',
            description:
              'Fokozatos migráció monolitból moduláris, service-orientált rendszerekre',
          },
          {
            code: 'EA',
            title: 'Event-driven architektúra',
            description:
              'Skálázható, lazán csatolt rendszerek aszinkron üzenetkezeléssel',
          },
          {
            code: 'SF',
            title: 'API-first, spec-first fejlesztés',
            description:
              'Contract-driven fejlesztés OpenAPI-, AsyncAPI- és JSON Schema-alapon',
          },
          {
            code: 'OB',
            title: 'Observability és üzembiztosság',
            description:
              'Strukturált tracing, metrikák, alerting és SLO-k az első naptól',
          },
          {
            code: 'CO',
            title: 'Cloudköltség-optimalizálás',
            description:
              'Az infrastruktúra right-sizingja és az architekturális pazarlás megszüntetése',
          },
          {
            code: 'CS',
            title: 'Egyedi szoftverfejlesztés',
            description:
              'Belső platformok, CI/CD és fejlesztői eszközök, amelyek gyorsítják a delivery-t',
          },
        ],
        engageTitlePrefix: 'Négy módon',
        engageTitleAccent: 'dolgozhatunk együtt.',
        engageLead:
          'Minden együttműködés az architektúra és a korlátok megértésével kezdődik. A részvételünk mértékét a valós igényhez igazítjuk.',
        engageWhat: 'Mi ez',
        engageWhen: 'Mikor segít',
        engageOutcome: 'Az eredmény',
        whyTitlePrefix: 'Nem ügynökség,',
        whyTitleAccent: 'hanem senior partner.',
        whyLead:
          'Kis, senior tanácsadócég vagyunk. Nincs account manager, nincs rotáció, nincsenek juniorok, akik az Önök projektjén tanulnak. A felméréstől az éles üzemig ugyanazok a szakemberek dolgoznak.',
        midCtaTitlePrefix: 'Készen állnak',
        midCtaTitleAccent: 'a modernizációra?',
        midCtaLead:
          'Kezdjük célzott architektúrareview-val. Megkeressük a legnagyobb hatású szűk keresztmetszeteket, és konkrét roadmapet adunk.',
        midCtaPrimary: 'Architektúrareview kérése',
        caseStudiesTitlePrefix: 'Valós problémák,',
        caseStudiesTitleAccent: 'működő megoldások.',
        caseStudiesLead:
          'Kiválasztott projektek, ahol mérhetően csökkentettük a költségeket, javítottuk a megbízhatóságot, és tisztább architektúrát építettünk, nem csak tanácsot adtunk.',
        aboutEyebrow: 'Rólunk',
        aboutTitlePrefix: 'Senior tanácsadás,',
        aboutTitleAccent: 'gyakorlati megvalósítás.',
        aboutLead1:
          'A MONAD alapítói vezetésű szoftvertanácsadó cég, több mint 20 év gyakorlati mérnöki tapasztalattal összetett, kritikus rendszerekben: banki infrastruktúrában, biztosítási platformokon, állami cloudrendszerekben és gyorsan növekvő termékcégeknél.',
        aboutLead2:
          'Beépülő senior mérnökként és architektként dolgozunk, nem külső tanácsadóként, aki egy prezentációval távozik. Aki felméri a rendszert, ugyanő írja a kódot, építi az infrastruktúrát, és állítja be az observability-t. Minden együttműködés működő szoftverrel és átadott tudással zárul.',
        aboutValues: [
          {
            title: 'Spec-first fejlesztés',
            description:
              'Előbb a contract, aztán a kód. Az OpenAPI, az AsyncAPI és a JSON Schema határozza meg a rendszerhatárokat.',
          },
          {
            title: 'Production-grade standardok',
            description:
              'Az observability, a quality gate-ek és az automatizált tesztek alapkövetelmények, nem opcionális extrák.',
          },
          {
            title: 'Pragmatizmus dogmák helyett',
            description:
              'Ahol a bevált technológia működik, ott azt választjuk, ahol a modern eszköz számít, ott azt. Divatból nem tervezünk architektúrát.',
          },
          {
            title: 'Átlátható együttműködés',
            description:
              'Őszinte becslések, folyamatos kommunikáció, meglepetések nélkül. A kockázatokat korán jelezzük, és közösen korrigálunk.',
          },
        ],
        principlesTitle: 'Alapelveink',
        principles: [
          'Spec-First',
          'Cloud-Native',
          'Fokozatos modernizáció',
          'Security by Default',
          'Teljes observability',
          'Egyedi szoftverfejlesztés',
        ],
        techTitle: 'Technológiák',
        techLangLabel: 'Nyelvek és keretrendszerek',
        techInfraLabel: 'Infrastruktúra',
        techDataLabel: 'Adat és üzenetkezelés',
        techObsLabel: 'Observability',
        yearsLabel: 'Év tapasztalat',
        projectsLabel: 'Átadott projekt',
        expertiseTitle: 'Kulcsterületek',
        partnersEyebrow: 'Akik már bíztak bennünk',
        partnersTitle: 'Cégek, amelyeknek dolgoztunk',
        trustLabels: [
          'Magyar tulajdonú, EU-s tanácsadó cég',
          'Távoli és helyszíni együttműködés',
          'Magyar és angol nyelvű munka',
          'Rövid felméréstől hosszú távú partnerségig',
          'Nagyvállalati, összetett rendszerekben szerzett tapasztalat',
        ],
        contactTitlePrefix: 'Beszéljünk',
        contactTitleAccent: 'a szoftveres kihívásaikról.',
        contactLead:
          'Akár architektúrareview-ra, modernizációs roadmapre, gyakorlati fejlesztési támogatásra vagy helyszíni automatizálásra van szükségük, együtt megtaláljuk a megfelelő formát.',
        phoneLabel: 'Telefon',
        locationLabel: 'Iroda',
        locationValue: 'Gödöllő, Dózsa György út 28/A',
        nameLabel: 'Név',
        namePlaceholder: 'Az Ön neve',
        emailLabel: 'E-mail',
        emailPlaceholder: 'nev@ceg.hu',
        companyLabel: 'Cég',
        companyPlaceholder: 'A cég neve',
        messageLabel: 'Üzenet',
        messagePlaceholder:
          'Írja le röviden, miben segíthetünk: architektúrareview, modernizációs roadmap, fejlesztési támogatás vagy helyszíni automatizálás...',
        sendingText: 'Küldés...',
        sendButton: 'Üzenet küldése',
        contactUnavailableButton: 'Az űrlap nem elérhető',
        contactUnavailableStatus:
          'A kapcsolatfelvételi űrlap jelenleg nem elérhető. Kérjük, írjon az office@monad.hu címre.',
        contactUnavailableInline:
          'A kapcsolatfelvételi űrlap átmenetileg nem elérhető. Kérjük, írjon az office@monad.hu címre.',
        contactFailed: 'A küldés nem sikerült. Kérjük, próbálja újra később.',
        contactSent: 'Köszönjük! Üzenetét elküldtük.',
        contactBotCheckFailed:
          'A spamellenőrzés nem sikerült. Kérjük, próbálja újra.',
        altchaNote:
          'Spamvédelem: az ALTCHA rövid számítást végez a böngészőjében. Nincs süti, nincs követés, nincs harmadik fél.',
        privacyNote: 'Adatait csak a válaszadáshoz használjuk. Részletek:',
        privacyLink: 'adatkezelési tájékoztató',
      }
    : {
        problems,
        engagements,
        differentiators,
        caseStudies,
        expertise,
        engageTitlePrefix: 'Four Ways to',
        engageTitleAccent: 'Work With Us.',
        engageLead:
          'Every engagement starts with understanding your architecture and constraints. We scale involvement to match what you actually need.',
        engageWhat: 'What it is',
        engageWhen: 'When it helps',
        engageOutcome: 'What you get',
        whyTitlePrefix: 'Not an Agency.',
        whyTitleAccent: 'A Senior Partner.',
        whyLead:
          'We are a small, senior consultancy. No account managers, no rotating bench, no juniors learning on your project. Every engagement is delivered by the same senior practitioners from assessment through to production — no handoffs, no surprises.',
        midCtaTitlePrefix: 'Ready to Modernize',
        midCtaTitleAccent: 'Your Software Delivery?',
        midCtaLead:
          'Start with a focused architecture review. We will identify your highest-impact bottlenecks and give you a concrete roadmap.',
        midCtaPrimary: 'Book a Software Architecture Review',
        caseStudiesTitlePrefix: 'Real Problems,',
        caseStudiesTitleAccent: 'Real Solutions.',
        caseStudiesLead:
          'Selected engagements where we helped teams reduce infrastructure costs, improve system reliability, and establish cleaner architecture — with hands-on delivery, not just advice.',
        aboutEyebrow: 'About Us',
        aboutTitlePrefix: 'Senior Consultancy,',
        aboutTitleAccent: 'Hands-On Delivery.',
        aboutLead1:
          'MONAD is a founder-led software consultancy with over 20 years of hands-on engineering experience across complex, high-stakes systems — from banking infrastructure and insurance platforms to government cloud and high-growth product companies.',
        aboutLead2:
          'We work as embedded senior engineers and architects, not as external advisors who leave you with a slide deck. The people who assess your architecture are the same people who write the code, deploy the infrastructure, and set up the observability. Every engagement ends with working software and transferred knowledge.',
        aboutValues: [
          {
            title: 'Spec-First Engineering',
            description:
              'Contracts before code. OpenAPI, AsyncAPI, and JSON Schema govern all system boundaries.',
          },
          {
            title: 'Production-Grade Standards',
            description:
              'Observability, quality gates, and automated testing are delivery requirements — not optional extras.',
          },
          {
            title: 'Pragmatic Over Dogmatic',
            description:
              'We choose boring technology where it works and modern tooling where it matters. No hype-driven architecture.',
          },
          {
            title: 'Transparent Partnership',
            description:
              'Honest estimates, continuous communication, and no surprises. We flag risks early and adjust course together.',
          },
        ],
        principlesTitle: 'Our Principles',
        principles: [
          'Spec-First',
          'Cloud-Native',
          'Incremental Modernization',
          'Security by Default',
          'Full Observability',
          'Custom Software Engineering',
        ],
        techTitle: 'Technology Stack',
        techLangLabel: 'Languages & Frameworks',
        techInfraLabel: 'Infrastructure',
        techDataLabel: 'Data & Messaging',
        techObsLabel: 'Observability',
        yearsLabel: 'Years Experience',
        projectsLabel: 'Projects Delivered',
        expertiseTitle: 'Core Expertise',
        partnersEyebrow: 'Trusted By',
        partnersTitle: 'Companies we have delivered for',
        trustLabels: [
          'EU-Based Consultancy',
          'Remote-First Collaboration',
          'English-Speaking Delivery',
          'Short Assessments to Long Partnerships',
          'Enterprise & Complex-System Experience',
        ],
        contactTitlePrefix: "Let's Discuss Your",
        contactTitleAccent: 'Software Engineering Challenges.',
        contactLead:
          'Whether you need an architecture review, a modernization roadmap, or hands-on senior engineering — reach out and we will figure out the right engagement together.',
        phoneLabel: 'Phone',
        locationLabel: 'Location',
        locationValue: 'Gödöllő, Hungary (EU)',
        nameLabel: 'Name',
        namePlaceholder: 'Your name',
        emailLabel: 'Email',
        emailPlaceholder: 'your@email.com',
        companyLabel: 'Company',
        companyPlaceholder: 'Your company',
        messageLabel: 'Message',
        messagePlaceholder:
          'Tell us about your software engineering challenges — architecture review, modernization roadmap, or delivery support...',
        sendingText: 'Sending...',
        sendButton: 'Send Message',
        contactUnavailableButton: 'Contact Unavailable',
        contactUnavailableStatus:
          'Contact form is currently unavailable. Please email office@monad.hu.',
        contactUnavailableInline:
          'Contact form is temporarily unavailable. Please email office@monad.hu.',
        contactFailed: 'Failed to send. Please try again later.',
        contactSent: 'Thanks! Your message has been sent.',
        contactBotCheckFailed: 'The spam check failed. Please try again.',
        altchaNote:
          'Spam protection: ALTCHA solves a short computation in your browser. No cookies, no tracking, no third parties.',
        privacyNote: 'We use your details only to answer you. Details:',
        privacyLink: 'privacy notice',
      };
  const contactText = homeContent;
  const [contactStatus, setContactStatus] = useState('');
  // 'error' | 'success' | '': the status line shows a mark and a colour for the first two
  const [contactStatusKind, setContactStatusKind] = useState('');
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const contactApiUrl = process.env.NEXT_PUBLIC_CONTACT_API_URL;
  const isContactFormConfigured = Boolean(contactApiUrl);
  const altchaRef = useRef(null);

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;

    if (isSubmittingContact) return;

    if (!isContactFormConfigured) {
      setContactStatus(contactText.contactUnavailableInline);
      setContactStatusKind('error');
      return;
    }

    setIsSubmittingContact(true);
    setContactStatus(contactText.sendingText);
    setContactStatusKind('');

    try {
      const formData = new FormData(form);
      const altcha = await altchaRef.current?.ensurePayload(form);
      if (!altcha) {
        setContactStatus(contactText.contactBotCheckFailed);
        setContactStatusKind('error');
        return;
      }

      const res = await fetch(`${contactApiUrl}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(formData.get('name') ?? '').trim(),
          email: String(formData.get('email') ?? '').trim(),
          company: String(formData.get('company') ?? '').trim(),
          message: String(formData.get('message') ?? '').trim(),
          website: String(formData.get('website') ?? ''),
          locale,
          altcha,
        }),
      });

      if (res.ok) {
        setContactStatus(contactText.contactSent);
        setContactStatusKind('success');
        form.reset();
        window.umami?.track('contact-form-sent');
        return;
      }

      setContactStatus(
        res.status === 403
          ? contactText.contactBotCheckFailed
          : contactText.contactFailed,
      );
      setContactStatusKind('error');
    } catch (err) {
      console.error('Contact form submit failed:', err);
      setContactStatus(contactText.contactFailed);
      setContactStatusKind('error');
    } finally {
      // A payload is single-use, so every attempt, successful or not, needs a
      // fresh challenge.
      altchaRef.current?.reset();
      setIsSubmittingContact(false);
    }
  };

  const reviewHref =
    locale === 'en'
      ? '/platform-modernization-review'
      : `/${locale}/platform-modernization-review`;

  return (
    <Layout
      title={copy.pageTitle}
      description={copy.pageDescription}
      jsonLd={[organizationJsonLd, webSiteJsonLd]}
    >
      {/* ── Hero ── */}
      <section className="hero-section relative flex items-center overflow-hidden">
        <HeroFabric />
        <div className="hero-scrim" />

        <div className="site-container hero-inner relative z-10 w-full">
          <div className="hero-content max-w-3xl">
            <p className="hero-eyebrow">
              <span className="badge-dot" />
              {copy.heroBadge}
            </p>

            <h1 className="hero-heading">
              {copy.heroLine1}
              <br />
              <span className="gradient-text">{copy.heroLine2}</span>
            </h1>

            <p className="hero-subtitle">{copy.heroIntro}</p>

            <div className="hero-actions">
              <Link
                className="btn btn-hero btn-lg group"
                href={reviewHref}
                data-umami-event="review-cta-click"
              >
                {copy.heroPrimaryCta}
                <IconArrowRight className="btn-icon transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <a className="btn btn-outline btn-lg" href="#work">
                {copy.heroSecondaryCta}
              </a>
            </div>

            <dl className="hero-stats">
              <div className="hero-stat">
                <dt className="hero-stat-label">{copy.statYears}</dt>
                <dd className="hero-stat-value m-0">20+</dd>
              </div>
              <div className="hero-stat">
                <dt className="hero-stat-label">{copy.statProjects}</dt>
                <dd className="hero-stat-value m-0">40+</dd>
              </div>
              <div className="hero-stat">
                <dt className="hero-stat-label">{copy.statSavings}</dt>
                <dd className="hero-stat-value m-0">$300k+</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ── Client logos ── */}
      <section id="partners" className="logo-band">
        <div className="site-container logo-band__inner">
          <p className="logo-band__label">
            <strong>{homeContent.partnersEyebrow}</strong>
            {homeContent.partnersTitle}
          </p>
          <div className="logo-band__logos">
            {partners.map((partner) => (
              <Image
                key={partner.name}
                src={partner.logo}
                alt={partner.name}
                width={160}
                height={60}
                className={`partner-logo ${
                  partner.tone === 'light' ? 'partner-logo--light' : ''
                } ${partner.tone === 'mono' ? 'partner-logo--mono' : ''}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── Local automation offer (Hungarian only) ── */}
      {isHu ? (
        <section id="helyi-automatizalas" className="section">
          <div className="site-container">
            <div
              className="card glass flex flex-col md:flex-row md:items-center justify-between gap-6"
              style={{ padding: '2rem' }}
            >
              <div style={{ maxWidth: '60ch' }}>
                <p className="section-eyebrow">Gödöllő és környéke</p>
                <h2
                  style={{
                    fontSize: '1.4rem',
                    fontWeight: 700,
                    margin: '0 0 0.5rem',
                  }}
                >
                  Helyszíni automatizálás környékbeli cégeknek
                </h2>
                <p
                  style={{
                    margin: 0,
                    color: 'var(--text-body)',
                    lineHeight: 1.6,
                  }}
                >
                  Egy délelőtt alatt az Önök telephelyén felmérjük, mennyi
                  papírmunkát lehet automatizálni Önöknél, és néhány napon belül
                  már használható eszköz van a kezükben a folyamataik
                  gördülékenyebb működéséhez. Számlák, szállítólevelek,
                  rendelések. Az ár az első évi megtakarítás kétharmada.
                </p>
              </div>
              <Link
                className="btn btn-hero btn-lg group"
                href="/hu/helyi-automatizalas"
                data-umami-event="local-automation-home-click"
                style={{ flexShrink: 0 }}
              >
                Helyszíni felmérés
                <IconArrowRight className="btn-icon transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* ── Best Fit For ── */}
      <section id="best-fit" className="section">
        <div className="site-container fit-layout">
          <div>
            <p className="section-eyebrow">{copy.bestFitEyebrow}</p>
            <h2 className="section-title">
              {copy.bestFitTitlePrefix}{' '}
              <span className="title-muted">{copy.bestFitTitleAccent}</span>
            </h2>
          </div>

          <ul className="fit-list">
            {copy.bestFitItems.map((item, index) => (
              <li key={item}>
                <span className="fit-list__index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Problems We Solve ── */}
      <section id="services" className="section section--ruled">
        <div className="site-container">
          <div className="section-header section-header--split">
            <div>
              <p className="section-eyebrow">
                <span className="section-eyebrow__index">01</span>
                {copy.problemsEyebrow}
              </p>
              <h2 className="section-title">
                {copy.problemsTitlePrefix}{' '}
                <span className="title-muted">{copy.problemsTitleAccent}</span>
              </h2>
            </div>
            <p className="section-lead">{copy.problemsLead}</p>
          </div>

          <div className="ruled-grid ruled-grid--3">
            {homeContent.problems.map((problem, index) => (
              <article key={problem.title} className="ruled-cell">
                <span className="ruled-cell__index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="ruled-cell__title">{problem.title}</h3>
                <p className="body-text">{problem.description}</p>
                <div className="tag-list">
                  {problem.tags.map((tag) => (
                    <span className="tag" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── How We Engage ── */}
      <section id="engage" className="section section--tint">
        <div className="site-container">
          <div className="section-header section-header--split">
            <div>
              <p className="section-eyebrow">
                <span className="section-eyebrow__index">02</span>
                {copy.engageEyebrow}
              </p>
              <h2 className="section-title">
                {homeContent.engageTitlePrefix}{' '}
                <span className="title-muted">
                  {homeContent.engageTitleAccent}
                </span>
              </h2>
            </div>
            <p className="section-lead">{homeContent.engageLead}</p>
          </div>

          <div className="engage-grid">
            {homeContent.engagements.map((eng) => (
              <article key={eng.title} className="engage-card">
                <div className="engage-card__head">
                  <h3 className="engage-card__title">{eng.title}</h3>
                  <span className="engage-card__step">{eng.step}</span>
                </div>
                <dl>
                  <div>
                    <dt className="mono-label">{homeContent.engageWhat}</dt>
                    <dd className="body-text">{eng.what}</dd>
                  </div>
                  <div>
                    <dt className="mono-label">{homeContent.engageWhen}</dt>
                    <dd className="body-text">{eng.when}</dd>
                  </div>
                  <div>
                    <dt className="mono-label">{homeContent.engageOutcome}</dt>
                    <dd className="body-text">{eng.outcome}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why MONAD ── */}
      <section id="why" className="section">
        <div className="site-container">
          <div className="section-header section-header--split">
            <div>
              <p className="section-eyebrow">
                <span className="section-eyebrow__index">03</span>
                {copy.whyEyebrow}
              </p>
              <h2 className="section-title">
                {homeContent.whyTitlePrefix}{' '}
                <span className="title-muted">
                  {homeContent.whyTitleAccent}
                </span>
              </h2>
            </div>
            <p className="section-lead">{homeContent.whyLead}</p>
          </div>

          <div className="feature-grid">
            {homeContent.differentiators.map((item) => (
              <div key={item.title} className="feature">
                <span className="feature__icon">
                  <CheckIcon />
                </span>
                <h3 className="value-title">{item.title}</h3>
                <p className="body-text">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Mid-page CTA ── */}
      <section className="pb-24 max-sm:pb-16">
        <div className="site-container">
          <div className="cta-band">
            <div>
              <h2 className="section-title">
                {homeContent.midCtaTitlePrefix}{' '}
                <span className="title-muted">
                  {homeContent.midCtaTitleAccent}
                </span>
              </h2>
              <p className="section-lead">{homeContent.midCtaLead}</p>
            </div>
            <div className="cta-band__actions">
              <Link
                className="btn btn-hero btn-lg group"
                href={reviewHref}
                data-umami-event="review-cta-click"
              >
                {homeContent.midCtaPrimary}
                <IconArrowRight className="btn-icon transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <a className="btn btn-outline btn-lg" href="#engage">
                {copy.midCtaSecondary}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Case Studies ── */}
      <section id="work" className="section section--ruled">
        <div className="site-container">
          <div className="section-header section-header--split">
            <div>
              <p className="section-eyebrow">
                <span className="section-eyebrow__index">04</span>
                {copy.caseStudiesEyebrow}
              </p>
              <h2 className="section-title">
                {homeContent.caseStudiesTitlePrefix}{' '}
                <span className="title-muted">
                  {homeContent.caseStudiesTitleAccent}
                </span>
              </h2>
            </div>
            <p className="section-lead">{homeContent.caseStudiesLead}</p>
          </div>

          <div className="case-list">
            {homeContent.caseStudies.map((study, index) => (
              <article
                key={`${study.title}-${index}`}
                className={`case-row ${index === 0 ? 'case-row--featured' : ''}`}
              >
                <div className="case-row__meta">
                  <span className="case-row__category">{study.category}</span>
                  <h3 className="case-row__title">{study.title}</h3>
                </div>
                <div className="case-row__body">
                  <p>{study.description}</p>
                  <div className="tag-list">
                    {study.tags.map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── About ── */}
      <section id="about" className="section section--tint">
        <div className="site-container">
          <div className="about-layout">
            <div className="about-copy">
              <p className="section-eyebrow">
                <span className="section-eyebrow__index">05</span>
                {homeContent.aboutEyebrow}
              </p>
              <h2 className="section-title">
                {homeContent.aboutTitlePrefix}{' '}
                <span className="title-muted">
                  {homeContent.aboutTitleAccent}
                </span>
              </h2>
              <p className="section-lead">{homeContent.aboutLead1}</p>
              <p className="section-lead">{homeContent.aboutLead2}</p>

              <div className="about-values">
                {homeContent.aboutValues.map((value) => (
                  <div key={value.title}>
                    <h3 className="value-title">{value.title}</h3>
                    <p className="body-text">{value.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="fact-sheet">
              <div className="fact-sheet__stats">
                <div className="fact-sheet__stat">
                  <div className="hero-stat-value">20+</div>
                  <div className="hero-stat-label mt-2">
                    {homeContent.yearsLabel}
                  </div>
                </div>
                <div className="fact-sheet__stat">
                  <div className="hero-stat-value">40+</div>
                  <div className="hero-stat-label mt-2">
                    {homeContent.projectsLabel}
                  </div>
                </div>
              </div>

              <div className="fact-sheet__section">
                <h3 className="fact-sheet__heading">
                  {homeContent.principlesTitle}
                </h3>
                <ul className="principle-list">
                  {homeContent.principles.map((principle) => (
                    <li key={principle}>{principle}</li>
                  ))}
                </ul>
              </div>

              <div className="fact-sheet__section">
                <h3 className="fact-sheet__heading">{homeContent.techTitle}</h3>
                <dl className="fact-rows">
                  {[
                    [homeContent.techLangLabel, techStack.languages],
                    [homeContent.techInfraLabel, techStack.infrastructure],
                    [homeContent.techDataLabel, techStack.data],
                    [homeContent.techObsLabel, techStack.observability],
                  ].map(([label, items]) => (
                    <div className="fact-row" key={label}>
                      <dt>{label}</dt>
                      <dd>{items.join(' · ')}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          <div className="expertise-block">
            <h3 className="expertise-block__title">
              {homeContent.expertiseTitle}
            </h3>
            <div className="ruled-grid ruled-grid--3">
              {homeContent.expertise.map((item) => (
                <div key={item.code} className="ruled-cell">
                  <span className="ruled-cell__index">{item.code}</span>
                  <h4 className="ruled-cell__title">{item.title}</h4>
                  <p className="body-text">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Contact ── */}
      <section id="contact" className="section section--ruled">
        <div className="site-container contact-layout">
          <div>
            <p className="section-eyebrow">
              <span className="section-eyebrow__index">06</span>
              {copy.contactEyebrow}
            </p>
            <h2 className="section-title">
              {homeContent.contactTitlePrefix}{' '}
              <span className="title-muted">
                {homeContent.contactTitleAccent}
              </span>
            </h2>
            <p className="section-lead">{homeContent.contactLead}</p>

            <ul className="contact-details">
              <li>
                <span className="mono-label">{homeContent.emailLabel}</span>
                <a href="mailto:office@monad.hu">office@monad.hu</a>
              </li>
              <li>
                <span className="mono-label">{homeContent.phoneLabel}</span>
                <a href="tel:+36306360775">+36 30 636 0775</a>
              </li>
              <li>
                <span className="mono-label">{homeContent.locationLabel}</span>
                <a
                  href="https://maps.app.goo.gl/UYrvowK7skeSyuaq5"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {homeContent.locationValue}
                </a>
              </li>
            </ul>

            <ul className="trust-list">
              {homeContent.trustLabels.map((label) => (
                <li key={label}>
                  <CheckIcon />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="form-card">
            <form id="contactForm" onSubmit={handleContactSubmit}>
              <div className="form-grid">
                <div className="form-grid form-grid--2">
                  <div>
                    <label htmlFor="name">{homeContent.nameLabel}</label>
                    <input
                      id="name"
                      name="name"
                      className="form-input"
                      placeholder={homeContent.namePlaceholder}
                      autoComplete="name"
                      minLength={2}
                      maxLength={120}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="email">{homeContent.emailLabel}</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      className="form-input"
                      placeholder={homeContent.emailPlaceholder}
                      autoComplete="email"
                      maxLength={254}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="company">{homeContent.companyLabel}</label>
                  <input
                    id="company"
                    name="company"
                    className="form-input"
                    placeholder={homeContent.companyPlaceholder}
                    autoComplete="organization"
                    maxLength={160}
                  />
                </div>
                <div>
                  <label htmlFor="message">{homeContent.messageLabel}</label>
                  <textarea
                    id="message"
                    name="message"
                    className="form-textarea"
                    placeholder={homeContent.messagePlaceholder}
                    minLength={10}
                    maxLength={5000}
                    required
                  />
                </div>
                {/* Honeypot: hidden from people and screen readers, so only a
                    form-filling bot puts anything in it. The endpoint drops
                    any message where it is not empty. */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    maxLength={500}
                  />
                </div>
              </div>

              {isContactFormConfigured ? (
                <div className="altcha-row">
                  <AltchaWidget
                    ref={altchaRef}
                    challengeUrl={`${contactApiUrl}/altcha/challenge`}
                    language={locale}
                  />
                </div>
              ) : null}

              <div
                id="status"
                role="status"
                aria-live="polite"
                className={
                  contactStatus && contactStatusKind
                    ? `form-status form-status--${contactStatusKind}`
                    : 'form-status'
                }
              >
                {contactStatus ||
                  (!isContactFormConfigured
                    ? homeContent.contactUnavailableStatus
                    : '')}
              </div>

              <button
                type="submit"
                className="btn btn-hero btn-lg mt-6 w-full"
                disabled={isSubmittingContact || !isContactFormConfigured}
              >
                {isSubmittingContact
                  ? homeContent.sendingText
                  : isContactFormConfigured
                    ? homeContent.sendButton
                    : homeContent.contactUnavailableButton}
              </button>

              <p className="altcha-note">
                {homeContent.altchaNote}{' '}
                <a
                  href="https://altcha.org"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  altcha.org
                </a>
              </p>
              <p className="altcha-note">
                {homeContent.privacyNote}{' '}
                <Link
                  href={locale === 'en' ? '/privacy' : `/${locale}/privacy`}
                >
                  {homeContent.privacyLink}
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </Layout>
  );
}

export function getStaticPaths() {
  return {
    paths: LOCALES.map((locale) => ({ params: { locale } })),
    fallback: false,
  };
}

export function getStaticProps() {
  return {
    props: {},
  };
}

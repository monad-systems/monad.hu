import Link from 'next/link';

const worthIt = [
  'A small change takes weeks because nobody can say for sure what else it will affect.',
  'Only one or two people know the system, and you would struggle to keep it running if they left.',
  'It depends on a component that no longer gets security fixes.',
  'Other systems can only connect to it through file exchange, a shared database or some other workaround.',
  'The busiest part cannot be scaled on its own, so you always have to scale the whole system.',
];

const notWorthIt = [
  'The system is reliable, rarely needs changes, and its components still get security fixes.',
  'The process it supports will end within a few years anyway.',
  'An off-the-shelf product would do the job, and introducing it would cost less than modernizing your own system.',
  'The architecture is not getting in the way, and what you need is more developers.',
];

const options = [
  {
    title: 'Keep it',
    detail:
      'This part of the system stays as it is. At most it gets an API, so that other systems stop reading its database directly.',
    when: 'It is stable, rarely changes, and someone on your side knows it well.',
    watch: 'It still needs regular updates.',
  },
  {
    title: 'Improve it in place',
    detail:
      'We write tests for the critical flows, update the dependencies, automate releases and separate the modules within the codebase.',
    when: 'The business logic is right, but every change is slow or risky.',
    watch:
      'If the technology itself is the limit, this only postpones the replacement.',
  },
  {
    title: 'Replace it gradually',
    detail:
      'We replace the functions of the old system one at a time. A routing layer sends each request to either the old part or the new one. This is known as the strangler fig pattern.',
    when: 'The system is business-critical, some of its parts can be separated, and requests to those parts can be redirected.',
    watch:
      'You run two systems during the transition, so the plan has to include shutting down the old part.',
  },
  {
    title: 'Rewrite it',
    detail:
      'We build a completely new system while the old one serves your users until the switch.',
    when: 'The system is small, and you can specify exactly what it has to do.',
    watch:
      'The old system still needs maintenance in the meantime, and you only find out at the switch whether the new one holds up in production. For a large system, that makes this the riskiest option.',
  },
];

const steps = [
  {
    when: 'First two weeks',
    title: 'Architecture review',
    detail:
      'We go through the critical parts of the code, the infrastructure and the databases, and interview the people who know the system. You get written findings and a prioritized 90-day roadmap with effort estimates.',
    ask: 'Read access, and a few hours from your key developers and the people who use the system',
  },
  {
    when: 'Before the first stage',
    title: 'Preparation',
    detail:
      'We write tests that record how the first part works today. We also set up observability for it, so that any difference in behavior shows up during the transition.',
    ask: 'A decision on which part to start with',
  },
  {
    when: 'In each stage',
    title: 'Transition',
    detail:
      'We build the new part, compare its results with those of the old one, then redirect traffic to it step by step. Where the data of the two parts can be kept in sync, you can switch back to the old part until the new one has proven itself.',
    ask: 'A colleague who can decide on business rules',
  },
  {
    when: 'At the end of each stage',
    title: 'Shutdown and handover',
    detail:
      'We shut down the part that has been replaced, so you no longer have to maintain it, and train your team to operate the new one.',
    ask: 'A decision on whether to continue',
  },
];

// Every fact here is already published on the homepage's case study cards.
const references = [
  {
    title: 'Fizz',
    detail:
      'On an OTP ecosystem platform, we used an adapter pattern to replace a slow third-party search provider with Azure AI Search, which saves hundreds of thousands of USD a year. We also cut CI time from roughly an hour to about six minutes, and split the distributed monolith into independent microservices.',
  },
  {
    title: 'Webshippy',
    detail:
      'We split a monolithic PHP application into a backend API and a modular Vue.js frontend, and containerized the full stack. The backend and the frontend can now be released more independently of each other.',
  },
  {
    title: 'IDBC',
    detail:
      'We built the core architecture of a scalable banking platform on Node.js and Kafka. The work included complex legacy integrations and data migration.',
  },
];

const faq = [
  {
    question: 'Does the system have to go offline for the transition?',
    answer:
      'With a gradual replacement, mostly not, because the old and the new part run side by side for a while. Some steps, such as moving a database, may need a short outage. We tell you about these in advance and agree on the time with you.',
  },
  {
    question:
      'What if there is no documentation and the original developers are gone?',
    answer:
      'Most of the system can still be mapped from the code, the database schemas and the way it behaves in production. Why a particular rule exists is another matter. Often only the people who use the system every day know that, so we talk to them too.',
  },
  {
    question: 'How long does it take?',
    answer:
      'The review takes two weeks. The roadmap covers the 90 days after it. We do not estimate the length of the whole modernization before the review, because we would have nothing to base it on.',
  },
  {
    question: 'How much does it cost?',
    answer:
      'The review does not have a fixed price, so we discuss the cost on the first call. Every item on the roadmap comes with an effort estimate and the assumptions behind it. You decide on the implementation one stage at a time and do not have to commit to the whole modernization up front.',
  },
  {
    question: 'Can our own team do the implementation?',
    answer:
      'Yes. The review is a standalone engagement, and your team can carry out the roadmap without us. If you do ask for our help, the engineers who did the review also work on the implementation.',
  },
];

const content = {
  title: 'Legacy System Modernization — MONAD SYSTEMS',
  description:
    'In two weeks we assess what to keep, replace or rewrite in your legacy system. If you want our help after that, we carry out the modernization in stages.',
  service: {
    name: 'Legacy system modernization',
    serviceType: 'Software modernization',
    areaServed: 'EU',
  },
  cta: 'Book a 30-minute call',
  hero: {
    eyebrow: 'Legacy modernization',
    title: 'Legacy system modernization in stages',
    lead: 'We assess where your old system slows development down and where it puts the business at risk. Then we split the work into stages, so your staff and customers can keep using the system in the meantime. We do not rewrite the parts you should keep.',
    secondaryCta: 'See the options',
  },
  fit: {
    eyebrow: 'When to modernize',
    title: 'When a legacy system needs modernizing, and when it does not',
    lead: 'Age alone is no reason to replace a system. It needs attention when its current state costs you extra money or puts the company at risk.',
    yesTitle: 'Modernize if',
    yes: worthIt,
    noTitle: 'Leave it alone if',
    no: notWorthIt,
  },
  options: {
    id: 'options',
    eyebrow: 'Options',
    title: 'Keep, replace gradually or rewrite?',
    lead: 'You do not have to decide about the whole system at once. After the review, we make a separate recommendation for each major part. If an off-the-shelf product would suit you better, or you could do without a part altogether, we tell you that too.',
    whenLabel: 'Good choice when',
    watchLabel: 'Watch out for',
    items: options,
  },
  steps: {
    id: 'steps',
    eyebrow: 'Process',
    title: 'How a gradual replacement works',
    lead: 'We plan each stage so that it ends with a part you can use in production. After every stage, you decide whether to continue.',
    askLabel: 'What we need from you',
    items: steps,
    note: (
      <>
        The <Link href="/platform-modernization-review">review page</Link>{' '}
        explains the first two weeks in detail. We describe our method in the
        article{' '}
        <Link href="/posts/architecture-review-before-modernization">
          “Architecture Review Before Modernization”
        </Link>
        .
      </>
    ),
  },
  references: {
    eyebrow: 'References',
    title: 'Systems we have worked on',
    items: references,
  },
  faq: {
    eyebrow: 'Questions',
    title: 'What to know before you start',
    items: faq,
  },
  final: {
    title: 'Tell us about your system',
    lead: 'On a 30-minute call we talk through what is wrong with the current system and what you want to achieve. If we think you should leave it alone, we will say so.',
    reviewCta: 'See how the review works',
  },
};

export default content;

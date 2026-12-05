// Factual navigation data reconciled with the owner-supplied book ToC and the
// public Elsevier listing. Topics are concise orientation labels from the
// legacy companion site's public chapter list, not reproduced chapter prose.
export const book = {
  title: 'Quantum Mechanics: Theory and Applications',
  author: 'Mario Reis',
  isbn: '978-0-443-32826-8',
  publisher: 'Elsevier',
  shopUrl: 'https://shop.elsevier.com/books/quantum-mechanics/reis/978-0-443-32826-8',
  educateUrl: 'https://www.educate.elsevier.com/book/details/9780443328268',
  appUrl: 'https://quantummechanicsbook.app/',
  legacyCorrigendumUrl: 'https://quantummechanicsbook.wordpress.com/corrigendum/',
};

// Paraphrased, source-mapped home-page content from the owner's public
// WordPress companion and Elsevier catalog. Avoids repeating publisher copy.
export const companionContent = {
  description: [
    'Quantum Mechanics: Theory and Applications is designed to support a full course, from the experimental foundations to advanced subjects. It is written for upper-level undergraduates and graduate students in Physics, Chemistry, Materials Science and related fields, with examples that connect quantum concepts to physical applications.',
    'The chapters develop the theory from modern physics through wave and matrix mechanics, spin and composite systems to relativistic quantum mechanics. Applications in the appendices extend classroom topics into worked physical contexts.',
    'Exercises serve distinct learning purposes: Conceptual, Complementary, Retention, Development and Advanced. Many have detailed solutions in the printed book, helping readers move from understanding the formalism to applying it to problems such as quantum entanglement.',
  ],
  audience: [
    'Upper-level undergraduates in Physics, Chemistry, Materials Science and related fields.',
    'Graduate students who need selected topics in quantum mechanics for their work.',
  ],
  features: [
    'Accessible explanations linked to physical examples and applications.',
    'Purpose-made diagrams designed to support learning.',
    'Exercises at several levels, with selected worked solutions in the book.',
  ],
  legacyMetrics: [
    ['13', 'chapters'], ['180+', 'exercises'], ['65+', 'figures'], ['2.5k+', 'equations'],
  ],
  appFeatures: [
    ['Guided study', 'Follow reviewed lessons and a personal study journey. Published lessons currently cover chapters 1–7.'],
    ['AI-generated exercises', 'Practise with generated questions, save useful exercises and export them for review.'],
    ['Interactive simulators', 'Explore ideas through prediction, manipulation, comparison and reflection.'],
    ['Daily challenge', 'Return to a short question drawn from material you have studied.'],
    ['Chapter assessments', 'Check understanding, review mistakes and retry with a changed question.'],
    ['Personal progress', 'Keep track of completed work, points and your learning path after Google sign-in.'],
  ],
  author: {
    summary: 'Mario Reis is a professor at Fluminense Federal University in Brazil. His work spans condensed matter physics, molecular magnets, caloric effects and quantum information in materials. He collaborates internationally and is Editor-in-Chief of Physica B: Condensed Matter.',
    biography: [
      'Mario Reis is an Associate Professor at Fluminense Federal University (UFF), Brazil. He earned his PhD in Physics in 2003 through the Brazilian Center for Research in Physics (CBPF) and the University of Aveiro, and has held research positions in Spain and Portugal.',
      'His research includes caloric effects, molecular magnets, quantum information and nanomagnetism. The original companion page also describes international collaborations, his membership in LAFMAT, more than 130 peer-reviewed papers, three books, the Sample for Science app and his role as Editor-in-Chief of Physica B: Condensed Matter.',
    ],
    site: 'https://profmarioreis.wordpress.com/',
    scholar: 'https://scholar.google.com/citations?user=_iwxDWsAAAAJ&hl=pt-PT',
    amazon: 'https://www.amazon.com/author/marioreis',
    orcid: 'https://orcid.org/0000-0003-1207-8465',
    linkedin: 'https://www.linkedin.com/in/mario-reis-ba9471293/',
    lattes: 'https://lattes.cnpq.br/7778408024654682',
    youtube: 'https://www.youtube.com/channel/UCdenatDV9XIptrP9VN10mCA',
    email: 'marioreis@id.uff.br',
  },
  links: {
    amazonBook: 'https://a.co/d/6kJf0fe',
    googleBooks: 'https://books.google.com.br/books?id=vR1LEQAAQBAJ',
    scienceDirect: 'https://www.sciencedirect.com/book/monograph/9780443328268/quantum-mechanics',
    uff: 'https://www.uff.br/informe/professor-da-uff-lanca-livro-didatico-sobre-mecanica-quantica/',
    faperj: 'https://www.faperj.br/?id=806.7.2',
    sbpmat: 'https://www.instagram.com/p/DNOz2cdNGuI/',
    legacyTocPdf: 'https://quantummechanicsbook.wordpress.com/wp-content/uploads/2025/02/toc.pdf',
    youtubeId: 'hjCDJ1O8nfo',
  },
};

export const chapters = [
  { n: 1, title: 'Old quantum physics', topics: ['Experimental basis', 'Bohr model', 'de Broglie hypothesis'] },
  { n: 2, title: 'Construction of quantum theory I: wave mechanics', topics: ['Schrödinger equation', 'Wave function', 'Uncertainty principle'] },
  { n: 3, title: 'Construction of quantum theory II: matrix mechanics', topics: ['Stern–Gerlach experiment', 'Observables and operators', 'Time evolution'] },
  { n: 4, title: 'One-dimensional problems: bound and unbound states', topics: ['Harmonic oscillator', 'Finite potential well', 'Transmission and reflection'] },
  { n: 5, title: 'Traditional problems with central potential', topics: ['Separation of variables', 'Hydrogen atom', 'Three-dimensional oscillator'] },
  { n: 6, title: 'Angular momentum', topics: ['Commutation relations', 'Angular momentum algebra', 'Matrix representation'] },
  { n: 7, title: 'Addition of angular momenta', topics: ['Coupled basis', 'Clebsch–Gordan coefficients', 'Zeeman effect'] },
  { n: 8, title: 'Time-independent perturbation theory', topics: ['Non-degenerate case', 'Degenerate case', 'Stark effect'] },
  { n: 9, title: 'Time-dependent perturbation theory', topics: ['Interaction picture', 'Rabi frequency', 'Fermi’s golden rule'] },
  { n: 10, title: 'Scattering: partial waves', topics: ['Fundamental quantities', 'Partial waves'] },
  { n: 11, title: 'Density operator', slug: 'c11-density-operator', topics: ['Bipartite system', 'Partial trace', 'Statistical mechanics'], intro: 'Density operators extend the description of a quantum state beyond a single state vector. This chapter develops the formalism and uses the partial trace to describe one part of a composite system.', lens: 'Follow how a description of the whole system becomes a description of a subsystem.' },
  { n: 12, title: 'Entangled states', slug: 'c12-entangled-states', topics: ['Classical and quantum correlations', 'Concurrence', 'Entanglement of formation'], intro: 'Entanglement distinguishes correlations that cannot be understood by assigning an independent state to each part. The chapter moves from the distinction between classical and quantum correlations to ways of identifying and characterizing entangled states.', lens: 'Ask which properties belong to the composite state rather than to either subsystem alone.' },
  { n: 13, title: 'Relativistic quantum mechanics', slug: 'relativistic-qm', topics: ['Klein–Gordon approach', 'Dirac approach', 'Fine structure of hydrogen'], intro: 'The final chapter brings relativistic ideas into quantum theory. Its route includes spin-zero and spin-half descriptions, electron–positron solutions, and selected applications.', lens: 'Compare what each relativistic equation is designed to describe and where spin enters.' },
];

// Summaries of the five groups on the public WordPress corrigendum. Exact
// before/after mathematical notation remains at the legacy source pending
// final-edition editorial review.
export const correctionSummaries = [
  { location: 'p. xvii and back cover', issue: 'Year printed as 2002; correction says 2022.' },
  { location: 'pp. 233 and 237', issue: 'Two mathematical expressions have a LaTeX typesetting correction.' },
  { location: 'p. 237', issue: 'An operator is missing a hat.' },
  { location: 'p. xii', issue: 'Instructor resource link should point to Elsevier Educate.' },
  { location: 'First page of each chapter', issue: 'Companion-site and instructor-resource footnote links need correction.' },
];

// Public, owner-operated WordPress corrigendum (last updated 2025-07-02).
// Formula screenshots are linked from their original host rather than
// transcribed from tiny images or copied into the local candidate.
export const correctionDetails = [
  {
    title: 'Printed year',
    location: 'p. xvii and back cover',
    before: '2002',
    after: '2022',
  },
  {
    title: 'Typeset expression',
    location: 'pp. 233 and 237',
    beforeImage: 'https://quantummechanicsbook.wordpress.com/wp-content/uploads/2025/06/screenshot-2025-06-30-at-18.34.44.png',
    afterImage: 'https://quantummechanicsbook.wordpress.com/wp-content/uploads/2025/06/screenshot-2025-06-30-at-18.36.07.png',
    note: 'LaTeX typesetting error in the printed expression.',
  },
  {
    title: 'Operator notation',
    location: 'p. 237',
    beforeImage: 'https://quantummechanicsbook.wordpress.com/wp-content/uploads/2025/06/screenshot-2025-06-30-at-18.37.08.png',
    afterImage: 'https://quantummechanicsbook.wordpress.com/wp-content/uploads/2025/06/screenshot-2025-06-30-at-18.39.31.png',
    note: 'The corrected operator includes the missing hat.',
  },
  {
    title: 'Instructor resource link',
    location: 'p. xii',
    before: 'https://www.elsevier.com/books-and-journals/book-companion/9780443328268',
    afterUrl: book.educateUrl,
    note: 'The printed instructor website address is incorrect. Use Elsevier Educate for exercise solutions; access is subject to its instructor rules.',
  },
  {
    title: 'Companion-site footnote',
    location: 'First page of every chapter: pp. 1, 55, 93, 117, 169, 219, 253, 289, 327, 349, 367, 403 and 425',
    before: 'https://www.elsevier.com/books-and-journals/book-companion/9780443328268',
    afterUrl: 'https://quantummechanicsbook.wordpress.com/',
    instructorUrl: book.educateUrl,
    note: 'The printed footnote points to the wrong companion address. The published correction directs supporting material to this WordPress site and instructor exercise solutions to Elsevier Educate.',
  },
];

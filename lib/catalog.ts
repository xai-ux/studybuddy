import type { ExamOption, StudyTopic } from "./types";

export const subjectCatalog = [
  { id: "physics", name: "Physics", slug: "physics", color: "teal" },
  { id: "chemistry", name: "Chemistry", slug: "chemistry", color: "amber" },
  { id: "mathematics", name: "Mathematics", slug: "mathematics", color: "blue" },
  { id: "biology", name: "Biology", slug: "biology", color: "green" },
  { id: "history", name: "History", slug: "history", color: "violet" },
  { id: "polity", name: "Polity", slug: "polity", color: "blue" },
  { id: "geography", name: "Geography", slug: "geography", color: "teal" },
  { id: "quantitative-aptitude", name: "Quantitative Aptitude", slug: "quantitative-aptitude", color: "amber" },
  { id: "reasoning", name: "Reasoning", slug: "reasoning", color: "violet" },
  { id: "english", name: "English", slug: "english", color: "green" },
  { id: "programming", name: "Programming", slug: "programming", color: "blue" },
  { id: "data-structures", name: "Data Structures & Algorithms", slug: "data-structures", color: "teal" },
  { id: "web-development", name: "Web Development", slug: "web-development", color: "amber" },
  { id: "science", name: "Science", slug: "science", color: "green" },
  { id: "social-science", name: "Social Science", slug: "social-science", color: "violet" },
] as const;

export const examCatalog: ExamOption[] = [
  {
    id: "cbse-class-12",
    name: "CBSE Class 12 (PCM)",
    shortName: "CBSE 12 PCM",
    category: "board",
    description: "Complete CBSE 2026–27 Physics, Chemistry and Mathematics syllabus.",
    subjects: ["physics", "chemistry", "mathematics"],
    hasSeededDiagnostic: true,
    classLevels: ["Class 12"],
  },
  {
    id: "jee-main",
    name: "JEE Main",
    shortName: "JEE Main",
    category: "entrance",
    description: "Build confidence in Physics, Chemistry and Mathematics.",
    subjects: ["physics", "chemistry", "mathematics"],
    hasSeededDiagnostic: true,
  },
  {
    id: "cbse-class-10",
    name: "CBSE Class 10",
    shortName: "CBSE 10",
    category: "board",
    description: "Complete CBSE 2026–27 core syllabus for Mathematics, Science, Social Science and English.",
    subjects: ["mathematics", "science", "social-science", "english"],
    hasSeededDiagnostic: false,
    classLevels: ["Class 10"],
  },
  {
    id: "neet-ug",
    name: "NEET UG",
    shortName: "NEET",
    category: "entrance",
    description: "Explore a study plan for medical entrance preparation.",
    subjects: ["physics", "chemistry", "biology"],
    hasSeededDiagnostic: false,
  },
  {
    id: "upsc-cse",
    name: "UPSC Civil Services",
    shortName: "UPSC CSE",
    category: "government",
    description: "Plan general studies, revision and practice sessions.",
    subjects: ["history", "polity", "geography"],
    hasSeededDiagnostic: false,
  },
  {
    id: "ssc-cgl",
    name: "SSC CGL",
    shortName: "SSC CGL",
    category: "government",
    description: "Strengthen quantitative aptitude, reasoning and English.",
    subjects: ["quantitative-aptitude", "reasoning", "english"],
    hasSeededDiagnostic: false,
  },
  {
    id: "coding-foundations",
    name: "Coding foundations",
    shortName: "Coding",
    category: "coding",
    description: "Make steady progress in programming and problem solving.",
    subjects: ["programming", "data-structures", "web-development"],
    hasSeededDiagnostic: false,
  },
];

type SyllabusStatus = NonNullable<StudyTopic["syllabusStatus"]>;
type TopicEntry = [name: string, description: string, status?: SyllabusStatus];
type TopicGroup = { subjectId: string; subjectName: string; topics: TopicEntry[] };
type ExamTopicSet = Record<string, TopicGroup[]>;

// Keep this 30-topic catalog stable: the 150-question offline demo bank references these IDs.
const seededTopicSets: ExamTopicSet = {
  "jee-main": [
    { subjectId: "physics", subjectName: "Physics", topics: [["Kinematics", "Position, velocity, acceleration and motion graphs."], ["Newton's Laws of Motion", "Free-body diagrams, friction, tension and connected bodies."], ["Work, Energy & Power", "Work-energy theorem, conservation and power."], ["Electrostatics", "Electric charge, fields, potential and capacitance."], ["Current Electricity", "Resistance networks, cells and circuit laws."]] },
    { subjectId: "chemistry", subjectName: "Chemistry", topics: [["Mole Concept", "Moles, molar mass, limiting reagents and concentration."], ["Atomic Structure", "Quantum numbers, orbitals and electronic configuration."], ["Chemical Bonding", "Lewis structures, molecular shapes and bond properties."], ["Thermodynamics", "Enthalpy, entropy, internal energy and spontaneity."], ["Chemical Equilibrium", "Equilibrium constants, reaction quotient and shifts."]] },
    { subjectId: "mathematics", subjectName: "Mathematics", topics: [["Quadratic Equations", "Roots, discriminants and relations between roots."], ["Trigonometry", "Identities, equations, graphs and trigonometric functions."], ["Limits & Continuity", "Limit evaluation and continuity at a point."], ["Differentiation", "Derivatives, tangents and rates of change."], ["Probability", "Counting, events and conditional probability."]] },
  ],
  "cbse-class-12": [
    { subjectId: "physics", subjectName: "Physics", topics: [["Electric Charges & Fields", "Coulomb's law, electric fields and Gauss's law."], ["Electrostatic Potential", "Potential, potential energy and capacitors."], ["Current Electricity", "Ohm's law, resistivity, cells and circuit laws."], ["Ray Optics", "Reflection, refraction, lenses and optical instruments."], ["Dual Nature of Matter", "Photoelectric effect, photons and de Broglie wavelength."]] },
    { subjectId: "chemistry", subjectName: "Chemistry", topics: [["Solutions", "Concentration measures and colligative properties."], ["Electrochemistry", "Electrode potentials, cells and the Nernst equation."], ["Chemical Kinetics", "Rate laws, reaction order and integrated equations."], ["Coordination Compounds", "Nomenclature, bonding and coordination isomerism."], ["Biomolecules", "Carbohydrates, proteins, nucleic acids and vitamins."]] },
    { subjectId: "mathematics", subjectName: "Mathematics", topics: [["Matrices", "Matrix operations, inverse and elementary transformations."], ["Continuity & Differentiability", "Continuity, chain rule and derivatives."], ["Integrals", "Indefinite, definite and application of integration."], ["Vectors & 3D Geometry", "Vector operations, lines and planes in space."], ["Probability", "Conditional probability, Bayes' theorem and distributions."]] },
  ],
};

// Starter syllabi for entrance, government-exam and coding pathways.
const generatedTopicSets: ExamTopicSet = {
  "neet-ug": [
    { subjectId: "physics", subjectName: "Physics", topics: [["Units & Measurements", "Dimensions, errors and significant figures."], ["Laws of Motion", "Force, friction, momentum and Newton's laws."], ["Work, Energy & Power", "Energy, power and conservation in mechanics."], ["Electrostatics", "Charges, electric field, potential and capacitors."], ["Current Electricity", "Resistors, cells and electric circuits."]] },
    { subjectId: "chemistry", subjectName: "Chemistry", topics: [["Some Basic Concepts", "Moles, stoichiometry and concentration."], ["Chemical Bonding", "Bonding, molecular geometry and hybridisation."], ["Equilibrium", "Chemical equilibria and acid-base balance."], ["Thermodynamics", "Enthalpy, entropy and reaction spontaneity."], ["Organic Functional Groups", "Naming and characteristic organic reactions."]] },
    { subjectId: "biology", subjectName: "Biology", topics: [["Cell: The Unit of Life", "Cell structure and organelles."], ["Human Physiology", "Digestion, respiration and circulation."], ["Genetics & Evolution", "Inheritance, molecular genetics and evolution."], ["Plant Physiology", "Photosynthesis, respiration and transport."], ["Ecology", "Populations, ecosystems and biodiversity."]] },
  ],
  "upsc-cse": [
    { subjectId: "history", subjectName: "History", topics: [["Ancient India", "Society, sources and major historical periods."], ["Medieval India", "Regional powers, administration and culture."], ["Modern India", "Colonial rule, reform and the national movement."], ["World History", "Major revolutions, conflicts and global change."], ["Art & Culture", "Architecture, literature, philosophy and heritage."]] },
    { subjectId: "polity", subjectName: "Polity", topics: [["Constitutional Framework", "Constitutional values, sources and structure."], ["Fundamental Rights", "Rights, duties and constitutional remedies."], ["Parliament", "Legislative process, functions and accountability."], ["Federalism", "Union-state relations and institutional roles."], ["Governance", "Transparency, citizen services and public policy."]] },
    { subjectId: "geography", subjectName: "Geography", topics: [["Physical Geography", "Landforms, climate and earth systems."], ["Indian Geography", "Physiography, rivers and monsoon patterns."], ["Resources", "Distribution, use and sustainability of resources."], ["Agriculture", "Cropping systems, irrigation and food security."], ["Environment", "Ecosystems, conservation and climate change."]] },
  ],
  "ssc-cgl": [
    { subjectId: "quantitative-aptitude", subjectName: "Quantitative Aptitude", topics: [["Percentages", "Comparisons, successive change and applications."], ["Ratio & Proportion", "Ratios, variation and sharing quantities."], ["Profit & Loss", "Cost price, selling price and discount."], ["Time & Work", "Work rates, efficiency and combined tasks."], ["Data Interpretation", "Tables, charts and quantitative comparisons."]] },
    { subjectId: "reasoning", subjectName: "Reasoning", topics: [["Analogy & Classification", "Pattern matching and identifying relationships."], ["Number Series", "Arithmetic and logical sequence patterns."], ["Coding-Decoding", "Rule-based symbol and letter transformations."], ["Syllogisms", "Deductive reasoning with categorical statements."], ["Spatial Reasoning", "Directions, ranking and visual patterns."]] },
    { subjectId: "english", subjectName: "English", topics: [["Vocabulary", "Contextual meaning, synonyms and antonyms."], ["Grammar", "Agreement, tense, articles and prepositions."], ["Sentence Improvement", "Clarity, correctness and concise revision."], ["Reading Comprehension", "Main ideas, inference and evidence."], ["Cloze & Error Spotting", "Context, usage and grammatical diagnosis."]] },
  ],
  "coding-foundations": [
    { subjectId: "programming", subjectName: "Programming", topics: [["Variables & Types", "Values, primitive types and safe conversion."], ["Control Flow", "Conditions, loops and Boolean logic."], ["Functions", "Parameters, return values and decomposition."], ["Object-Oriented Basics", "Classes, objects, encapsulation and composition."], ["Debugging & Testing", "Reproducible bugs, assertions and test cases."]] },
    { subjectId: "data-structures", subjectName: "Data Structures & Algorithms", topics: [["Arrays & Strings", "Traversal, indexing, mutation and common patterns."], ["Stacks & Queues", "LIFO/FIFO operations and use cases."], ["Hash Maps & Sets", "Lookup, counting and expected complexity."], ["Trees & Graphs", "Traversal, representation and connectivity."], ["Algorithmic Complexity", "Time/space costs and Big-O reasoning."]] },
    { subjectId: "web-development", subjectName: "Web Development", topics: [["HTML & Accessibility", "Semantic structure, forms and accessible names."], ["CSS Layout", "Responsive layout, box model and composition."], ["JavaScript in the Browser", "DOM, events and browser APIs."], ["HTTP & APIs", "Requests, JSON, status codes and error handling."], ["Frontend State", "Component state, forms and reliable UI updates."]] },
  ],
};

const completeCbseTopicSets: ExamTopicSet = {
  "cbse-class-10": [
    { subjectId: "mathematics", subjectName: "Mathematics", topics: [
      ["Real Numbers", "Fundamental Theorem of Arithmetic and proofs of irrationality."],
      ["Polynomials", "Zeros of polynomials and relationships between zeros and coefficients."],
      ["Pair of Linear Equations in Two Variables", "Graphical, substitution and elimination methods; consistency and applications."],
      ["Quadratic Equations", "Factorisation, quadratic formula, discriminant and applications."],
      ["Arithmetic Progressions", "Nth term, sums and applications of arithmetic progressions."],
      ["Coordinate Geometry", "Distance and section formulae in the coordinate plane."],
      ["Triangles", "Similarity, Basic Proportionality Theorem and related results."],
      ["Circles", "Tangents, the radius at the point of contact and equal tangent lengths."],
      ["Introduction to Trigonometry", "Ratios of acute angles, standard angles and relationships."],
      ["Trigonometric Identities", "Proof and use of the identity sin²A + cos²A = 1."],
      ["Heights and Distances", "Applications of trigonometric ratios to elevation and depression."],
      ["Areas Related to Circles", "Areas of sectors and segments and related perimeters."],
      ["Surface Areas and Volumes", "Surface area and volume of solids and combinations of solids."],
      ["Statistics", "Mean, median and mode of grouped data."],
      ["Probability", "Classical probability and simple event problems."],
    ] },
    { subjectId: "science", subjectName: "Science", topics: [
      ["Chemical Reactions and Equations", "Balanced equations and combination, decomposition, displacement, precipitation, redox and energy changes."],
      ["Acids, Bases and Salts", "Indicators, reactions, pH, neutralisation and common salts."],
      ["Metals and Non-metals", "Properties, reactivity, ionic compounds, metallurgy and corrosion."],
      ["Carbon and its Compounds", "Covalent bonding, hydrocarbons, functional groups, reactions, ethanol, ethanoic acid, soaps and detergents."],
      ["Periodic Classification of Elements", "Historical classifications and the modern periodic table. Formative-only: CBSE says this topic is not assessed in the year-end examination.", "formative-only"],
      ["Life Processes", "Nutrition, respiration, transport and excretion in plants and animals."],
      ["Control and Coordination", "Plant tropisms and hormones, nervous control, reflexes and animal hormones."],
      ["Reproduction", "Asexual and sexual reproduction, reproductive health and family planning."],
      ["Heredity", "Inheritance of traits, Mendel's contribution and sex determination. Formative-only under the CBSE Heredity and Evolution note.", "formative-only"],
      ["Evolution", "Acquired and inherited traits, speciation, fossils and evolutionary relationships. Formative-only: not assessed in the year-end examination.", "formative-only"],
      ["Light: Reflection and Refraction", "Spherical mirrors and lenses, ray diagrams, formulae, magnification and refraction."],
      ["The Human Eye and the Colourful World", "The eye, vision defects and correction, prism refraction, dispersion and scattering."],
      ["Electricity", "Current, potential difference, Ohm's law, resistance combinations, heating and electric power."],
      ["Magnetic Effects of Electric Current", "Magnetic fields and field lines, current-carrying wires and coils, force, AC and domestic circuits."],
      ["Motor, Electromagnetic Induction and Electric Generator", "Motor principle, electromagnetic induction and generator. Formative-only: CBSE excludes this content from year-end assessment.", "formative-only"],
      ["Our Environment", "Ecosystems, environmental problems, ozone depletion, waste and biodegradable substances."],
    ] },
    { subjectId: "social-science", subjectName: "Social Science", topics: [
      ["The Rise of Nationalism in Europe", "Revolutions, nationalism and the formation of nation-states in Europe."],
      ["Nationalism in India", "The national movement, collective belonging and mass mobilisation."],
      ["The Making of a Global World", "Pre-modern global links and the 19th-century world are board-exam content; later subtopics are included in the interdisciplinary project.", "board-and-project"],
      ["The Age of Industrialisation", "Pre- and post-industrialisation and its impact. Periodic-assessment-only topic, not evaluated in the Class X board examination.", "formative-only"],
      ["Print Culture and the Modern World", "Print technology from East Asia through Europe and India and its social effects."],
      ["Resources and Development", "Resource planning, land use and sustainable development."],
      ["Forest and Wildlife Resources", "Biodiversity, conservation and sustainable forest use."],
      ["Water Resources", "Water conservation and multipurpose river projects."],
      ["Agriculture", "Farming systems, crop production and challenges in Indian agriculture."],
      ["Minerals and Energy Resources", "Mineral and energy resource distribution and use."],
      ["Manufacturing Industries", "Industrial types, location factors, economic role and environmental effects."],
      ["Lifelines of National Economy", "Transport and communication links; map work is assessed in the board examination, while the chapter participates in project work.", "board-and-project"],
      ["Power-sharing", "Forms and value of power-sharing in democratic systems."],
      ["Federalism", "Federal features and how federalism works in India."],
      ["Gender, Religion and Caste", "Social differences and their expression in democratic politics."],
      ["Political Parties", "Party systems, functions and challenges in democracy."],
      ["Outcomes of Democracy", "How democratic institutions and processes are evaluated."],
      ["Development", "Income, development goals and sustainable development indicators."],
      ["Sectors of the Indian Economy", "Primary, secondary and tertiary sectors, employment and organised work."],
      ["Money and Credit", "Money, formal and informal credit and self-help groups."],
      ["Globalisation and the Indian Economy", "Global production, trade, WTO and fair globalisation; specified subtopics also form the interdisciplinary project.", "board-and-project"],
      ["Consumer Rights", "Consumer protection and awareness. Project-work chapter.", "project-map-only"],
    ] },
    { subjectId: "english", subjectName: "English Language and Literature", topics: [
      ["Reading Comprehension", "Discursive and case-based unseen passages, inference, interpretation and vocabulary."],
      ["Grammar", "Determiners, tenses, modals, subject–verb concord and reported speech."],
      ["Writing Skills", "Formal letters and analytical paragraphs based on maps, charts, graphs or cues."],
      ["Words and Expressions–II · Units 1–4", "Prescribed Class X English workbook Units 1 to 4."],
      ["Words and Expressions–II · Units 7–11", "Prescribed Class X English workbook Units 7 to 11."],
      ["A Letter to God", "First Flight · prose."],
      ["Nelson Mandela: Long Walk to Freedom", "First Flight · prose."],
      ["Stories About Flying", "First Flight · includes His First Flight and The Black Aeroplane."],
      ["From the Diary of Anne Frank", "First Flight · prose."],
      ["Glimpses of India", "First Flight · includes A Baker from Goa, Coorg and Tea from Assam."],
      ["Mijbil the Otter", "First Flight · prose."],
      ["Madam Rides the Bus", "First Flight · prose."],
      ["The Sermon at Benares", "First Flight · prose."],
      ["The Proposal", "First Flight · play."],
      ["Dust of Snow", "First Flight · poem."],
      ["Fire and Ice", "First Flight · poem."],
      ["A Tiger in the Zoo", "First Flight · poem."],
      ["How to Tell Wild Animals", "First Flight · poem."],
      ["The Ball Poem", "First Flight · poem."],
      ["Amanda!", "First Flight · poem."],
      ["The Trees", "First Flight · poem."],
      ["Fog", "First Flight · poem."],
      ["The Tale of Custard the Dragon", "First Flight · poem."],
      ["For Anne Gregory", "First Flight · poem."],
      ["A Triumph of Surgery", "Footprints Without Feet · supplementary reader."],
      ["The Thief's Story", "Footprints Without Feet · supplementary reader."],
      ["The Midnight Visitor", "Footprints Without Feet · supplementary reader."],
      ["A Question of Trust", "Footprints Without Feet · supplementary reader."],
      ["Footprints Without Feet", "Footprints Without Feet · supplementary reader."],
      ["The Making of a Scientist", "Footprints Without Feet · supplementary reader."],
      ["The Necklace", "Footprints Without Feet · supplementary reader."],
      ["Bholi", "Footprints Without Feet · supplementary reader."],
      ["The Book that Saved the Earth", "Footprints Without Feet · supplementary reader."],
    ] },
  ],
  "cbse-class-12": [
    { subjectId: "physics", subjectName: "Physics", topics: [
      ["Electric Charges and Fields", "Chapter 1 · Coulomb's law, electric fields, dipoles, flux and Gauss's law."],
      ["Electrostatic Potential and Capacitance", "Chapter 2 · potential, dielectrics, capacitors and stored energy."],
      ["Current Electricity", "Chapter 3 · current, drift velocity, Ohm's law, cells, Kirchhoff's rules and Wheatstone bridge."],
      ["Moving Charges and Magnetism", "Chapter 4 · magnetic fields, Biot–Savart and Ampere laws, forces, torque and galvanometers."],
      ["Magnetism and Matter", "Chapter 5 · bar magnets, magnetic fields and magnetic materials."],
      ["Electromagnetic Induction", "Chapter 6 · Faraday's laws, induced emf, Lenz's law and induction."],
      ["Alternating Current", "Chapter 7 · RMS values, reactance, LCR circuits, power, generators and transformers."],
      ["Electromagnetic Waves", "Chapter 8 · wave characteristics and the electromagnetic spectrum."],
      ["Ray Optics and Optical Instruments", "Chapter 9 · mirrors, refraction, lenses, prisms, microscopes and telescopes."],
      ["Wave Optics", "Chapter 10 · Huygens' principle, interference, Young's experiment and diffraction."],
      ["Dual Nature of Radiation and Matter", "Chapter 11 · photoelectric effect, photons and de Broglie matter waves."],
      ["Atoms", "Chapter 12 · Rutherford and Bohr models and hydrogen spectra."],
      ["Nuclei", "Chapter 13 · nuclear size and force, mass defect, binding energy, fission and fusion."],
      ["Semiconductor Electronics: Materials, Devices and Simple Circuits", "Chapter 14 · semiconductor materials, devices and simple circuits."],
    ] },
    { subjectId: "chemistry", subjectName: "Chemistry", topics: [
      ["Solutions", "Concentration, solubility, vapour pressure and colligative properties."],
      ["Electrochemistry", "Electrochemical cells, Nernst equation, conductance, electrolysis, batteries and corrosion."],
      ["Chemical Kinetics", "Rates, rate laws, integrated equations and temperature dependence."],
      ["d- and f-Block Elements", "Electronic configurations, transition elements, lanthanoids and actinoids."],
      ["Coordination Compounds", "Nomenclature, isomerism, bonding and applications."],
      ["Haloalkanes and Haloarenes", "Classification, preparation, properties and reactions of halogen compounds."],
      ["Alcohols, Phenols and Ethers", "Functional-group structures, nomenclature, properties and reactions."],
      ["Aldehydes, Ketones and Carboxylic Acids", "Carbonyl and carboxyl groups, preparation, reactions and uses."],
      ["Amines", "Classification, preparation, properties, reactions and diazonium salts."],
      ["Biomolecules", "Carbohydrates, proteins, enzymes, vitamins, nucleic acids and hormones."],
      ["Surface Chemistry", "Adsorption, colloids and emulsions. Formative-only under the CBSE 2026–27 curriculum.", "formative-only"],
      ["General Principles and Processes of Isolation of Elements", "Principles and processes of metal extraction and refining. Formative-only.", "formative-only"],
      ["Polymers", "Polymerisation, homopolymers and copolymers. Formative-only.", "formative-only"],
      ["Chemistry in Everyday Life", "Selected medicinal and food chemicals. Formative-only.", "formative-only"],
    ] },
    { subjectId: "mathematics", subjectName: "Mathematics", topics: [
      ["Relations and Functions", "Types of relations and one-to-one and onto functions."],
      ["Inverse Trigonometric Functions", "Principal value branches, domains, ranges and graphs."],
      ["Matrices", "Matrix types and operations, transpose, inverse and properties."],
      ["Determinants", "Minors, cofactors, area, adjoint, inverse and linear systems."],
      ["Continuity and Differentiability", "Continuity, derivatives, chain rule, implicit/parametric and higher derivatives."],
      ["Applications of Derivatives", "Rates of change, increasing/decreasing functions, maxima and minima."],
      ["Integrals", "Integration methods, definite integrals and the Fundamental Theorem of Calculus."],
      ["Application of Integrals", "Areas under simple curves, including standard lines, circles, parabolas and ellipses."],
      ["Differential Equations", "Order, degree, solutions, separation of variables and first-order equations."],
      ["Vectors", "Vector operations, direction ratios, dot product and cross product."],
      ["Three-dimensional Geometry", "Lines in space, equations, angles and shortest distance between skew lines."],
      ["Linear Programming", "Constraints, objective functions, feasible regions and graphical optimisation."],
      ["Probability", "Conditional probability, independent events, total probability and Bayes' theorem."],
    ] },
  ],
};

function flattenTopicSets(
  topicSets: ExamTopicSet,
  idOverrides: Record<string, string> = {},
): StudyTopic[] {
  return Object.entries(topicSets).flatMap(([examId, groups]) =>
    groups.flatMap(group => group.topics.map(([name, description, syllabusStatus], index) => {
      const key = `${examId}:${group.subjectId}:${name}`;
      const generatedId = `${examId}-${group.subjectId}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
      return {
        id: idOverrides[key] ?? generatedId,
        examId,
        subjectId: group.subjectId,
        subjectName: group.subjectName,
        name,
        description,
        sortOrder: index + 1,
        ...(syllabusStatus ? { syllabusStatus } : {}),
      };
    })),
  );
}

export const demoTopics = flattenTopicSets(seededTopicSets);
export const generatedTopics = flattenTopicSets(generatedTopicSets);

const seededCbseTopicIds: Record<string, string> = {
  "cbse-class-12:physics:Electric Charges and Fields": "cbse-class-12-physics-electric-charges-fields",
  "cbse-class-12:physics:Electrostatic Potential and Capacitance": "cbse-class-12-physics-electrostatic-potential",
  "cbse-class-12:physics:Current Electricity": "cbse-class-12-physics-current-electricity",
  "cbse-class-12:physics:Ray Optics and Optical Instruments": "cbse-class-12-physics-ray-optics",
  "cbse-class-12:physics:Dual Nature of Radiation and Matter": "cbse-class-12-physics-dual-nature-of-matter",
  "cbse-class-12:chemistry:Solutions": "cbse-class-12-chemistry-solutions",
  "cbse-class-12:chemistry:Electrochemistry": "cbse-class-12-chemistry-electrochemistry",
  "cbse-class-12:chemistry:Chemical Kinetics": "cbse-class-12-chemistry-chemical-kinetics",
  "cbse-class-12:chemistry:Coordination Compounds": "cbse-class-12-chemistry-coordination-compounds",
  "cbse-class-12:chemistry:Biomolecules": "cbse-class-12-chemistry-biomolecules",
  "cbse-class-12:mathematics:Matrices": "cbse-class-12-mathematics-matrices",
  "cbse-class-12:mathematics:Continuity and Differentiability": "cbse-class-12-mathematics-continuity-differentiability",
  "cbse-class-12:mathematics:Integrals": "cbse-class-12-mathematics-integrals",
  "cbse-class-12:mathematics:Vectors": "cbse-class-12-mathematics-vectors-3d-geometry",
  "cbse-class-12:mathematics:Probability": "cbse-class-12-mathematics-probability",
};

export const cbseSyllabusTopics = flattenTopicSets(completeCbseTopicSets, seededCbseTopicIds);
export const pathwayTopics = [
  ...demoTopics.filter(topic => topic.examId !== "cbse-class-12"),
  ...generatedTopics,
  ...cbseSyllabusTopics,
];
export const demoExamIds = ["cbse-class-12", "jee-main"] as const;

export function topicsForExam(examId: string): StudyTopic[] {
  return pathwayTopics.filter(topic => topic.examId === examId);
}

export function subjectsForExam(examId: string): { id: string; name: string }[] {
  const exam = examCatalog.find(item => item.id === examId);
  return (exam?.subjects ?? []).map(id => {
    const subject = subjectCatalog.find(subject => subject.id === id);
    return { id, name: subject?.name ?? id.replace(/-/g, " ").replace(/\b\w/g, letter => letter.toUpperCase()) };
  });
}

export function getTopic(topicId: string): StudyTopic | undefined {
  return pathwayTopics.find(topic => topic.id === topicId);
}

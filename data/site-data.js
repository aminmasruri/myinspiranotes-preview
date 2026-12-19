/* Auto-synced from data/site-data.json */
window.MYIN_DEFAULT_DATA = {
  "version": 3,
  "updatedAt": "2026-12-05T15:02:00+07:00",
  "theme": {
    "sidebarBgTop": "#20719c",
    "sidebarBgMid": "#185a7d",
    "sidebarBgBottom": "#0c354d",
    "sidebarText": "#ffffff",
    "sidebarActiveBg": "rgba(255, 245, 191, 0.16)",
    "sidebarActiveText": "#fff5bf",
    "brandPrimary": "#20719c",
    "brandDark": "#0c354d",
    "accentMagenta": "#b8296b",
    "accentGreen": "#248a62",
    "fontFamily": "Open Sans",
    "fontScale": 100
  },
  "branding": {
    "siteName": "MyInspiraNotes",
    "sidebarLogo": "logo_full_white.png",
    "headerLogo": "logo_full_blue.png",
    "footerLogo": "logo_myin.png",
    "copyrightTitle": "© 2026 MyInspiraNotes",
    "copyrightSub": "All rights reserved."
  },
  "menuTree": [
    {
      "id": "subj-as-a-bio",
      "title": "AS & A Level Biology",
      "open": true,
      "topics": [
        {
          "id": "topic-energy-respiration",
          "title": "Energy and Respiration",
          "open": true,
          "lessons": [
            "energy",
            "aerobic",
            "mitochondrion",
            "anaerobic",
            "substrates"
          ]
        },
        {
          "id": "topic-inheritance",
          "title": "Inheritance",
          "open": true,
          "lessons": [
            "reproduction",
            "meiosis"
          ]
        }
      ],
      "qualification": "ial",
      "board": "cambridge"
    },
    {
      "id": "subj-as-a-chem",
      "title": "AS & A Level Chemistry",
      "open": true,
      "topics": [
        {
          "id": "topic-electrochemistry",
          "title": "Electrochemistry",
          "open": true,
          "lessons": [
            "electrode-potentials"
          ]
        }
      ],
      "qualification": "ial",
      "board": "cambridge"
    },
    {
      "id": "subj-as-chem",
      "title": "AS Level Chemistry",
      "qualification": "ias",
      "board": "cambridge",
      "open": true,
      "topics": [
        {
          "id": "unit-as-organic-chemistry",
          "title": "Organic Chemistry",
          "open": true,
          "topics": [
            {
              "id": "topic-as-organic-chemistry",
              "title": "Introduction to Organic Chemistry",
              "open": true,
              "lessons": [
                "what-is-organic-chemistry",
                "representing-organic-molecules",
                "introducing-functional-groups",
                "naming-organic-molecules"
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "subj-as-a-phys",
      "title": "AS & A Level Physics",
      "qualification": "ial",
      "open": false,
      "topics": [],
      "board": "cambridge"
    },
    {
      "id": "subj-igcse-bio",
      "title": "IGCSE Biology",
      "qualification": "igcse",
      "open": false,
      "topics": [],
      "board": "cambridge"
    },
    {
      "id": "subj-igcse-chem",
      "title": "IGCSE Chemistry",
      "qualification": "igcse",
      "open": false,
      "topics": [],
      "board": "cambridge"
    },
    {
      "id": "subj-igcse-phys",
      "title": "IGCSE Physics",
      "qualification": "igcse",
      "open": true,
      "topics": [
        {
          "id": "topic-igcse-waves",
          "title": "Waves",
          "open": true,
          "lessons": [
            "wave-properties"
          ]
        }
      ],
      "board": "cambridge"
    }
  ],
  "lessons": {
    "energy": {
      "id": "energy",
      "slug": "energy",
      "status": "published",
      "title": "Energy",
      "deliveryMode": "package",
      "packagePath": "lessons/cambridge/ial/biology/energy-and-respiration/energy",
      "hasJs": false,
      "hasCss": false,
      "smartObjective": "By the end of this lesson, you will be able to outline why living organisms require energy, describe the molecular structure and stepwise hydrolysis of ATP, ADP, and AMP, and explain why ATP is suited as the universal energy currency of cells.",
      "indicators": [
        {
          "dotColor": "blue",
          "boldPrefix": "Need for Energy:",
          "text": "Outline the need for energy in living organisms, illustrated by active transport, movement, and anabolic reactions such as DNA replication and protein synthesis.",
          "slideIndex": 0
        },
        {
          "dotColor": "green",
          "boldPrefix": "Apply Energy Concepts:",
          "text": "Classify real cellular scenarios into active transport, movement, or anabolic reactions and distinguish cellular respiration from combustion.",
          "slideIndex": 1
        },
        {
          "dotColor": "magenta",
          "boldPrefix": "ATP, ADP, AMP & Currency Features:",
          "text": "Describe ATP as a phosphorylated nucleotide (adenine, ribose, 3 phosphates), state its stepwise hydrolysis energy (30.5, 30.5, 14.2 kJ mol⁻¹), and explain why it is the universal energy currency.",
          "slideIndex": 2
        },
        {
          "dotColor": "yellow",
          "boldPrefix": "ATP Synthesis & Practice:",
          "text": "State that ATP is synthesised by substrate-linked reactions and chemiosmosis (mitochondria and chloroplasts) and solve ATP structure and hydrolysis practice questions.",
          "slideIndex": 3
        }
      ]
    },
    "aerobic": {
      "id": "aerobic",
      "slug": "aerobic-respiration",
      "status": "published",
      "title": "Aerobic Respiration",
      "deliveryMode": "package",
      "packagePath": "lessons/cambridge/ial/biology/energy-and-respiration/aerobic",
      "hasJs": false,
      "hasCss": false,
      "smartObjective": "By the end of this lesson, you will be able to accurately map and explain the four stages of aerobic respiration in eukaryotic cells—linking their cellular locations, carbon changes, coenzymes (NAD, FAD, CoA), and chemiosmotic ATP synthesis.",
      "indicators": [
        {
          "dotColor": "blue",
          "boldPrefix": "Locations:",
          "text": "State where each stage occurs — glycolysis in the cytoplasm, link reaction and Krebs cycle in the mitochondrial matrix, and oxidative phosphorylation on the inner mitochondrial membrane.",
          "slideIndex": 0
        },
        {
          "dotColor": "green",
          "boldPrefix": "Glycolysis:",
          "text": "Outline phosphorylation of glucose (6C), splitting of fructose 1,6-bisphosphate (6C) into two triose phosphates (3C), and oxidation to pyruvate (3C) producing ATP and reduced NAD.",
          "slideIndex": 1
        },
        {
          "dotColor": "magenta",
          "boldPrefix": "Link Reaction:",
          "text": "Explain pyruvate entry into mitochondria when O₂ is available, and describe decarboxylation, dehydrogenation, and Coenzyme A transferring acetyl (2C) groups.",
          "slideIndex": 2
        },
        {
          "dotColor": "yellow",
          "boldPrefix": "Krebs Cycle & Coenzymes:",
          "text": "Outline citrate (6C) formation from oxaloacetate (4C) and acetyl CoA (2C), regeneration of oxaloacetate via decarboxylation and dehydrogenation, and how NAD and FAD transfer hydrogen to the inner membrane.",
          "slideIndex": 3
        },
        {
          "dotColor": "darkblue",
          "boldPrefix": "Oxidative Phosphorylation:",
          "text": "Explain H splitting into H⁺ and energetic e⁻, e⁻ energy pumping H⁺ across the inner membrane, H⁺ diffusing back via ATP synthase to make ATP, and O₂ forming water as final electron acceptor.",
          "slideIndex": 4
        },
        {
          "dotColor": "blue",
          "boldPrefix": "Mitochondria & Anaerobic Link:",
          "text": "Relate mitochondrial structure to function and outline lactate fermentation (mammals) and ethanol fermentation (yeast) in anaerobic conditions.",
          "slideIndex": 7
        }
      ]
    },
    "mitochondrion": {
      "id": "mitochondrion",
      "slug": "mitochondrion",
      "status": "published",
      "title": "Mitochondrion",
      "deliveryMode": "package",
      "packagePath": "lessons/cambridge/ial/biology/energy-and-respiration/mitochondrion",
      "hasJs": false,
      "hasCss": false,
      "smartObjective": "By the end of this lesson, you will be able to identify the ultrastructure of a mitochondrion on a transmission electron micrograph (TEM) and relate each structure—outer membrane, cristae, intermembrane space, and matrix—to its role in aerobic respiration.",
      "indicators": [
        {
          "dotColor": "blue",
          "boldPrefix": "Mitochondrial Ultrastructure (TEM):",
          "text": "Identify the smooth outer membrane, folded inner membrane (cristae), intermembrane space, and granular matrix on a labelled TEM micrograph.",
          "slideIndex": 0
        },
        {
          "dotColor": "green",
          "boldPrefix": "Structure–Function Links:",
          "text": "Explain how cristae surface area, 9 nm stalked ATP synthase particles, low intermembrane pH, and 70S ribosomes/circular DNA support mitochondrial function.",
          "slideIndex": 1
        }
      ]
    },
    "anaerobic": {
      "id": "anaerobic",
      "slug": "anaerobic-respiration",
      "status": "published",
      "title": "Anaerobic Respiration",
      "deliveryMode": "package",
      "packagePath": "lessons/cambridge/ial/biology/energy-and-respiration/anaerobic",
      "hasJs": false,
      "hasCss": false,
      "smartObjective": "By the end of this lesson, you will be able to outline lactate fermentation in mammals and ethanol fermentation in yeast, explain why anaerobic ATP yield is much lower than aerobic yield, and explain how rice is adapted to grow with submerged roots.",
      "indicators": [
        {
          "dotColor": "magenta",
          "boldPrefix": "Lactate & Ethanol Fermentation:",
          "text": "Outline how glycolysis continues in the cytoplasm by regenerating oxidised NAD via lactate (mammals) or ethanal → ethanol + CO₂ (yeast).",
          "slideIndex": 0
        },
        {
          "dotColor": "green",
          "boldPrefix": "Rice Adaptations:",
          "text": "Explain faster stem growth, aerenchyma air spaces in roots/stems, and ethanol fermentation with ethanol tolerance in submerged rice roots.",
          "slideIndex": 1
        },
        {
          "dotColor": "blue",
          "boldPrefix": "Compare & Apply:",
          "text": "Distinguish lactate and ethanol pathways and explain why aerobic respiration yields far more ATP than anaerobic respiration.",
          "slideIndex": 2
        }
      ]
    },
    "substrates": {
      "id": "substrates",
      "slug": "respiratory-substrates",
      "status": "published",
      "title": "Respiratory Substrates",
      "deliveryMode": "package",
      "packagePath": "lessons/cambridge/ial/biology/energy-and-respiration/substrates",
      "hasJs": false,
      "hasCss": false,
      "smartObjective": "By the end of this lesson, you will be able to explain the relative energy densities of carbohydrates, lipids, and proteins, calculate Respiratory Quotient (RQ) values from equations, and use a virtual respirometer to measure O₂ uptake and determine RQ.",
      "indicators": [
        {
          "dotColor": "magenta",
          "boldPrefix": "Energy Values of Substrates:",
          "text": "Explain why lipids (39.4 kJ g⁻¹) release more than twice as much energy per gram as carbohydrates (15.8 kJ g⁻¹) and proteins (17.0 kJ g⁻¹).",
          "slideIndex": 0
        },
        {
          "dotColor": "blue",
          "boldPrefix": "Respiratory Quotient (RQ):",
          "text": "State RQ = CO₂ produced / O₂ taken in and follow step-by-step calculations from balanced respiration equations.",
          "slideIndex": 1
        },
        {
          "dotColor": "green",
          "boldPrefix": "Calculate RQ Values:",
          "text": "Calculate RQ to 2 decimal places from balanced equations and identify the respiratory substrate.",
          "slideIndex": 2
        },
        {
          "dotColor": "blue",
          "boldPrefix": "Respirometer Practical Simulator:",
          "text": "Measure O₂ uptake with KOH and net gas change without KOH at controlled temperatures to determine RQ of seeds and invertebrates.",
          "slideIndex": 3
        }
      ]
    },
    "electrode-potentials": {
      "id": "electrode-potentials",
      "slug": "electrode-potentials",
      "status": "published",
      "title": "Electrode Potentials",
      "deliveryMode": "package",
      "packagePath": "lessons/cambridge/ial/chemistry/electrochemistry/electrode-potentials",
      "hasJs": false,
      "hasCss": false,
      "smartObjective": "By the end of this lesson, you will be able to define standard electrode (reduction) potential (E⦵), describe the standard hydrogen electrode (SHE) and its standard operating conditions, and describe methods used to measure E⦵ for metals or non-metals in contact with their aqueous ions and for ions of the same element in different oxidation states.",
      "indicators": [
        {
          "dotColor": "blue",
          "boldPrefix": "Define Standard Electrode Potential:",
          "text": "Define standard electrode (reduction) potential, E⦵, as the voltage produced when a standard half-cell (1.00 mol dm⁻³ ions, 298 K, 101 kPa gases) is connected to a standard hydrogen electrode.",
          "slideIndex": 0
        },
        {
          "dotColor": "magenta",
          "boldPrefix": "Standard Hydrogen Electrode (SHE):",
          "text": "Describe the SHE (H₂ gas at 101 kPa / 1 atm, 1.00 mol dm⁻³ H⁺(aq), 298 K, platinum electrode coated with platinum black; E⦵ = 0.00 V) and explain why platinum black is used.",
          "slideIndex": 1
        },
        {
          "dotColor": "green",
          "boldPrefix": "Measure E⦵ (Metals & Non-Metals):",
          "text": "Describe how to measure E⦵ for metal/metal-ion half-cells (pure metal rod in 1.00 mol dm⁻³ ions) and non-metal/non-metal-ion half-cells (inert Pt electrode in contact with element and 1.00 mol dm⁻³ ions), using a high-resistance voltmeter and KNO₃(aq) salt bridge.",
          "slideIndex": 2
        },
        {
          "dotColor": "yellow",
          "boldPrefix": "Measure E⦵ (Ion / Ion Systems):",
          "text": "Describe how to measure E⦵ for ions of the same element in different oxidation states (e.g. Fe³⁺/Fe²⁺, MnO₄⁻/Mn²⁺, VO²⁺/V³⁺) using an inert Pt electrode with each aqueous ion (and H⁺ if required) at 1.00 mol dm⁻³.",
          "slideIndex": 3
        },
        {
          "dotColor": "magenta",
          "boldPrefix": "Apply & Practice:",
          "text": "Classify half-cell setups by electrode type and solve exam-style questions on SHE conditions, salt bridges, polarity, and electron flow.",
          "slideIndex": 4
        }
      ]
    },
    "reproduction": {
      "id": "reproduction",
      "slug": "reproduction",
      "status": "published",
      "title": "Reproduction",
      "deliveryMode": "package",
      "packagePath": "lessons/cambridge/ial/biology/inheritance/reproduction",
      "hasJs": false,
      "hasCss": false,
      "smartObjective": "By the end of this lesson, you will be able to explain the meanings of haploid (n) and diploid (2n), describe homologous pairs of chromosomes using a human karyogram, and explain why a reduction division is essential in the production of gametes during sexual reproduction.",
      "indicators": [
        {
          "dotColor": "blue",
          "boldPrefix": "Haploid (n) & Diploid (2n):",
          "text": "Explain the meanings of the terms haploid (n) and diploid (2n) in the context of sexual reproduction, gametes, fertilisation, and zygote formation.",
          "slideIndex": 0
        },
        {
          "dotColor": "magenta",
          "boldPrefix": "Homologous Pairs & Karyogram:",
          "text": "Explain what is meant by homologous pairs of chromosomes and interpret a human karyogram.",
          "slideIndex": 1
        },
        {
          "dotColor": "green",
          "boldPrefix": "Need for Reduction Division:",
          "text": "Explain the need for a reduction division in the production of gametes so that the diploid number (2n) is restored at fertilisation and kept constant across generations.",
          "slideIndex": 2
        },
        {
          "dotColor": "yellow",
          "boldPrefix": "Key Terms Flashcards & Check:",
          "text": "Master key inheritance vocabulary with interactive flashcards and apply ploidy and karyogram concepts to exam-style questions.",
          "slideIndex": 3
        }
      ]
    },
    "meiosis": {
      "id": "meiosis",
      "slug": "meiosis",
      "status": "published",
      "title": "Meiosis",
      "deliveryMode": "package",
      "packagePath": "lessons/cambridge/ial/biology/inheritance/meiosis",
      "hasJs": false,
      "hasCss": false,
      "smartObjective": "By the end of this lesson, you will be able to describe the behaviour of chromosomes, the nuclear envelope, the cell surface membrane, and the spindle through all eight stages of meiosis I and II, distinguish meiosis from mitosis, and explain how crossing over, independent assortment, and random fertilisation generate genetic variation.",
      "indicators": [
        {
          "dotColor": "blue",
          "boldPrefix": "All 8 Stages of Meiosis:",
          "text": "Describe the behaviour of chromosomes, nuclear envelope, cell surface membrane, and spindle in prophase I, metaphase I, anaphase I, telophase I, prophase II, metaphase II, anaphase II, and telophase II in plant and animal cells.",
          "slideIndex": 0
        },
        {
          "dotColor": "magenta",
          "boldPrefix": "Meiosis I, Meiosis II & Mitosis:",
          "text": "Compare the outcomes of meiosis I (reduction division), meiosis II, and mitosis, and interpret diagrams of cells in different stages of meiosis.",
          "slideIndex": 1
        },
        {
          "dotColor": "green",
          "boldPrefix": "Genetic Variation:",
          "text": "Explain how crossing over (prophase I), random orientation / independent assortment (metaphase I & II), and random fusion of gametes at fertilisation produce genetically different gametes and individuals.",
          "slideIndex": 2
        },
        {
          "dotColor": "yellow",
          "boldPrefix": "Photomicrograph Stage Identification:",
          "text": "Interpret real Lilium photomicrographs of cells in different stages of meiosis and identify the main stages.",
          "slideIndex": 3
        },
        {
          "dotColor": "blue",
          "boldPrefix": "Cell Diagram Stage Identification:",
          "text": "Interpret biological diagrams of cells across all 8 stages of meiosis I and II and identify each stage from chromosome, spindle, and nuclear envelope behaviour.",
          "slideIndex": 4
        },
        {
          "dotColor": "magenta",
          "boldPrefix": "Exam-Style Quick Check:",
          "text": "Apply meiosis, chiasmata, crossing over, independent assortment, and ploidy concepts to exam-style questions.",
          "slideIndex": 5
        }
      ]
    },
    "wave-properties": {
      "id": "wave-properties",
      "slug": "wave-properties",
      "status": "published",
      "title": "General Wave Properties",
      "deliveryMode": "package",
      "packagePath": "lessons/igcse/physics/waves/wave-properties",
      "hasJs": true,
      "smartObjective": "By the end of this lesson, you will be able to describe wave motion as energy transfer without net matter transfer, distinguish transverse and longitudinal waves, define amplitude, wavelength, frequency, and wave speed, and apply v = f × λ."
    },
    "what-is-organic-chemistry": {
      "id": "what-is-organic-chemistry",
      "slug": "what-is-organic-chemistry",
      "status": "published",
      "title": "What Is Organic Chemistry?",
      "deliveryMode": "package",
      "packagePath": "lessons/cambridge/ias/chemistry/organic-chemistry/what-is-organic-chemistry",
      "hasJs": true,
      "hasCss": true,
      "smartObjective": "Explain the origin of organic chemistry and use typical bonding patterns to build carbon compounds.",
      "indicators": [
        {
          "dotColor": "blue",
          "boldPrefix": "Origins",
          "text": "Explain why making urea changed ideas about organic compounds.",
          "slideIndex": 0
        },
        {
          "dotColor": "green",
          "boldPrefix": "Carbon",
          "text": "Relate four covalent bonds to the diversity of carbon structures.",
          "slideIndex": 1
        },
        {
          "dotColor": "magenta",
          "boldPrefix": "Practice",
          "text": "Build a connected molecule using every atom and check each bond count.",
          "slideIndex": 2
        }
      ]
    },
    "representing-organic-molecules": {
      "id": "representing-organic-molecules",
      "slug": "representing-organic-molecules",
      "status": "published",
      "title": "Representing Organic Molecules",
      "deliveryMode": "package",
      "packagePath": "lessons/cambridge/ias/chemistry/organic-chemistry/representing-organic-molecules",
      "hasJs": true,
      "hasCss": true,
      "smartObjective": "Interpret and use general, structural, displayed and skeletal formulae, and derive molecular and empirical formulae from organic structures.",
      "indicators": [
        {
          "dotColor": "blue",
          "boldPrefix": "Formula representations:",
          "text": "Distinguish all six kinds of formula.",
          "slideIndex": 0
        },
        {
          "dotColor": "green",
          "boldPrefix": "Worked examples:",
          "text": "Translate between displayed, structural and skeletal formulae.",
          "slideIndex": 1
        },
        {
          "dotColor": "magenta",
          "boldPrefix": "Deduction and practice:",
          "text": "Apply general formulae and derive molecular and empirical formulae.",
          "slideIndex": 4
        }
      ]
    },
    "introducing-functional-groups": {
      "id": "introducing-functional-groups",
      "slug": "introducing-functional-groups",
      "status": "published",
      "title": "Functional Groups",
      "deliveryMode": "package",
      "packagePath": "lessons/cambridge/ias/chemistry/organic-chemistry/introducing-functional-groups",
      "hasJs": true,
      "hasCss": true,
      "smartObjective": "Identify functional groups and classify common AS Level organic compounds from structural formulae, including primary, secondary and tertiary alcohols.",
      "indicators": [
        {
          "dotColor": "blue",
          "boldPrefix": "Functional groups:",
          "text": "Define a functional group and distinguish hydrocarbons from other classes.",
          "slideIndex": 0
        },
        {
          "dotColor": "green",
          "boldPrefix": "Recognise classes:",
          "text": "Identify common oxygen-, nitrogen- and halogen-containing groups and classify alcohols.",
          "slideIndex": 2
        },
        {
          "dotColor": "magenta",
          "boldPrefix": "Apply understanding:",
          "text": "Identify functional groups in 15 structures, including molecules with multiple groups.",
          "slideIndex": 6
        }
      ]
    },
    "naming-organic-molecules": {
      "id": "naming-organic-molecules",
      "slug": "naming-organic-molecules",
      "title": "Naming Organic Molecules",
      "status": "published",
      "deliveryMode": "package",
      "hasJs": true,
      "hasCss": true,
      "smartObjective": "Use systematic names to describe simple aliphatic molecules and draw structures from their names.",
      "indicators": [
        {
          "dotColor": "blue",
          "boldPrefix": "Parts of a name",
          "text": "Match the prefix, stem, bond ending and suffix to the structure.",
          "slideIndex": 0
        },
        {
          "dotColor": "blue",
          "boldPrefix": "Parent chain",
          "text": "Choose the chain and number its branches.",
          "slideIndex": 2
        },
        {
          "dotColor": "green",
          "boldPrefix": "Functional groups",
          "text": "Choose the correct prefixes, suffixes and positions.",
          "slideIndex": 5
        },
        {
          "dotColor": "magenta",
          "boldPrefix": "Practice",
          "text": "Translate between names and structures.",
          "slideIndex": 11
        }
      ],
      "packagePath": "lessons/cambridge/ias/chemistry/organic-chemistry/naming-organic-molecules"
    }
  },
  "security": {
    "protectMedia": true,
    "protectShortcuts": true,
    "blockPrint": true,
    "watermarkText": ""
  }
};

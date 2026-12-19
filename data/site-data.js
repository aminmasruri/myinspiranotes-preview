/**
 * MyInspiraNotes — Site & Course CMS Data Store
 */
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
      ],
      "slides": [
        {
          "id": "energy-s0",
          "type": "builtin",
          "builtinDeck": "energy",
          "builtinIndex": 0,
          "title": "The Need for Energy in Living Organisms",
          "pillText": "12.1 Energy",
          "pillColor": "blue",
          "subtitle": "Source of cellular energy and what living organisms use it for"
        },
        {
          "id": "energy-s1",
          "type": "builtin",
          "builtinDeck": "energy",
          "builtinIndex": 1,
          "title": "Practice: The Need for Energy",
          "pillText": "Practice 1",
          "pillColor": "green",
          "subtitle": "Classify cellular processes & test your understanding of cellular energy",
          "classifierChoices": [
            "Active Transport",
            "Movement",
            "Anabolic Reaction"
          ],
          "classifierItems": [
            {
              "prompt": "Pumping mineral ions from soil into root hair cells against a concentration gradient",
              "ans": 0,
              "explain": "Active transport uses membrane carrier pumps and ATP to move ions against their concentration gradient."
            },
            {
              "prompt": "Synthesising a new DNA strand during DNA replication before cell division",
              "ans": 2,
              "explain": "DNA replication joins small nucleotides into a large polymer — a classic anabolic reaction."
            },
            {
              "prompt": "Transporting a newly made protein in a vesicle from a ribosome to the Golgi apparatus",
              "ans": 1,
              "explain": "Intracellular transport of proteins and organelles is an example of cellular movement requiring ATP."
            },
            {
              "prompt": "Joining amino acids on ribosomes during protein synthesis",
              "ans": 2,
              "explain": "Building polypeptides from amino acids is an anabolic reaction that requires energy from ATP."
            },
            {
              "prompt": "Contraction of skeletal muscle fibres during sprinting",
              "ans": 1,
              "explain": "Muscle contraction is whole-tissue/organ movement powered directly by ATP hydrolysis."
            },
            {
              "prompt": "Sodium-potassium (Na⁺/K⁺) pump restoring ion gradients across a neurone membrane",
              "ans": 0,
              "explain": "Moving Na⁺ and K⁺ against their concentration gradients is active transport."
            }
          ],
          "quizBank": [
            {
              "q": "Why does cellular respiration release energy from glucose in many small enzyme-catalysed steps rather than in one step like combustion?",
              "options": [
                "So energy is released in small quantities that can be trapped in ATP without damaging cells with sudden heat",
                "Because glucose cannot react with oxygen unless temperatures exceed 100 °C",
                "So that zero heat energy is ever lost from living organisms",
                "Because enzymes can only catalyse catabolic reactions in plants"
              ],
              "ans": 0,
              "explain": "Correct! Small controlled steps allow energy to be trapped in ATP while preventing destructive heat release."
            },
            {
              "q": "Which of the following is an example of an anabolic reaction?",
              "options": [
                "Hydrolysis of starch into maltose",
                "Breakdown of glucose to pyruvate in glycolysis",
                "Synthesis of proteins from amino acids",
                "Diffusion of oxygen across alveolar walls"
              ],
              "ans": 2,
              "explain": "Correct! Anabolic reactions build large complex molecules (like proteins and DNA) from smaller ones."
            },
            {
              "q": "For most living organisms, where does the energy locked in organic nutrients originally come from?",
              "options": [
                "Geothermal heat absorbed by roots",
                "Sunlight captured by photosynthetic organisms",
                "Inorganic phosphate ions in drinking water",
                "Oxygen gas diffusing from the atmosphere"
              ],
              "ans": 1,
              "explain": "Correct! Autotrophs capture sunlight in photosynthesis and transfer it to chemical potential energy in organic molecules."
            },
            {
              "q": "What useful role does the small amount of heat lost during cellular respiration play in mammals and birds?",
              "options": [
                "It directly phosphorylates ADP to ATP",
                "It helps maintain a constant body temperature",
                "It replaces the need for active transport",
                "It drives photosynthesis inside mitochondria"
              ],
              "ans": 1,
              "explain": "Correct! Heat released during metabolic steps helps endothermic animals regulate their body temperature."
            }
          ]
        },
        {
          "id": "energy-s2",
          "type": "builtin",
          "builtinDeck": "energy",
          "builtinIndex": 2,
          "title": "Structure of ATP, ADP, AMP & Universal Energy Currency",
          "pillText": "12.1 ATP Structure",
          "pillColor": "magenta",
          "subtitle": "Click ATP, ADP, or AMP to compare their chemical structure & energy released per phosphate removed"
        },
        {
          "id": "energy-s3",
          "type": "builtin",
          "builtinDeck": "energy",
          "builtinIndex": 3,
          "title": "Practice: Structure of ATP, ADP & AMP",
          "pillText": "Practice 2",
          "pillColor": "magenta",
          "subtitle": "Match ATP / ADP / AMP components, calculate hydrolysis energy & self-check",
          "classifierItems": [
            {
              "prompt": "Which three components make up one molecule of ATP?",
              "choices": [
                "Adenine + deoxyribose + 3 phosphates",
                "Adenine + ribose + 3 phosphates",
                "Thymine + ribose + 2 phosphates"
              ],
              "ans": 1,
              "explain": "ATP is a phosphorylated nucleotide made of adenine (base), ribose (pentose sugar), and 3 phosphate groups."
            },
            {
              "prompt": "What makes up the nucleoside 'Adenosine'?",
              "choices": [
                "Adenine + ribose",
                "Adenine + 1 phosphate",
                "Ribose + 3 phosphates"
              ],
              "ans": 0,
              "explain": "Adenosine = Adenine + Ribose (without any phosphate groups attached)."
            },
            {
              "prompt": "How much energy is released when 1 mole of ATP is hydrolysed to ADP + Pᵢ?",
              "choices": [
                "14.2 kJ mol⁻¹",
                "30.5 kJ mol⁻¹",
                "61.0 kJ mol⁻¹"
              ],
              "ans": 1,
              "explain": "Removing the terminal phosphate from ATP to form ADP releases 30.5 kJ mol⁻¹."
            },
            {
              "prompt": "Total energy released if 1 mole of ATP is hydrolysed step-by-step all the way to AMP + 2 Pᵢ?",
              "choices": [
                "30.5 kJ mol⁻¹",
                "44.7 kJ mol⁻¹",
                "61.0 kJ mol⁻¹"
              ],
              "ans": 2,
              "explain": "ATP → ADP (30.5) + ADP → AMP (30.5) = 61.0 kJ mol⁻¹."
            },
            {
              "prompt": "How much energy is released when the final phosphate is removed from AMP to form Adenosine?",
              "choices": [
                "14.2 kJ mol⁻¹",
                "30.5 kJ mol⁻¹",
                "75.2 kJ mol⁻¹"
              ],
              "ans": 0,
              "explain": "AMP → Adenosine + Pᵢ releases only 14.2 kJ mol⁻¹ (bringing ATP → Adenosine total to 75.2 kJ mol⁻¹)."
            }
          ],
          "quizBank": [
            {
              "q": "Which equation correctly represents the synthesis (formation) of ATP from ADP?",
              "options": [
                "ADP + Pᵢ + energy → ATP + H₂O",
                "ADP + H₂O → ATP + Pᵢ + 30.5 kJ mol⁻¹",
                "AMP + Pᵢ → ATP + H₂O",
                "ATP + H₂O → ADP + Pᵢ"
              ],
              "ans": 0,
              "explain": "Correct! Forming ATP from ADP and inorganic phosphate (Pᵢ) is a condensation reaction requiring energy."
            },
            {
              "q": "Which statement best explains why ATP is stable enough to act as the universal energy currency in cells?",
              "options": [
                "It is insoluble in water so it stays locked in membranes",
                "It is relatively stable at normal cellular pH and does not break down unless an enzyme such as ATPase is present",
                "It releases all 2870 kJ mol⁻¹ of glucose energy in one burst",
                "Cells store several kilograms of ATP in vacuoles for long-term use"
              ],
              "ans": 1,
              "explain": "Correct! ATP is small, water-soluble, and stable at cellular pH until hydrolysed by ATPase where needed."
            },
            {
              "q": "By which two main processes is ATP synthesised in living cells?",
              "options": [
                "Diffusion and osmosis",
                "Substrate-linked reactions and chemiosmosis (in mitochondria and chloroplasts)",
                "Hydrolysis and deamination",
                "Active transport and endocytosis"
              ],
              "ans": 1,
              "explain": "Correct! ATP is synthesised by transfer of phosphate in substrate-linked reactions and by chemiosmosis in membranes of mitochondria and chloroplasts."
            },
            {
              "q": "Why must cells synthesise ATP continuously throughout the day?",
              "options": [
                "Cells only hold a small pool (~50–200 g in the human body) and constantly recycle over 50 kg/day via the ATP–ADP cycle",
                "ATP is permanently excreted in urine after one hydrolysis",
                "ATP can only be made during daylight hours in humans",
                "ADP cannot be phosphorylated back into ATP"
              ],
              "ans": 0,
              "explain": "Correct! Cells cannot build up large stores of ATP, so ADP and Pᵢ are constantly recycled back into ATP."
            },
            {
              "q": "How does the structure of ATP differ from a standard RNA nucleotide (like AMP)?",
              "options": [
                "ATP contains thymine instead of adenine",
                "ATP contains deoxyribose instead of ribose",
                "ATP has three terminal phosphate groups linked in a linear sequence instead of one",
                "ATP contains no nitrogenous base"
              ],
              "ans": 2,
              "explain": "Correct! ATP is a phosphorylated nucleotide with three linear phosphate groups (AMP has 1, ADP has 2, ATP has 3)."
            }
          ]
        }
      ]
    },
    "aerobic": {
      "id": "aerobic",
      "slug": "aerobic-respiration",
      "status": "published",
      "title": "Aerobic Respiration",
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
          "slideIndex": 5
        }
      ],
      "slides": [
        {
          "id": "aero-s0",
          "type": "builtin",
          "builtinDeck": "aerobic",
          "builtinIndex": 0,
          "title": "The Four Stages of Aerobic Respiration in a Cell",
          "pillText": "Overview",
          "pillColor": "blue",
          "subtitle": "Click any stage in the cell to jump to its slide"
        },
        {
          "id": "aero-s1",
          "type": "builtin",
          "builtinDeck": "aerobic",
          "builtinIndex": 1,
          "title": "Stage 1: Glycolysis (Cytoplasm)",
          "pillText": "Stage 1",
          "pillColor": "green",
          "subtitle": "Cytoplasm (Cytosol)"
        },
        {
          "id": "aero-s2",
          "type": "builtin",
          "builtinDeck": "aerobic",
          "builtinIndex": 2,
          "title": "Stage 2: The Link Reaction (Mitochondrial Matrix)",
          "pillText": "Stage 2",
          "pillColor": "magenta",
          "subtitle": "Mitochondrial Matrix"
        },
        {
          "id": "aero-s3",
          "type": "builtin",
          "builtinDeck": "aerobic",
          "builtinIndex": 3,
          "title": "Stage 3: The Krebs Cycle (Mitochondrial Matrix)",
          "pillText": "Stage 3",
          "pillColor": "yellow",
          "subtitle": "Mitochondrial Matrix"
        },
        {
          "id": "aero-s4",
          "type": "builtin",
          "builtinDeck": "aerobic",
          "builtinIndex": 4,
          "title": "Stage 4: Oxidative Phosphorylation (Inner Mitochondrial Membrane)",
          "pillText": "Stage 4",
          "pillColor": "darkblue",
          "subtitle": "Inner Mitochondrial Membrane (Cristae)"
        },
        {
          "id": "aero-s5",
          "type": "builtin",
          "builtinDeck": "aerobic",
          "builtinIndex": 5,
          "title": "Mitochondrial Structure-Function & ATP Balance Sheet",
          "pillText": "Synthesis & Review",
          "pillColor": "blue",
          "subtitle": "Mitochondrial Structure, Complete ATP Balance Sheet & Self-Check",
          "quizBank": [
            {
              "q": "Which stage(s) of aerobic respiration produce ATP directly by substrate-linked reactions?",
              "options": [
                "Glycolysis and Krebs cycle",
                "Link reaction and Krebs cycle",
                "Glycolysis and Link reaction",
                "Oxidative phosphorylation only"
              ],
              "ans": 0,
              "explain": "Correct! Substrate-linked ATP is made in Glycolysis (net 2) and the Krebs cycle (2 per glucose)."
            },
            {
              "q": "Per molecule of glucose, how many reduced NAD and reduced FAD are oxidised in oxidative phosphorylation?",
              "options": [
                "2 reduced NAD and 2 reduced FAD",
                "6 reduced NAD and 2 reduced FAD",
                "10 reduced NAD and 2 reduced FAD (producing ~28 ATP)",
                "10 reduced NAD and 6 reduced FAD"
              ],
              "ans": 2,
              "explain": "Correct! 10 reduced NAD (25 ATP) + 2 reduced FAD (3 ATP) are oxidised, producing 28 ATP."
            },
            {
              "q": "Where does a high concentration of H⁺ ions (lower pH) build up during chemiosmosis?",
              "options": [
                "Cell cytoplasm (cytosol)",
                "Mitochondrial matrix",
                "Intermembrane space of the mitochondrial envelope",
                "Inside the nucleus"
              ],
              "ans": 2,
              "explain": "Correct! Energy from electrons in the ETC pumps H⁺ from the matrix into the intermembrane space."
            },
            {
              "q": "Why do both the Krebs cycle and Link reaction stop when oxygen is absent?",
              "options": [
                "Glucose can no longer enter the cell",
                "Coenzyme A is denatured without oxygen",
                "ETC stops, so reduced NAD and reduced FAD cannot be re-oxidised",
                "ATP synthase reverses to break down pyruvate"
              ],
              "ans": 2,
              "explain": "Correct! Without O₂ as final electron acceptor, the ETC halts and oxidised NAD/FAD run out in the matrix."
            }
          ]
        }
      ]
    },
    "mitochondrion": {
      "id": "mitochondrion",
      "slug": "mitochondrion",
      "status": "published",
      "title": "Mitochondrion",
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
      ],
      "slides": [
        {
          "id": "mito-s0",
          "type": "builtin",
          "builtinDeck": "mitochondrion",
          "builtinIndex": 0,
          "title": "Mitochondrial Structure & Function (TEM)",
          "pillText": "12.3 Mitochondrion",
          "pillColor": "blue",
          "subtitle": "0.5–1.0 µm diameter • TEM ×15 000"
        },
        {
          "id": "mito-s1",
          "type": "builtin",
          "builtinDeck": "mitochondrion",
          "builtinIndex": 1,
          "title": "Practice: Mitochondrial Structure & Function",
          "pillText": "Practice",
          "pillColor": "green",
          "subtitle": "Match mitochondrial structures to functions & test TEM interpretation",
          "classifierChoices": [
            "Outer Membrane",
            "Inner Membrane (Cristae)",
            "Intermembrane Space",
            "Matrix"
          ],
          "classifierItems": [
            {
              "prompt": "Site of the link reaction and Krebs cycle; contains 70S ribosomes and circular DNA",
              "ans": 3,
              "explain": "The mitochondrial matrix holds Krebs/link enzymes, 70S ribosomes, and circular mitochondrial DNA."
            },
            {
              "prompt": "Folded into cristae to increase surface area for ETC carriers and stalked ATP synthase",
              "ans": 1,
              "explain": "The folded inner membrane (cristae) houses electron transport carriers and 9 nm stalked ATP synthase particles."
            },
            {
              "prompt": "Smooth envelope layer that is relatively permeable to pyruvate, O₂, CO₂, ATP, and ADP",
              "ans": 0,
              "explain": "The smooth outer membrane is permeable to small respiratory substrates and products."
            },
            {
              "prompt": "Narrow compartment that develops a high H⁺ concentration (lower pH) during chemiosmosis",
              "ans": 2,
              "explain": "Protons pumped from the matrix accumulate in the intermembrane space, lowering its pH."
            },
            {
              "prompt": "Studded with 9 nm spherical stalked particles visible under high-power electron microscopy",
              "ans": 1,
              "explain": "The 9 nm stalked particles projecting from the inner membrane (cristae) into the matrix are ATP synthase."
            }
          ],
          "quizBank": [
            {
              "q": "Why do mitochondria in active cells (such as liver or muscle cells) have longer, more densely packed cristae?",
              "options": [
                "To store more glycogen granules inside the organelle",
                "To provide a larger surface area for electron transport chains and ATP synthase, enabling faster ATP synthesis",
                "To make the outer membrane impermeable to oxygen",
                "To increase the volume of the cytoplasm occupied by ribosomes"
              ],
              "ans": 1,
              "explain": "Correct! Denser cristae maximise surface area for ETC proteins and ATP synthase, meeting high ATP demand."
            },
            {
              "q": "What are the tiny ~9 nm spherical stalked particles attached to the inner mitochondrial membrane?",
              "options": [
                "70S ribosomes",
                "ATP synthase enzymes",
                "Circular DNA loops",
                "Glycogen granules"
              ],
              "ans": 1,
              "explain": "Correct! Those 9 nm stalked spheres are the enzyme ATP synthase (responsible for chemiosmotic ATP synthesis)."
            },
            {
              "q": "Why does the intermembrane space usually have a lower pH than the mitochondrial matrix?",
              "options": [
                "CO₂ dissolves in the intermembrane space during glycolysis",
                "H⁺ ions (protons) are actively pumped across the inner membrane into the intermembrane space",
                "Lactate accumulates inside the intermembrane space",
                "70S ribosomes release acidic amino acids there"
              ],
              "ans": 1,
              "explain": "Correct! High [H⁺] in the intermembrane space creates high acidity (low pH) and drives chemiosmosis."
            },
            {
              "q": "Which features inside the mitochondrial matrix support the endosymbiotic theory that mitochondria evolved from prokaryotes?",
              "options": [
                "Smooth outer membrane and linear chromosomes",
                "70S ribosomes and circular DNA",
                "80S ribosomes and nuclear pores",
                "Phospholipid bilayer and cellulose cell wall"
              ],
              "ans": 1,
              "explain": "Correct! Small 70S ribosomes and circular DNA match prokaryotic cells."
            }
          ]
        }
      ]
    },
    "anaerobic": {
      "id": "anaerobic",
      "slug": "anaerobic-respiration",
      "status": "published",
      "title": "Anaerobic Respiration",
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
      ],
      "slides": [
        {
          "id": "anaerobic-s0",
          "type": "builtin",
          "builtinDeck": "anaerobic",
          "builtinIndex": 0,
          "title": "Anaerobic Respiration: Lactate & Ethanol Fermentation",
          "pillText": "12.4 Anaerobic Respiration",
          "pillColor": "magenta",
          "subtitle": "Cytoplasmic pathways regenerating NAD when O₂ is absent"
        },
        {
          "id": "anaerobic-s1",
          "type": "builtin",
          "builtinDeck": "anaerobic",
          "builtinIndex": 1,
          "title": "Adaptations of Rice to Submerged Roots",
          "pillText": "Rice Adaptations",
          "pillColor": "green",
          "subtitle": "How Oryza sativa survives waterlogged, oxygen-poor paddy soils"
        },
        {
          "id": "anaerobic-s2",
          "type": "builtin",
          "builtinDeck": "anaerobic",
          "builtinIndex": 2,
          "title": "Practice: Anaerobic Respiration & Rice Adaptations",
          "pillText": "Practice",
          "pillColor": "magenta",
          "subtitle": "Compare fermentation pathways & test rice adaptation concepts",
          "classifierChoices": [
            "Lactate (Mammals)",
            "Ethanol (Yeast/Plants)",
            "Both Pathways"
          ],
          "classifierItems": [
            {
              "prompt": "Re-oxidises reduced NAD to NAD so glycolysis can continue without oxygen",
              "ans": 2,
              "explain": "Both lactate and ethanol fermentation regenerate NAD so glycolysis keeps producing net 2 ATP."
            },
            {
              "prompt": "Releases CO₂ during decarboxylation of pyruvate to ethanal",
              "ans": 1,
              "explain": "Only ethanol fermentation removes CO₂ from pyruvate (3C → 2C ethanal) before reducing it to ethanol."
            },
            {
              "prompt": "Produces a 3-carbon product that can be converted back to glucose or glycogen in the liver",
              "ans": 0,
              "explain": "Lactate (3C) is transported in blood to the liver and oxidised or converted to glucose/glycogen using extra O₂ (oxygen debt)."
            },
            {
              "prompt": "Occurs entirely in the cytoplasm (cytosol) with a net yield of 2 ATP per glucose",
              "ans": 2,
              "explain": "Both anaerobic pathways take place in the cytoplasm and yield only 2 net ATP from glycolysis."
            },
            {
              "prompt": "Is irreversible in the organism; product remains an energy-rich waste",
              "ans": 1,
              "explain": "Ethanol fermentation is irreversible in yeast/plants, leaving chemical potential energy locked in ethanol."
            },
            {
              "prompt": "Uses ethanol dehydrogenase and produces tolerance in flooded rice roots",
              "ans": 1,
              "explain": "Submerged rice roots carry out ethanol fermentation and produce high levels of ethanol dehydrogenase."
            }
          ],
          "quizBank": [
            {
              "q": "Why must reduced NAD be converted back to NAD during anaerobic respiration?",
              "options": [
                "So oxidative phosphorylation can continue on cristae",
                "So triose phosphate can continue to be oxidised in glycolysis to yield net 2 ATP",
                "To supply hydrogen atoms to oxygen to make metabolic water",
                "To convert acetyl CoA into citrate in the matrix"
              ],
              "ans": 1,
              "explain": "Correct! Without oxidised NAD, glycolysis halts and no ATP can be made."
            },
            {
              "q": "Why is the ATP yield from anaerobic respiration (~2 ATP) much smaller than from aerobic respiration (~32 ATP)?",
              "options": [
                "Glucose is only partially oxidised; most energy remains locked in lactate or ethanol and the ETC/Krebs cycle cannot run",
                "Glycolysis uses 10 ATP in anaerobic conditions",
                "Pyruvate cannot cross the cell surface membrane",
                "ATP synthase reverses in the cytoplasm"
              ],
              "ans": 0,
              "explain": "Correct! Without O₂ as final electron acceptor, ETC and Krebs stop and most energy remains trapped in lactate/ethanol."
            },
            {
              "q": "In rice (Oryza sativa), what is the main function of aerenchyma tissue in stems and roots?",
              "options": [
                "To store starch grains in flooded mud",
                "To provide interconnecting air spaces allowing O₂ to diffuse from leaves down to submerged roots",
                "To absorb ethanol directly from paddy water",
                "To prevent water from entering xylem vessels"
              ],
              "ans": 1,
              "explain": "Correct! Aerenchyma forms continuous air channels conducting O₂ down to roots in anaerobic mud."
            },
            {
              "q": "What is meant by 'oxygen debt' (EPOC) after strenuous exercise in mammals?",
              "options": [
                "Extra oxygen required by the liver to oxidise lactate / convert it back to glucose and glycogen",
                "Oxygen trapped inside red blood cells during sprinting",
                "Oxygen needed to break down ethanol in skeletal muscle",
                "Decrease in breathing rate immediately after exercise"
              ],
              "ans": 0,
              "explain": "Correct! Extra O₂ is needed after exercise to metabolise accumulated lactate in the liver."
            }
          ]
        }
      ]
    },
    "substrates": {
      "id": "substrates",
      "slug": "respiratory-substrates",
      "status": "published",
      "title": "Respiratory Substrates",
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
      ],
      "slides": [
        {
          "id": "sub-s0",
          "type": "builtin",
          "builtinDeck": "substrates",
          "builtinIndex": 0,
          "title": "Respiratory Substrates: Relative Energy Values",
          "pillText": "12.5 Respiratory Substrates",
          "pillColor": "blue",
          "subtitle": "Comparing carbohydrates, lipids & proteins by energy density (kJ g⁻¹)"
        },
        {
          "id": "sub-s1",
          "type": "builtin",
          "builtinDeck": "substrates",
          "builtinIndex": 1,
          "title": "Respiratory Quotient (RQ): Step-by-Step Calculation",
          "pillText": "Respiratory Quotient (RQ)",
          "pillColor": "blue",
          "subtitle": "Step-by-step RQ calculation from balanced respiration equations"
        },
        {
          "id": "sub-s2",
          "type": "builtin",
          "builtinDeck": "substrates",
          "builtinIndex": 2,
          "title": "Exercise: Calculating Respiratory Quotient (RQ)",
          "pillText": "RQ Exercise",
          "pillColor": "green",
          "subtitle": "Calculate RQ to 2 d.p. from balanced equations & identify the substrate"
        },
        {
          "id": "sub-s3",
          "type": "builtin",
          "builtinDeck": "substrates",
          "builtinIndex": 3,
          "title": "Practical Simulator: Respirometer (O₂ Uptake & RQ)",
          "pillText": "Virtual Practical",
          "pillColor": "magenta",
          "subtitle": "Measure O₂ uptake (Run 1: with KOH) & net gas change (Run 2: no KOH) to determine RQ"
        }
      ]
    },
    "electrode-potentials": {
      "id": "electrode-potentials",
      "slug": "electrode-potentials",
      "status": "published",
      "title": "Electrode Potentials",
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
      ],
      "slides": [
        {
          "id": "ep-s0",
          "type": "builtin",
          "builtinDeck": "electrode-potentials",
          "builtinIndex": 0,
          "title": "Redox Equilibria & Standard Electrode Potential",
          "pillText": "24.2 Electrode Potentials",
          "pillColor": "blue",
          "subtitle": "Electrical double layer, redox equilibria & definition of standard electrode potential (E⦵)"
        },
        {
          "id": "ep-s1",
          "type": "builtin",
          "builtinDeck": "electrode-potentials",
          "builtinIndex": 1,
          "title": "The Standard Hydrogen Electrode (SHE)",
          "pillText": "24.2 Reference Half-Cell",
          "pillColor": "magenta",
          "subtitle": "Animated reference half-cell (E⦵ = 0.00 V) — H₂(g) at 101 kPa, 1.00 mol dm⁻³ H⁺(aq), Pt black"
        },
        {
          "id": "ep-s2",
          "type": "builtin",
          "builtinDeck": "electrode-potentials",
          "builtinIndex": 2,
          "title": "Measuring E⦵: Metal & Non-Metal Half-Cells",
          "pillText": "24.2 Measuring E⦵ (a)",
          "pillColor": "green",
          "subtitle": "Metals or non-metals in contact with their ions in aqueous solution coupled to the SHE"
        },
        {
          "id": "ep-s3",
          "type": "builtin",
          "builtinDeck": "electrode-potentials",
          "builtinIndex": 3,
          "title": "Measuring E⦵: Ion / Ion Half-Cells",
          "pillText": "24.2 Measuring E⦵ (b)",
          "pillColor": "yellow",
          "subtitle": "Ions of the same element in different oxidation states (Fe³⁺/Fe²⁺, MnO₄⁻/Mn²⁺, VO²⁺/V³⁺)"
        },
        {
          "id": "ep-s4",
          "type": "builtin",
          "builtinDeck": "electrode-potentials",
          "builtinIndex": 4,
          "title": "Practice: Electrode Potentials & Measuring E⦵",
          "pillText": "Practice",
          "pillColor": "magenta",
          "subtitle": "Classify half-cell setups & test Cambridge 9701 exam concepts",
          "classifierChoices": [
            "Metal / Metal Ion (Metal Rod)",
            "Non-Metal / Ion (Pt Electrode)",
            "Ion / Ion (Pt + Both Ions)"
          ],
          "classifierItems": [
            {
              "prompt": "Pure copper rod dipped into 1.00 mol dm⁻³ CuSO₄(aq) at 298 K (Cu²⁺(aq) + 2e⁻ ⇌ Cu(s))",
              "ans": 0,
              "explain": "Copper is a metal in contact with its own aqueous ions, so a pure copper rod acts directly as the electrode."
            },
            {
              "prompt": "Cl₂(g) at 101 kPa bubbled over platinum foil in 1.00 mol dm⁻³ Cl⁻(aq) (½Cl₂(g) + e⁻ ⇌ Cl⁻(aq))",
              "ans": 1,
              "explain": "Chlorine is a gaseous non-metal; an inert platinum electrode makes electrical contact between Cl₂(g) and Cl⁻(aq)."
            },
            {
              "prompt": "Platinum foil immersed in a mixture of 1.00 mol dm⁻³ Fe³⁺(aq) and 1.00 mol dm⁻³ Fe²⁺(aq)",
              "ans": 2,
              "explain": "Both oxidised and reduced species are aqueous ions of iron, so both must be at 1.00 mol dm⁻³ with an inert Pt electrode."
            },
            {
              "prompt": "Solid iodine in contact with 1.00 mol dm⁻³ I⁻(aq) and a platinum electrode (½I₂ + e⁻ ⇌ I⁻(aq))",
              "ans": 1,
              "explain": "Iodine is a solid non-metal element in contact with its aqueous halide ions, requiring an inert platinum electrode."
            },
            {
              "prompt": "Platinum foil in 1.00 mol dm⁻³ MnO₄⁻(aq), 1.00 mol dm⁻³ Mn²⁺(aq), and 1.00 mol dm⁻³ H⁺(aq)",
              "ans": 2,
              "explain": "MnO₄⁻ and Mn²⁺ are ions of manganese in different oxidation states (+7 and +2); H⁺(aq) at 1.00 mol dm⁻³ is also required."
            },
            {
              "prompt": "Pure zinc strip dipped into 1.00 mol dm⁻³ ZnSO₄(aq) at 298 K (Zn²⁺(aq) + 2e⁻ ⇌ Zn(s))",
              "ans": 0,
              "explain": "Zinc is a metal in contact with its aqueous Zn²⁺ ions, using a pure zinc rod as the electrode."
            }
          ],
          "quizBank": [
            {
              "q": "Which set of conditions correctly defines the standard conditions for measuring a standard electrode potential, E⦵?",
              "options": [
                "1.00 mol dm⁻³ ions, 273 K (0 °C), gas pressure 101 kPa",
                "1.00 mol dm⁻³ ions, 298 K (25 °C), gas pressure 101 kPa (1 atm), measured relative to the SHE",
                "0.10 mol dm⁻³ ions, 298 K (25 °C), gas pressure 101 kPa",
                "1.00 mol dm⁻³ ions, 298 K (25 °C), gas pressure 200 kPa, measured with an ammeter"
              ],
              "ans": 1,
              "explain": "Correct! Standard conditions are 1.00 mol dm⁻³ aqueous ions, 298 K (25 °C), 101 kPa (1 atm) for gases, coupled to the standard hydrogen electrode."
            },
            {
              "q": "In the Standard Hydrogen Electrode (SHE), why is the platinum electrode coated with finely divided platinum black?",
              "options": [
                "To react irreversibly with H⁺(aq) ions and maintain a constant pH",
                "To increase surface area so H₂(g) and H⁺(aq) make close contact and reach redox equilibrium quickly",
                "To prevent hydrogen gas from bubbling out of the glass bell",
                "To dissolve into solution and act as a salt bridge"
              ],
              "ans": 1,
              "explain": "Correct! Finely divided platinum black provides a huge catalytic surface area so the 2H⁺(aq) + 2e⁻ ⇌ H₂(g) equilibrium establishes rapidly while remaining chemically inert."
            },
            {
              "q": "Why is saturated KNO₃(aq) used in a salt bridge rather than AgNO₃(aq) when connecting a half-cell containing Cl⁻(aq) ions?",
              "options": [
                "KNO₃ allows electrons to flow freely through the solution",
                "Ag⁺ ions from AgNO₃(aq) would react with Cl⁻(aq) ions to form a precipitate of AgCl(s)",
                "KNO₃ increases the temperature of the half-cell to 298 K",
                "AgNO₃ cannot conduct ions between two beakers"
              ],
              "ans": 1,
              "explain": "Correct! A salt bridge maintains ionic balance without reacting with either half-cell; Ag⁺ would precipitate AgCl(s) with Cl⁻ ions."
            },
            {
              "q": "A standard Zn²⁺(aq) / Zn(s) half-cell (E⦵ = −0.76 V) is connected to the SHE. Which statement is correct?",
              "options": [
                "The zinc rod is the positive pole and electrons flow from the SHE to zinc",
                "The zinc rod is the negative pole, Zn is oxidised to Zn²⁺, and electrons flow from zinc to the SHE",
                "H₂ gas is oxidised at the zinc rod while Zn²⁺ ions are reduced",
                "The voltmeter reads +0.76 V with the SHE as the negative pole"
              ],
              "ans": 1,
              "explain": "Correct! Zn²⁺/Zn has a more negative E⦵ (−0.76 V) than the SHE (0.00 V), so Zn loses electrons (oxidation) at the negative pole and electrons flow externally to the SHE."
            },
            {
              "q": "Which aqueous species must all be present at 1.00 mol dm⁻³ in the left-hand beaker when measuring E⦵ for MnO₄⁻(aq) + 8H⁺(aq) + 5e⁻ ⇌ Mn²⁺(aq) + 4H₂O(l)?",
              "options": [
                "Only MnO₄⁻(aq) and Mn²⁺(aq)",
                "MnO₄⁻(aq), Mn²⁺(aq), and H⁺(aq)",
                "Only MnO₄⁻(aq) and H⁺(aq) with a manganese metal rod",
                "Mn²⁺(aq) and OH⁻(aq) with a platinum electrode"
              ],
              "ans": 1,
              "explain": "Correct! Because H⁺(aq) appears in the half-equation, the half-cell must contain 1.00 mol dm⁻³ MnO₄⁻(aq), 1.00 mol dm⁻³ Mn²⁺(aq), and 1.00 mol dm⁻³ H⁺(aq) with a Pt electrode."
            },
            {
              "q": "Why must a high-resistance voltmeter be used when measuring the standard electrode potential of a half-cell?",
              "options": [
                "To speed up the consumption of reactants in both beakers",
                "To prevent significant current flowing so the half-cells remain at equilibrium and concentrations stay at 1.00 mol dm⁻³",
                "To force electrons to flow through the salt bridge instead of the wire",
                "To double the measured voltage reading"
              ],
              "ans": 1,
              "explain": "Correct! A high-resistance voltmeter draws virtually zero current, measuring the true equilibrium EMF without altering the 1.00 mol dm⁻³ ion concentrations."
            }
          ]
        }
      ]
    },
    "reproduction": {
      "id": "reproduction",
      "slug": "reproduction",
      "status": "published",
      "title": "Reproduction",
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
      ],
      "slides": [
        {
          "id": "reproduction-s0",
          "type": "builtin",
          "builtinDeck": "reproduction",
          "builtinIndex": 0,
          "title": "Sexual Reproduction, Gametes & Ploidy (n vs 2n)",
          "pillText": "16.1 Reproduction",
          "pillColor": "blue",
          "subtitle": "How gametes, fertilisation, and zygote formation connect haploid (n) and diploid (2n) cells"
        },
        {
          "id": "reproduction-s1",
          "type": "builtin",
          "builtinDeck": "reproduction",
          "builtinIndex": 1,
          "title": "Karyogram & Homologous Pairs of Chromosomes",
          "pillText": "16.1 Karyogram",
          "pillColor": "magenta",
          "subtitle": "Explore a real human male karyogram (2n = 46) to see homologous pairs and single chromosome sets"
        },
        {
          "id": "reproduction-s2",
          "type": "builtin",
          "builtinDeck": "reproduction",
          "builtinIndex": 2,
          "title": "The Need for a Reduction Division",
          "pillText": "16.1 Reduction Division",
          "pillColor": "green",
          "subtitle": "Compare generations with and without a reduction division in the production of gametes"
        },
        {
          "id": "reproduction-s3",
          "type": "builtin",
          "builtinDeck": "reproduction",
          "builtinIndex": 3,
          "title": "Practice: Key Terms Flashcards & Ploidy Check",
          "pillText": "Practice",
          "pillColor": "yellow",
          "subtitle": "Flip flashcards to master key terms & test your understanding of haploid, diploid, and homologous pairs",
          "flashcards": [
            {
              "term": "Sexual reproduction",
              "category": "Core Process",
              "color": "blue",
              "definition": "Reproduction involving the fusion of two gametes (fertilisation) to produce a zygote.",
              "example": "Animals (such as humans and cats) and many plants reproduce by sexual reproduction."
            },
            {
              "term": "Gametes",
              "category": "Sex Cells",
              "color": "magenta",
              "definition": "Specialised sex cells (such as sperm and egg cells) that fuse together during sexual reproduction to form a zygote; gametes are haploid (n).",
              "example": "In humans, a sperm cell (n = 23) and an egg cell (n = 23) are gametes."
            },
            {
              "term": "Production of gametes",
              "category": "Cell Division",
              "color": "green",
              "definition": "The formation of haploid (n) sex cells from diploid (2n) parent cells via a reduction division that halves the chromosome number.",
              "example": "Halving 2n = 46 to n = 23 ensures each gamete contributes one complete set of chromosomes."
            },
            {
              "term": "Fertilisation",
              "category": "Core Process",
              "color": "blue",
              "definition": "The fusing of the nuclei of two haploid (n) gametes to form a diploid (2n) zygote.",
              "example": "A sperm nucleus (23 chromosomes) fuses with an egg nucleus (23 chromosomes) to restore 46 chromosomes."
            },
            {
              "term": "Zygote",
              "category": "First Cell",
              "color": "magenta",
              "definition": "The single diploid (2n) cell formed by the fusion of the nuclei of two gametes; it divides repeatedly by mitosis to grow into a multicellular organism.",
              "example": "Every human began life as a single diploid zygote containing 46 chromosomes."
            },
            {
              "term": "Chromosomes",
              "category": "Genetic Material",
              "color": "blue",
              "definition": "Thread-like structures in the nucleus made of DNA (and histone proteins) that carry genes — the coded instructions for making polypeptides/proteins.",
              "example": "Each human body cell nucleus contains 46 chromosomes arranged in 23 pairs."
            },
            {
              "term": "Haploid (n)",
              "category": "Ploidy",
              "color": "green",
              "definition": "A cell or nucleus containing one complete set of chromosomes (one copy of each gene), represented by the symbol n.",
              "example": "Human gametes: n = 23; mosquito gametes: n = 3; avocado tree gametes: n = 12."
            },
            {
              "term": "Diploid (2n)",
              "category": "Ploidy",
              "color": "blue",
              "definition": "A cell or nucleus containing two complete sets of chromosomes (two copies of each gene — one set from each parent), represented by the symbol 2n.",
              "example": "Most human body cells are diploid with 2n = 46 (mature red blood cells are an exception with no nucleus)."
            },
            {
              "term": "Homologous chromosomes",
              "category": "Chromosome Pairs",
              "color": "magenta",
              "definition": "A matching pair of chromosomes in a diploid cell that have the same length and structure and carry the same genes at the same positions (loci) — one maternal, one paternal.",
              "example": "The two copies of chromosome 1 in a human karyogram form a homologous pair."
            },
            {
              "term": "Karyogram",
              "category": "Visualisation",
              "color": "yellow",
              "definition": "An organised photograph or diagram of the condensed chromosomes from a single nucleus, arranged in matching homologous pairs in descending order of size.",
              "example": "Photographed at metaphase of mitosis when chromosomes are most condensed and clearly visible."
            },
            {
              "term": "Reduction division",
              "category": "Cell Division",
              "color": "green",
              "definition": "A type of nuclear division that halves the chromosome number from diploid (2n) to haploid (n) so that fertilisation restores 2n instead of doubling it every generation.",
              "example": "Without a reduction division, human chromosome number would double: 46 → 92 → 184."
            }
          ],
          "quizBank": [
            {
              "q": "Which statement accurately defines a haploid (n) cell?",
              "options": [
                "A cell containing two complete sets of chromosomes in its nucleus",
                "A cell containing one complete set of chromosomes in its nucleus",
                "A cell with no nucleus, such as a mature mammalian red blood cell",
                "A cell formed immediately after the fusion of two gamete nuclei"
              ],
              "ans": 1,
              "explain": "Correct! A haploid (n) cell contains one complete set of chromosomes (one complete set of genes), as found in gametes."
            },
            {
              "q": "An avocado tree has a haploid chromosome number of n = 12. How many chromosomes are present in a diploid leaf cell and in a zygote of an avocado tree?",
              "options": [
                "Leaf cell: 12; Zygote: 12",
                "Leaf cell: 24; Zygote: 12",
                "Leaf cell: 24; Zygote: 24",
                "Leaf cell: 48; Zygote: 24"
              ],
              "ans": 2,
              "explain": "Correct! Both body (leaf) cells and the zygote are diploid (2n), so both contain 2 × 12 = 24 chromosomes."
            },
            {
              "q": "What defines a pair of homologous chromosomes in a diploid cell?",
              "options": [
                "Two chromosomes that are always genetically identical in every DNA base",
                "Two chromosomes that carry the same genes in the same positions (one from each parent)",
                "Any two chromosomes taken from different species with the same length",
                "Two chromosomes joined permanently together inside a gamete"
              ],
              "ans": 1,
              "explain": "Correct! Homologous chromosomes match in size and structure and carry the same genes at the same positions — one inherited from the mother and one from the father."
            },
            {
              "q": "At which stage of the cell cycle are chromosomes photographed to construct a karyogram, and why?",
              "options": [
                "Interphase, because DNA is uncoiled and easiest to stain",
                "Metaphase of mitosis, because chromosomes are maximally condensed, thick, and clearly visible",
                "Telophase, because the nuclear envelope has already completely reformed around thin threads",
                "Cytokinesis, because chromosomes have dissolved into the cytoplasm"
              ],
              "ans": 1,
              "explain": "Correct! During metaphase, chromosomes are supercoiled (maximally condensed), making individual chromosomes clearly visible and easy to photograph and pair up."
            },
            {
              "q": "Why is a reduction division essential during the production of gametes in sexual reproduction?",
              "options": [
                "So that gametes have double the number of genes needed for growth",
                "So that haploid (n) gametes are produced, ensuring fertilisation restores the diploid (2n) number and keeps it constant across generations",
                "So that body cells can divide by mitosis without replicating their DNA",
                "So that red blood cells can lose their nuclei before entering the bloodstream"
              ],
              "ans": 1,
              "explain": "Correct! Halving 2n → n in gamete production ensures that when two gamete nuclei fuse at fertilisation, the diploid number (2n) is restored rather than doubling every generation."
            },
            {
              "q": "In the mammalian life cycle, which process produces a multicellular adult from a single diploid zygote?",
              "options": [
                "Repeated fertilisation",
                "Repeated reduction division",
                "Repeated nuclear division by mitosis",
                "Loss of one set of homologous chromosomes"
              ],
              "ans": 2,
              "explain": "Correct! The diploid zygote (2n) divides repeatedly by mitosis so every new body cell receives a complete diploid (2n) set of chromosomes."
            }
          ]
        }
      ]
    },
    "meiosis": {
      "id": "meiosis",
      "slug": "meiosis",
      "status": "published",
      "title": "Meiosis",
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
      ],
      "slides": [
        {
          "id": "meiosis-s0",
          "type": "builtin",
          "builtinDeck": "meiosis",
          "builtinIndex": 0,
          "title": "Meiosis: All 8 Stages Animated (Meiosis I & II)",
          "pillText": "16.1 Meiosis",
          "pillColor": "blue",
          "subtitle": "Watch chromosomes, nuclear envelope, spindle fibres, and cell membrane move step-by-step through Meiosis I and Meiosis II"
        },
        {
          "id": "meiosis-s1",
          "type": "builtin",
          "builtinDeck": "meiosis",
          "builtinIndex": 1,
          "title": "Meiosis I vs Meiosis II & Comparison with Mitosis",
          "pillText": "16.1 Comparison",
          "pillColor": "magenta",
          "subtitle": "Contrast reduction division (Meiosis I), chromatid separation (Meiosis II), and mitotic division across species"
        },
        {
          "id": "meiosis-s2",
          "type": "builtin",
          "builtinDeck": "meiosis",
          "builtinIndex": 2,
          "title": "Sources of Genetic Variation in Sexual Reproduction",
          "pillText": "16.2 Variation",
          "pillColor": "green",
          "subtitle": "Explore crossing over in prophase I, independent assortment in metaphase I, and random fusion of gametes"
        },
        {
          "id": "meiosis-s3",
          "type": "builtin",
          "builtinDeck": "meiosis",
          "builtinIndex": 3,
          "title": "Practice 1: Identify Meiosis Stages from Photomicrographs",
          "pillText": "Practice 1",
          "pillColor": "green",
          "subtitle": "Examine real Lilium pollen mother cell light micrographs and identify the stage of meiosis",
          "micrographs": [
            {
              "img": "meiosis_micrographs/metaphase1.jpg",
              "stage": "Metaphase I",
              "clue": "Count the cells: there is 1 dividing cell, and thick paired chromosomes (bivalents) are lined up across the middle.",
              "explain": "Metaphase I: A single dividing cell with thick homologous chromosome pairs (bivalents) aligned cleanly along the equator of the spindle."
            },
            {
              "img": "meiosis_micrographs/anaphase1.jpg",
              "stage": "Anaphase I",
              "clue": "1 dividing cell with two distinct groups of chromosomes actively moving away from the equator toward opposite poles.",
              "explain": "Anaphase I: Inside a single cell, whole homologous chromosomes are being pulled apart toward opposite poles while centromeres remain intact."
            },
            {
              "img": "meiosis_micrographs/telophase2.jpg",
              "stage": "Telophase II",
              "clue": "Look at the cell wall down the middle (2 daughter cells already formed) and count the dark magenta nuclei at the poles!",
              "explain": "Telophase II: Two daughter cells from Meiosis I each have two reformed nuclei at opposite poles — 4 haploid nuclei (a tetrad) in total."
            },
            {
              "img": "meiosis_micrographs/prophase1.jpg",
              "stage": "Prophase I",
              "clue": "1 single cell where long, tangled condensed chromosome threads are visible inside the central region, not yet lined up.",
              "explain": "Prophase I: Chromosomes have condensed into visible tangled threads as homologous chromosomes pair up (synapsis) inside a single parent cell."
            },
            {
              "img": "meiosis_micrographs/telophase1.jpg",
              "stage": "Telophase I",
              "clue": "1 parent cell with two dense, reformed nuclei sitting at opposite poles before Meiosis II begins.",
              "explain": "Telophase I: Whole homologous chromosomes have arrived at opposite poles of a single cell, forming two haploid nuclei (completing the reduction division)."
            },
            {
              "img": "meiosis_micrographs/metaphase2.jpg",
              "stage": "Metaphase II",
              "clue": "Notice there are already 2 side-by-side daughter cells (a dyad), and chromosomes are aligned along the equator of each cell.",
              "explain": "Metaphase II: Two haploid daughter cells separated after Meiosis I each have individual chromosomes lined up along their equators."
            },
            {
              "img": "meiosis_micrographs/anaphase2.jpg",
              "stage": "Anaphase II",
              "clue": "2 daughter cells are already separated; look at the lower cell where sister chromatids are pulling apart toward opposite poles!",
              "explain": "Anaphase II: Inside the paired haploid cells (dyad), centromeres have divided and sister chromatids are being pulled to opposite poles."
            }
          ]
        },
        {
          "id": "meiosis-s4",
          "type": "builtin",
          "builtinDeck": "meiosis",
          "builtinIndex": 4,
          "title": "Practice 2: Identify Meiosis Stages from Cell Diagrams",
          "pillText": "Practice 2",
          "pillColor": "blue",
          "subtitle": "Interpret biological cell diagrams (2n = 4) and identify all 8 main stages of meiosis I and II",
          "diagrams": [
            {
              "stageKey": "M1",
              "stage": "Metaphase I",
              "clue": "1 cell; homologous pairs (bivalents) are lined up side-by-side along the central equator of the spindle.",
              "explain": "Metaphase I: Paired homologous chromosomes (bivalents) are aligned across the equator, attached to spindle fibres at their centromeres."
            },
            {
              "stageKey": "A2",
              "stage": "Anaphase II",
              "clue": "2 haploid daughter cells; single chromatids (not X-shaped whole chromosomes) are being pulled to opposite poles.",
              "explain": "Anaphase II: Centromeres have divided in both haploid cells, and spindle microtubules pull individual sister chromatids to opposite poles."
            },
            {
              "stageKey": "P1",
              "stage": "Prophase I",
              "clue": "1 cell; the nuclear envelope is breaking down (dashed) and homologous chromosomes have paired into bivalents with crossing over.",
              "explain": "Prophase I: Chromosomes condense, homologous pairs form bivalents with chiasmata (crossing over), and the nuclear envelope breaks down."
            },
            {
              "stageKey": "T1",
              "stage": "Telophase I",
              "clue": "The cell is pinching into 2 haploid cells, each containing whole X-shaped chromosomes (2 chromatids each) with nuclear envelopes reforming.",
              "explain": "Telophase I: Whole chromosomes have reached opposite poles and the cell divides into 2 haploid (n = 2) cells, completing the reduction division."
            },
            {
              "stageKey": "M2",
              "stage": "Metaphase II",
              "clue": "2 haploid cells; individual X-shaped chromosomes (NOT paired bivalents) line up separately along each cell's equator.",
              "explain": "Metaphase II: In both haploid daughter cells, individual chromosomes align separately along the equator of the new spindle."
            },
            {
              "stageKey": "A1",
              "stage": "Anaphase I",
              "clue": "1 cell; whole X-shaped chromosomes (centromeres still intact!) are being pulled to opposite poles.",
              "explain": "Anaphase I: Homologous chromosomes separate to opposite poles while centromeres remain intact so sister chromatids stay joined."
            },
            {
              "stageKey": "P2",
              "stage": "Prophase II",
              "clue": "2 haploid cells; nuclear envelopes are breaking down again and new spindles are forming at 90° to Meiosis I.",
              "explain": "Prophase II: Nuclear envelopes disperse in both haploid cells and new spindles form perpendicular to the first meiotic spindle."
            },
            {
              "stageKey": "T2",
              "stage": "Telophase II",
              "clue": "4 genetically different haploid daughter cells are forming, each with single un-replicated chromatids inside reformed nuclear envelopes.",
              "explain": "Telophase II: Nuclear envelopes reform around single chromatids and cytokinesis yields 4 genetically different haploid (n = 2) cells."
            }
          ]
        },
        {
          "id": "meiosis-s5",
          "type": "builtin",
          "builtinDeck": "meiosis",
          "builtinIndex": 5,
          "title": "Practice 3: Meiosis Exam-Style Quick Check",
          "pillText": "Practice 3",
          "pillColor": "magenta",
          "subtitle": "Test your understanding of meiosis stages, chiasmata, genetic variation, and ploidy",
          "quizBank": [
            {
              "q": "Which key event distinguishes Anaphase I of meiosis from Anaphase of mitosis?",
              "options": [
                "Spindle fibres do not attach to centromeres in Anaphase I",
                "Whole homologous chromosomes are pulled to opposite poles while centromeres remain intact",
                "Sister chromatids are pulled apart after centromeres split",
                "The nuclear envelope reforms before chromosomes begin moving"
              ],
              "ans": 1,
              "explain": "Correct! In Anaphase I, centromeres do not divide; spindle fibres pull whole homologous chromosomes to opposite poles."
            },
            {
              "q": "What is a chiasma (plural: chiasmata) observed during Prophase I of meiosis?",
              "options": [
                "The point where a spindle fibre attaches to the cell surface membrane",
                "The crossing point where non-sister chromatids of homologous chromosomes intertwine and may exchange alleles",
                "The region where sister chromatids split apart during Anaphase II",
                "The cell plate that forms between two plant daughter cells"
              ],
              "ans": 1,
              "explain": "Correct! A chiasma is the point where non-sister chromatids of a bivalent cross over each other, allowing exchange of alleles (crossing over)."
            },
            {
              "q": "How do many plant cells differ from animal cells between Telophase I and Prophase II?",
              "options": [
                "Plant cells skip Meiosis II completely and produce only two gametes",
                "Many plant cells go straight into Meiosis II without reforming nuclear envelopes or nucleoli, and lack centrioles",
                "Plant cells double their chromosome number during Telophase I",
                "Plant cells form a cleavage furrow by pinching the cell wall inward"
              ],
              "ans": 1,
              "explain": "Correct! Animal cells usually reform nuclear envelopes and divide by cytokinesis before Meiosis II, whereas many plant cells pass straight into Meiosis II (and do not have centrioles)."
            },
            {
              "q": "A fruit fly (Drosophila) has a diploid chromosome number of 2n = 8. After a single cell completes meiosis, how many daughter cells are formed and how many chromosomes are in each nucleus?",
              "options": [
                "2 daughter cells, each with 8 chromosomes",
                "4 daughter cells, each with 8 chromosomes",
                "4 daughter cells, each with 4 chromosomes",
                "2 daughter cells, each with 4 chromosomes"
              ],
              "ans": 2,
              "explain": "Correct! Meiosis consists of two divisions producing 4 haploid daughter cells, each with n = 4 chromosomes."
            },
            {
              "q": "Which combination correctly pairs a source of genetic variation with the stage at which it occurs?",
              "options": [
                "Crossing over — Metaphase II; Independent assortment — Telophase I",
                "Crossing over — Prophase I; Independent assortment of bivalents — Metaphase I",
                "Crossing over — Anaphase I; Independent assortment — Prophase II",
                "Crossing over — Telophase II; Random fertilisation — Metaphase I"
              ],
              "ans": 1,
              "explain": "Correct! Crossing over occurs during Prophase I, and random orientation (independent assortment) of bivalents occurs on the equator during Metaphase I."
            },
            {
              "q": "Could normal meiosis successfully produce balanced haploid gametes in a triploid (3n) cell compared with a tetraploid (4n) cell?",
              "options": [
                "Yes in 3n, because three sets divide evenly into two gametes",
                "No in 3n, because odd sets of chromosomes cannot pair up evenly into homologous bivalents; yes in 4n because pairs can form evenly",
                "No in either 3n or 4n, because only 2n cells have DNA",
                "Yes in both 3n and 4n without any chromosome imbalance"
              ],
              "ans": 1,
              "explain": "Correct! In a 3n cell, three homologues cannot pair evenly into bivalents (leading to unbalanced gametes and sterility), whereas in a 4n cell homologous pairs can separate evenly into 2n gametes."
            }
          ]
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

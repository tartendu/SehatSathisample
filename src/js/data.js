/* ==========================================================================
   PHARMACY DATA — this is the only file you need to edit.

   1. Replace every value in PHARMACY with the shop's real details.
   2. Set `sample: false` to remove the "sample website" strip.
   3. Every week: update the `qty` numbers in STOCK and change
      `stockUpdatedOn` to that day's date (YYYY-MM-DD).
   4. After any change, run `node build-single.mjs` in the project folder.
      It rebuilds the published index.html in the folder above src/.

   Text that appears in both languages is written as { en: "...", hi: "..." }.
   ========================================================================== */

window.PHARMACY = {
  sample: true,

  name: { en: "Sehat Sathi Medical Store", hi: "सेहत साथी मेडिकल स्टोर" },
  shortName: { en: "Sehat Sathi", hi: "सेहत साथी" },

  // The public address of this website. The QR code points here.
  website: "https://sehatsathi.example",

  established: 2004,

  address: {
    en: "Shop No. 12, Sample Market, Hazratganj, Lucknow, Uttar Pradesh 226001",
    hi: "दुकान नं. 12, सैंपल मार्केट, हज़रतगंज, लखनऊ, उत्तर प्रदेश 226001",
  },
  mapsQuery: "Hazratganj, Lucknow, Uttar Pradesh 226001",

  phone: "+91 00000 00000",
  whatsapp: "910000000000", // digits only, with country code
  email: "hello@sehatsathi.example",

  licence: {
    form20: "UP3220B000123",
    form21: "UP3221B000123",
    authority: {
      en: "Drug Licensing Authority, FSDA Uttar Pradesh — Lucknow",
      hi: "औषधि अनुज्ञापन प्राधिकारी, एफएसडीए उत्तर प्रदेश — लखनऊ",
    },
    validTill: "2029-03-31", // YYYY-MM-DD
    holderName: { en: "Rakesh Kumar Verma", hi: "राकेश कुमार वर्मा" },
    holderAddress: {
      en: "45, Sample Colony, Indira Nagar, Lucknow, Uttar Pradesh 226016",
      hi: "45, सैंपल कॉलोनी, इंदिरा नगर, लखनऊ, उत्तर प्रदेश 226016",
    },
  },

  pharmacist: {
    name: { en: "Anjali Srivastava", hi: "अंजलि श्रीवास्तव" },
    regNo: "UPPC-R-012345",
    council: {
      en: "Uttar Pradesh Pharmacy Council",
      hi: "उत्तर प्रदेश फार्मेसी काउंसिल",
    },
    qualification: { en: "B.Pharm", hi: "बी.फार्म" },
    photo: "assets/pharmacist.svg", // replace with a real photograph (square works best)
  },

  // Opening hours in 24-hour time. 0 = Sunday … 6 = Saturday. Use null for a closed day.
  hours: {
    0: ["09:00", "14:00"],
    1: ["08:00", "22:00"],
    2: ["08:00", "22:00"],
    3: ["08:00", "22:00"],
    4: ["08:00", "22:00"],
    5: ["08:00", "22:00"],
    6: ["08:00", "22:00"],
  },

  // Weekly stock update
  stockUpdatedOn: "2026-12-21", // YYYY-MM-DD
  showQuantity: true,           // false = show only In stock / Low / Out of stock
  lowStockAt: 10,               // at or below this many packs, the item shows as "Low stock"
};

window.STOCK_CATEGORIES = [
  { id: "pain",       en: "Fever & Pain",            hi: "बुखार व दर्द" },
  { id: "antibiotic", en: "Antibiotics",             hi: "एंटीबायोटिक" },
  { id: "diabetes",   en: "Diabetes & Thyroid",      hi: "मधुमेह व थायरॉइड" },
  { id: "heart",      en: "Heart & BP",              hi: "हृदय व बीपी" },
  { id: "stomach",    en: "Stomach & Digestion",     hi: "पेट व पाचन" },
  { id: "cold",       en: "Cough, Cold & Allergy",   hi: "खांसी, जुकाम व एलर्जी" },
  { id: "vitamin",    en: "Vitamins & Supplements",  hi: "विटामिन व सप्लीमेंट" },
  { id: "skin",       en: "Skin & First Aid",        hi: "त्वचा व प्राथमिक उपचार" },
  { id: "care",       en: "Women, Baby & Devices",   hi: "महिला, शिशु व उपकरण" },
];

/* One line per medicine.
   brand · generic (composition) · maker · form · pack · cat (id from above) · qty (packs in stock) · rx (true = prescription needed) */
window.STOCK = [
  // Fever & Pain
  { brand: "Dolo 650",            generic: "Paracetamol 650 mg",                                maker: "Micro Labs",        form: "Tablet",    pack: "Strip of 15",  cat: "pain",       qty: 140, rx: false },
  { brand: "Crocin Advance",      generic: "Paracetamol 500 mg",                                maker: "Haleon",            form: "Tablet",    pack: "Strip of 20",  cat: "pain",       qty: 85,  rx: false },
  { brand: "Calpol 500",          generic: "Paracetamol 500 mg",                                maker: "GSK",               form: "Tablet",    pack: "Strip of 15",  cat: "pain",       qty: 60,  rx: false },
  { brand: "Combiflam",           generic: "Ibuprofen 400 mg + Paracetamol 325 mg",             maker: "Sanofi",            form: "Tablet",    pack: "Strip of 20",  cat: "pain",       qty: 72,  rx: false },
  { brand: "Zerodol-SP",          generic: "Aceclofenac + Paracetamol + Serratiopeptidase",     maker: "Ipca",              form: "Tablet",    pack: "Strip of 10",  cat: "pain",       qty: 40,  rx: true  },
  { brand: "Volini Gel",          generic: "Diclofenac diethylamine gel",                       maker: "Sun Pharma",        form: "Gel",       pack: "30 g tube",    cat: "pain",       qty: 8,   rx: false },

  // Antibiotics
  { brand: "Augmentin 625 Duo",   generic: "Amoxicillin 500 mg + Clavulanic acid 125 mg",       maker: "GSK",               form: "Tablet",    pack: "Strip of 10",  cat: "antibiotic", qty: 34,  rx: true  },
  { brand: "Azithral 500",        generic: "Azithromycin 500 mg",                               maker: "Alembic",           form: "Tablet",    pack: "Strip of 5",   cat: "antibiotic", qty: 26,  rx: true  },
  { brand: "Taxim-O 200",         generic: "Cefixime 200 mg",                                   maker: "Alkem",             form: "Tablet",    pack: "Strip of 10",  cat: "antibiotic", qty: 0,   rx: true  },
  { brand: "Ciplox 500",          generic: "Ciprofloxacin 500 mg",                              maker: "Cipla",             form: "Tablet",    pack: "Strip of 10",  cat: "antibiotic", qty: 22,  rx: true  },

  // Diabetes & Thyroid
  { brand: "Glycomet 500 SR",     generic: "Metformin 500 mg (sustained release)",              maker: "USV",               form: "Tablet",    pack: "Strip of 20",  cat: "diabetes",   qty: 55,  rx: true  },
  { brand: "Glycomet GP 1",       generic: "Glimepiride 1 mg + Metformin 500 mg",               maker: "USV",               form: "Tablet",    pack: "Strip of 15",  cat: "diabetes",   qty: 48,  rx: true  },
  { brand: "Januvia 100",         generic: "Sitagliptin 100 mg",                                maker: "MSD",               form: "Tablet",    pack: "Strip of 7",   cat: "diabetes",   qty: 6,   rx: true  },
  { brand: "Human Mixtard 70/30", generic: "Biphasic isophane insulin (human)",                 maker: "Novo Nordisk",      form: "Injection", pack: "10 ml vial",   cat: "diabetes",   qty: 9,   rx: true  },
  { brand: "Thyronorm 50",        generic: "Levothyroxine 50 mcg",                              maker: "Abbott",            form: "Tablet",    pack: "Bottle of 120", cat: "diabetes",  qty: 24,  rx: true  },

  // Heart & BP
  { brand: "Telma 40",            generic: "Telmisartan 40 mg",                                 maker: "Glenmark",          form: "Tablet",    pack: "Strip of 30",  cat: "heart",      qty: 38,  rx: true  },
  { brand: "Amlong 5",            generic: "Amlodipine 5 mg",                                   maker: "Micro Labs",        form: "Tablet",    pack: "Strip of 15",  cat: "heart",      qty: 64,  rx: true  },
  { brand: "Ecosprin 75",         generic: "Aspirin 75 mg",                                     maker: "USV",               form: "Tablet",    pack: "Strip of 14",  cat: "heart",      qty: 90,  rx: true  },
  { brand: "Atorva 10",           generic: "Atorvastatin 10 mg",                                maker: "Zydus",             form: "Tablet",    pack: "Strip of 15",  cat: "heart",      qty: 42,  rx: true  },
  { brand: "Rosuvas 10",          generic: "Rosuvastatin 10 mg",                                maker: "Sun Pharma",        form: "Tablet",    pack: "Strip of 15",  cat: "heart",      qty: 30,  rx: true  },

  // Stomach & Digestion
  { brand: "Pan 40",              generic: "Pantoprazole 40 mg",                                maker: "Alkem",             form: "Tablet",    pack: "Strip of 15",  cat: "stomach",    qty: 110, rx: true  },
  { brand: "Omez 20",             generic: "Omeprazole 20 mg",                                  maker: "Dr. Reddy's",       form: "Capsule",   pack: "Strip of 20",  cat: "stomach",    qty: 75,  rx: true  },
  { brand: "Cyclopam",            generic: "Dicyclomine 20 mg + Paracetamol 500 mg",            maker: "Indoco",            form: "Tablet",    pack: "Strip of 10",  cat: "stomach",    qty: 0,   rx: true  },
  { brand: "Digene Gel",          generic: "Antacid + Simethicone",                             maker: "Abbott",            form: "Syrup",     pack: "200 ml bottle", cat: "stomach",   qty: 18,  rx: false },
  { brand: "Eno Regular",         generic: "Sodium bicarbonate + Citric acid",                  maker: "Haleon",            form: "Powder",    pack: "5 g sachet",   cat: "stomach",    qty: 200, rx: false },
  { brand: "Electral",            generic: "Oral rehydration salts (WHO formula)",              maker: "FDC",               form: "Powder",    pack: "21.8 g sachet", cat: "stomach",   qty: 150, rx: false },

  // Cough, Cold & Allergy
  { brand: "Okacet",              generic: "Cetirizine 10 mg",                                  maker: "Cipla",             form: "Tablet",    pack: "Strip of 10",  cat: "cold",       qty: 120, rx: false },
  { brand: "Allegra 120",         generic: "Fexofenadine 120 mg",                               maker: "Sanofi",            form: "Tablet",    pack: "Strip of 10",  cat: "cold",       qty: 44,  rx: true  },
  { brand: "Montair LC",          generic: "Montelukast 10 mg + Levocetirizine 5 mg",           maker: "Cipla",             form: "Tablet",    pack: "Strip of 15",  cat: "cold",       qty: 52,  rx: true  },
  { brand: "Benadryl Cough Formula", generic: "Diphenhydramine + Ammonium chloride",            maker: "Kenvue",            form: "Syrup",     pack: "150 ml bottle", cat: "cold",      qty: 7,   rx: false },
  { brand: "Otrivin Adult",       generic: "Xylometazoline 0.1% nasal drops",                   maker: "Haleon",            form: "Drops",     pack: "10 ml bottle", cat: "cold",       qty: 25,  rx: false },
  { brand: "Asthalin Inhaler",    generic: "Salbutamol 100 mcg per puff",                       maker: "Cipla",             form: "Inhaler",   pack: "200 doses",    cat: "cold",       qty: 16,  rx: true  },
  { brand: "Vicks VapoRub",       generic: "Menthol + Camphor + Eucalyptus oil",                maker: "P&G",               form: "Balm",      pack: "25 ml jar",    cat: "cold",       qty: 36,  rx: false },

  // Vitamins & Supplements
  { brand: "Becosules",           generic: "B-complex + Vitamin C",                             maker: "Pfizer",            form: "Capsule",   pack: "Strip of 20",  cat: "vitamin",    qty: 130, rx: false },
  { brand: "Shelcal 500",         generic: "Calcium 500 mg + Vitamin D3 250 IU",                maker: "Torrent",           form: "Tablet",    pack: "Strip of 15",  cat: "vitamin",    qty: 70,  rx: false },
  { brand: "Limcee",              generic: "Vitamin C 500 mg (chewable)",                       maker: "Abbott",            form: "Tablet",    pack: "Strip of 15",  cat: "vitamin",    qty: 95,  rx: false },
  { brand: "Zincovit",            generic: "Multivitamin + Zinc",                               maker: "Apex",              form: "Tablet",    pack: "Strip of 15",  cat: "vitamin",    qty: 58,  rx: false },
  { brand: "Neurobion Forte",     generic: "Vitamin B1 + B6 + B12",                             maker: "P&G Health",        form: "Tablet",    pack: "Strip of 30",  cat: "vitamin",    qty: 66,  rx: false },
  { brand: "Uprise-D3 60K",       generic: "Cholecalciferol 60,000 IU",                         maker: "Alkem",             form: "Capsule",   pack: "Strip of 4",   cat: "vitamin",    qty: 10,  rx: true  },

  // Skin & First Aid
  { brand: "Betadine Ointment",   generic: "Povidone-iodine 10%",                               maker: "Win-Medicare",      form: "Ointment",  pack: "20 g tube",    cat: "skin",       qty: 28,  rx: false },
  { brand: "Soframycin",          generic: "Framycetin 1% skin cream",                          maker: "Sanofi",            form: "Cream",     pack: "30 g tube",    cat: "skin",       qty: 33,  rx: false },
  { brand: "Candid Cream",        generic: "Clotrimazole 1%",                                   maker: "Glenmark",          form: "Cream",     pack: "20 g tube",    cat: "skin",       qty: 0,   rx: false },
  { brand: "Boroline",            generic: "Antiseptic ayurvedic cream",                        maker: "G. D. Pharmaceuticals", form: "Cream", pack: "20 g tube",    cat: "skin",       qty: 45,  rx: false },
  { brand: "Dettol Antiseptic",   generic: "Chloroxylenol 4.8%",                                maker: "Reckitt",           form: "Liquid",    pack: "125 ml bottle", cat: "skin",      qty: 40,  rx: false },
  { brand: "Burnol",              generic: "Aminacrine + Cetrimide",                            maker: "Dr. Morepen",       form: "Cream",     pack: "20 g tube",    cat: "skin",       qty: 12,  rx: false },

  // Women, Baby & Devices
  { brand: "Calpol 120 Suspension", generic: "Paracetamol 120 mg / 5 ml",                       maker: "GSK",               form: "Syrup",     pack: "60 ml bottle", cat: "care",       qty: 20,  rx: false },
  { brand: "Folvite",             generic: "Folic acid 5 mg",                                   maker: "Pfizer",            form: "Tablet",    pack: "Strip of 45",  cat: "care",       qty: 36,  rx: false },
  { brand: "Meftal-Spas",         generic: "Mefenamic acid 250 mg + Dicyclomine 10 mg",         maker: "Blue Cross",        form: "Tablet",    pack: "Strip of 10",  cat: "care",       qty: 62,  rx: true  },
  { brand: "Accu-Chek Active Strips", generic: "Blood glucose test strips",                     maker: "Roche",             form: "Strips",    pack: "Pack of 50",   cat: "care",       qty: 5,   rx: false },
  { brand: "Dr. Morepen BP-02",   generic: "Digital blood pressure monitor",                    maker: "Dr. Morepen",       form: "Device",    pack: "1 unit",       cat: "care",       qty: 0,   rx: false },
];

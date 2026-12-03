'use strict';
// Public address facts only. Supporting records remain in the private SQL audit.
((root) => {
  const offices = {
  "seed-8": {
    "legal_name": "Great Ormond Street Hospital for Children NHS Foundation Trust",
    "street": "Great Ormond Street",
    "postal_code": "WC1N 3JH",
    "city": "London",
    "country": "United Kingdom",
    "lat": 51.5224889,
    "lng": -0.1203728
  },
  "research-medicines-discovery-institute-gb": {
    "legal_name": "Cardiff University",
    "street": "Main Building, Cathays Park",
    "postal_code": "CF10 3AT",
    "city": "Cardiff",
    "country": "United Kingdom",
    "lat": 51.4876934,
    "lng": -3.1793944
  },
  "research-institut-imagine": {
    "legal_name": "Institut Imagine",
    "street": "24 boulevard du Montparnasse",
    "postal_code": "75015",
    "city": "Paris",
    "country": "France",
    "lat": 48.845247,
    "lng": 2.3181018
  },
  "seed-9": {
    "legal_name": "Hospital Sant Joan de Déu",
    "street": "Passeig Sant Joan de Déu, 2",
    "postal_code": "08950",
    "city": "Esplugues de Llobregat",
    "country": "Spain",
    "lat": 41.3843785,
    "lng": 2.1019391
  },
  "hospital-istituto-giannina-gaslini-it": {
    "legal_name": "IRCCS Istituto Giannina Gaslini",
    "street": "Via Gerolamo Gaslini, 5",
    "postal_code": "16147",
    "city": "Genova",
    "country": "Italy",
    "lat": 44.3915258,
    "lng": 8.9883856
  },
  "hospital-irccs-ospedale-pediatrico-burlo-garofolo-it": {
    "legal_name": "IRCCS Burlo Garofolo",
    "street": "Via dell’Istria, 65/1",
    "postal_code": "34137",
    "city": "Trieste",
    "country": "Italy",
    "lat": 45.6351695,
    "lng": 13.7858157
  },
  "hospital-ospedale-dei-bambini-vittore-buzzi-it": {
    "legal_name": "ASST Fatebenefratelli Sacco",
    "street": "Via G. B. Grassi, 74",
    "postal_code": "20157",
    "city": "Milano",
    "country": "Italy",
    "lat": 45.5201635,
    "lng": 9.1235461
  },
  "hospital-hopital-armand-trousseau-fr": {
    "legal_name": "Assistance Publique – Hôpitaux de Paris",
    "street": "55 boulevard Diderot",
    "postal_code": "75012",
    "city": "Paris",
    "country": "France",
    "lat": 48.8470929,
    "lng": 2.383299
  },
  "hospital-hopital-necker-enfants-malades-fr": {
    "legal_name": "Assistance Publique – Hôpitaux de Paris",
    "street": "55 boulevard Diderot",
    "postal_code": "75012",
    "city": "Paris",
    "country": "France",
    "lat": 48.8470929,
    "lng": 2.383299
  },
  "hospital-hopital-femme-mere-enfant-fr": {
    "legal_name": "Hospices Civils de Lyon",
    "street": "3 quai des Célestins",
    "postal_code": "69002",
    "city": "Lyon",
    "country": "France",
    "lat": 45.7608912,
    "lng": 4.8314688
  },
  "hospital-hopital-de-la-timone-enfants-fr": {
    "legal_name": "Assistance Publique – Hôpitaux de Marseille",
    "street": "80 rue Brochier",
    "postal_code": "13005",
    "city": "Marseille",
    "country": "France",
    "lat": 43.2908868,
    "lng": 5.3939207
  },
  "hospital-bambino-gesu-children-s-hospital-it": {
    "legal_name": "IRCCS Ospedale Pediatrico Bambino Gesù",
    "street": "Piazza Sant’Onofrio, 4",
    "postal_code": "00165",
    "city": "Roma",
    "country": "Italy",
    "lat": 41.8970772,
    "lng": 12.4607003
  },
  "hospital-american-memorial-hospital-fr": {
    "legal_name": "Centre Hospitalier Universitaire de Reims",
    "street": "45 rue Cognacq-Jay",
    "postal_code": "51092",
    "city": "Reims",
    "country": "France",
    "lat": 49.2298987,
    "lng": 4.0190884
  },
  "hospital-alder-hey-children-s-hospital-gb": {
    "legal_name": "Alder Hey Children’s NHS Foundation Trust",
    "street": "Eaton Road",
    "postal_code": "L12 2AP",
    "city": "Liverpool",
    "country": "United Kingdom",
    "lat": 53.4195082,
    "lng": -2.8968453
  },
  "hospital-birmingham-children-s-hospital-gb": {
    "legal_name": "Birmingham Women’s and Children’s NHS Foundation Trust",
    "street": "Steelhouse Lane",
    "postal_code": "B4 6NH",
    "city": "Birmingham",
    "country": "United Kingdom",
    "lat": 52.4848697,
    "lng": -1.8942585
  },
  "hospital-royal-manchester-children-s-hospital-gb": {
    "legal_name": "Manchester University NHS Foundation Trust",
    "street": "Cobbett House, Oxford Road",
    "postal_code": "M13 9WL",
    "city": "Manchester",
    "country": "United Kingdom",
    "lat": 53.4607651,
    "lng": -2.2278224
  },
  "hospital-sheffield-children-s-hospital-gb": {
    "legal_name": "Sheffield Children’s NHS Foundation Trust",
    "street": "Western Bank",
    "postal_code": "S10 2TH",
    "city": "Sheffield",
    "country": "United Kingdom",
    "lat": 53.3803638,
    "lng": -1.4907637
  },
  "hospital-royal-aberdeen-children-s-hospital-gb": {
    "legal_name": "NHS Grampian",
    "street": "Summerfield House, 2 Eday Road",
    "postal_code": "AB15 6RE",
    "city": "Aberdeen",
    "country": "United Kingdom",
    "lat": 57.1490756,
    "lng": -2.1617152
  },
  "hospital-wilhelmina-children-s-hospital-nl": {
    "legal_name": "Universitair Medisch Centrum Utrecht",
    "street": "Heidelberglaan 100",
    "postal_code": "3584 CX",
    "city": "Utrecht",
    "country": "Netherlands",
    "lat": 52.0862941,
    "lng": 5.1799371
  },
  "hospital-children-s-hospital-zagreb-hr": {
    "legal_name": "Klinika za dječje bolesti Zagreb",
    "street": "Klaićeva 16",
    "postal_code": "10000",
    "city": "Zagreb",
    "country": "Croatia",
    "lat": 45.8098378,
    "lng": 15.9647362
  },
  "i4kids-1": {
    "legal_name": "Valsts SIA Bērnu klīniskā universitātes slimnīca",
    "street": "Vienības gatve 45",
    "postal_code": "LV-1004",
    "city": "Rīga",
    "country": "Latvia",
    "lat": 56.9219961,
    "lng": 24.0880084
  },
  "hospital-hospital-infantil-i-hospital-de-la-dona-vall-d-hebron-es": {
    "legal_name": "Institut Català de la Salut",
    "street": "Gran Via de les Corts Catalanes, 587",
    "postal_code": "08007",
    "city": "Barcelona",
    "country": "Spain",
    "lat": 41.3879057,
    "lng": 2.1654962
  },
  "hospital-zentrum-fur-kinderheilkunde-und-jugendmedizin-universitatsklinikum-gieen-de": {
    "legal_name": "Universitätsklinikum Gießen und Marburg GmbH",
    "street": "Rudolf-Buchheim-Straße 8",
    "postal_code": "35392",
    "city": "Gießen",
    "country": "Germany",
    "lat": 50.5767786,
    "lng": 8.664928
  },
  "hospital-heim-pal-national-pediatric-institute-hu": {
    "legal_name": "Heim Pál Országos Gyermekgyógyászati Intézet",
    "street": "Üllői út 86",
    "postal_code": "1089",
    "city": "Budapest",
    "country": "Hungary",
    "lat": 47.4783375,
    "lng": 19.092186
  },
  "hospital-queen-fabiola-children-s-university-hospital-be": {
    "legal_name": "Association Hospitalière de Bruxelles – Hôpital Universitaire des Enfants Reine Fabiola",
    "street": "Avenue Jean Joseph Crocq 15",
    "postal_code": "1020",
    "city": "Bruxelles",
    "country": "Belgium",
    "lat": 50.8885403,
    "lng": 4.3288842
  },
  "hospital-children-s-memorial-health-institute-pl": {
    "legal_name": "Instytut Pomnik – Centrum Zdrowia Dziecka",
    "street": "Aleja Dzieci Polskich 20",
    "postal_code": "04-730",
    "city": "Warszawa",
    "country": "Poland",
    "lat": 52.206283,
    "lng": 21.1915256
  },
  "hospital-tallinn-children-s-hospital-ee": {
    "legal_name": "Sihtasutus Tallinna Lastehaigla",
    "street": "Tervise 28",
    "postal_code": "13419",
    "city": "Tallinn",
    "country": "Estonia",
    "lat": 59.3971935,
    "lng": 24.7033351
  },
  "hospital-beatrix-children-s-hospital-nl": {
    "legal_name": "Universitair Medisch Centrum Groningen",
    "street": "Hanzeplein 1",
    "postal_code": "9713GZ",
    "city": "Groningen",
    "country": "Netherlands",
    "lat": 53.2232991,
    "lng": 6.5738651
  },
  "hospital-department-of-paediatrics-and-adolescent-medicine-aarhus-university-hospital-dk": {
    "legal_name": "Region Midtjylland",
    "street": "Skottenborg 26",
    "postal_code": "8800",
    "city": "Viborg",
    "country": "Denmark",
    "lat": 56.453537,
    "lng": 9.401334
  },
  "hospital-kinderspital-zurich-ch": {
    "legal_name": "Universitäts-Kinderspital Zürich - Eleonorenstiftung",
    "street": "Lenggstrasse 30",
    "postal_code": "8008",
    "city": "Zürich",
    "country": "Switzerland",
    "lat": 47.3516985,
    "lng": 8.5712476
  },
  "hospital-oslo-university-hospital-division-of-paediatric-and-adolescent-medicine-no": {
    "legal_name": "OSLO UNIVERSITETSSYKEHUS HF",
    "street": "Kirkeveien 166",
    "postal_code": "0450",
    "city": "Oslo",
    "country": "Norway",
    "lat": 59.936936,
    "lng": 10.737058
  },
  "hospital-princess-elisabeth-children-s-hospital-be": {
    "legal_name": "Universiteit Gent",
    "street": "Sint-Pietersnieuwstraat 25",
    "postal_code": "9000",
    "city": "Gent",
    "country": "Belgium",
    "lat": 51.0471689,
    "lng": 3.7282075
  },
  "hospital-st-anna-kinderspital-at": {
    "legal_name": "St. Anna Kinderspital GmbH",
    "street": "Kinderspitalgasse 6",
    "postal_code": "1090",
    "city": "Wien",
    "country": "Austria",
    "lat": 48.2162149,
    "lng": 16.3443714
  },
  "kidsx-1": {
    "legal_name": "ADVOCATE HEALTH AND HOSPITALS CORPORATION",
    "street": "C/O THE CORPORATION COMPANY, 600 S 2ND ST, STE 104",
    "postal_code": "62704-2550",
    "city": "SPRINGFIELD",
    "country": "United States",
    "lat": 39.7959182,
    "lng": -89.6530217,
    "region": "IL"
  },
  "kidsx-10": {
    "legal_name": "The Children's Mercy Hospital",
    "street": "C/O C T CORPORATION SYSTEM, 5661 Telegraph Rd, Ste 4B",
    "postal_code": "63129-4275",
    "city": "Saint Louis",
    "country": "United States",
    "lat": 38.4665744,
    "lng": -90.306559,
    "region": "MO"
  },
  "kidsx-12": {
    "legal_name": "CHILDREN'S HOSPITAL OF WISCONSIN, INC.",
    "street": "999 N. 92ND STREET, MS C760",
    "postal_code": "53226",
    "city": "MILWAUKEE",
    "country": "United States",
    "lat": 43.0417281,
    "lng": -88.0268965,
    "region": "WI"
  },
  "kidsx-14": {
    "legal_name": "CHILDREN'S HOSPITAL MEDICAL CENTER",
    "street": "255 E. FIFTH STREET, #1900",
    "postal_code": "45202",
    "city": "CINCINNATI",
    "country": "United States",
    "lat": 39.1011595,
    "lng": -84.5082583,
    "region": "OH"
  },
  "kidsx-20": {
    "legal_name": "ANN & ROBERT H. LURIE CHILDREN'S HOSPITAL OF CHICAGO",
    "street": "225 E CHICAGO AVE BOX 261",
    "postal_code": "60611",
    "city": "CHICAGO",
    "country": "United States",
    "lat": 41.8962676,
    "lng": -87.6218705,
    "region": "IL"
  },
  "kidsx-24": {
    "legal_name": "OSF HEALTHCARE SYSTEM",
    "street": "124 SW ADAMS STREET",
    "postal_code": "61602",
    "city": "PEORIA",
    "country": "United States",
    "lat": 40.6908815,
    "lng": -89.5902804,
    "region": "IL"
  },
  "kidsx-25": {
    "legal_name": "INDIANA UNIVERSITY HEALTH, INC.",
    "street": "340 West 10th Street",
    "postal_code": "46202",
    "city": "Indianapolis",
    "country": "United States",
    "lat": 39.7815684,
    "lng": -86.1651741,
    "region": "IN"
  },
  "kidsx-27": {
    "legal_name": "SEATTLE CHILDREN'S HOSPITAL",
    "street": "C/O CORPORATION SERVICE COMPANY, 300 DESCHUTES WAY SW, STE 208, MC-CSC1",
    "postal_code": "98501",
    "city": "TUMWATER",
    "country": "United States",
    "lat": 47.0131763,
    "lng": -122.9051995,
    "region": "WA"
  },
  "kidsx-29": {
    "legal_name": "Texas Children's Hospital",
    "street": "C/O CAPITOL CORPORATE SERVICES, INC, 1501 S MOPAC EXPY STE 220",
    "postal_code": "78746",
    "city": "AUSTIN",
    "country": "United States",
    "lat": 30.26128,
    "lng": -97.7896037,
    "region": "TX"
  },
  "kidsx-5": {
    "legal_name": "Children's Health System of Texas",
    "street": "C/O C T CORPORATION SYSTEM, 1999 BRYAN ST., STE. 900",
    "postal_code": "75201",
    "city": "DALLAS",
    "country": "United States",
    "lat": 32.7848118,
    "lng": -96.7971807,
    "region": "TX"
  },
  "hospital-erasmus-mc-sophia-children-s-hospital-nl": {
    "legal_name": "Erasmus Universitair Medisch Centrum Rotterdam",
    "street": "Dr. Molewaterplein 40",
    "postal_code": "3015 GD",
    "city": "Rotterdam",
    "country": "Netherlands",
    "lat": 51.9109324,
    "lng": 4.4680514
  },
  "hospital-national-center-for-child-health-and-development-jp": {
    "legal_name": "National Center for Child Health and Development",
    "street": "2-10-1 Okura, Setagaya-ku",
    "postal_code": "157-8535",
    "city": "Tokyo",
    "country": "Japan",
    "lat": 35.6333011,
    "lng": 139.6121225
  },
  "hospital-osaka-women-s-and-children-s-hospital-jp": {
    "legal_name": "Osaka Prefectural Hospital Organization",
    "street": "3-1-69 Otemae, Chuo-ku",
    "postal_code": "541-8567",
    "city": "Osaka",
    "country": "Japan",
    "lat": 34.684649,
    "lng": 135.520051
  },
  "hospital-morozov-children-s-city-clinical-hospital-ru": {
    "legal_name": "Morozov Children’s City Clinical Hospital, Moscow Department of Health",
    "street": "4th Dobryninsky Lane, 1/9",
    "postal_code": "119049",
    "city": "Moscow",
    "country": "Russia",
    "lat": 55.7260591,
    "lng": 37.6178564
  },
  "hospital-dmitry-rogachev-national-medical-research-center-of-pediatric-hematology-oncology-and-immunology-ru": {
    "legal_name": "Dmitry Rogachev National Medical Research Center of Pediatric Hematology, Oncology and Immunology",
    "street": "1 Samory Mashela Street",
    "postal_code": "117997",
    "city": "Moscow",
    "country": "Russia",
    "lat": 55.6538986,
    "lng": 37.4946058
  },
  "hospital-dr-von-hauner-children-s-hospital-de": {
    "legal_name": "Klinikum der Universität München",
    "street": "Marchioninistraße 15",
    "postal_code": "81377",
    "city": "München",
    "country": "Germany",
    "lat": 48.1107057,
    "lng": 11.4693622
  },
  "hospital-evelina-london-children-s-hospital-gb": {
    "legal_name": "Guy’s and St Thomas’ NHS Foundation Trust",
    "street": "4th Floor, Gassiot House, St Thomas’ Hospital, Westminster Bridge Road",
    "postal_code": "SE1 7EH",
    "city": "London",
    "country": "United Kingdom",
    "lat": 51.5002352,
    "lng": -0.1180469
  },
  "hospital-hopp-children-s-cancer-center-heidelberg-kitz-de": {
    "legal_name": "Universitätsklinikum Heidelberg",
    "street": "Im Neuenheimer Feld 672",
    "postal_code": "69120",
    "city": "Heidelberg",
    "country": "Germany",
    "lat": 49.4199105,
    "lng": 8.6676026
  },
  "hospital-perth-children-s-hospital-au": {
    "legal_name": "Child and Adolescent Health Service",
    "street": "Level 5, Perth Children’s Hospital, 15 Hospital Avenue",
    "postal_code": "6009",
    "city": "Nedlands",
    "region": "WA",
    "country": "Australia",
    "lat": -31.9693254,
    "lng": 115.8170862
  },
  "kidsx-6": {
    "legal_name": "Children's Hospital Colorado",
    "street": "C/O CORPORATION SERVICE COMPANY, 1900 W LITTLETON BLVD",
    "postal_code": "80120",
    "city": "LITTLETON",
    "region": "CO",
    "country": "United States",
    "lat": 39.613199781058,
    "lng": -105.010417429526
  },
  "kidsx-4": {
    "legal_name": "ATLANTIC HEALTH SYSTEM, INC.",
    "street": "475 South Street",
    "postal_code": "07960",
    "city": "Morristown",
    "region": "NJ",
    "country": "United States",
    "lat": 40.773431043995,
    "lng": -74.467380746709
  },
  "hospital-noah-s-ark-children-s-hospital-for-wales-gb": {
    "legal_name": "Cardiff and Vale University Local Health Board",
    "street": "Executive Headquarters, Woodland House, Maes-y-Coed Road",
    "postal_code": "CF14 4HH",
    "city": "Cardiff",
    "country": "United Kingdom",
    "lat": 51.519831,
    "lng": -3.193789
  },
  "hospital-hospital-pediatrico-de-coimbra-pt": {
    "legal_name": "Unidade Local de Saúde de Coimbra, E.P.E.",
    "street": "Praceta Professor Mota Pinto",
    "postal_code": "3004-561",
    "city": "Coimbra",
    "country": "Portugal",
    "lat": 40.2205506,
    "lng": -8.4131098
  },
  "hospital-veneto-children-s-hospital-salus-pueri-it": {
    "legal_name": "Azienda Ospedale – Università Padova",
    "street": "Via Giustiniani 2",
    "postal_code": "35128",
    "city": "Padova",
    "country": "Italy",
    "lat": 45.4035164,
    "lng": 11.8901278
  },
  "research-kkh": {
    "legal_name": "KK Women’s and Children’s Hospital Pte. Ltd.",
    "street": "10 Hospital Boulevard, #19-01, Khoo Teck Puat Centre for Population Health",
    "postal_code": "168582",
    "city": "Singapore",
    "country": "Singapore",
    "lat": 1.277639,
    "lng": 103.8350494
  },
  "kidsx-18": {
    "legal_name": "INTERMOUNTAIN HEALTH CARE, INC.",
    "street": "c/o InCorp Services, Inc., 107 S 1470 E, Suite 201",
    "postal_code": "84790",
    "city": "Saint George",
    "region": "UT",
    "country": "United States",
    "lat": 37.1051593,
    "lng": -113.5524426
  },
  "i4kids-7": {
    "legal_name": "Fundació Privada per a la Recerca i la Docència Sant Joan de Déu",
    "street": "Pediatric Cancer Center Barcelona, Carrer de Santa Rosa 39–57",
    "postal_code": "08950",
    "city": "Esplugues de Llobregat",
    "country": "Spain",
    "lat": 41.38496,
    "lng": 2.103181
  },
  "hospital-seoul-national-university-children-s-hospital-kr": {
    "legal_name": "Seoul National University Hospital",
    "street": "101 Daehak-ro, Jongno-gu",
    "postal_code": "03080",
    "city": "Seoul",
    "country": "South Korea",
    "lat": 37.5791175,
    "lng": 126.9987329
  },
  "hospital-kyungpook-national-university-children-s-hospital-kr": {
    "legal_name": "Kyungpook National University Hospital",
    "street": "130 Dongdeok-ro, Jung-gu",
    "postal_code": "41944",
    "city": "Daegu",
    "country": "South Korea",
    "lat": 35.8664692,
    "lng": 128.6048336
  },
  "hospital-children-s-surgical-hospital-in-entebbe-ug": {
    "legal_name": "EMERGENCY – Life Support for Civilian War Victims ONG ETS",
    "street": "Via Santa Croce 19",
    "postal_code": "20122",
    "city": "Milano",
    "country": "Italy",
    "lat": 45.4536757,
    "lng": 9.1818401
  },
  "hospital-ospedale-dei-bambini-giovanni-di-cristina-it": {
    "legal_name": "Azienda Ospedaliera di Rilievo Nazionale e di Alta Specializzazione Civico Di Cristina Benfratelli",
    "street": "Piazza Nicola Leotta 4",
    "postal_code": "90127",
    "city": "Palermo",
    "country": "Italy",
    "lat": 38.1033119,
    "lng": 13.3582682
  },
  "i4kids-3": {
    "legal_name": "REGION HOVEDSTADEN",
    "street": "KONGENS VÆNGE 2",
    "postal_code": "3400",
    "city": "HILLERØD",
    "country": "Denmark",
    "lat": 55.9321399,
    "lng": 12.3509483
  },
  "i4kids-2": {
    "legal_name": "HUS-yhtymä",
    "street": "Stenbäckinkatu 9, PL 100",
    "postal_code": "00029 HUS",
    "city": "Helsinki",
    "country": "Finland",
    "lat": 60.1869019,
    "lng": 24.9067929
  },
  "kidsx-22": {
    "legal_name": "Miami Children’s Health System, Inc.",
    "street": "C/O Legal Department, 3100 SW 62nd Avenue",
    "postal_code": "33155",
    "city": "Miami",
    "region": "FL",
    "country": "United States",
    "lat": 25.7417114,
    "lng": -80.2945435
  },
  "kidsx-23": {
    "legal_name": "Oregon Health and Science University",
    "street": "3181 SW Sam Jackson Park Road",
    "postal_code": "97239",
    "city": "Portland",
    "region": "OR",
    "country": "United States",
    "lat": 45.4981929,
    "lng": -122.6864957
  },
  "hospital-filatov-children-s-city-clinical-hospital-ru": {
    "legal_name": "ГБУЗ «ДГКБ им. Н.Ф. Филатова ДЗМ»",
    "street": "15 Sadovaya-Kudrinskaya Street",
    "postal_code": "123001",
    "city": "Moscow",
    "country": "Russia",
    "lat": 55.7652924,
    "lng": 37.5858247
  },
  "hospital-queen-silvia-children-s-hospital-se": {
    "legal_name": "Västra Götalandsregionen",
    "street": "C/O Regionens Hus",
    "postal_code": "462 80",
    "city": "Vänersborg",
    "country": "Sweden",
    "lat": 58.3815182,
    "lng": 12.3212014
  },
  "seed-6": {
    "legal_name": "The Children’s Hospital Corporation",
    "street": "300 Longwood Avenue",
    "postal_code": "02115",
    "city": "Boston",
    "region": "MA",
    "country": "United States",
    "lat": 42.33775,
    "lng": -71.105343
  },
  "kidsx-17": {
    "legal_name": "Gillette Children’s Specialty Healthcare",
    "street": "200 E University Avenue",
    "postal_code": "55101",
    "city": "Saint Paul",
    "region": "MN",
    "country": "United States",
    "lat": 44.956445,
    "lng": -93.095727
  },
  "kidsx-28": {
    "legal_name": "COREWELL HEALTH",
    "street": "100 COREWELL DRIVE NW, MAIL CODE 6481",
    "postal_code": "49503",
    "city": "GRAND RAPIDS",
    "region": "MI",
    "country": "United States",
    "lat": 42.9743571,
    "lng": -85.6723052
  },
  "hospital-astrid-lindgren-children-s-hospital-se": {
    "legal_name": "Region Stockholm",
    "street": "Lindhagensgatan 98, Box 30215",
    "postal_code": "104 25",
    "city": "Stockholm",
    "country": "Sweden",
    "lat": 59.3347082,
    "lng": 18.0145808
  }
};
  for (const office of Object.values(offices)) Object.freeze(office);
  Object.freeze(offices);
  if (typeof module === 'object' && module.exports) module.exports = offices;
  else root.MCHRegisteredOffices = offices;
})(typeof window === 'object' ? window : globalThis);

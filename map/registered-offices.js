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
  }
};
  for (const office of Object.values(offices)) Object.freeze(office);
  Object.freeze(offices);
  if (typeof module === 'object' && module.exports) module.exports = offices;
  else root.MCHRegisteredOffices = offices;
})(typeof window === 'object' ? window : globalThis);

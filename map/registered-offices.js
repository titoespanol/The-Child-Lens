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
  }
};
  for (const office of Object.values(offices)) Object.freeze(office);
  Object.freeze(offices);
  if (typeof module === 'object' && module.exports) module.exports = offices;
  else root.MCHRegisteredOffices = offices;
})(typeof window === 'object' ? window : globalThis);

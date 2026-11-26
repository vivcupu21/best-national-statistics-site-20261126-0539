// Data for the fictional Republic of Kalandria.
//
// Kalandria is an invented country created for this demonstration site.
// Every figure below is illustrative data written for this site alone and
// is internally consistent across pages, charts and tables: provincial
// populations add up to the national total, age-group shares add up to
// 100%, and sector shares add up to 100%.

const KALANDRIA = {
  country: "Republic of Kalandria",
  shortName: "Kalandria",
  capital: "Port Meridia",
  currency: "kaldar",
  currencyCode: "KLD",
  areaKm2: 20250,
  founded: 1962,
  motto: "Counted honestly, shared openly.",
  years: [2019, 2020, 2021, 2022, 2023, 2024],

  // Annual series, one value per year in `years`, in order.
  series: {
    // thousands of people
    population: [4081, 4122, 4168, 4210, 4248, 4286],
    // billion kaldar, current prices
    gdp: [29.8, 28.4, 31.2, 34.6, 36.9, 38.4],
    // percent of labour force
    unemployment: [6.8, 8.9, 7.6, 6.4, 5.7, 5.2],
    // percent, annual change in consumer prices
    inflation: [2.1, 1.4, 3.2, 6.8, 4.1, 2.6],
    // billion kaldar
    exports: [12.4, 11.1, 13.8, 15.9, 16.7, 17.8],
    imports: [11.9, 10.8, 13.1, 15.2, 16.0, 16.9],
    // years
    lifeExpectancy: [76.2, 76.0, 76.5, 77.1, 77.5, 77.8],
    medianAge: [34.1, 34.4, 34.7, 35.0, 35.3, 35.6],
    // live births per 1,000 people
    births: [13.8, 13.1, 13.4, 13.6, 13.9, 14.1],
    // percent of GDP
    govDebt: [41.2, 48.6, 46.9, 44.3, 42.8, 41.5],
  },

  // Share of population by age group, 2024. Sums to 100.0.
  ageGroups: [
    { label: "0–14 years", value: 19.4 },
    { label: "15–24 years", value: 13.2 },
    { label: "25–54 years", value: 42.8 },
    { label: "55–64 years", value: 12.1 },
    { label: "65 years and over", value: 12.5 },
  ],

  // Share of GDP by sector, 2024. Sums to 100.0.
  sectors: [
    { label: "Services", value: 58.6, color: "#1d5f8a" },
    { label: "Industry", value: 27.3, color: "#c9a227" },
    { label: "Agriculture", value: 8.4, color: "#4d8a4f" },
    { label: "Other", value: 5.7, color: "#8a6d9b" },
  ],

  // Share of employment by sector, 2024. Sums to 100.0.
  employment: [
    { label: "Services", value: 64.2 },
    { label: "Industry", value: 22.5 },
    { label: "Agriculture", value: 13.3 },
  ],

  // Provincial populations, 2024, thousands of people.
  // 1240 + 812 + 694 + 588 + 512 + 440 = 4286, the national total.
  provinces: [
    { name: "Meridia", capital: "Port Meridia", pop: 1240, area: 1840, coastline: "Yes", note: "Capital province; harbour, finance and government." },
    { name: "Vostral", capital: "Aldergate", pop: 812, area: 3210, coastline: "No", note: "Highland farms and the national grain belt." },
    { name: "Kellan", capital: "Kellan City", pop: 694, area: 2760, coastline: "Yes", note: "Fishing ports and ship repair yards." },
    { name: "Ondria", capital: "Ondria Falls", pop: 588, area: 4120, coastline: "No", note: "Forests, waterfalls and the largest national park." },
    { name: "Saphira", capital: "Saphira Bay", pop: 512, area: 2980, coastline: "Yes", note: "Tourist bays and the southern ferry hub." },
    { name: "Tormund", capital: "Tormund", pop: 440, area: 5340, coastline: "No", note: "Mining towns and wide open rangeland." },
  ],

  environment: {
    forestCover: 46.2, // percent of land area
    renewableElectricity: 61.8, // percent of electricity generated
    co2PerCapita: 4.9, // tonnes per person per year
    protectedLand: 18.4, // percent of land area
    recyclingRate: 52.6, // percent of household waste
    airQualityGoodDays: 318, // days per year rated good
  },

  releases: [
    { date: "14 Nov 2026", title: "Statistical Yearbook 2024", detail: "The full yearbook: 214 tables covering population, economy, regions and environment." },
    { date: "10 Nov 2026", title: "Consumer Price Index, October 2026", detail: "Prices rose 2.4% over the year; food prices rose 3.1%, transport fell 0.8%." },
    { date: "28 Oct 2026", title: "Labour Force Survey, Q3 2026", detail: "Unemployment at 5.1%; 31,400 new jobs added since the previous quarter." },
    { date: "30 Sep 2026", title: "Population Estimates 2024", detail: "Population reached 4,286,000; Port Meridia passed 1.2 million residents." },
    { date: "12 Sep 2026", title: "Regional Accounts 2024", detail: "Meridia produced 38.9% of national output; Tormund grew fastest at 5.4%." },
  ],
};

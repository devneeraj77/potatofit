export type OriginCountryId =
  | "IN"
  | "US"
  | "GB"
  | "EU"
  | "JP"
  | "CN"
  | "SG"
  | "KR"
  | "AU"
  | "CA"
  | "AE"
  | "BR"
  | "ZA"
  | "GLOBAL";

export type OriginUnitPreference = "metric" | "imperial";

export interface CountryBmiZone {
  id: "underweight" | "normal" | "overweight" | "obese_1" | "obese_2";
  label: string;
  shortLabel: string;
  minBmi: number;
  maxBmi: number;
  color: string;
  textClass: string;
  clinicalNote: string;
}

export interface OriginCountryStandard {
  id: OriginCountryId;
  name: string;
  region: string;
  authority: string;
  bmiStandardLabel: string;
  defaultUnitSystem: OriginUnitPreference;
  healthyBmiMin: number;
  healthyBmiMax: number;
  overweightBmiMax: number;
  majorTicks: number[];
  zones: CountryBmiZone[];
  dietaryFocusNote: string;
}

const WHO_GLOBAL_ZONES: CountryBmiZone[] = [
  {
    id: "underweight",
    label: "Underweight",
    shortLabel: "Under",
    minBmi: 12,
    maxBmi: 18.5,
    color: "#38BDF8",
    textClass: "text-sky-700 dark:text-sky-300",
    clinicalNote:
      "Below 18.5 kg/m² — prioritize nutrient-dense calories and progressive strength training.",
  },
  {
    id: "normal",
    label: "Healthy Weight",
    shortLabel: "Healthy",
    minBmi: 18.5,
    maxBmi: 25.0,
    color: "#10B981",
    textClass: "text-emerald-700 dark:text-emerald-300",
    clinicalNote:
      "18.5–24.9 kg/m² — optimal cardiometabolic & longevity weight range (WHO Global).",
  },
  {
    id: "overweight",
    label: "Overweight",
    shortLabel: "Over",
    minBmi: 25.0,
    maxBmi: 30.0,
    color: "#F7FE72",
    textClass: "text-[#854D0E] dark:text-[#f7fe72]",
    clinicalNote:
      "25.0–29.9 kg/m² — elevated body mass; combine high-protein calorie control with daily activity.",
  },
  {
    id: "obese_1",
    label: "Obese Class I",
    shortLabel: "Obese I",
    minBmi: 30.0,
    maxBmi: 35.0,
    color: "#F59E0B",
    textClass: "text-amber-700 dark:text-amber-400",
    clinicalNote:
      "30.0–34.9 kg/m² — higher insulin & cardiovascular load; structured fat-loss protocol advised.",
  },
  {
    id: "obese_2",
    label: "Obese Class II+",
    shortLabel: "Obese II+",
    minBmi: 35.0,
    maxBmi: 42.0,
    color: "#F43F5E",
    textClass: "text-rose-700 dark:text-rose-400",
    clinicalNote:
      "35.0+ kg/m² — high metabolic risk; pair medical supervision with sustainable whole-food nutrition.",
  },
];

const SOUTH_ASIAN_INDIAN_ZONES: CountryBmiZone[] = [
  {
    id: "underweight",
    label: "Underweight",
    shortLabel: "Under",
    minBmi: 12,
    maxBmi: 18.5,
    color: "#38BDF8",
    textClass: "text-sky-700 dark:text-sky-300",
    clinicalNote:
      "Below 18.5 kg/m² — build lean mass with high-protein whole foods and resistance training.",
  },
  {
    id: "normal",
    label: "Healthy Weight",
    shortLabel: "Healthy",
    minBmi: 18.5,
    maxBmi: 23.0,
    color: "#10B981",
    textClass: "text-emerald-700 dark:text-emerald-300",
    clinicalNote:
      "18.5–22.9 kg/m² — optimal ICMR-NIN / WHO South Asian metabolic cutoff range.",
  },
  {
    id: "overweight",
    label: "Overweight (At Risk)",
    shortLabel: "At Risk",
    minBmi: 23.0,
    maxBmi: 25.0,
    color: "#F7FE72",
    textClass: "text-[#854D0E] dark:text-[#f7fe72]",
    clinicalNote:
      "23.0–24.9 kg/m² — early visceral-fat risk threshold for Indian / Asian physiology.",
  },
  {
    id: "obese_1",
    label: "Obese Class I",
    shortLabel: "Obese I",
    minBmi: 25.0,
    maxBmi: 30.0,
    color: "#F59E0B",
    textClass: "text-amber-700 dark:text-amber-400",
    clinicalNote:
      "25.0–29.9 kg/m² — South Asian / Indian obesity band; emphasize waist reduction, fiber & lean protein.",
  },
  {
    id: "obese_2",
    label: "Obese Class II+",
    shortLabel: "Obese II+",
    minBmi: 30.0,
    maxBmi: 42.0,
    color: "#F43F5E",
    textClass: "text-rose-700 dark:text-rose-400",
    clinicalNote:
      "30.0+ kg/m² — elevated cardiometabolic load; guided medical & nutritional intervention advised.",
  },
];

const CHINA_WST_ZONES: CountryBmiZone[] = [
  {
    id: "underweight",
    label: "Underweight",
    shortLabel: "Under",
    minBmi: 12,
    maxBmi: 18.5,
    color: "#38BDF8",
    textClass: "text-sky-700 dark:text-sky-300",
    clinicalNote: "Below 18.5 kg/m² — increase whole-food protein and energy intake.",
  },
  {
    id: "normal",
    label: "Healthy Weight",
    shortLabel: "Healthy",
    minBmi: 18.5,
    maxBmi: 24.0,
    color: "#10B981",
    textClass: "text-emerald-700 dark:text-emerald-300",
    clinicalNote: "18.5–23.9 kg/m² — China WS/T 428 / CNS healthy adult BMI range.",
  },
  {
    id: "overweight",
    label: "Overweight",
    shortLabel: "Over",
    minBmi: 24.0,
    maxBmi: 28.0,
    color: "#F7FE72",
    textClass: "text-[#854D0E] dark:text-[#f7fe72]",
    clinicalNote: "24.0–27.9 kg/m² — Chinese national overweight threshold; monitor waist & carbs.",
  },
  {
    id: "obese_1",
    label: "Obese Class I",
    shortLabel: "Obese I",
    minBmi: 28.0,
    maxBmi: 32.5,
    color: "#F59E0B",
    textClass: "text-amber-700 dark:text-amber-400",
    clinicalNote: "28.0–32.4 kg/m² — China clinical obesity cutoff; combine aerobic + strength work.",
  },
  {
    id: "obese_2",
    label: "Obese Class II+",
    shortLabel: "Obese II+",
    minBmi: 32.5,
    maxBmi: 42.0,
    color: "#F43F5E",
    textClass: "text-rose-700 dark:text-rose-400",
    clinicalNote: "32.5+ kg/m² — high cardiometabolic load; structured clinical nutrition advised.",
  },
];

const JAPAN_JASSO_ZONES: CountryBmiZone[] = [
  {
    id: "underweight",
    label: "Underweight",
    shortLabel: "Under",
    minBmi: 12,
    maxBmi: 18.5,
    color: "#38BDF8",
    textClass: "text-sky-700 dark:text-sky-300",
    clinicalNote: "Below 18.5 kg/m² — JASSO low body weight; preserve bone & muscle density.",
  },
  {
    id: "normal",
    label: "Healthy Weight",
    shortLabel: "Healthy",
    minBmi: 18.5,
    maxBmi: 25.0,
    color: "#10B981",
    textClass: "text-emerald-700 dark:text-emerald-300",
    clinicalNote: "18.5–24.9 kg/m² — JASSO standard range (22.0 kg/m² optimal longevity target).",
  },
  {
    id: "overweight",
    label: "Obese Degree 1",
    shortLabel: "Deg 1",
    minBmi: 25.0,
    maxBmi: 30.0,
    color: "#F7FE72",
    textClass: "text-[#854D0E] dark:text-[#f7fe72]",
    clinicalNote: "25.0–29.9 kg/m² — JASSO Degree 1 threshold; prioritize fish, soy, greens & steps.",
  },
  {
    id: "obese_1",
    label: "Obese Degree 2",
    shortLabel: "Deg 2",
    minBmi: 30.0,
    maxBmi: 35.0,
    color: "#F59E0B",
    textClass: "text-amber-700 dark:text-amber-400",
    clinicalNote: "30.0–34.9 kg/m² — JASSO Degree 2; monitor visceral fat and glycemic load.",
  },
  {
    id: "obese_2",
    label: "Obese Degree 3+",
    shortLabel: "Deg 3+",
    minBmi: 35.0,
    maxBmi: 42.0,
    color: "#F43F5E",
    textClass: "text-rose-700 dark:text-rose-400",
    clinicalNote: "35.0+ kg/m² — JASSO high-degree obesity; supervised lifestyle plan recommended.",
  },
];

const SINGAPORE_HPB_ZONES: CountryBmiZone[] = [
  {
    id: "underweight",
    label: "Nutritional Risk (Low)",
    shortLabel: "Low",
    minBmi: 12,
    maxBmi: 18.5,
    color: "#38BDF8",
    textClass: "text-sky-700 dark:text-sky-300",
    clinicalNote: "Below 18.5 kg/m² — increase balanced energy & protein density.",
  },
  {
    id: "normal",
    label: "Healthy Weight",
    shortLabel: "Healthy",
    minBmi: 18.5,
    maxBmi: 23.0,
    color: "#10B981",
    textClass: "text-emerald-700 dark:text-emerald-300",
    clinicalNote: "18.5–22.9 kg/m² — Singapore HPB low-risk cardiovascular range.",
  },
  {
    id: "overweight",
    label: "Moderate Risk",
    shortLabel: "Mod Risk",
    minBmi: 23.0,
    maxBmi: 27.5,
    color: "#F7FE72",
    textClass: "text-[#854D0E] dark:text-[#f7fe72]",
    clinicalNote: "23.0–27.4 kg/m² — HPB moderate metabolic risk band; trim refined starches & sugar.",
  },
  {
    id: "obese_1",
    label: "High Risk (Obese I)",
    shortLabel: "High I",
    minBmi: 27.5,
    maxBmi: 32.5,
    color: "#F59E0B",
    textClass: "text-amber-700 dark:text-amber-400",
    clinicalNote: "27.5–32.4 kg/m² — HPB high-risk threshold for Southeast Asian adults.",
  },
  {
    id: "obese_2",
    label: "Very High Risk",
    shortLabel: "High II+",
    minBmi: 32.5,
    maxBmi: 42.0,
    color: "#F43F5E",
    textClass: "text-rose-700 dark:text-rose-400",
    clinicalNote: "32.5+ kg/m² — elevated risk; combine clinical care with whole-food nutrition.",
  },
];

export const ORIGIN_COUNTRIES: OriginCountryStandard[] = [
  {
    id: "IN",
    name: "India",
    region: "South Asia",
    authority: "ICMR-NIN / WHO South Asian",
    bmiStandardLabel: "Indian / South Asian Cutoff (18.5–22.9)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 22.9,
    overweightBmiMax: 24.9,
    majorTicks: [12, 18.5, 23, 25, 30, 36, 42],
    zones: SOUTH_ASIAN_INDIAN_ZONES,
    dietaryFocusNote:
      "Emphasizes ICMR-NIN Indian whole foods (dal, millets, paneer, curd, greens, amla) and tighter visceral-fat BMI cutoffs.",
  },
  {
    id: "US",
    name: "United States",
    region: "North America",
    authority: "CDC / IOM DRI",
    bmiStandardLabel: "CDC / WHO Global (18.5–24.9)",
    defaultUnitSystem: "imperial",
    healthyBmiMin: 18.5,
    healthyBmiMax: 24.9,
    overweightBmiMax: 29.9,
    majorTicks: [12, 18.5, 25, 30, 35, 42],
    zones: WHO_GLOBAL_ZONES,
    dietaryFocusNote:
      "Uses US Imperial defaults (ft/in, lb, fl oz) with IOM DRI / USDA nutrient benchmarks.",
  },
  {
    id: "GB",
    name: "United Kingdom",
    region: "Europe",
    authority: "NHS / SACN",
    bmiStandardLabel: "NHS / WHO Global (18.5–24.9)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 24.9,
    overweightBmiMax: 29.9,
    majorTicks: [12, 18.5, 25, 30, 35, 42],
    zones: WHO_GLOBAL_ZONES,
    dietaryFocusNote:
      "Calibrated to UK NHS / SACN Dietary Reference Values (note: South Asian UK residents use 23.0 threshold).",
  },
  {
    id: "EU",
    name: "European Union",
    region: "Europe",
    authority: "EFSA",
    bmiStandardLabel: "EFSA / WHO Global (18.5–24.9)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 24.9,
    overweightBmiMax: 29.9,
    majorTicks: [12, 18.5, 25, 30, 35, 42],
    zones: WHO_GLOBAL_ZONES,
    dietaryFocusNote:
      "Uses European Food Safety Authority (EFSA) SI Metric reference values with kcal & kJ dual energy units.",
  },
  {
    id: "JP",
    name: "Japan",
    region: "East Asia",
    authority: "JASSO / MHLW",
    bmiStandardLabel: "Japan JASSO (18.5–24.9 · Obese ≥25)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 24.9,
    overweightBmiMax: 29.9,
    majorTicks: [12, 18.5, 22, 25, 30, 35, 42],
    zones: JAPAN_JASSO_ZONES,
    dietaryFocusNote:
      "Applies Japan Society for the Study of Obesity (JASSO) Degree 1 threshold at 25.0 kg/m² with 22.0 optimal longevity benchmark.",
  },
  {
    id: "CN",
    name: "China",
    region: "East Asia",
    authority: "CNS / WS/T 428",
    bmiStandardLabel: "China WS/T 428 (18.5–23.9 · Obese ≥28)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 23.9,
    overweightBmiMax: 27.9,
    majorTicks: [12, 18.5, 24, 28, 32.5, 42],
    zones: CHINA_WST_ZONES,
    dietaryFocusNote:
      "Applies China national WS/T 428 BMI bands (24.0 overweight, 28.0 obesity) and Chinese Nutrition Society DRIs.",
  },
  {
    id: "SG",
    name: "Singapore / SE Asia",
    region: "Southeast Asia",
    authority: "HPB Singapore / WHO Asia-Pacific",
    bmiStandardLabel: "HPB Asian Risk (18.5–22.9 · High ≥27.5)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 22.9,
    overweightBmiMax: 27.4,
    majorTicks: [12, 18.5, 23, 27.5, 32.5, 42],
    zones: SINGAPORE_HPB_ZONES,
    dietaryFocusNote:
      "Uses Singapore Health Promotion Board cardiovascular risk cutoffs (23.0 moderate, 27.5 high risk).",
  },
  {
    id: "KR",
    name: "South Korea",
    region: "East Asia",
    authority: "KSSO / KDRI",
    bmiStandardLabel: "Korea KSSO (18.5–22.9 · Obese ≥25)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 22.9,
    overweightBmiMax: 24.9,
    majorTicks: [12, 18.5, 23, 25, 30, 36, 42],
    zones: SOUTH_ASIAN_INDIAN_ZONES,
    dietaryFocusNote:
      "Uses Korean Society for the Study of Obesity (KSSO) thresholds (23.0 pre-obese, 25.0 obese) and KDRI nutrients.",
  },
  {
    id: "AU",
    name: "Australia & New Zealand",
    region: "Oceania",
    authority: "NHMRC / NRV",
    bmiStandardLabel: "NHMRC / WHO Global (18.5–24.9)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 24.9,
    overweightBmiMax: 29.9,
    majorTicks: [12, 18.5, 25, 30, 35, 42],
    zones: WHO_GLOBAL_ZONES,
    dietaryFocusNote:
      "Follows NHMRC Nutrient Reference Values with dual kilojoule (kJ) and kilocalorie (kcal) energy tracking.",
  },
  {
    id: "CA",
    name: "Canada",
    region: "North America",
    authority: "Health Canada / DRI",
    bmiStandardLabel: "Health Canada / WHO (18.5–24.9)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 24.9,
    overweightBmiMax: 29.9,
    majorTicks: [12, 18.5, 25, 30, 35, 42],
    zones: WHO_GLOBAL_ZONES,
    dietaryFocusNote:
      "Follows Health Canada Metric standards and North American Dietary Reference Intakes.",
  },
  {
    id: "AE",
    name: "UAE & Middle East",
    region: "Middle East",
    authority: "WHO EMR",
    bmiStandardLabel: "WHO Global Standard (18.5–24.9)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 24.9,
    overweightBmiMax: 29.9,
    majorTicks: [12, 18.5, 25, 30, 35, 42],
    zones: WHO_GLOBAL_ZONES,
    dietaryFocusNote:
      "WHO Eastern Mediterranean SI Metric standard with elevated hydration awareness for warm climates.",
  },
  {
    id: "BR",
    name: "Brazil & Latin America",
    region: "Latin America",
    authority: "PAHO / WHO",
    bmiStandardLabel: "PAHO / WHO Global (18.5–24.9)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 24.9,
    overweightBmiMax: 29.9,
    majorTicks: [12, 18.5, 25, 30, 35, 42],
    zones: WHO_GLOBAL_ZONES,
    dietaryFocusNote:
      "Calibrated to PAHO / WHO global SI Metric standards emphasizing minimally processed whole foods.",
  },
  {
    id: "ZA",
    name: "South Africa & Africa",
    region: "Africa",
    authority: "WHO AFRO",
    bmiStandardLabel: "WHO Global Standard (18.5–24.9)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 24.9,
    overweightBmiMax: 29.9,
    majorTicks: [12, 18.5, 25, 30, 35, 42],
    zones: WHO_GLOBAL_ZONES,
    dietaryFocusNote:
      "WHO AFRO SI Metric reference with dual kJ/kcal energy and complete micronutrient coverage.",
  },
  {
    id: "GLOBAL",
    name: "Global / International",
    region: "Worldwide",
    authority: "WHO / FAO International",
    bmiStandardLabel: "WHO Global Standard (18.5–24.9)",
    defaultUnitSystem: "metric",
    healthyBmiMin: 18.5,
    healthyBmiMax: 24.9,
    overweightBmiMax: 29.9,
    majorTicks: [12, 18.5, 25, 30, 35, 42],
    zones: WHO_GLOBAL_ZONES,
    dietaryFocusNote:
      "International WHO / FAO baseline standard in Metric SI with instant Imperial switching.",
  },
];

export function isValidOriginCountryId(value: string | null): value is OriginCountryId {
  if (!value) return false;
  return ORIGIN_COUNTRIES.some((c) => c.id === value);
}

export function getOriginCountryStandard(
  id: OriginCountryId = "IN"
): OriginCountryStandard {
  return ORIGIN_COUNTRIES.find((c) => c.id === id) ?? ORIGIN_COUNTRIES[0];
}

export function getCountryBmiZone(
  bmi: number,
  countryId: OriginCountryId = "IN"
): CountryBmiZone {
  const country = getOriginCountryStandard(countryId);
  for (let i = 0; i < country.zones.length; i++) {
    const z = country.zones[i];
    if (i === country.zones.length - 1 || bmi < z.maxBmi) {
      return z;
    }
  }
  return country.zones[1];
}

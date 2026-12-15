export interface UniversalAgePoint {
  age: number;
  epochId: LifeEpochId;
  epochName: string;
  maleHeightCm: number;
  femaleHeightCm: number;
  maleIdealMinKg: number;
  maleIdealMaxKg: number;
  maleIdealMidKg: number;
  femaleIdealMinKg: number;
  femaleIdealMaxKg: number;
  femaleIdealMidKg: number;
  dailyPranaKcal: number;
  sleepHours: number;
  proteinGPerKg: number;
  restingHrBpm: number;
  vitalityReservePct: number;
  lifeDirective: string;
}

export type LifeEpochId =
  | "shishu"
  | "bala"
  | "kishora"
  | "yuva"
  | "grihastha"
  | "varishtha"
  | "deerghayu"
  | "shatayu";

export interface LifeEpoch {
  id: LifeEpochId;
  sanskrit: string;
  english: string;
  startAge: number;
  endAge: number;
  tint: string;
  summary: string;
}

export const LIFE_EPOCHS: LifeEpoch[] = [
  {
    id: "shishu",
    sanskrit: "Shishu",
    english: "Early Childhood",
    startAge: 1,
    endAge: 5,
    tint: "rgba(56, 189, 248, 0.10)",
    summary: "Rapid brain myelination, gross motor play, nutrient density, and long restorative sleep.",
  },
  {
    id: "bala",
    sanskrit: "Bala",
    english: "Childhood",
    startAge: 6,
    endAge: 12,
    tint: "rgba(52, 211, 153, 0.10)",
    summary: "Linear skeletal growth, outdoor agility, whole-food protein, and circadian habits.",
  },
  {
    id: "kishora",
    sanskrit: "Kishora",
    english: "Adolescence",
    startAge: 13,
    endAge: 19,
    tint: "rgba(163, 230, 53, 0.10)",
    summary: "Peak bone mineral accrual, bodyweight mastery, iron & calcium sufficiency, 8.5–9.5h sleep.",
  },
  {
    id: "yuva",
    sanskrit: "Yuva",
    english: "Peak Prime",
    startAge: 20,
    endAge: 35,
    tint: "rgba(247, 254, 114, 0.10)",
    summary: "Maximize lean muscle reserve, VO2 max, and metabolic flexibility for decades ahead.",
  },
  {
    id: "grihastha",
    sanskrit: "Grihastha",
    english: "Midlife Equilibrium",
    startAge: 36,
    endAge: 55,
    tint: "rgba(251, 191, 36, 0.10)",
    summary: "Protect waist-to-height ratio, counter cortisol via Pranayama, lift 3–4× weekly.",
  },
  {
    id: "varishtha",
    sanskrit: "Varishtha",
    english: "Active Seniority",
    startAge: 56,
    endAge: 75,
    tint: "rgba(251, 146, 60, 0.10)",
    summary: "Defend against sarcopenia with higher per-meal protein, balance drills, and daily walks.",
  },
  {
    id: "deerghayu",
    sanskrit: "Deerghayu",
    english: "Deep Longevity",
    startAge: 76,
    endAge: 99,
    tint: "rgba(192, 132, 252, 0.10)",
    summary: "Preserve functional sit-to-stand power, grip strength, warm Sattvic meals, and joy.",
  },
  {
    id: "shatayu",
    sanskrit: "Shatayu",
    english: "Centenarian Horizon",
    startAge: 100,
    endAge: 120,
    tint: "rgba(244, 114, 182, 0.10)",
    summary: "Gentle daily mobility, easy-to-digest nourishment, hydration cadence, and serene calm.",
  },
];

// Piecewise linear interpolation helper for smooth biologically grounded curves across ages 1..120
function interpCurve(age: number, knots: Array<[number, number]>): number {
  if (age <= knots[0][0]) return knots[0][1];
  for (let i = 0; i < knots.length - 1; i++) {
    const [x0, y0] = knots[i];
    const [x1, y1] = knots[i + 1];
    if (age >= x0 && age <= x1) {
      const t = (age - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return knots[knots.length - 1][1];
}

const MALE_HEIGHT_KNOTS: Array<[number, number]> = [
  [1, 76], [2, 87], [5, 110], [8, 128], [12, 149], [15, 168],
  [18, 175], [25, 176], [45, 175.5], [65, 173], [85, 169], [100, 165], [120, 161],
];

const FEMALE_HEIGHT_KNOTS: Array<[number, number]> = [
  [1, 74], [2, 86], [5, 109], [8, 127], [12, 151], [15, 161],
  [18, 163], [25, 163.5], [45, 163], [65, 160], [85, 156], [100, 152], [120, 148],
];

const MALE_WEIGHT_MID_KNOTS: Array<[number, number]> = [
  [1, 9.8], [2, 12.3], [5, 18.5], [8, 25.8], [12, 40.2], [15, 56.5],
  [18, 65.5], [25, 68.8], [35, 70.2], [50, 71.0], [65, 70.0], [80, 66.2],
  [95, 61.5], [105, 58.5], [120, 55.0],
];

const FEMALE_WEIGHT_MID_KNOTS: Array<[number, number]> = [
  [1, 9.2], [2, 11.7], [5, 18.0], [8, 25.2], [12, 41.0], [15, 51.8],
  [18, 55.8], [25, 57.5], [35, 58.8], [50, 59.8], [65, 59.0], [80, 55.6],
  [95, 51.8], [105, 49.4], [120, 46.8],
];

const PRANA_KCAL_KNOTS: Array<[number, number]> = [
  [1, 950], [3, 1250], [6, 1550], [10, 1900], [15, 2400], [22, 2520],
  [30, 2420], [45, 2240], [60, 2040], [75, 1860], [90, 1700], [105, 1580], [120, 1480],
];

const SLEEP_HRS_KNOTS: Array<[number, number]> = [
  [1, 13.5], [3, 12.0], [6, 10.5], [12, 9.5], [17, 8.8], [22, 7.8],
  [35, 7.6], [55, 7.5], [70, 7.6], [85, 7.9], [100, 8.2], [120, 8.5],
];

const PROTEIN_GKG_KNOTS: Array<[number, number]> = [
  [1, 1.35], [4, 1.15], [10, 1.05], [16, 1.25], [25, 1.55], [40, 1.45],
  [55, 1.38], [68, 1.28], [85, 1.24], [100, 1.22], [120, 1.20],
];

const RESTING_HR_KNOTS: Array<[number, number]> = [
  [1, 116], [3, 104], [6, 90], [10, 80], [15, 71], [22, 62],
  [35, 63], [55, 65], [75, 68], [95, 70], [110, 72], [120, 74],
];

const VITALITY_RESERVE_KNOTS: Array<[number, number]> = [
  [1, 42], [6, 62], [14, 84], [24, 100], [35, 95], [50, 86],
  [65, 76], [80, 64], [95, 52], [108, 44], [120, 38],
];

function getEpochForAge(age: number): LifeEpoch {
  return (
    LIFE_EPOCHS.find((e) => age >= e.startAge && age <= e.endAge) ??
    LIFE_EPOCHS[LIFE_EPOCHS.length - 1]
  );
}

function getDirectiveForAge(age: number): string {
  if (age <= 5) return "Play movement, whole milk/dal nutrition & 12–14h sleep";
  if (age <= 12) return "60 min daily outdoor sport, calcium & zero sugary sodas";
  if (age <= 19) return "Peak bone building, bodyweight fundamentals & 9h sleep";
  if (age <= 35) return "Progressive resistance 4×/wk, high protein & VO2 max";
  if (age <= 55) return "Strength + post-meal walks, cortisol control & early dinner";
  if (age <= 75) return "Sarcopenia defense: 1.25 g/kg protein, grip & balance drills";
  if (age <= 99) return "Chair-to-stand power, warm Sattvic meals & daily flat walks";
  return "Gentle joint circulation, small frequent nutrient meals & calm";
}

export const UNIVERSAL_AGE_SERIES: UniversalAgePoint[] = Array.from(
  { length: 120 },
  (_, index) => {
    const age = index + 1;
    const epoch = getEpochForAge(age);
    const maleMid = Number(interpCurve(age, MALE_WEIGHT_MID_KNOTS).toFixed(1));
    const femaleMid = Number(interpCurve(age, FEMALE_WEIGHT_MID_KNOTS).toFixed(1));
    const bandSpread = age <= 10 ? 0.14 : age <= 18 ? 0.12 : 0.105;

    return {
      age,
      epochId: epoch.id,
      epochName: `${epoch.sanskrit} · ${epoch.english}`,
      maleHeightCm: Number(interpCurve(age, MALE_HEIGHT_KNOTS).toFixed(1)),
      femaleHeightCm: Number(interpCurve(age, FEMALE_HEIGHT_KNOTS).toFixed(1)),
      maleIdealMinKg: Number((maleMid * (1 - bandSpread)).toFixed(1)),
      maleIdealMaxKg: Number((maleMid * (1 + bandSpread)).toFixed(1)),
      maleIdealMidKg: maleMid,
      femaleIdealMinKg: Number((femaleMid * (1 - bandSpread)).toFixed(1)),
      femaleIdealMaxKg: Number((femaleMid * (1 + bandSpread)).toFixed(1)),
      femaleIdealMidKg: femaleMid,
      dailyPranaKcal: Math.round(interpCurve(age, PRANA_KCAL_KNOTS)),
      sleepHours: Number(interpCurve(age, SLEEP_HRS_KNOTS).toFixed(1)),
      proteinGPerKg: Number(interpCurve(age, PROTEIN_GKG_KNOTS).toFixed(2)),
      restingHrBpm: Math.round(interpCurve(age, RESTING_HR_KNOTS)),
      vitalityReservePct: Math.round(interpCurve(age, VITALITY_RESERVE_KNOTS)),
      lifeDirective: getDirectiveForAge(age),
    };
  }
);

export const KEY_MILESTONE_AGES = [
  1, 3, 5, 8, 12, 16, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120,
];

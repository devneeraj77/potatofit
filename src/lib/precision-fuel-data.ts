import type { StaticImageData } from "next/image";
import type { Coach } from "@/components/CoachesGrid";
import coachEnduranceImg from "@/assets/images/coach_endurance_nutrition_1797353646239.jpg";
import coachStrengthImg from "@/assets/images/coach_hypertrophy_strength_1797353645893.jpg";
import coachRecoveryImg from "@/assets/images/coach_metabolic_recovery_1797353648901.jpg";

export type AthleteGoal = "lean_gain" | "endurance" | "fat_cut";
export type ActivityTier = "moderate" | "high_volume" | "two_a_day";

export interface CalibratorInput {
  goal: AthleteGoal;
  weightKg: number;
  heightCm: number;
  activity: ActivityTier;
}

export interface CalibratedMacros {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  hydrationL: number;
}

export function calculateAthleteMacros(
  input: CalibratorInput,
  extraActiveBurnKcal = 0
): CalibratedMacros {
  // Precision athlete BMR + activity multiplier anchored so 74kg / 176cm / lean_gain / high_volume -> ~3000 kcal, 135g P, 380g C
  const bmr = 10 * input.weightKg + 6.25 * input.heightCm - 135;
  const activityMult =
    input.activity === "moderate"
      ? 1.48
      : input.activity === "high_volume"
        ? 1.66
        : 1.84;

  const goalOffset =
    input.goal === "lean_gain" ? 210 : input.goal === "endurance" ? 120 : -340;

  const rawKcal = bmr * activityMult + goalOffset + extraActiveBurnKcal;
  const kcal = Math.max(1500, Math.round(rawKcal / 10) * 10);

  const proteinFactor =
    input.goal === "fat_cut"
      ? 2.0
      : input.goal === "lean_gain"
        ? 1.82
        : 1.65;
  const proteinG = Math.round((input.weightKg * proteinFactor) / 5) * 5;

  const fatPct =
    input.goal === "endurance" ? 0.24 : input.goal === "fat_cut" ? 0.27 : 0.26;
  const fatsG = Math.round(((kcal * fatPct) / 9) / 5) * 5;

  const remainingForCarbs = Math.max(90 * 4, kcal - proteinG * 4 - fatsG * 9);
  const carbsG = Math.round((remainingForCarbs / 4) / 5) * 5;

  const hydrationL = Number(
    Math.min(5.2, Math.max(2.4, input.weightKg * 0.044 + (extraActiveBurnKcal > 0 ? 0.5 : 0.2))).toFixed(1)
  );

  return { kcal, proteinG, carbsG, fatsG, hydrationL };
}

export interface WearableSource {
  id: "google_fit" | "apple_health" | "garmin" | "strava";
  name: string;
  protocol: string;
  activeBurnDelta: number;
  recoveryReadout: number;
  lastSync: string;
}

export const WEARABLE_SOURCES: WearableSource[] = [
  {
    id: "google_fit",
    name: "Google Fit",
    protocol: "OAuth 2.0 · Step & HR Stream",
    activeBurnDelta: 420,
    recoveryReadout: 88,
    lastSync: "2m ago",
  },
  {
    id: "garmin",
    name: "Garmin Connect",
    protocol: "HRV · VO2 Max · Track Splits",
    activeBurnDelta: 220,
    recoveryReadout: 91,
    lastSync: "6m ago",
  },
  {
    id: "apple_health",
    name: "Apple Health",
    protocol: "WatchOS Sleep & Active Energy",
    activeBurnDelta: 180,
    recoveryReadout: 86,
    lastSync: "Ready",
  },
  {
    id: "strava",
    name: "Strava",
    protocol: "Run / Ride Power & Pace Load",
    activeBurnDelta: 260,
    recoveryReadout: 89,
    lastSync: "Ready",
  },
];

export interface MealDishOption {
  id: string;
  name: string;
  rawBreakdown: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  priceInr: number;
}

export interface MealSlotConfig {
  id: string;
  indexLabel: string;
  slotTitle: string;
  timing: string;
  options: MealDishOption[];
}

export const MEAL_BOX_SLOTS: MealSlotConfig[] = [
  {
    id: "pre-workout",
    indexLabel: "01",
    slotTitle: "Pre-Workout Fuel",
    timing: "06:30 AM",
    options: [
      {
        id: "pre-1",
        name: "Roasted Sattu Banana Oats Bowl + Rock Salt",
        rawBreakdown: "45g sattu · 50g rolled oats · 1 ripe banana · 250ml milk",
        kcal: 540,
        proteinG: 26,
        carbsG: 86,
        fatsG: 10,
        priceInr: 69,
      },
      {
        id: "pre-2",
        name: "Ragi Malt Whey Smoothie + Soaked Almonds",
        rawBreakdown: "40g ragi flour · 1 scoop unflavored whey · 6 almonds · dates",
        kcal: 510,
        proteinG: 30,
        carbsG: 74,
        fatsG: 11,
        priceInr: 79,
      },
      {
        id: "pre-3",
        name: "Moong Dal Chilla + Peanut-Jaggery Pre-Run",
        rawBreakdown: "75g soaked moong · 60g paneer filling · 15g roasted peanuts",
        kcal: 525,
        proteinG: 28,
        carbsG: 68,
        fatsG: 14,
        priceInr: 75,
      },
    ],
  },
  {
    id: "post-run-lunch",
    indexLabel: "02",
    slotTitle: "Post-Run Recovery Lunch",
    timing: "01:15 PM",
    options: [
      {
        id: "lunch-1",
        name: "Herb Paneer & Chicken Tikka Millet Thali",
        rawBreakdown: "150g grilled chicken/paneer · 120g foxtail millet · 100g yellow dal · broccoli",
        kcal: 920,
        proteinG: 48,
        carbsG: 118,
        fatsG: 24,
        priceInr: 119,
      },
      {
        id: "lunch-2",
        name: "Rajma Chawal Athletic Box + Hung Curd",
        rawBreakdown: "90g dry rajma · 130g hand-pounded rice · 120g low-fat paneer · kachumber",
        kcal: 890,
        proteinG: 42,
        carbsG: 126,
        fatsG: 20,
        priceInr: 109,
      },
      {
        id: "lunch-3",
        name: "Soya Chunk & Palak Bhurji + 3 Jowar Rotis",
        rawBreakdown: "65g dry soya chunks · 150g spinach · 3 jowar rotis · 150g curd",
        kcal: 860,
        proteinG: 46,
        carbsG: 112,
        fatsG: 18,
        priceInr: 99,
      },
    ],
  },
  {
    id: "evening-snack",
    indexLabel: "03",
    slotTitle: "Evening Protein Snack",
    timing: "05:00 PM",
    options: [
      {
        id: "snack-1",
        name: "Sprouted Kala Chana & Grilled Paneer Chaat",
        rawBreakdown: "90g sprouted chana · 80g grilled malai-free paneer · lemon · chaas",
        kcal: 510,
        proteinG: 28,
        carbsG: 56,
        fatsG: 16,
        priceInr: 65,
      },
      {
        id: "snack-2",
        name: "3-Egg Masala Bhurji + Multigrain Sourdough",
        rawBreakdown: "3 whole eggs + 2 egg whites · 2 slices multigrain · tomato & coriander",
        kcal: 495,
        proteinG: 32,
        carbsG: 44,
        fatsG: 18,
        priceInr: 72,
      },
      {
        id: "snack-3",
        name: "Greek Hung Curd Parfait + Roasted Makhana",
        rawBreakdown: "200g hung curd · 30g roasted makhana · 15g pumpkin seeds · pomegranate",
        kcal: 480,
        proteinG: 24,
        carbsG: 52,
        fatsG: 17,
        priceInr: 69,
      },
    ],
  },
  {
    id: "night-dinner",
    indexLabel: "04",
    slotTitle: "Night Anabolic Dinner",
    timing: "08:15 PM",
    options: [
      {
        id: "dinner-1",
        name: "Tandoori Tofu / Rohu Fillet + Moong Khichdi",
        rawBreakdown: "150g tofu or fish fillet · 90g moong-rice khichdi · 1 tsp ghee · sautéed beans",
        kcal: 790,
        proteinG: 38,
        carbsG: 94,
        fatsG: 22,
        priceInr: 96,
      },
      {
        id: "dinner-2",
        name: "Low-Oil Palak Paneer + 2 Bajra Rotis + Dal",
        rawBreakdown: "140g paneer · 150g palak puree · 2 bajra rotis · 100g masoor dal",
        kcal: 775,
        proteinG: 36,
        carbsG: 88,
        fatsG: 24,
        priceInr: 99,
      },
      {
        id: "dinner-3",
        name: "Pepper Herb Chicken / Soya Stir-Fry + Quinoa",
        rawBreakdown: "160g herb chicken or soya · 85g dry quinoa · bell peppers · roasted garlic",
        kcal: 760,
        proteinG: 42,
        carbsG: 84,
        fatsG: 20,
        priceInr: 105,
      },
    ],
  },
];

export interface ComparisonMatrixRow {
  metric: string;
  genericApps: string;
  uchitatvamFuel: string;
}

export const COMPARISON_MATRIX_ROWS: ComparisonMatrixRow[] = [
  {
    metric: "Macro Calibration",
    genericApps: "Static cookie-cutter 1,800 kcal templates unchanged all month",
    uchitatvamFuel:
      "Dynamic wearable-adjusted targets recalculating kcal & macros daily",
  },
  {
    metric: "Indian Home-Style Fuel",
    genericApps:
      "Oily restaurant gravies or Western chicken-salad recipes with poor adherence",
    uchitatvamFuel:
      "Measured high-protein regional Indian meals (paneer, sattu, dal, millets, tikka)",
  },
  {
    metric: "Recovery Sync",
    genericApps:
      "Ignores track volume, sleep debt, HRV drops, and long-run glycogen burn",
    uchitatvamFuel:
      "Auto-scales complex carbs & electrolytes on heavy run or lift days",
  },
  {
    metric: "Ingredient Transparency",
    genericApps:
      "Hidden cooking oils, vague '1 bowl' estimates, and unverified calories",
    uchitatvamFuel:
      "Exact raw-weight gram breakdown, cooking oil cap, and lab-verified macros",
  },
];

export interface PrecisionCoach extends Coach {
  badge: string;
  photo: StaticImageData;
  highlightMetric: string;
}

export const PRECISION_COACHES: PrecisionCoach[] = [
  {
    id: "ananya-kulkarni",
    name: "Dr. Ananya Kulkarni",
    badge: "ENDURANCE NUTRITION",
    credentials: "ISSN-SNS · M.Sc. Sports Nutrition",
    role: "Lead Endurance & Marathon Fuel Specialist",
    experience: "11 years fueling half-marathon, Hyrox & national track athletes",
    bio: "Specializes in carbohydrate periodization, Indian race-week gut training, and sweat-sodium calibration for high-humidity climates.",
    specialtyTags: ["Carb Periodization", "Sweat Sodium", "Endurance Fuel"],
    rating: 4.97,
    reviewsCount: 312,
    availableSlot: "2 audit slots open this week",
    accentColor: "from-[#111613] to-[#090C0A]",
    initials: "AK",
    photo: coachEnduranceImg,
    highlightMetric: "Avg. +9.4% 10K threshold pace in 12 wks",
  },
  {
    id: "vikramaditya-nair",
    name: "Vikramaditya Nair",
    badge: "HYPERTROPHY & STRENGTH",
    credentials: "CSCS · NSCA-CPT · B.P.Ed.",
    role: "Head Strength & Body-Recomposition Coach",
    experience: "13 years coaching competitive lifters & hybrid athletes",
    bio: "Designs high-protein Indian vegetarian and non-veg hypertrophy protocols paired with progressive barbell & calisthenics volume.",
    specialtyTags: ["Lean Mass", "Protein Timing", "Strength Load"],
    rating: 4.99,
    reviewsCount: 284,
    availableSlot: "3 audit slots open this week",
    accentColor: "from-[#111613] to-[#090C0A]",
    initials: "VN",
    photo: coachStrengthImg,
    highlightMetric: "Avg. +3.2 kg lean tissue / 16 wks",
  },
  {
    id: "siddharth-menon",
    name: "Dr. Siddharth Menon",
    badge: "METABOLIC RECOVERY",
    credentials: "Ph.D. Exercise Physiology · HRV Specialist",
    role: "Director of Biometric Recovery & Sleep Architecture",
    experience: "14 years working with wearable telemetry & metabolic biomarkers",
    bio: "Translates overnight HRV, resting heart rate, and blood lipids into meal-timing and evening recovery interventions.",
    specialtyTags: ["HRV Telemetry", "Circadian Fuel", "Cortisol Control"],
    rating: 4.96,
    reviewsCount: 198,
    availableSlot: "1 audit slot open this week",
    accentColor: "from-[#111613] to-[#090C0A]",
    initials: "SM",
    photo: coachRecoveryImg,
    highlightMetric: "Avg. +18 ms overnight HRV gain",
  },
];

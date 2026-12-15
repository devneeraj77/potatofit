export type BiologicalSex = "male" | "female";
export type BodyFrame = "lean" | "medium" | "broad";
export type TextureStyleId = "obsidian" | "khadi" | "blueprint" | "sage";

export interface WeightCalculationInput {
  heightCm: number;
  age: number;
  weightKg: number;
  sex: BiologicalSex;
  frame: BodyFrame;
}

export interface WeightCalculationResult {
  minIdealKg: number;
  maxIdealKg: number;
  sweetSpotKg: number;
  bmi: number;
  status: "Underweight" | "Optimal Svastha" | "Athletic / Watch" | "Above Ideal Range";
  deltaText: string;
  dailyPranaKcal: number;
  dailyProteinG: number;
  dailyWaterL: number;
  heightFeetInches: string;
  ageStageId: AgeStageId;
}

export type AgeStageId =
  | "youth_6_17"
  | "prime_18_29"
  | "balance_30_44"
  | "vitality_45_59"
  | "resilience_60_74"
  | "grace_75_plus";

export interface WeeklyExerciseDay {
  day: string;
  focus: string;
  detail: string;
  intensity: "High" | "Moderate" | "Light" | "Recovery";
}

export interface MealExecutionSlot {
  slot: string;
  timing: string;
  tip: string;
}

export interface DailyTimelineBlock {
  block: string;
  window: string;
  action: string;
}

export interface AgeLifeStage {
  id: AgeStageId;
  rangeLabel: string;
  minAge: number;
  maxAge: number;
  sanskritName: string;
  title: string;
  focusSummary: string;
  targetBmiRange: [number, number];
  proteinPerKg: number;
  dailyStepsTarget: string;
  sleepTarget: string;
  exerciseSchedule: {
    strengthFrequency: string;
    cardioFrequency: string;
    mobilityFrequency: string;
    sessionDuration: string;
    weeklyPlan: WeeklyExerciseDay[];
  };
  nutritionPlan: {
    mealsPerDay: string;
    macroSplit: string;
    eatingWindow: string;
    hydrationCadence: string;
    mealBlueprint: MealExecutionSlot[];
    avoidList: string[];
  };
  dailyTimeline: DailyTimelineBlock[];
  executionPillars: {
    morning: string[];
    movement: string[];
    nutrition: string[];
    recovery: string[];
  };
  checklistItems: Array<{ id: string; label: string; pillar: string }>;
}

export const AGE_LIFE_STAGES: AgeLifeStage[] = [
  {
    id: "youth_6_17",
    rangeLabel: "6 – 17 yrs",
    minAge: 6,
    maxAge: 17,
    sanskritName: "Bala & Kishora",
    title: "Growth, Bone Density & Play Foundation",
    focusSummary:
      "Prioritize steady linear growth, coordination, and mineral-rich whole foods rather than calorie restriction.",
    targetBmiRange: [15.5, 21.5],
    proteinPerKg: 1.1,
    dailyStepsTarget: "10,000+ active play steps",
    sleepTarget: "9.0 – 10.5 hrs",
    exerciseSchedule: {
      strengthFrequency: "3 days / wk (bodyweight skills)",
      cardioFrequency: "Daily · 60 min sport / play",
      mobilityFrequency: "Daily · 10 min Surya Namaskar",
      sessionDuration: "45 – 60 min active play",
      weeklyPlan: [
        { day: "Mon", focus: "Bodyweight Skills", detail: "Push-ups, squats, monkey bars & 20 min sprint games", intensity: "Moderate" },
        { day: "Tue", focus: "Outdoor Sport", detail: "Football, badminton, swimming, or cycling outdoors", intensity: "High" },
        { day: "Wed", focus: "Agility & Play", detail: "Skipping rope (10 min), ladder drills & stretching", intensity: "Moderate" },
        { day: "Thu", focus: "Bodyweight Strength", detail: "Core holds, lunges, crab walks & Surya Namaskar", intensity: "Moderate" },
        { day: "Fri", focus: "Team Sport / Run", detail: "60 min high-energy field play or swim laps", intensity: "High" },
        { day: "Sat", focus: "Adventure Activity", detail: "Park climbing, brisk family walk, or cycling", intensity: "Light" },
        { day: "Sun", focus: "Restorative Play", detail: "Light stretching, outdoor sunlight & full sleep", intensity: "Recovery" },
      ],
    },
    nutritionPlan: {
      mealsPerDay: "3 whole meals + 2 nutrient snacks",
      macroSplit: "22% Protein · 53% Complex Carbs · 25% Fats",
      eatingWindow: "13 hrs (07:30 – 20:30)",
      hydrationCadence: "250 ml waking · water bottle at school · chaas mid-afternoon",
      mealBlueprint: [
        { slot: "Breakfast", timing: "07:30 – 08:15", tip: "2 eggs or paneer besan chilla + ragi milk or curd & seasonal fruit for growth." },
        { slot: "Midday Meal", timing: "13:00 – 14:00", tip: "Whole wheat or jowar roti, thick dal/rajma, leafy sabzi, and a bowl of dahi." },
        { slot: "After-School Fuel", timing: "16:30 – 17:15", tip: "Roasted chana, peanut-jaggery chikki, banana, or sprouted moong before play." },
        { slot: "Evening Dinner", timing: "19:45 – 20:30", tip: "Balanced dal-khichdi or roti with tofu/paneer/fish and warm haldi milk before bed." },
      ],
      avoidList: [
        "Sugary sodas, packaged fruit juices, and energy drinks that spike insulin without calcium.",
        "Skipping breakfast before school—slows concentration and bone mineral intake.",
        "Restrictive dieting during adolescent growth spurts.",
      ],
    },
    dailyTimeline: [
      { block: "Morning", window: "06:30 – 08:30", action: "Warm water, 10 min Surya Namaskar in daylight, protein + calcium-rich breakfast." },
      { block: "Midday", window: "12:30 – 15:30", action: "Whole-grain lunch with dal and curd; hydrate steadily through school hours." },
      { block: "Evening", window: "16:30 – 19:00", action: "Pre-play whole snack followed by 60 min outdoor sport, swimming, or bodyweight play." },
      { block: "Night", window: "20:00 – 21:30", action: "Wholesome home dinner, screens off 45 min before bed, protect 9+ hours deep sleep." },
    ],
    executionPillars: {
      morning: [
        "Wake with natural sunlight and drink 250 ml warm water before screen exposure.",
        "Spend 10 minutes on basic Surya Namaskar or skipping rope to awaken posture.",
      ],
      movement: [
        "Complete 60 minutes daily of running, sports, swimming, or bodyweight calisthenics.",
        "Focus on movement skill (climbing, sprints, squats) rather than heavy maximal lifts.",
      ],
      nutrition: [
        "Build every meal around whole proteins: curd, paneer, eggs, dal, sprouts, and ragi.",
        "Replace sugary packaged drinks with buttermilk (chaas), lemon water, or seasonal fruit.",
      ],
      recovery: [
        "Protect 9+ hours of deep sleep—growth hormone peaks during early-night slow-wave sleep.",
        "Stop bright blue-light screens 45 minutes before bedtime.",
      ],
    },
    checklistItems: [
      { id: "y1", label: "60 mins outdoor sport or bodyweight play", pillar: "Vyayama" },
      { id: "y2", label: "Whole-food protein in breakfast & dinner", pillar: "Ahara" },
      { id: "y3", label: "Zero ultra-processed sugary drinks today", pillar: "Ahara" },
      { id: "y4", label: "9+ hours screen-free sleep window", pillar: "Svastha" },
    ],
  },
  {
    id: "prime_18_29",
    rangeLabel: "18 – 29 yrs",
    minAge: 18,
    maxAge: 29,
    sanskritName: "Yuva Prime",
    title: "Peak Muscle Reserve & Metabolic Engine",
    focusSummary:
      "Build maximum lean tissue and cardiovascular reserve now—the strongest longevity investment you will ever make.",
    targetBmiRange: [18.8, 23.8],
    proteinPerKg: 1.6,
    dailyStepsTarget: "9,000 – 12,000 steps",
    sleepTarget: "7.5 – 8.5 hrs",
    exerciseSchedule: {
      strengthFrequency: "4 days / wk (progressive overload)",
      cardioFrequency: "2 days / wk (35 min Zone 2)",
      mobilityFrequency: "Daily · 10 min hip & thoracic",
      sessionDuration: "45 – 60 min focused",
      weeklyPlan: [
        { day: "Mon", focus: "Upper Push / Pull", detail: "Compound presses, pull-ups, rows & Dand (45–55 min)", intensity: "High" },
        { day: "Tue", focus: "Lower Strength", detail: "Squats, Romanian deadlifts, lunges & calf raises (50 min)", intensity: "High" },
        { day: "Wed", focus: "Zone 2 Aerobic", detail: "35–40 min steady nasal-breathing run or cycling", intensity: "Moderate" },
        { day: "Thu", focus: "Upper Hypertrophy", detail: "Overhead press, weighted dips, face pulls & core (45 min)", intensity: "High" },
        { day: "Fri", focus: "Posterior & Legs", detail: "Deadlift or hip hinge, Bulgarian splits & Baithak (50 min)", intensity: "High" },
        { day: "Sat", focus: "Conditioning / Sport", detail: "35 min Zone 2 run, badminton, or kettlebell flow", intensity: "Moderate" },
        { day: "Sun", focus: "Active Recovery", detail: "10,000 easy steps, 15 min mobility & Nadi Shodhana", intensity: "Recovery" },
      ],
    },
    nutritionPlan: {
      mealsPerDay: "3 main meals + 1 post-workout protein anchor",
      macroSplit: "30% Protein · 45% Whole Carbs · 25% Healthy Fats",
      eatingWindow: "12 hrs (08:00 – 20:00)",
      hydrationCadence: "500 ml + pinch rock salt waking · 750 ml during training",
      mealBlueprint: [
        { slot: "Breakfast", timing: "08:00 – 09:00", tip: "30g+ protein start: 3–4 eggs or 150g paneer bhurji + oats/poha & fresh fruit." },
        { slot: "Midday Meal", timing: "13:00 – 14:00", tip: "Mandi greens + dal/soya chunks/chicken + hand-pounded rice or 2 multigrain rotis." },
        { slot: "Workout Fuel", timing: "17:00 – 18:30", tip: "Banana + black coffee pre-session; roasted sattu or whey/Greek curd post-session." },
        { slot: "Evening Dinner", timing: "20:00 – 20:45", tip: "Lean protein + roasted vegetables + light complex carbs to replenish muscle glycogen." },
      ],
      avoidList: [
        "Late-night food delivery and seed-oil fried snacks that degrade deep sleep HRV.",
        "Under-eating protein on rest days—muscle synthesis peaks 24–36 hours post-training.",
        "Weekend sleep debt (> 60 min shift in wake time disrupts Monday cortisol rhythm).",
      ],
    },
    dailyTimeline: [
      { block: "Morning", window: "06:30 – 09:00", action: "500 ml salted water, 15 min sunlight walk, weekly Monday weigh-in, 30g+ protein breakfast." },
      { block: "Midday", window: "13:00 – 15:00", action: "High-protein Mandi lunch; take a 10-min walk after eating to stay sharp." },
      { block: "Evening", window: "17:30 – 19:30", action: "45–55 min progressive strength or Zone 2 session followed by 5 min Nadi Shodhana." },
      { block: "Night", window: "20:30 – 22:45", action: "Complete dinner 2 hrs before sleep; dim screens for 7.5–8.5 hrs deep recovery." },
    ],
    executionPillars: {
      morning: [
        "Hydrate with 500 ml water + pinch of rock salt and get 15 mins outdoor morning light.",
        "Weigh in once weekly on an empty stomach to track trends, not daily water swings.",
      ],
      movement: [
        "Train progressive strength 4 days/week (compound lifts + Dand, Baithak, pull-ups).",
        "Include 2 aerobic Zone 2 sessions (30–40 min brisk run or cycling) to raise VO2 max.",
      ],
      nutrition: [
        "Anchor 1.5–1.7 g protein per kg target weight using sattu, paneer, eggs, soya, or lentils.",
        "Keep 80% of daily calories from fresh Mandi vegetables, whole grains, and fermented dairy.",
      ],
      recovery: [
        "Lock a consistent sleep-wake rhythm within a 30-minute window even on weekends.",
        "Practice 5 minutes of Nadi Shodhana (alternate nostril breathing) after intense workouts.",
      ],
    },
    checklistItems: [
      { id: "p1", label: "Progressive strength or Zone 2 session completed", pillar: "Vyayama" },
      { id: "p2", label: "Hit daily protein target from whole foods", pillar: "Ahara" },
      { id: "p3", label: "9,000+ steps walked across the day", pillar: "Prana" },
      { id: "p4", label: "7.5+ hours restorative sleep", pillar: "Svastha" },
    ],
  },
  {
    id: "balance_30_44",
    rangeLabel: "30 – 44 yrs",
    minAge: 30,
    maxAge: 44,
    sanskritName: "Grihastha Balance",
    title: "Visceral Fat Control & Stress Resilience",
    focusSummary:
      "Counter career stress and creeping visceral fat with time-efficient resistance training, post-meal walks, and smart meal sequencing.",
    targetBmiRange: [19.2, 24.2],
    proteinPerKg: 1.5,
    dailyStepsTarget: "8,500 – 10,500 steps",
    sleepTarget: "7.2 – 8.0 hrs",
    exerciseSchedule: {
      strengthFrequency: "3 – 4 days / wk (time-efficient 40 min)",
      cardioFrequency: "Daily post-meal walks + 2× Zone 2",
      mobilityFrequency: "Daily · 10 min desk-undo mobility",
      sessionDuration: "35 – 45 min focused",
      weeklyPlan: [
        { day: "Mon", focus: "Full-Body Strength A", detail: "Goblet/barbell squats, dumbbell press, rows & plank (40 min)", intensity: "High" },
        { day: "Tue", focus: "Zone 2 + Mobility", detail: "35 min brisk incline walk/cycle + 10 min hip flexor opener", intensity: "Moderate" },
        { day: "Wed", focus: "Full-Body Strength B", detail: "Hinge/deadlifts, overhead press, lat pulldowns & carries (40 min)", intensity: "High" },
        { day: "Thu", focus: "Active Steps + Breath", detail: "10,000 steps + 10 min thoracic mobility & box breathing", intensity: "Light" },
        { day: "Fri", focus: "Strength & Core C", detail: "Split squats, push-ups, face pulls & anti-rotation core (40 min)", intensity: "High" },
        { day: "Sat", focus: "Long Zone 2 Outdoor", detail: "45 min brisk walk, jog, or sport with family/peers", intensity: "Moderate" },
        { day: "Sun", focus: "Recovery & Prep", detail: "Gentle stretching, waist check & weekly Mandi meal prep", intensity: "Recovery" },
      ],
    },
    nutritionPlan: {
      mealsPerDay: "3 structured meals (minimal grazing)",
      macroSplit: "30% Protein · 40% Fiber-Rich Carbs · 30% Fats",
      eatingWindow: "11 – 12 hrs (08:00 – 19:30)",
      hydrationCadence: "400 ml waking · 1 glass before lunch & dinner · herbal tea afternoon",
      mealBlueprint: [
        { slot: "Breakfast", timing: "08:00 – 09:00", tip: "Low-sugar, 30g protein start: moong dal chilla with paneer or 3-egg veggie scramble." },
        { slot: "Midday Meal", timing: "13:00 – 13:45", tip: "Eat in strict order: raw cucumber/carrot salad → dal/paneer/fish → 1–2 rotis or millet." },
        { slot: "Afternoon Fuel", timing: "16:30 – 17:00", tip: "Roasted makhana, handful of almonds, or spiced buttermilk instead of biscuits/chai sugar." },
        { slot: "Evening Dinner", timing: "19:15 – 20:00", tip: "Lightest carb meal: sautéed seasonal greens + high protein, finished 2.5–3 hrs pre-sleep." },
      ],
      avoidList: [
        "Mindless desk snacking (namkeen, biscuits, sweetened chai) that keeps insulin elevated all afternoon.",
        "Heavy refined-carb dinners after 9:00 PM—directly increases visceral waist circumference.",
        "Using extra caffeine after 2:30 PM to mask poor sleep quality.",
      ],
    },
    dailyTimeline: [
      { block: "Morning", window: "06:45 – 08:30", action: "10 min spine & hip desk-undo mobility, 40 min strength workout (3–4×/wk), savory protein breakfast." },
      { block: "Midday", window: "13:00 – 14:30", action: "Fiber → protein → carbs lunch followed immediately by a 10–15 min glucose-blunting walk." },
      { block: "Evening", window: "17:00 – 20:00", action: "5 min box-breathing cortisol reset after work; complete early light dinner before 8:00 PM." },
      { block: "Night", window: "20:15 – 22:30", action: "10 min post-dinner stroll, zero work emails after 9 PM, target 7.5 hrs consistent sleep." },
    ],
    executionPillars: {
      morning: [
        "Start with 10 mins thoracic & hip mobility to undo desk stiffness before checking emails.",
        "Eat a high-protein, low-sugar first meal to stabilize mid-day insulin and focus.",
      ],
      movement: [
        "Lift weights or perform structured resistance work 3–4 times/week (35–45 mins focused).",
        "Walk 10–15 minutes immediately after lunch and dinner to blunt blood glucose spikes.",
      ],
      nutrition: [
        "Follow fiber → protein → complex carbs meal order at every major meal.",
        "Finish dinner at least 2.5–3 hours before sleep to protect deep sleep and overnight HRV.",
      ],
      recovery: [
        "Insert a 5-minute box-breathing reset between work blocks to keep cortisol low.",
        "Track waist-to-height ratio (< 0.50) alongside scale weight in kg.",
      ],
    },
    checklistItems: [
      { id: "b1", label: "10-min post-meal walk after lunch or dinner", pillar: "Prana" },
      { id: "b2", label: "35+ min focused strength or mobility training", pillar: "Vyayama" },
      { id: "b3", label: "Dinner finished 2.5+ hours before bed", pillar: "Ahara" },
      { id: "b4", label: "5-min Pranayama stress reset completed", pillar: "Dharana" },
    ],
  },
  {
    id: "vitality_45_59",
    rangeLabel: "45 – 59 yrs",
    minAge: 45,
    maxAge: 59,
    sanskritName: "Madhya Vitality",
    title: "Sarcopenia Defense & Hormonal Equilibrium",
    focusSummary:
      "Actively defend lean muscle mass, joint lubrication, and insulin sensitivity as natural metabolic rate shifts.",
    targetBmiRange: [20.0, 24.8],
    proteinPerKg: 1.4,
    dailyStepsTarget: "8,000 – 10,000 steps",
    sleepTarget: "7.0 – 8.0 hrs",
    exerciseSchedule: {
      strengthFrequency: "3 days / wk (joint-friendly resistance)",
      cardioFrequency: "150 min / wk brisk Zone 2",
      mobilityFrequency: "Daily · 12 min joint lubrication",
      sessionDuration: "40 – 45 min controlled tempo",
      weeklyPlan: [
        { day: "Mon", focus: "Lower & Core Strength", detail: "Box squats, step-ups, glute bridges & farmer carries (40 min)", intensity: "High" },
        { day: "Tue", focus: "Brisk Zone 2 Cardio", detail: "40 min brisk morning walk, swim, or stationary cycle", intensity: "Moderate" },
        { day: "Wed", focus: "Upper & Posture", detail: "Incline push-ups, band/cable rows, shoulder stability (40 min)", intensity: "Moderate" },
        { day: "Thu", focus: "Mobility & Zone 2", detail: "35 min brisk walk + 15 min shoulder, ankle & spine flow", intensity: "Light" },
        { day: "Fri", focus: "Full-Body Bone Load", detail: "Controlled dumbbell deadlifts, presses, rows & balance (40 min)", intensity: "High" },
        { day: "Sat", focus: "Outdoor Endurance", detail: "45 min brisk park walk or light trail hike in morning sun", intensity: "Moderate" },
        { day: "Sun", focus: "Deep Recovery", detail: "Gentle yoga, Pranayama & calm family walk", intensity: "Recovery" },
      ],
    },
    nutritionPlan: {
      mealsPerDay: "3 even-protein meals (25–35 g each)",
      macroSplit: "30% Protein · 40% Low-GI Carbs · 30% Anti-Inflammatory Fats",
      eatingWindow: "11 hrs (08:00 – 19:00)",
      hydrationCadence: "Warm water waking · steady sips to 2.5–3 L · no caffeine after 2 PM",
      mealBlueprint: [
        { slot: "Breakfast", timing: "08:00 – 08:45", tip: "30g protein + omega-3: besan/moong chilla with curd + 1 tbsp ground flaxseed & walnuts." },
        { slot: "Midday Meal", timing: "13:00 – 13:45", tip: "Leafy Mandi greens (palak/methi) + 120g paneer/tofu/dal + jowar or bajra roti." },
        { slot: "Afternoon Fuel", timing: "16:00 – 16:30", tip: "Spiced chaas or green tea + roasted pumpkin seeds / soaked almonds (zero late caffeine)." },
        { slot: "Evening Dinner", timing: "19:00 – 19:45", tip: "Warm vegetable soup + grilled paneer/fish/moong dal + small millet portion for calm sleep." },
      ],
      avoidList: [
        "Low-protein carb-only meals (e.g. plain toast or white rice alone) that accelerate muscle loss.",
        "Caffeine after 2:00 PM or alcohol at dinner—both fragment slow-wave sleep and raise night HR.",
        "Skipping strength days in favor of walking alone; walking preserves heart health, not bone density.",
      ],
    },
    dailyTimeline: [
      { block: "Morning", window: "06:30 – 08:30", action: "12 min full-joint mobility, 20 min direct sunlight walk for Vitamin D, 30g protein breakfast." },
      { block: "Midday", window: "13:00 – 14:15", action: "Low-GI millet & greens lunch with 30g protein; 10 min post-lunch walk." },
      { block: "Evening", window: "17:00 – 19:30", action: "Controlled resistance session (3×/wk) or brisk walk; finish warm dinner by 7:30 PM." },
      { block: "Night", window: "20:30 – 22:30", action: "Cool dark bedroom, gentle stretching or reading, protect 7.5 hrs uninterrupted sleep." },
    ],
    executionPillars: {
      morning: [
        "Perform 12 minutes of joint warm-ups (ankles, knees, spine, shoulders) every morning.",
        "Get 20 minutes of direct sunlight for circadian rhythm and Vitamin D synthesis.",
      ],
      movement: [
        "Prioritize 3 weekly resistance sessions targeting legs, back, and core stability.",
        "Add 150 minutes/week of brisk Zone 2 walking, swimming, or cycling for heart health.",
      ],
      nutrition: [
        "Distribute 25–35 g quality protein across 3 meals to overcome age-related anabolic resistance.",
        "Include omega-3s (flax, walnuts), fermented curd, and leafy Mandi greens daily.",
      ],
      recovery: [
        "Limit caffeine after 2:00 PM and keep the bedroom cool and completely dark.",
        "Schedule biennial lipid, HbA1c, Vitamin D, and B12 checks to personalize Ahara.",
      ],
    },
    checklistItems: [
      { id: "v1", label: "12-min morning joint mobility routine", pillar: "Dinacharya" },
      { id: "v2", label: "25g+ protein in all 3 main meals", pillar: "Ahara" },
      { id: "v3", label: "Strength or 40-min Zone 2 brisk walk", pillar: "Vyayama" },
      { id: "v4", label: "Caffeine cutoff before 2 PM & calm wind-down", pillar: "Svastha" },
    ],
  },
  {
    id: "resilience_60_74",
    rangeLabel: "60 – 74 yrs",
    minAge: 60,
    maxAge: 74,
    sanskritName: "Varishtha Resilience",
    title: "Muscle Preservation, Balance & Bone Strength",
    focusSummary:
      "Slightly higher healthy body weight protects against frailty—focus on strength, balance, grip power, and easy-to-absorb protein.",
    targetBmiRange: [21.5, 26.2],
    proteinPerKg: 1.25,
    dailyStepsTarget: "6,500 – 8,500 steps",
    sleepTarget: "7.0 – 8.0 hrs",
    exerciseSchedule: {
      strengthFrequency: "2 – 3 days / wk (bands & sit-to-stands)",
      cardioFrequency: "Daily · 30 min brisk morning walk",
      mobilityFrequency: "Daily · 3 min balance + spine stretch",
      sessionDuration: "30 – 40 min steady",
      weeklyPlan: [
        { day: "Mon", focus: "Leg & Grip Strength", detail: "Chair sit-to-stands (3×10), wall push-ups & resistance band rows", intensity: "Moderate" },
        { day: "Tue", focus: "Brisk Group Walk", detail: "35 min outdoor morning walk + 3 min single-leg balance near wall", intensity: "Light" },
        { day: "Wed", focus: "Resistance & Posture", detail: "Light dumbbell presses, band pull-aparts & heel raises (30 min)", intensity: "Moderate" },
        { day: "Thu", focus: "Mobility & Walk", detail: "30 min walk + seated spinal twists & diaphragmatic breathing", intensity: "Light" },
        { day: "Fri", focus: "Functional Strength", detail: "Step-ups, sit-to-stands, light carries & balance drills (30 min)", intensity: "Moderate" },
        { day: "Sat", focus: "Social Outdoor Walk", detail: "40 min pleasant park walk with walking group or family", intensity: "Light" },
        { day: "Sun", focus: "Yoga Nidra & Ease", detail: "Gentle morning stretches, sunlight & 20 min afternoon Yoga Nidra", intensity: "Recovery" },
      ],
    },
    nutritionPlan: {
      mealsPerDay: "3 warm meals + 1 mid-morning/evening nourishment",
      macroSplit: "28% Easy Protein · 45% Warm Carbs · 27% Healthy Fats",
      eatingWindow: "11 – 12 hrs (07:30 – 19:00)",
      hydrationCadence: "Proactive 250 ml every 2 hrs (2.2–2.5 L) before thirst appears",
      mealBlueprint: [
        { slot: "Breakfast", timing: "07:45 – 08:30", tip: "Soft protein start: warm moong dal chilla, soft scrambled eggs, or ragi porridge with soaked nuts." },
        { slot: "Midday Meal", timing: "12:45 – 13:30", tip: "Well-cooked dal with jeera-ginger tadka, soft paneer/curd, seasonal sabzi, and 1–2 soft phulkas." },
        { slot: "Afternoon Fuel", timing: "16:00 – 16:30", tip: "Warm ginger-tulsi tea or roasted makhana / sprouted moong chaat for steady energy." },
        { slot: "Evening Dinner", timing: "18:45 – 19:30", tip: "Easy-to-digest moong khichdi with 1 tsp desi ghee & curd or light vegetable dal soup." },
      ],
      avoidList: [
        "Waiting until thirsty to drink water—thirst perception naturally blunts after age 60.",
        "Skipping dinner protein or eating only tea & toast, which accelerates frailty.",
        "Unsteady footwear or dimly lit evening walkways during walks.",
      ],
    },
    dailyTimeline: [
      { block: "Morning", window: "06:30 – 08:30", action: "Seated spine stretch, diaphragmatic breathing, 30 min brisk morning walk, warm protein breakfast." },
      { block: "Midday", window: "12:45 – 15:00", action: "Main warm nutrient lunch with digestive spices; optional 20 min afternoon Yoga Nidra." },
      { block: "Evening", window: "16:30 – 19:30", action: "Band/sit-to-stand strength (3×/wk) + 3 min wall-supported balance; early warm dinner." },
      { block: "Night", window: "20:00 – 22:00", action: "Warm amber lighting, calm conversation or reading, steady 7–8 hr sleep cadence." },
    ],
    executionPillars: {
      morning: [
        "Begin with gentle seated or standing spinal stretches and deep diaphragmatic breathing.",
        "Take a brisk morning walk outdoors with supportive footwear and steady posture.",
      ],
      movement: [
        "Train resistance bands, bodyweight sit-to-stands, and light dumbbells 2–3 times/week.",
        "Practice 3 minutes of single-leg balance (near a wall/chair) daily to prevent falls.",
      ],
      nutrition: [
        "Never skip protein—pair warm dal, soft paneer, eggs, or sprouted khichdi with digestive spices.",
        "Sip 2.2–2.5 L fluids proactively throughout the day even before thirst signals appear.",
      ],
      recovery: [
        "Include a 20-minute afternoon Yoga Nidra or calm rest if night sleep fragments.",
        "Stay socially engaged—group morning walks dramatically boost longevity markers.",
      ],
    },
    checklistItems: [
      { id: "r1", label: "30-min brisk morning walk outdoors", pillar: "Prana" },
      { id: "r2", label: "Sit-to-stand strength + balance practice", pillar: "Vyayama" },
      { id: "r3", label: "Warm, protein-rich easy-to-digest meals", pillar: "Ahara" },
      { id: "r4", label: "2.2L+ hydration + gentle Pranayama", pillar: "Svastha" },
    ],
  },
  {
    id: "grace_75_plus",
    rangeLabel: "75+ yrs",
    minAge: 75,
    maxAge: 100,
    sanskritName: "Deerghayu Grace",
    title: "Independence, Joint Ease & Nourishing Calm",
    focusSummary:
      "Avoid unintentional weight loss, protect mobility and grip strength, and nourish digestion with warm Sattvic meals.",
    targetBmiRange: [22.0, 26.8],
    proteinPerKg: 1.2,
    dailyStepsTarget: "4,000 – 6,000 gentle steps",
    sleepTarget: "7.0 – 8.0 hrs",
    exerciseSchedule: {
      strengthFrequency: "Daily · gentle chair sit-to-stands & grip",
      cardioFrequency: "Daily · two 15-min flat walks",
      mobilityFrequency: "Daily · 8 min ankle, wrist & neck circles",
      sessionDuration: "15 – 20 min gentle blocks",
      weeklyPlan: [
        { day: "Mon", focus: "Sit-to-Stand & Walk", detail: "2×8 chair-assisted stands + two 15 min flat walks", intensity: "Light" },
        { day: "Tue", focus: "Grip & Joint Ease", detail: "Soft ball grip squeezes, wall push-ups & morning walk", intensity: "Light" },
        { day: "Wed", focus: "Balance & Mobility", detail: "Heel-to-toe walking beside counter + ankle/shoulder circles", intensity: "Light" },
        { day: "Thu", focus: "Sit-to-Stand & Walk", detail: "2×8 chair stands + two 15 min sunlit walks", intensity: "Light" },
        { day: "Fri", focus: "Light Band Posture", detail: "Seated band pulls, calf raises & calm Anulom Vilom", intensity: "Light" },
        { day: "Sat", focus: "Companion Stroll", detail: "Unrushed flat park or courtyard walk with family", intensity: "Light" },
        { day: "Sun", focus: "Restorative Calm", detail: "Warm oil joint massage, gentle stretches & serene rest", intensity: "Recovery" },
      ],
    },
    nutritionPlan: {
      mealsPerDay: "4 – 5 small, warm, nutrient-dense meals",
      macroSplit: "25% Soft Protein · 47% Easy Carbs · 28% Nourishing Fats",
      eatingWindow: "12 hrs (07:30 – 19:30)",
      hydrationCadence: "Warm water / herbal infusion sipped hourly (1.8–2.2 L)",
      mealBlueprint: [
        { slot: "Breakfast", timing: "07:45 – 08:30", tip: "Warm ragi or oats porridge with milk/curd + 5 soaked peeled almonds for steady weight." },
        { slot: "Midday Meal", timing: "12:30 – 13:15", tip: "Soft moong khichdi with 1 tsp ghee, mashed cooked veggies, and soft paneer or curd." },
        { slot: "Afternoon Fuel", timing: "16:00 – 16:30", tip: "Stewed apple or banana + warm milk/dal soup to prevent unintended calorie deficit." },
        { slot: "Evening Dinner", timing: "18:45 – 19:15", tip: "Warm dal-dalia or soft vegetable khichdi with cumin-ginger to support peaceful sleep." },
      ],
      avoidList: [
        "Skipping meals when appetite dips—unintended weight drop weakens immunity and stability.",
        "Cold, raw, hard-to-digest salads late in the evening.",
        "Long uninterrupted sitting (> 60 min without standing and rolling ankles).",
      ],
    },
    dailyTimeline: [
      { block: "Morning", window: "06:45 – 08:30", action: "5 min slow Anulom Vilom, ankle/wrist circles, warm ginger water, 15 min sunlit walk." },
      { block: "Midday", window: "12:30 – 15:00", action: "Warm Sattvic lunch with soft protein and ghee; peaceful afternoon rest." },
      { block: "Evening", window: "16:30 – 19:15", action: "Chair sit-to-stands, light grip squeezes, second 15 min flat walk, warm early dinner." },
      { block: "Night", window: "19:45 – 21:30", action: "Warm lighting, family check-in or calm music, predictable serene sleep ritual." },
    ],
    executionPillars: {
      morning: [
        "Sit upright for 5 minutes of slow Anulom Vilom breathing and ankle/wrist circles.",
        "Enjoy warm ginger-water or herbal infusion alongside natural morning sunlight.",
      ],
      movement: [
        "Perform daily chair-assisted squats, wall push-ups, and light grip squeezes.",
        "Take two short 15-minute walks on flat, well-lit surfaces rather than one exhausting stretch.",
      ],
      nutrition: [
        "Favor nutrient-dense warm meals: moong khichdi with ghee, ragi porridge, curd, and soaked almonds.",
        "Eat smaller, frequent meals if appetite is low so body weight in kg stays steady.",
      ],
      recovery: [
        "Keep evening lighting warm and follow a serene, predictable sleep ritual.",
        "Maintain weekly check-ins with family, friends, or walking companions.",
      ],
    },
    checklistItems: [
      { id: "g1", label: "Two 15-min gentle outdoor or indoor walks", pillar: "Prana" },
      { id: "g2", label: "Chair sit-to-stands & joint mobility", pillar: "Vyayama" },
      { id: "g3", label: "Warm Sattvic meal with protein & healthy fat", pillar: "Ahara" },
      { id: "g4", label: "5-min calm breathwork & hydration check", pillar: "Svastha" },
    ],
  },
];

export function getAgeStage(age: number): AgeLifeStage {
  const found = AGE_LIFE_STAGES.find((s) => age >= s.minAge && age <= s.maxAge);
  return found ?? AGE_LIFE_STAGES[1];
}

export function getStatusAdaptedExecutionTip(
  status: WeightCalculationResult["status"],
  stage: AgeLifeStage,
  result: WeightCalculationResult
): {
  headline: string;
  nutritionAction: string;
  exerciseAction: string;
} {
  if (status === "Underweight") {
    const targetKcal = result.dailyPranaKcal + 250;
    return {
      headline: `Lean-Gain Focus for ${stage.sanskritName} (${stage.rangeLabel})`,
      nutritionAction: `Add +250 kcal/day (~${targetKcal.toLocaleString()} kcal total) using dense whole foods—soaked nuts, desi ghee on dal/khichdi, banana-sattu shakes—while hitting ${result.dailyProteinG} g protein.`,
      exerciseAction: `Keep ${stage.exerciseSchedule.strengthFrequency} as your anchor so extra calories build lean muscle and bone density rather than excess fatigue; trim excessive high-impact cardio.`,
    };
  }
  if (status === "Optimal Svastha") {
    return {
      headline: `Svastha Maintenance & Performance for ${stage.sanskritName} (${stage.rangeLabel})`,
      nutritionAction: `Hold steady around ${result.dailyPranaKcal.toLocaleString()} kcal and ${result.dailyProteinG} g protein/day across ${stage.nutritionPlan.mealsPerDay.toLowerCase()} with ${result.dailyWaterL} L water.`,
      exerciseAction: `Sustain ${stage.exerciseSchedule.strengthFrequency} plus ${stage.exerciseSchedule.cardioFrequency.toLowerCase()} to lock in lean mass, VO2 max, and joint longevity.`,
    };
  }
  if (status === "Athletic / Watch") {
    const gentleCutKcal = Math.max(1350, result.dailyPranaKcal - 200);
    return {
      headline: `Recomposition & Waist Guard for ${stage.sanskritName} (${stage.rangeLabel})`,
      nutritionAction: `Keep protein high at ${result.dailyProteinG} g/day while trimming ~200 kcal (~${gentleCutKcal.toLocaleString()} kcal) from refined evening carbs and liquid sugars.`,
      exerciseAction: `Maintain ${stage.exerciseSchedule.strengthFrequency} to protect muscle and add a 10–15 min post-meal walk after lunch and dinner to accelerate visceral fat clearance.`,
    };
  }
  const deficitKcal = Math.max(1300, result.dailyPranaKcal - 350);
  return {
    headline: `Steady Fat-Loss Execution for ${stage.sanskritName} (${stage.rangeLabel})`,
    nutritionAction: `Target a sustainable ~350 kcal deficit (~${deficitKcal.toLocaleString()} kcal/day) anchored by ${result.dailyProteinG} g protein and fiber-first meals inside ${stage.nutritionPlan.eatingWindow}.`,
    exerciseAction: `Combine ${stage.exerciseSchedule.strengthFrequency} (to prevent muscle loss during weight reduction) with ${stage.dailyStepsTarget.toLowerCase()} for low-cortisol calorie burn.`,
  };
}

export function formatHeightFeetInches(heightCm: number): string {
  const totalInches = heightCm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  if (inches === 12) return `${feet + 1}'0"`;
  return `${feet}'${inches}"`;
}

export function calculateWeightProfile(
  input: WeightCalculationInput
): WeightCalculationResult {
  const heightM = input.heightCm / 100;
  const stage = getAgeStage(input.age);

  // Pediatric adjustment for younger children inside 6–17 bracket
  let [minBmi, maxBmi] = stage.targetBmiRange;
  if (input.age < 18) {
    const t = Math.max(0, Math.min(1, (input.age - 6) / 11));
    minBmi = 14.0 + t * 4.2;
    maxBmi = 18.2 + t * 4.8;
  }

  // Subtle sex & frame adjustments
  const sexOffset = input.sex === "male" ? 0.35 : -0.35;
  const frameMultiplier =
    input.frame === "lean" ? 0.95 : input.frame === "broad" ? 1.06 : 1.0;

  const minIdealKg = Number(
    (heightM * heightM * (minBmi + sexOffset) * frameMultiplier).toFixed(1)
  );
  const maxIdealKg = Number(
    (heightM * heightM * (maxBmi + sexOffset) * frameMultiplier).toFixed(1)
  );
  const sweetSpotKg = Number(((minIdealKg + maxIdealKg) / 2).toFixed(1));

  const bmi = Number((input.weightKg / (heightM * heightM)).toFixed(1));

  let status: WeightCalculationResult["status"];
  let deltaText: string;

  if (input.weightKg < minIdealKg) {
    status = "Underweight";
    const diff = Number((minIdealKg - input.weightKg).toFixed(1));
    deltaText = `${diff} kg below healthy range`;
  } else if (input.weightKg <= maxIdealKg) {
    status = "Optimal Svastha";
    const diff = Number((input.weightKg - sweetSpotKg).toFixed(1));
    deltaText =
      Math.abs(diff) < 0.8
        ? "Right at ideal sweet spot"
        : `${diff > 0 ? "+" : ""}${diff} kg from center (within range)`;
  } else if (input.weightKg <= maxIdealKg + 5.5) {
    status = "Athletic / Watch";
    const diff = Number((input.weightKg - maxIdealKg).toFixed(1));
    deltaText = `+${diff} kg above standard band`;
  } else {
    status = "Above Ideal Range";
    const diff = Number((input.weightKg - maxIdealKg).toFixed(1));
    deltaText = `+${diff} kg above ideal band`;
  }

  // Mifflin-St Jeor maintenance calories (moderate activity 1.45x)
  const bmr =
    10 * sweetSpotKg +
    6.25 * input.heightCm -
    5 * input.age +
    (input.sex === "male" ? 5 : -161);
  const activityFactor = input.age >= 65 ? 1.35 : input.age <= 17 ? 1.55 : 1.48;
  const dailyPranaKcal = Math.max(1250, Math.round(bmr * activityFactor));
  const dailyProteinG = Math.round(sweetSpotKg * stage.proteinPerKg);
  const dailyWaterL = Number(Math.max(1.6, Math.min(4.2, sweetSpotKg * 0.036)).toFixed(1));

  return {
    minIdealKg,
    maxIdealKg,
    sweetSpotKg,
    bmi,
    status,
    deltaText,
    dailyPranaKcal,
    dailyProteinG,
    dailyWaterL,
    heightFeetInches: formatHeightFeetInches(input.heightCm),
    ageStageId: stage.id,
  };
}

export interface HeightMatrixRow {
  heightCm: number;
  feetInches: string;
  youthKg: string;
  primeKg: string;
  midlifeKg: string;
  seniorKg: string;
}

export function buildHeightAgeWeightMatrix(
  sex: BiologicalSex,
  frame: BodyFrame
): HeightMatrixRow[] {
  const heights = [145, 150, 155, 160, 165, 170, 175, 180, 185, 190];
  return heights.map((h) => {
    const youth = calculateWeightProfile({ heightCm: h, age: 14, weightKg: 50, sex, frame });
    const prime = calculateWeightProfile({ heightCm: h, age: 25, weightKg: 65, sex, frame });
    const mid = calculateWeightProfile({ heightCm: h, age: 48, weightKg: 70, sex, frame });
    const senior = calculateWeightProfile({ heightCm: h, age: 68, weightKg: 70, sex, frame });

    return {
      heightCm: h,
      feetInches: formatHeightFeetInches(h),
      youthKg: `${youth.minIdealKg.toFixed(0)}–${youth.maxIdealKg.toFixed(0)} kg`,
      primeKg: `${prime.minIdealKg.toFixed(0)}–${prime.maxIdealKg.toFixed(0)} kg`,
      midlifeKg: `${mid.minIdealKg.toFixed(0)}–${mid.maxIdealKg.toFixed(0)} kg`,
      seniorKg: `${senior.minIdealKg.toFixed(0)}–${senior.maxIdealKg.toFixed(0)} kg`,
    };
  });
}

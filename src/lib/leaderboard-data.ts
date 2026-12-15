export type ContenderTier =
  | "Apex Diamond"
  | "Diamond II"
  | "Platinum I"
  | "Platinum III"
  | "Gold I"
  | "Silver I"
  | "Bronze Vanguard";

export interface Contender {
  id: string;
  rank: number;
  prevRank: number;
  name: string;
  handle: string;
  avatarText: string;
  location: string;
  tier: ContenderTier;
  xp: number;
  streak: number;
  volumeKg: number;
  nutritionScore: number;
  isCurrentUser?: boolean;
  favDish: string;
  fistBumps: number;
  hasFistBumped?: boolean;
}

export interface DailyPranaMetric {
  day: string;
  pranaKcal: number;
  volumeKg: number;
  svasthaScore: number;
  dharanaMins: number;
}

export interface DharanaFocusArea {
  id: string;
  sanskrit: string;
  label: string;
  adherencePct: number;
  weeklyMinutes: number;
}

export interface AkhadaPR {
  movement: string;
  sanskritName: string;
  record: string;
  percentile: string;
  verifiedDate: string;
}

export interface RecentSessionLog {
  id: string;
  title: string;
  category: "Vyayama · Strength" | "Pranayama · Recovery" | "Akhada · Conditioning" | "Surya · Endurance";
  durationMins: number;
  pranaKcal: number;
  svasthaImpact: string;
  loggedAgo: string;
}

export interface AthleteBadgeItem {
  id: string;
  title: string;
  subtitle: string;
  tier: "bronze" | "silver" | "gold" | "emerald" | "apex";
  emblem: "trophy" | "crown" | "shield" | "flame" | "lightning" | "dumbbell" | "star" | "leaf" | "compass";
  rarity: "Common" | "Rare" | "Epic" | "Legendary";
  unlockedDate: string;
}

export interface AthleteProfileData extends Contender {
  slug: string;
  isRankedContender: boolean;
  svasthaScore: number;
  svasthaLabel: "Optimal Svastha" | "Balanced Svastha" | "Building Vitality";
  pranaWeeklyKcal: number;
  dharanaFocusPct: number;
  restingHr: number;
  hrvMs: number;
  sleepHours: number;
  mandiHub: string;
  dailyBudgetInr: number;
  bio: string;
  joinedMonth: string;
  sevenDayPrana: DailyPranaMetric[];
  dharanaAreas: DharanaFocusArea[];
  akhadaPRs: AkhadaPR[];
  recentSessions: RecentSessionLog[];
  badges: AthleteBadgeItem[];
  aharaStack: Array<{ item: string; macros: string; costInr: number; source: string }>;
}

export function normalizeHandleSlug(raw: string): string {
  return decodeURIComponent(raw).trim().replace(/^@+/, "").toLowerCase();
}

export function generateGlobalBaseContenders(
  currentUserXp = 8420,
  currentUserRank = 12
): Contender[] {
  const curatedTop10: Contender[] = [
    {
      id: "c1",
      rank: 1,
      prevRank: 1,
      name: "Aarav Sharma",
      handle: "@aarav_fit",
      avatarText: "AS",
      location: "South Delhi / Lajpat Nagar",
      tier: "Apex Diamond",
      xp: 18450,
      streak: 42,
      volumeKg: 48600,
      nutritionScore: 99,
      favDish: "Sattu High-Protein Bowl (₹85)",
      fistBumps: 342,
    },
    {
      id: "c2",
      rank: 2,
      prevRank: 3,
      name: "Maya Patel",
      handle: "@mayalifts",
      avatarText: "MP",
      location: "Koramangala, Bangalore",
      tier: "Apex Diamond",
      xp: 16890,
      streak: 38,
      volumeKg: 42100,
      nutritionScore: 96,
      favDish: "Spiced Lentil & Tofu Medley (₹72)",
      fistBumps: 289,
    },
    {
      id: "c3",
      rank: 3,
      prevRank: 2,
      name: "Rohan Verma",
      handle: "@rohan_v",
      avatarText: "RV",
      location: "Bandra West, Mumbai",
      tier: "Apex Diamond",
      xp: 15220,
      streak: 29,
      volumeKg: 39500,
      nutritionScore: 94,
      favDish: "Paneer & Spinach Power Scramble (₹92)",
      fistBumps: 215,
    },
    {
      id: "c4",
      rank: 4,
      prevRank: 6,
      name: "Elena Rostova",
      handle: "@elena_mover",
      avatarText: "ER",
      location: "Indiranagar, Bangalore",
      tier: "Diamond II",
      xp: 13900,
      streak: 24,
      volumeKg: 36200,
      nutritionScore: 92,
      favDish: "Millet & Roasted Gram Porridge",
      fistBumps: 164,
    },
    {
      id: "c5",
      rank: 5,
      prevRank: 4,
      name: "Vikram Malhotra",
      handle: "@vikram_iron",
      avatarText: "VM",
      location: "Saket, South Delhi",
      tier: "Diamond II",
      xp: 13420,
      streak: 31,
      volumeKg: 38900,
      nutritionScore: 91,
      favDish: "Curd & Chia Seed Sattu Shake",
      fistBumps: 148,
    },
    {
      id: "c6",
      rank: 6,
      prevRank: 7,
      name: "Ananya Iyer",
      handle: "@ananya_run",
      avatarText: "AI",
      location: "Powai, Mumbai",
      tier: "Platinum I",
      xp: 11840,
      streak: 21,
      volumeKg: 28400,
      nutritionScore: 97,
      favDish: "Spiced Chickpea & Beetroot Salad",
      fistBumps: 119,
    },
    {
      id: "c7",
      rank: 7,
      prevRank: 5,
      name: "Kabir Mehta",
      handle: "@kabir_lift",
      avatarText: "KM",
      location: "Greater Kailash, Delhi",
      tier: "Platinum I",
      xp: 11210,
      streak: 19,
      volumeKg: 31200,
      nutritionScore: 89,
      favDish: "Soya Chunk & Mustard Leaf Bhurji",
      fistBumps: 96,
    },
    {
      id: "c8",
      rank: 8,
      prevRank: 8,
      name: "Zoya Chen",
      handle: "@zoya_zen",
      avatarText: "ZC",
      location: "Whitefield, Bangalore",
      tier: "Platinum III",
      xp: 9940,
      streak: 16,
      volumeKg: 24800,
      nutritionScore: 95,
      favDish: "Organic Farm Tempeh Bowl",
      fistBumps: 82,
    },
    {
      id: "c9",
      rank: 9,
      prevRank: 10,
      name: "Tenzin Norbu",
      handle: "@tenzin_power",
      avatarText: "TN",
      location: "Hauz Khas, Delhi",
      tier: "Platinum III",
      xp: 9620,
      streak: 18,
      volumeKg: 26300,
      nutritionScore: 93,
      favDish: "Tibetan Roasted Barley & Yak Whey",
      fistBumps: 77,
    },
    {
      id: "c10",
      rank: 10,
      prevRank: 9,
      name: "Priyanshu Das",
      handle: "@priyanshu_fit",
      avatarText: "PD",
      location: "Salt Lake, Kolkata",
      tier: "Platinum III",
      xp: 9350,
      streak: 15,
      volumeKg: 23900,
      nutritionScore: 90,
      favDish: "Sprouted Moong & Curd Medley",
      fistBumps: 68,
    },
  ];

  const names = [
    { name: "Meera Joshi", handle: "@meeraj", loc: "South Delhi / Hauz Khas", dish: "Sprouted Chana & Lemon Chat" },
    { name: "Arjun Singhania", handle: "@arjun_s", loc: "Gurgaon Cyber City", dish: "Grilled Tofu & Brown Rice" },
    { name: "Devika Nair", handle: "@devikan", loc: "Indiranagar, Bangalore", dish: "Steamed Ragi Idli & Sambar" },
    { name: "Siddharth Rao", handle: "@sid_iron", loc: "Jubilee Hills, Hyderabad", dish: "High-Protein Horsegram Khichdi" },
    { name: "Pooja Kapoor", handle: "@pooja_k", loc: "Saket, South Delhi", dish: "Curd Rice with Sautéed Flaxseed" },
    { name: "Sameer Khan", handle: "@sameer_k", loc: "Bandra West, Mumbai", dish: "Spiced Paneer Tikka (240g)" },
    { name: "Tara Deshmukh", handle: "@tara_fit", loc: "Kothrud, Pune", dish: "Rajma Masala & Quinoa Bowl" },
    { name: "Neil Sen", handle: "@neil_lift", loc: "South Delhi / Lajpat Nagar", dish: "Sattu & Buttermilk Refuel Shake" },
    { name: "Fatima Zahra", handle: "@fatima_z", loc: "Alwarpet, Chennai", dish: "Moong Sprouts & Grated Coconut" },
    { name: "Aditya Varma", handle: "@aditya_v", loc: "Vasant Kunj, Delhi", dish: "Egg White Bhurji & Multigrain Roti" },
    { name: "Sneha Nambiar", handle: "@sneha_fit", loc: "HSR Layout, Bangalore", dish: "Tempeh Stir Fry with Greens" },
    { name: "Rahul Bhatia", handle: "@rahul_b", loc: "Connaught Place, Delhi", dish: "Boiled Chickpea Chaat" },
    { name: "Priya Reddy", handle: "@priya_r", loc: "Banjara Hills, Hyderabad", dish: "Paneer & Spinach Green Salad" },
    { name: "Harsh Vardhan", handle: "@harsh_v", loc: "Noida Sector 62", dish: "Peanut Butter Oatmeal with Sattu" },
    { name: "Kavita Rao", handle: "@kavita_r", loc: "Aundh, Pune", dish: "Soyabean Curry & Brown Rice" },
    { name: "Manish Tiwari", handle: "@manish_t", loc: "South Delhi / Malviya Nagar", dish: "Roasted Chana & Almonds Bowl" },
    { name: "Rhea Chawla", handle: "@rhea_c", loc: "Bandra, Mumbai", dish: "Chia Seed Berry Sattu Smoothie" },
    { name: "Divya Sundaram", handle: "@divya_s", loc: "Mylapore, Chennai", dish: "Curd & Flaxseed Power Mix" },
    { name: "Kunal Ghosh", handle: "@kunal_g", loc: "Park Street, Kolkata", dish: "Steamed Fish & Green Veggies" },
    { name: "Ishaan Gupta", handle: "@ishaan_g", loc: "South Delhi / GK-2", dish: "Paneer Scramble with Spinach" },
    { name: "Nisha Singhal", handle: "@nisha_s", loc: "Viman Nagar, Pune", dish: "Ragi Dosa with Peanut Chutney" },
    { name: "Alok Kumar", handle: "@alok_k", loc: "South Delhi / Lajpat Nagar", dish: "High-Protein Dal Makhani (Fit)" },
    { name: "Simran Gill", handle: "@simran_g", loc: "Sector 17, Chandigarh", dish: "Sattu Shake with Pistachio" },
    { name: "Varun Nair", handle: "@varun_n", loc: "Whitefield, Bangalore", dish: "Grilled Tofu Salad" },
    { name: "Ananya Sen", handle: "@ananya_s", loc: "Salt Lake, Kolkata", dish: "Sprouted Green Moong Bowl" },
    { name: "Deepak Mehta", handle: "@deepak_m", loc: "Andheri West, Mumbai", dish: "Chicken Breast & Broccoli" },
    { name: "Shreya Roy", handle: "@shreya_r", loc: "New Town, Kolkata", dish: "Soyabean Bhurji with Peas" },
    { name: "Gautam Malhotra", handle: "@gautam_m", loc: "South Delhi / Saket", dish: "Paneer Tikka with Mint Dip" },
    { name: "Tanvi Saxena", handle: "@tanvi_s", loc: "DLF Phase 5, Gurgaon", dish: "Mushroom & Cottage Cheese Salad" },
    { name: "Akash Chopra", handle: "@akash_c", loc: "Juhu, Mumbai", dish: "Egg & Avocado Sourdough" },
    { name: "Juhi Aggarwal", handle: "@juhi_a", loc: "Civil Lines, Delhi", dish: "Moong Chilla with Tofu Stuffing" },
  ];

  const fullList: Contender[] = [...curatedTop10];
  let currentXpCounter = 9200;

  for (let r = 11; r <= 100; r++) {
    if (r === currentUserRank) {
      fullList.push({
        id: "c_current_user",
        rank: currentUserRank,
        prevRank: currentUserRank + 3,
        name: "David Kim (You)",
        handle: "@davidk",
        avatarText: "DK",
        location: "South Delhi / Lajpat Nagar",
        tier: "Gold I",
        xp: currentUserXp,
        streak: 14,
        volumeKg: 21400,
        nutritionScore: 93,
        favDish: "Sattu Spiced Protein Bowl (₹85)",
        isCurrentUser: true,
        fistBumps: 46,
      });
      continue;
    }

    const nameIdx = (r - 11) % names.length;
    const item = names[nameIdx];
    const initials = item.name
      .split(" ")
      .map((n) => n[0])
      .join("");

    currentXpCounter -= 40 + ((r * 19) % 55);
    const tier: ContenderTier =
      r <= 15
        ? "Platinum III"
        : r <= 35
        ? "Gold I"
        : r <= 70
        ? "Silver I"
        : "Bronze Vanguard";

    fullList.push({
      id: `c_gen_${r}`,
      rank: r,
      prevRank: r + (r % 3 === 0 ? 1 : r % 2 === 0 ? -1 : 0),
      name: `${item.name} ${r > 40 ? `II` : ""}`.trim(),
      handle: `${item.handle}_${r}`,
      avatarText: initials,
      location: item.loc,
      tier,
      xp: currentXpCounter,
      streak: Math.max(3, 20 - Math.floor(r / 6)),
      volumeKg: Math.max(12000, 30000 - r * 160),
      nutritionScore: Math.max(75, 96 - Math.floor(r / 5)),
      favDish: item.dish,
      fistBumps: Math.max(8, 70 - Math.floor(r * 0.6)),
    });
  }

  if (!fullList.some((c) => c.isCurrentUser)) {
    fullList.push({
      id: "c_current_user",
      rank: currentUserRank,
      prevRank: currentUserRank + 2,
      name: "David Kim (You)",
      handle: "@davidk",
      avatarText: "DK",
      location: "South Delhi / Lajpat Nagar",
      tier: "Gold I",
      xp: currentUserXp,
      streak: 14,
      volumeKg: 21400,
      nutritionScore: 93,
      favDish: "Sattu Spiced Protein Bowl (₹85)",
      isCurrentUser: true,
      fistBumps: 46,
    });
  }

  return fullList;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getAthleteProfile(rawUsername: string): {
  profile: AthleteProfileData;
  nearbyContenders: Contender[];
  currentUser: Contender;
} {
  const slug = normalizeHandleSlug(rawUsername);
  const allContenders = generateGlobalBaseContenders();
  const currentUser =
    allContenders.find((c) => c.isCurrentUser) || allContenders[11];

  const matched = allContenders.find(
    (c) => normalizeHandleSlug(c.handle) === slug || c.id.toLowerCase() === slug
  );

  const seed = hashSeed(slug || "uchitatvam_athlete");
  const isRankedContender = Boolean(matched);

  const base: Contender = matched ?? {
    id: `custom_${slug}`,
    rank: 101 + (seed % 180),
    prevRank: 104 + (seed % 180),
    name: slug
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ") || "Sadhak Athlete",
    handle: `@${slug || "sadhak"}`,
    avatarText: (slug.slice(0, 2) || "SA").toUpperCase(),
    location: "Indore / Vijay Nagar Mandi Hub",
    tier: "Bronze Vanguard",
    xp: 3150 + (seed % 2100),
    streak: 6 + (seed % 11),
    volumeKg: 11400 + (seed % 6500),
    nutritionScore: 81 + (seed % 14),
    favDish: "Sprouted Moong & Roasted Sattu Thali (₹78)",
    fistBumps: 14 + (seed % 25),
  };

  const svasthaScore = Math.min(
    99,
    Math.max(72, Math.round(base.nutritionScore * 0.52 + Math.min(45, base.streak) * 0.55 + 28))
  );
  const svasthaLabel: AthleteProfileData["svasthaLabel"] =
    svasthaScore >= 90
      ? "Optimal Svastha"
      : svasthaScore >= 82
      ? "Balanced Svastha"
      : "Building Vitality";

  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const baseDailyPrana = Math.round(580 + (base.xp / 18500) * 440);
  const baseDailyVol = Math.round(base.volumeKg / 7);

  const sevenDayPrana: DailyPranaMetric[] = dayNames.map((day, idx) => {
    const wave = ((seed + idx * 37) % 19) - 9;
    const isSunday = idx === 6;
    const pranaKcal = Math.max(
      360,
      Math.round(baseDailyPrana * (isSunday ? 0.72 : 1) + wave * 14)
    );
    const volumeKg = Math.max(
      1400,
      Math.round(baseDailyVol * (isSunday ? 0.55 : 1.06) + wave * 110)
    );
    return {
      day,
      pranaKcal,
      volumeKg,
      svasthaScore: Math.min(99, Math.max(74, svasthaScore + (idx % 3) - 1)),
      dharanaMins: isSunday ? 35 : 52 + ((seed + idx * 11) % 28),
    };
  });

  const pranaWeeklyKcal = sevenDayPrana.reduce((acc, d) => acc + d.pranaKcal, 0);
  const dharanaFocusPct = Math.min(98, Math.max(76, 80 + (seed % 18)));

  const dharanaAreas: DharanaFocusArea[] = [
    {
      id: "vyayama",
      sanskrit: "Vyayama",
      label: "Akhada Strength & Compound Volume",
      adherencePct: Math.min(99, 82 + (seed % 16)),
      weeklyMinutes: 210 + (seed % 85),
    },
    {
      id: "pranayama",
      sanskrit: "Pranayama",
      label: "Breathwork & Autonomic HRV Calibration",
      adherencePct: Math.min(98, 78 + ((seed >> 2) % 19)),
      weeklyMinutes: 95 + (seed % 45),
    },
    {
      id: "ahara",
      sanskrit: "Ahara",
      label: "Seasonal Mandi Protein & Micronutrients",
      adherencePct: base.nutritionScore,
      weeklyMinutes: 140 + (seed % 40),
    },
    {
      id: "surya",
      sanskrit: "Surya Flow",
      label: "Spine Mobility & Morning Dinacharya",
      adherencePct: Math.min(97, 75 + ((seed >> 3) % 21)),
      weeklyMinutes: 120 + (seed % 50),
    },
  ];

  const akhadaPRs: AkhadaPR[] = [
    {
      movement: "Hindu Push-ups",
      sanskritName: "Dand (Unbroken)",
      record: `${48 + Math.round((base.xp / 18500) * 58)} reps`,
      percentile: base.rank <= 10 ? "Top 2%" : base.rank <= 35 ? "Top 8%" : "Top 18%",
      verifiedDate: "Oct 19, 2026",
    },
    {
      movement: "Deep Bodyweight Squats",
      sanskritName: "Baithak (5 Min Test)",
      record: `${115 + Math.round((base.volumeKg / 48600) * 95)} reps`,
      percentile: base.rank <= 10 ? "Top 3%" : base.rank <= 35 ? "Top 10%" : "Top 22%",
      verifiedDate: "Oct 14, 2026",
    },
    {
      movement: "Mace 360 Swings",
      sanskritName: "Gada Parikrama",
      record: `${10 + (seed % 7) * 2} kg × 24`,
      percentile: base.rank <= 15 ? "Top 5%" : "Top 15%",
      verifiedDate: "Oct 11, 2026",
    },
    {
      movement: "Morning Sun Salutations",
      sanskritName: "Surya Namaskar",
      record: `${21 + (seed % 4) * 12} rounds`,
      percentile: "Top 6%",
      verifiedDate: "Oct 22, 2026",
    },
  ];

  const recentSessions: RecentSessionLog[] = [
    {
      id: "s1",
      title: "Akhada Lower Body & Gada Rotational Power",
      category: "Vyayama · Strength",
      durationMins: 58,
      pranaKcal: sevenDayPrana[5].pranaKcal,
      svasthaImpact: "+4.2% HRV rebound",
      loggedAgo: "Today · 06:45 AM",
    },
    {
      id: "s2",
      title: "Nadi Shodhana + Zone 2 Aerobic Cadence",
      category: "Pranayama · Recovery",
      durationMins: 42,
      pranaKcal: sevenDayPrana[4].pranaKcal,
      svasthaImpact: "Parasympathetic peak",
      loggedAgo: "Yesterday · 07:10 AM",
    },
    {
      id: "s3",
      title: "Dand-Baithak Metabolic Density Circuit",
      category: "Akhada · Conditioning",
      durationMins: 46,
      pranaKcal: sevenDayPrana[3].pranaKcal,
      svasthaImpact: "100% Dharana target",
      loggedAgo: "2 days ago · 06:30 AM",
    },
  ];

  const badges: AthleteBadgeItem[] = [
    {
      id: "b1",
      title: base.streak >= 25 ? "Tapas Agni 30+" : "Tapas Flame 14+",
      subtitle: `${base.streak}-Day Unbroken Discipline`,
      tier: base.streak >= 25 ? "apex" : "gold",
      emblem: "flame",
      rarity: base.streak >= 25 ? "Legendary" : "Epic",
      unlockedDate: "Oct 2026",
    },
    {
      id: "b2",
      title: base.rank <= 10 ? "Apex Akhada Crown" : "Arena Vanguard",
      subtitle: `Global Rank #${base.rank}`,
      tier: base.rank <= 10 ? "apex" : "gold",
      emblem: "crown",
      rarity: base.rank <= 10 ? "Legendary" : "Rare",
      unlockedDate: "Oct 2026",
    },
    {
      id: "b3",
      title: "Sattvic Mandi Master",
      subtitle: `${base.nutritionScore}% Ahara Adherence`,
      tier: "emerald",
      emblem: "leaf",
      rarity: "Epic",
      unlockedDate: "Sep 2026",
    },
    {
      id: "b4",
      title: "Prana Volume Titan",
      subtitle: `${(base.volumeKg / 1000).toFixed(1)}t Monthly Lift`,
      tier: "silver",
      emblem: "lightning",
      rarity: "Rare",
      unlockedDate: "Oct 2026",
    },
  ];

  const mandiHub = base.location.includes("Delhi")
    ? "Okhla & Lajpat Nagar Fresh Mandi"
    : base.location.includes("Bangalore")
    ? "Malleswaram & KR Organic Mandi"
    : base.location.includes("Mumbai")
    ? "Bandra Pali Organic Growers Hub"
    : "Chhavani & Vijay Nagar Local Mandi";

  const aharaStack = [
    {
      item: base.favDish,
      macros: "34g P · 48g C · 11g F",
      costInr: 82,
      source: mandiHub,
    },
    {
      item: "Sprouted Kala Chana & Amla Lemon Bowl",
      macros: "22g P · 36g C · 5g F",
      costInr: 45,
      source: "Local Kirana Fresh",
    },
    {
      item: "A2 Bilona Curd + Roasted Flax & Ashwagandha",
      macros: "18g P · 14g C · 9g F",
      costInr: 68,
      source: "Verified Organic Grocer",
    },
  ];

  const nearbyIndex = matched
    ? Math.max(0, allContenders.findIndex((c) => c.id === matched.id) - 2)
    : 0;
  const nearbyContenders = allContenders
    .slice(nearbyIndex, nearbyIndex + 6)
    .filter((c) => normalizeHandleSlug(c.handle) !== slug)
    .slice(0, 4);

  const profile: AthleteProfileData = {
    ...base,
    slug,
    isRankedContender,
    svasthaScore,
    svasthaLabel,
    pranaWeeklyKcal,
    dharanaFocusPct,
    restingHr: Math.max(46, 58 - Math.floor(base.streak / 5)),
    hrvMs: Math.min(96, 62 + Math.floor(base.nutritionScore / 4)),
    sleepHours: Number((7.1 + ((seed % 11) * 0.1)).toFixed(1)),
    mandiHub,
    dailyBudgetInr: 185 + (seed % 75),
    bio: `Training through Uchitatvam's Dinacharya rhythm in ${base.location}. Combining traditional Akhada strength, seasonal Mandi Ahara, and daily Pranayama recovery.`,
    joinedMonth: "March 2026",
    sevenDayPrana,
    dharanaAreas,
    akhadaPRs,
    recentSessions,
    badges,
    aharaStack,
  };

  return { profile, nearbyContenders, currentUser };
}

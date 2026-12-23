"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  Store,
  Plus,
  MapPin,
  Phone,
  Search,
  Filter,
  Trash2,
  ShieldCheck,
  Tag,
  Footprints,
  Navigation,
  Map as MapIcon,
  Check,
  X,
} from "lucide-react";
import {
  calculateWalkingMetrics,
  USER_LOCATION_PRESETS,
  USER_LOCATION_STORAGE_KEY,
  type MapVendor,
  type SavedUserLocation,
} from "@/lib/mandi-geo";

const VendorsMandiMap = dynamic(
  () => import("@/components/admin/VendorsMandiMap"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[520px] w-full rounded-none bg-white dark:bg-[#111210] border border-gray-200 dark:border-white/[0.08] flex items-center justify-center">
        <div className="text-center space-y-2">
          <MapIcon className="w-8 h-8 text-emerald-600 dark:text-[var(--accent-brand)] mx-auto animate-pulse" />
          <p className="text-xs font-mono text-gray-500 dark:text-[#9a9d88]">
            Loading React Leaflet Mandi Map...
          </p>
        </div>
      </div>
    ),
  }
);

interface Vendor {
  id: string;
  name: string;
  category: "Vegetable Mandi" | "Organic Grocer" | "Dairy & Protein" | "Superfoods";
  city: string;
  address: string;
  phone: string;
  produceItems: string[];
  verified: boolean;
  rating: number;
  athletesMapped: number;
  lat: number;
  lng: number;
}

const CITY_CENTER_COORDS: Record<string, { lat: number; lng: number }> = {
  Indore: { lat: 22.7196, lng: 75.8577 },
  Bhopal: { lat: 23.2599, lng: 77.4126 },
  "Delhi NCR": { lat: 28.5672, lng: 77.2436 },
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
};

const INITIAL_VENDORS: Vendor[] = [
  {
    id: "v-1",
    name: "Shree Krishna Fresh Mandi",
    category: "Vegetable Mandi",
    city: "Indore",
    address: "Stall #14, Chhavani Sabzi Mandi",
    phone: "+91 98260 11492",
    produceItems: ["Sweet Potato", "Baby Spinach", "Bitter Gourd", "Broccoli", "Coriander"],
    verified: true,
    rating: 4.9,
    athletesMapped: 840,
    lat: 22.7074,
    lng: 75.8758,
  },
  {
    id: "v-2",
    name: "Narmada Valley Organic Store",
    category: "Organic Grocer",
    city: "Indore",
    address: "Scheme 54, Vijay Nagar",
    phone: "+91 94250 83921",
    produceItems: ["Desi Ghee", "A2 Paneer", "Black Rice", "Foxtail Millet", "Flaxseed"],
    verified: true,
    rating: 4.8,
    athletesMapped: 620,
    lat: 22.7492,
    lng: 75.8911,
  },
  {
    id: "v-6",
    name: "Choithram Kisan Mandi Hub",
    category: "Vegetable Mandi",
    city: "Indore",
    address: "Gate 2, Choithram Krishi Upaj Mandi",
    phone: "+91 98262 55019",
    produceItems: ["Kala Chana", "Amaranth Greens", "Drumsticks", "Desi Tomatoes", "Sprouts"],
    verified: true,
    rating: 4.8,
    athletesMapped: 960,
    lat: 22.6836,
    lng: 75.8559,
  },
  {
    id: "v-7",
    name: "Palasia Sattvic Organic Mart",
    category: "Organic Grocer",
    city: "Indore",
    address: "New Palasia Main Road, Sector B",
    phone: "+91 97550 22314",
    produceItems: ["Cold-Pressed Mustard Oil", "Sattu Flour", "Organic Jaggery", "Chia & Hemp"],
    verified: true,
    rating: 4.9,
    athletesMapped: 510,
    lat: 22.7254,
    lng: 75.8878,
  },
  {
    id: "v-3",
    name: "Aman Protein & Dairy Farm",
    category: "Dairy & Protein",
    city: "Bhopal",
    address: "Arera Colony, E-Sector",
    phone: "+91 97521 44810",
    produceItems: ["Raw Whey Curd", "Grass-fed Paneer", "Country Eggs", "Sprouts Mix"],
    verified: true,
    rating: 4.7,
    athletesMapped: 490,
    lat: 23.2229,
    lng: 77.4321,
  },
  {
    id: "v-8",
    name: "Okhla & Lajpat Fresh Mandi",
    category: "Vegetable Mandi",
    city: "Delhi NCR",
    address: "Block C, Okhla Sabzi Mandi",
    phone: "+91 98104 77612",
    produceItems: ["Sarson Saag", "Bathua", "Sweet Potato", "Green Peas", "Carrots"],
    verified: true,
    rating: 4.9,
    athletesMapped: 1340,
    lat: 28.5542,
    lng: 77.2718,
  },
  {
    id: "v-9",
    name: "Prakriti Harvest Organic Grocer",
    category: "Organic Grocer",
    city: "Delhi NCR",
    address: "Lajpat Nagar II, Central Market",
    phone: "+91 98118 44120",
    produceItems: ["A2 Bilona Ghee", "Roasted Sattu", "Moong Dal", "Organic Honey"],
    verified: true,
    rating: 4.8,
    athletesMapped: 790,
    lat: 28.5701,
    lng: 77.2412,
  },
  {
    id: "v-4",
    name: "Apex BioNutrients Market",
    category: "Superfoods",
    city: "Delhi NCR",
    address: "Sector 18, Noida",
    phone: "+91 98110 99402",
    produceItems: ["Ashwagandha Root", "Spirulina Powder", "Moringa Greens", "Walnuts"],
    verified: false,
    rating: 4.5,
    athletesMapped: 280,
    lat: 28.5706,
    lng: 77.3261,
  },
  {
    id: "v-5",
    name: "Bengaluru South Farmer Cooperative",
    category: "Vegetable Mandi",
    city: "Bengaluru",
    address: "Malleswaram 8th Cross",
    phone: "+91 94480 32190",
    produceItems: ["Ragi Whole Grain", "Red Banana", "Country Beans", "Tender Coconut"],
    verified: true,
    rating: 4.9,
    athletesMapped: 1120,
    lat: 12.9982,
    lng: 77.5713,
  },
  {
    id: "v-10",
    name: "Deccan Roots Organic Pantry",
    category: "Organic Grocer",
    city: "Bengaluru",
    address: "12th Main, Indiranagar",
    phone: "+91 94484 61290",
    produceItems: ["Sprouted Ragi Malt", "Cold-Pressed Coconut Oil", "Farm Tofu", "Millet Flakes"],
    verified: true,
    rating: 4.8,
    athletesMapped: 685,
    lat: 12.9718,
    lng: 77.6412,
  },
];

function getInitialUserLocation(): SavedUserLocation {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(USER_LOCATION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedUserLocation>;
        if (
          typeof parsed.lat === "number" &&
          typeof parsed.lng === "number" &&
          typeof parsed.label === "string"
        ) {
          return {
            label: parsed.label,
            city: parsed.city || "Saved Location",
            lat: parsed.lat,
            lng: parsed.lng,
          };
        }
      }
    } catch {
      // Fall back to default preset
    }
  }
  return USER_LOCATION_PRESETS[0];
}

export default function VendorsManagementPage() {
  const [vendors, setVendors] = useState<Vendor[]>(INITIAL_VENDORS);
  const [searchQuery, setSearchQuery] = useState("");
  const [cityFilter, setCityFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>("v-1");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<SavedUserLocation>(getInitialUserLocation);

  // New vendor form state
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] =
    useState<Vendor["category"]>("Vegetable Mandi");
  const [newCity, setNewCity] = useState("Indore");
  const [newAddress, setNewAddress] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newItems, setNewItems] = useState("");

  const handleUpdateUserLocation = (next: SavedUserLocation) => {
    setUserLocation(next);
    try {
      window.localStorage.setItem(USER_LOCATION_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleToggleVerify = (id: string) => {
    setVendors((prev) =>
      prev.map((v) => (v.id === id ? { ...v, verified: !v.verified } : v))
    );
  };

  const handleConfirmDelete = (id: string) => {
    setVendors((prev) => prev.filter((v) => v.id !== id));
    if (selectedVendorId === id) setSelectedVendorId(null);
    setConfirmDeleteId(null);
  };

  const handleAddVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newAddress) return;

    const baseCoord = CITY_CENTER_COORDS[newCity] ?? CITY_CENTER_COORDS.Indore;
    const jitterLat = (((vendors.length * 17) % 11) - 5) * 0.0045;
    const jitterLng = (((vendors.length * 23) % 11) - 5) * 0.0045;

    const vendor: Vendor = {
      id: "v-" + Date.now().toString(36),
      name: newName.trim(),
      category: newCategory,
      city: newCity,
      address: newAddress.trim(),
      phone: newPhone.trim() || "+91 98000 00000",
      produceItems: newItems
        .split(",")
        .map((i) => i.trim())
        .filter(Boolean),
      verified: true,
      rating: 5.0,
      athletesMapped: 45,
      lat: Number((baseCoord.lat + jitterLat).toFixed(4)),
      lng: Number((baseCoord.lng + jitterLng).toFixed(4)),
    };

    setVendors([vendor, ...vendors]);
    setSelectedVendorId(vendor.id);
    setShowAddModal(false);
    setNewName("");
    setNewAddress("");
    setNewPhone("");
    setNewItems("");
  };

  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      const matchesSearch =
        v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.produceItems.some((i) => i.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCity = cityFilter === "all" || v.city === cityFilter;
      return matchesSearch && matchesCity;
    });
  }, [vendors, searchQuery, cityFilter]);

  const mapVendors = useMemo<MapVendor[]>(() => {
    return filteredVendors.map((v) => ({
      id: v.id,
      name: v.name,
      city: v.city,
      category: v.category === "Superfoods" ? "Supplements & Superfoods" : v.category,
      contactName: v.name,
      phone: v.phone,
      status: v.verified ? "Active" : "Pending Review",
      athletesMapped: v.athletesMapped,
      rating: v.rating,
      verified: v.verified,
      specialties: v.produceItems,
      lat: v.lat,
      lng: v.lng,
    }));
  }, [filteredVendors]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase font-mono tracking-wider text-[var(--accent-brand)] dark:text-[var(--accent-brand)] font-semibold">
              Ahara · Hyper-Local Supply Chain
            </span>
            <span className="text-xs text-[var(--text-secondary)]">·</span>
            <span className="text-xs font-mono text-emerald-600 dark:text-[var(--accent-positive)]">
              Mandi &amp; Organic Grocer Network
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] dark:text-white">
            Local Grocers &amp; Vegetable Mandis
          </h1>
          <p className="text-xs text-[#505445] dark:text-[var(--text-secondary)]">
            Explore Mandi hub concentration, toggle spatial layers, and inspect walking distance from your saved neighborhood location.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-bold text-[var(--accent-action-fg)] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Local Vendor</span>
        </button>
      </div>

      {/* Interactive React Leaflet Mandi Map with Layer Control & Walking Distance */}
      <VendorsMandiMap
        vendors={mapVendors}
        selectedVendorId={selectedVendorId}
        onSelectVendor={setSelectedVendorId}
        userLocation={userLocation}
        onUpdateUserLocation={handleUpdateUserLocation}
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-none bg-white dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search vendor name, crop, or produce..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-[2px] bg-[#F4F6F5] dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] dark:text-white placeholder-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand-border)]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-[2px] bg-[#F4F6F5] dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] dark:text-white focus:outline-none focus:border-[var(--accent-brand-border)]"
          >
            <option value="all">All Cities ({vendors.length})</option>
            <option value="Indore">Indore</option>
            <option value="Bhopal">Bhopal</option>
            <option value="Delhi NCR">Delhi NCR</option>
            <option value="Bengaluru">Bengaluru</option>
          </select>
        </div>
      </div>

      {/* Vendors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVendors.map((vendor) => {
          const walk = calculateWalkingMetrics(
            userLocation.lat,
            userLocation.lng,
            vendor.lat,
            vendor.lng
          );
          const isSelected = selectedVendorId === vendor.id;

          return (
            <div
              key={vendor.id}
              className={`p-5 rounded-none bg-white dark:bg-[var(--bg-canvas)] border transition-all flex flex-col justify-between shadow-xs ${
                isSelected
                  ? "border-emerald-500 dark:border-[var(--accent-brand-border)] ring-1 ring-emerald-500/30 dark:ring-[var(--accent-brand)]"
                  : "border-[var(--border-hairline)] hover:border-[var(--accent-brand)]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--accent-brand)] border border-[var(--border-hairline)] font-bold">
                    {vendor.category}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleToggleVerify(vendor.id)}
                    className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded border cursor-pointer transition-colors ${
                      vendor.verified
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                        : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                    }`}
                    title="Click to toggle verification badge"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    <span>{vendor.verified ? "Verified Partner" : "Pending Audit"}</span>
                  </button>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[var(--text-primary)] dark:text-white flex items-center justify-between gap-2">
                    <span className="truncate">{vendor.name}</span>
                    <span className="text-xs font-mono text-[var(--accent-brand)] bg-black/75 px-1.5 py-0.5 rounded shrink-0 tabular-nums">
                      ★ {vendor.rating}
                    </span>
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#505445] dark:text-[var(--text-secondary)] mt-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-[var(--accent-positive)] shrink-0" />
                    <span className="truncate">
                      {vendor.address}, {vendor.city}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1.5 text-xs font-mono">
                    <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                      <Phone className="w-3 h-3 shrink-0" />
                      <span>{vendor.phone}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-[var(--accent-brand)] font-bold tabular-nums">
                      <Footprints className="w-3 h-3" />
                      <span>
                        {walk.formattedDistance} · {walk.formattedTime}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Produce tags */}
                <div className="pt-2">
                  <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)] block mb-1.5">
                    Available Athlete Produce:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {vendor.produceItems.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-[#F4F6F5] dark:bg-[var(--bg-surface)] text-[#505445] dark:text-[var(--text-secondary)] border border-[var(--border-hairline)]"
                      >
                        <Tag className="w-2.5 h-2.5 text-emerald-600 dark:text-[var(--accent-brand)]" />
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 mt-4 border-t border-[var(--border-hairline)] text-[11px] font-mono">
                <span className="text-emerald-700 dark:text-[var(--accent-positive)] font-bold tabular-nums">
                  {vendor.athletesMapped.toLocaleString()} Athletes Mapped
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedVendorId(vendor.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-700 dark:text-[var(--text-secondary)] hover:text-emerald-700 dark:hover:text-[var(--accent-brand)] cursor-pointer"
                    title="Focus on map and display walking path"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>Map</span>
                  </button>

                  {confirmDeleteId === vendor.id ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(vendor.id)}
                        className="p-1 text-rose-500 hover:bg-rose-500/10 rounded cursor-pointer"
                        title="Confirm remove vendor"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="p-1 text-gray-500 hover:bg-[var(--bg-subtle)] rounded cursor-pointer"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(vendor.id)}
                      className="text-[var(--text-secondary)] hover:text-rose-500 p-1 transition-colors cursor-pointer"
                      title="Remove Vendor"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Add Vendor */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-[var(--accent-brand)]" />
                <h3 className="text-base font-bold text-[var(--text-primary)]">Register Local Vendor</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddVendor} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-mono text-[var(--text-secondary)] mb-1">Store / Stall Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kisan Super Greens Mandi"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 rounded-[2px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand-border)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[var(--text-secondary)] mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Vendor["category"])}
                    className="w-full px-3 py-2 rounded-[2px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-brand-border)]"
                  >
                    <option value="Vegetable Mandi">Vegetable Mandi</option>
                    <option value="Organic Grocer">Organic Grocer</option>
                    <option value="Dairy & Protein">Dairy &amp; Protein</option>
                    <option value="Superfoods">Superfoods</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[var(--text-secondary)] mb-1">City Hub</label>
                  <select
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-[2px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-brand-border)]"
                  >
                    <option value="Indore">Indore</option>
                    <option value="Bhopal">Bhopal</option>
                    <option value="Delhi NCR">Delhi NCR</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Mumbai">Mumbai</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[var(--text-secondary)] mb-1">
                  Local Address / Stall Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Stall #42, Mandi Gate 2, Palasia"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-[2px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand-border)]"
                />
              </div>

              <div>
                <label className="block font-mono text-[var(--text-secondary)] mb-1">Phone / WhatsApp</label>
                <input
                  type="text"
                  placeholder="+91 98XXX XXXXX"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-[2px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand-border)]"
                />
              </div>

              <div>
                <label className="block font-mono text-[var(--text-secondary)] mb-1">
                  Produce Items (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Sweet Potato, Spinach, Paneer, Desi Eggs, Bananas"
                  value={newItems}
                  onChange={(e) => setNewItems(e.target.value)}
                  className="w-full px-3 py-2 rounded-[2px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand-border)]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-2 rounded-[2px] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[2px] text-xs font-bold text-[var(--accent-action-fg)] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] transition-colors cursor-pointer"
                >
                  Save Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

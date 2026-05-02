import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { MapPin, RefreshCw, ExternalLink, Phone, Star, X, Navigation, Calendar, Flag, ArrowUpDown, Info, Map as MapIcon, List, Check, Layers, AlertCircle, Edit2, Search, Loader2 } from "lucide-react";

// ============================================================
// CONFIG
// ============================================================
// Default fallback location — center of Denver. Real home is set by user.
const DEFAULT_HOME = { lat: 39.7392, lng: -104.9903, label: "Denver, CO" };

// $ tier rough guide for Denver-area public golf (greens fee for 18 incl. cart, peak summer):
// $ = ~$30-50 (muni / executive)   $$ = ~$50-80 (mid-tier public)   $$$ = ~$80-150+ (premium / resort)
const COURSES = [
  // === LAKEWOOD / FOOTHILLS PARK & REC (MemberSports) ===
  {
    id: "foothills",
    name: "Foothills Golf Course",
    city: "Denver",
    address: "3901 S Carr St",
    lat: 39.6456, lng: -105.0919,
    holes: [9, 18],
    rating: 4.1,
    tier: "$$",
    platform: "MemberSports",
    bookingBase: "https://app.membersports.com/tee-times/3697/4759/0",
    supportsParams: false,
    phone: "303-409-2400",
    note: "Closest course — full 18 plus executive 9.",
    userProvided: true,
  },
  {
    id: "meadows",
    name: "Meadows Golf Club",
    city: "Littleton",
    address: "7007 Meadows Golf Club Dr",
    lat: 39.5912, lng: -105.1308,
    holes: [18],
    rating: 3.9,
    tier: "$$",
    platform: "MemberSports",
    bookingBase: "https://app.membersports.com/tee-times/3629/20573/1",
    supportsParams: false,
    phone: "303-409-2250",
    note: "Sister course to Foothills. Mountain views.",
    userProvided: true,
  },

  // === LAKEWOOD CITY (MemberSports — moved from Quick18 in 2024) ===
  {
    id: "foxhollow",
    name: "Fox Hollow Golf Course",
    city: "Lakewood",
    address: "13410 W Morrison Rd",
    lat: 39.6611, lng: -105.1332,
    holes: [9, 18],
    rating: 4.5,
    tier: "$$",
    platform: "MemberSports",
    bookingBase: "https://app.membersports.com/tee-times/3703/20589/0",
    supportsParams: false,
    phone: "303-986-7888",
    note: "Three nines: Meadow, Links, Canyon. Mix and match.",
    userProvided: true,
  },
  {
    id: "homestead",
    name: "The Homestead Golf Course",
    city: "Lakewood",
    address: "11500 W Hampden Ave",
    lat: 39.6509, lng: -105.1262,
    holes: [18],
    rating: 4.4,
    tier: "$$",
    platform: "MemberSports",
    bookingBase: "https://app.membersports.com/tee-times/3807/4902/0/7/0",
    supportsParams: false,
    phone: "720-963-5181",
    note: "Par 65, plays harder than the number suggests.",
  },

  // === DENVER GOLF SYSTEM (MemberSports — all 6 courses share one booking entry) ===
  {
    id: "city-park",
    name: "City Park Golf Course",
    city: "Denver",
    address: "3181 E 23rd Ave",
    lat: 39.7524, lng: -104.9488,
    holes: [18],
    rating: 4.3,
    tier: "$$",
    platform: "Denver Golf",
    bookingBase: "https://app.membersports.com/custom/3660/4711/19",
    supportsParams: false,
    phone: "720-865-3410",
    note: "Renovated muni with downtown skyline views.",
  },
  {
    id: "harvard-gulch",
    name: "Harvard Gulch Golf Course",
    city: "Denver",
    address: "660 E Iliff Ave",
    lat: 39.6725, lng: -104.9789,
    holes: [9],
    rating: 4.6,
    tier: "$",
    platform: "Denver Golf",
    bookingBase: "https://app.membersports.com/custom/3660/4711/19",
    supportsParams: false,
    phone: "720-865-0450",
    note: "Par-3 walkable 9. Wedge, iron, putter — that's it.",
  },
  {
    id: "kennedy",
    name: "Kennedy Golf Course",
    city: "Denver",
    address: "10500 E Hampden Ave",
    lat: 39.6514, lng: -104.8671,
    holes: [9, 18],
    rating: 4.3,
    tier: "$$",
    platform: "Denver Golf",
    bookingBase: "https://app.membersports.com/custom/3660/4711/19",
    supportsParams: false,
    phone: "720-865-0720",
    note: "27 holes — Babe Lincoln, West, Creek nines plus a par-3.",
  },
  {
    id: "overland",
    name: "Overland Golf Course",
    city: "Denver",
    address: "1801 S Huron St",
    lat: 39.6830, lng: -104.9975,
    holes: [18],
    rating: 4.0,
    tier: "$$",
    platform: "Denver Golf",
    bookingBase: "https://app.membersports.com/custom/3660/4711/19",
    supportsParams: false,
    phone: "720-865-0430",
    note: "Denver's oldest course still in operation.",
  },
  {
    id: "wellshire",
    name: "Wellshire Golf Course",
    city: "Denver",
    address: "3333 S Colorado Blvd",
    lat: 39.6592, lng: -104.9407,
    holes: [18],
    rating: 4.4,
    tier: "$$",
    platform: "Denver Golf",
    bookingBase: "https://app.membersports.com/custom/3660/4711/19",
    supportsParams: false,
    phone: "720-865-0440",
    note: "Donald Ross design. Books up — reserve early.",
  },
  {
    id: "willis-case",
    name: "Willis Case Golf Course",
    city: "Denver",
    address: "4999 Vrain St",
    lat: 39.7859, lng: -105.0465,
    holes: [18],
    rating: 4.4,
    tier: "$$",
    platform: "Denver Golf",
    bookingBase: "https://app.membersports.com/custom/3660/4711/19",
    supportsParams: false,
    phone: "720-865-0700",
    note: "1929 layout, rolling hills, mountain views.",
  },

  // === ENGLEWOOD ===
  {
    id: "broken-tee",
    name: "Broken Tee Golf Course",
    city: "Englewood",
    address: "2101 W Oxford Ave",
    lat: 39.6432, lng: -105.0126,
    holes: [9, 18],
    rating: 3.9,
    tier: "$$",
    platform: "MemberSports",
    bookingBase: "https://app.membersports.com/tee-times/3689/4748/0",
    supportsParams: false,
    phone: "303-762-2670",
    note: "18, par-3, and excellent practice facility.",
  },

  // === SOUTH SUBURBAN PARKS & REC ===
  {
    id: "littleton-gt",
    name: "Littleton Golf & Tennis",
    city: "Littleton",
    address: "5800 S Federal Blvd",
    lat: 39.6138, lng: -105.0266,
    holes: [9],
    rating: 4.4,
    tier: "$",
    platform: "Web",
    bookingBase: "https://golf.ssprd.org/Tee-times/",
    supportsParams: false,
    phone: "303-794-5838",
    note: "Executive 9 — quick round, cheap rate.",
  },
  {
    id: "south-suburban",
    name: "South Suburban Golf Course",
    city: "Centennial",
    address: "7900 S Colorado Blvd",
    lat: 39.5743, lng: -104.9366,
    holes: [9, 18],
    rating: 4.2,
    tier: "$$",
    platform: "Web",
    bookingBase: "https://golf.ssprd.org/Tee-times/",
    supportsParams: false,
    phone: "303-770-5500",
    note: "18, par-3, and a remodeled clubhouse.",
  },

  // === LITTLETON / DAILY-FEE ===
  {
    id: "raccoon",
    name: "Raccoon Creek Golf Course",
    city: "Littleton",
    address: "7301 W Bowles Ave",
    lat: 39.6131, lng: -105.0769,
    holes: [18],
    rating: 4.0,
    tier: "$$",
    platform: "Web",
    bookingBase: "https://www.raccooncreek.com/tee-times/",
    supportsParams: false,
    phone: "303-973-4653",
    note: "Solid daily-fee track. Farmhouse restaurant on-site.",
  },
  {
    id: "arrowhead",
    name: "Arrowhead Golf Club",
    city: "Littleton",
    address: "10850 Sundown Trail",
    lat: 39.4521, lng: -105.0788,
    holes: [18],
    rating: 4.6,
    tier: "$$$",
    platform: "Web",
    bookingBase: "https://www.arrowheadcolorado.com/golf/tee-times/",
    supportsParams: false,
    phone: "303-973-9614",
    note: "Bucket-list scenery. Roxborough red rocks.",
  },

  // === GOLDEN ===
  {
    id: "applewood",
    name: "Applewood Golf Course",
    city: "Golden",
    address: "14001 W 32nd Ave",
    lat: 39.7625, lng: -105.1570,
    holes: [9, 18],
    rating: 4.2,
    tier: "$",
    platform: "ClubCaddie",
    bookingBase: "https://apimanager-cc11.clubcaddie.com/webapi/view/hbfdabab/slots",
    supportsParams: true,
    phone: "303-279-3003",
    note: "Easy walking course, cheap 9-hole rate.",
    userProvided: true,
  },
  {
    id: "fossil-trace",
    name: "Fossil Trace Golf Club",
    city: "Golden",
    address: "3050 Illinois St",
    lat: 39.7375, lng: -105.2117,
    holes: [18],
    rating: 4.5,
    tier: "$$$",
    platform: "Web",
    bookingBase: "https://www.fossiltrace.com/",
    supportsParams: false,
    phone: "720-818-7761",
    note: "Standout layout against red rock formations.",
  },

  // === ARVADA / WESTMINSTER ===
  {
    id: "indian-tree",
    name: "Indian Tree Golf Club",
    city: "Arvada",
    address: "7555 Wadsworth Blvd",
    lat: 39.8330, lng: -105.0822,
    holes: [18],
    rating: 4.3,
    tier: "$$",
    platform: "Web",
    bookingBase: "http://indiantree.apexprd.org/",
    supportsParams: false,
    phone: "303-403-2542",
    note: "Tree-lined parkland course, mature feel.",
  },
  {
    id: "west-woods",
    name: "West Woods Golf Club",
    city: "Arvada",
    address: "6655 Quaker St",
    lat: 39.8165, lng: -105.1855,
    holes: [9, 18],
    rating: 4.3,
    tier: "$$",
    platform: "Web",
    bookingBase: "https://westwoodsgolf.com/",
    supportsParams: false,
    phone: "720-898-7370",
    note: "Three nines: Silo, Coors Light, Highland.",
  },
  {
    id: "lake-arbor",
    name: "Lake Arbor Golf Course",
    city: "Arvada",
    address: "8600 Wadsworth Blvd",
    lat: 39.8544, lng: -105.0806,
    holes: [18],
    rating: 4.1,
    tier: "$",
    platform: "Web",
    bookingBase: "https://lakearborgolf.com/",
    supportsParams: false,
    phone: "720-898-7360",
    note: "Executive layout, par 70, walkable, cheapest in the area.",
  },
  {
    id: "hyland-hills",
    name: "Hyland Hills Golf Course",
    city: "Westminster",
    address: "9650 Sheridan Blvd",
    lat: 39.8703, lng: -105.0507,
    holes: [9, 18],
    rating: 4.2,
    tier: "$$",
    platform: "Web",
    bookingBase: "https://golfhylandhills.com/",
    supportsParams: false,
    phone: "303-428-6526",
    note: "Gold championship course plus par-3 — at the edge of the 15-mi radius.",
  },
];

// ============================================================
// UTILITIES
// ============================================================
function haversine(a, b) {
  const R = 3958.8;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const x = Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(x));
}

function formatDateForUrl(date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${m}/${d}/${date.getFullYear()}`;
}

function formatDateInput(date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

function buildBookingUrl(course, date) {
  if (!course.supportsParams) return course.bookingBase;

  if (course.platform === "ClubCaddie") {
    // ClubCaddie format: ?date=MM/DD/YYYY&player=1&ratetype=any
    // Default player=1 — friends pick their own party size on the booking page.
    const d = encodeURIComponent(formatDateForUrl(date));
    return `${course.bookingBase}?date=${d}&player=1&ratetype=any`;
  }

  return course.bookingBase;
}

function timeAgo(then) {
  const s = Math.floor((Date.now() - then) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function GolfDashboard() {
  const today = new Date();
  const [date, setDate] = useState(today);
  const [holes, setHoles] = useState("any");
  const [maxDist, setMaxDist] = useState(15);
  const [sortBy, setSortBy] = useState("distance");
  const [lastRefresh, setLastRefresh] = useState(Date.now());
  const [selectedId, setSelectedId] = useState(null);
  const [view, setView] = useState("split"); // "split" | "list" | "map"
  const [refreshPulse, setRefreshPulse] = useState(false);
  const [tick, setTick] = useState(0); // forces re-render of "time ago"
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [excluded, setExcluded] = useState(new Set()); // course IDs the user toggled off
  const [toast, setToast] = useState(null); // {msg, kind}
  const [home, setHome] = useState(null); // {lat, lng, label} — null until user sets it
  const [showLocationModal, setShowLocationModal] = useState(false);

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});
  const homeMarkerRef = useRef(null);

  // Tick "time ago" every 30s
  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(i);
  }, []);

  // Load saved prefs + home from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem("golf-prefs");
      if (raw) {
        const p = JSON.parse(raw);
        if (p.holes) setHoles(p.holes);
        if (p.maxDist) setMaxDist(p.maxDist);
        if (p.sortBy) setSortBy(p.sortBy);
      }
      const homeRaw = localStorage.getItem("golf-home");
      if (homeRaw) {
        const h = JSON.parse(homeRaw);
        if (h && typeof h.lat === "number" && typeof h.lng === "number") {
          setHome(h);
        } else {
          setShowLocationModal(true);
        }
      } else {
        // First visit — prompt for location
        setShowLocationModal(true);
      }
    } catch (e) {
      setShowLocationModal(true);
    }
    setPrefsLoaded(true);
  }, []);

  // Save prefs on change
  useEffect(() => {
    if (!prefsLoaded) return;
    try {
      localStorage.setItem("golf-prefs", JSON.stringify({ holes, maxDist, sortBy }));
    } catch (e) { /* ok */ }
  }, [holes, maxDist, sortBy, prefsLoaded]);

  // Save home on change
  useEffect(() => {
    if (!prefsLoaded || !home) return;
    try {
      localStorage.setItem("golf-home", JSON.stringify(home));
    } catch (e) { /* ok */ }
  }, [home, prefsLoaded]);

  // Effective location for distance calc — defaults to Denver center until set
  const effectiveHome = home || DEFAULT_HOME;

  // Compute filtered + sorted list
  const enriched = useMemo(() => {
    return COURSES.map((c) => ({ ...c, distance: haversine(effectiveHome, c) }));
  }, [effectiveHome]);

  const visible = useMemo(() => {
    let list = enriched.filter((c) => c.distance <= maxDist);
    if (holes !== "any") list = list.filter((c) => c.holes.includes(Number(holes)));
    list.sort((a, b) => {
      if (sortBy === "distance") return a.distance - b.distance;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "price") return a.tier.length - b.tier.length;
      return 0;
    });
    return list;
  }, [enriched, holes, maxDist, sortBy]);

  // Courses that are visible AND not excluded by user
  const selectedCourses = useMemo(
    () => visible.filter((c) => !excluded.has(c.id)),
    [visible, excluded]
  );

  const toggleExcluded = useCallback((id) => {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const showToast = useCallback((msg, kind = "info") => {
    setToast({ msg, kind });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Open all selected courses' booking pages in new tabs synchronously
  const handleOpenAll = useCallback(() => {
    if (selectedCourses.length === 0) {
      showToast("Nothing selected. Tap a card's checkmark to include it.", "warn");
      return;
    }
    let opened = 0;
    selectedCourses.forEach((course) => {
      const url = buildBookingUrl(course, date);
      // Use anchor click — most reliable for multi-tab opens in a single user gesture
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      try {
        a.click();
        opened++;
      } catch (e) {
        /* blocked */
      }
      document.body.removeChild(a);
    });
    setLastRefresh(Date.now());
    if (opened < selectedCourses.length) {
      showToast(`Opened ${opened} of ${selectedCourses.length}. Allow popups for this site to open all at once.`, "warn");
    } else {
      showToast(`Opened ${opened} site${opened === 1 ? "" : "s"} in new tabs.`, "ok");
    }
  }, [selectedCourses, date, showToast]);

  // Refresh action — bumps timestamp, makes URLs re-encode w/ current date
  const handleRefresh = useCallback(() => {
    setLastRefresh(Date.now());
    setRefreshPulse(true);
    setTimeout(() => setRefreshPulse(false), 600);
  }, []);

  // ============================================================
  // LEAFLET MAP
  // ============================================================
  useEffect(() => {
    if (mapRef.current) return;

    const cssId = "leaflet-css";
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
      document.head.appendChild(link);
    }

    const initMap = () => {
      if (!window.L || !mapContainerRef.current || mapRef.current) return;
      const map = window.L.map(mapContainerRef.current, {
        center: [effectiveHome.lat, effectiveHome.lng],
        zoom: 11,
        zoomControl: true,
        attributionControl: false,
      });
      window.L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
        { maxZoom: 19, subdomains: "abcd" }
      ).addTo(map);

      // Home marker — small house silhouette in clay
      const homeIcon = window.L.divIcon({
        className: "home-marker",
        html: `
          <svg width="22" height="22" viewBox="0 0 22 22" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 3px rgba(0,0,0,0.3));">
            <circle cx="11" cy="11" r="10" fill="#7a3220" stroke="#fdfbf6" stroke-width="2"/>
            <path d="M5.5 11 L11 6 L16.5 11 L16.5 15.5 L13 15.5 L13 12.5 L9 12.5 L9 15.5 L5.5 15.5 Z" fill="#fdfbf6"/>
          </svg>
        `,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      const homeMarker = window.L.marker([effectiveHome.lat, effectiveHome.lng], { icon: homeIcon })
        .addTo(map)
        .bindPopup(`<div style="font-family:system-ui;font-size:12px;font-weight:600;color:#1a3a2e;">Home</div><div style="font-size:11px;color:#5a5a55;">${effectiveHome.label}</div>`);
      homeMarkerRef.current = homeMarker;

      mapRef.current = map;
    };

    if (window.L) {
      initMap();
    } else {
      const sId = "leaflet-js";
      if (!document.getElementById(sId)) {
        const s = document.createElement("script");
        s.id = sId;
        s.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
        s.onload = initMap;
        document.head.appendChild(s);
      } else {
        document.getElementById(sId).addEventListener("load", initMap);
      }
    }
  }, []);

  // Update markers when filtered list changes
  useEffect(() => {
    if (!mapRef.current || !window.L) return;
    const map = mapRef.current;

    // Remove markers for courses no longer visible
    const visibleIds = new Set(visible.map((c) => c.id));
    Object.entries(markersRef.current).forEach(([id, marker]) => {
      if (!visibleIds.has(id)) {
        map.removeLayer(marker);
        delete markersRef.current[id];
      }
    });

    // Add/update markers for visible courses
    visible.forEach((c) => {
      const isSelected = c.id === selectedId;
      const flagColor = isSelected ? "#7a3220" : "#1f4d3a";
      const w = isSelected ? 30 : 24;
      const h = isSelected ? 36 : 30;
      const labelText = c.holes.includes(18) ? "18" : "9";
      // Flag-shaped marker SVG
      const html = `
        <svg width="${w}" height="${h}" viewBox="0 0 24 30" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 3px rgba(0,0,0,0.25));">
          <line x1="4" y1="2" x2="4" y2="28" stroke="${flagColor}" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="4" cy="28" r="2" fill="${flagColor}"/>
          <path d="M4 3 L22 6.5 L4 10 Z" fill="${flagColor}" stroke="#fdfbf6" stroke-width="0.8" stroke-linejoin="round"/>
          <text x="11" y="8.6" font-family="JetBrains Mono, monospace" font-size="5.2" font-weight="700" fill="#fdfbf6" text-anchor="middle">${labelText}</text>
        </svg>
      `;
      const icon = window.L.divIcon({
        className: "course-marker",
        html,
        iconSize: [w, h],
        iconAnchor: [4 * (w / 24), h], // anchor at base of pole
      });

      if (markersRef.current[c.id]) {
        markersRef.current[c.id].setIcon(icon);
      } else {
        const marker = window.L.marker([c.lat, c.lng], { icon })
          .addTo(map)
          .on("click", () => setSelectedId(c.id));
        marker.bindPopup(
          `<div style="font-family:Georgia,serif;font-size:13px;font-weight:600;color:#1f4d3a;margin-bottom:2px;">${c.name}</div>
           <div style="font-family:system-ui;font-size:11px;color:#5a5a55;">${c.distance.toFixed(1)} mi · ${c.tier} · ${c.holes.join("/")} holes</div>`
        );
        markersRef.current[c.id] = marker;
      }
    });

    // Re-fit if there's anything to show
    if (visible.length > 0) {
      const points = [[effectiveHome.lat, effectiveHome.lng], ...visible.map((c) => [c.lat, c.lng])];
      const bounds = window.L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
    }
  }, [visible, selectedId, effectiveHome]);

  // Move home marker when home changes
  useEffect(() => {
    if (!mapRef.current || !homeMarkerRef.current || !window.L) return;
    homeMarkerRef.current.setLatLng([effectiveHome.lat, effectiveHome.lng]);
    homeMarkerRef.current.setPopupContent(
      `<div style="font-family:system-ui;font-size:12px;font-weight:600;color:#1a3a2e;">Home</div><div style="font-size:11px;color:#5a5a55;">${effectiveHome.label}</div>`
    );
  }, [effectiveHome]);

  // Pan to selected course
  useEffect(() => {
    if (!mapRef.current || !selectedId) return;
    const c = visible.find((x) => x.id === selectedId);
    if (c) {
      mapRef.current.setView([c.lat, c.lng], 13, { animate: true });
      const m = markersRef.current[c.id];
      if (m) m.openPopup();
    }
  }, [selectedId, visible]);

  // ============================================================
  // RENDER
  // ============================================================
  const refreshLabel = useMemo(() => timeAgo(lastRefresh), [lastRefresh, tick]);

  return (
    <div
      style={{
        fontFamily: "'DM Sans', system-ui, sans-serif",
        background: "#fdfbf6",
        minHeight: "100vh",
        color: "#1a1a18",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap');

        .topo-bg {
          background-image:
            radial-gradient(ellipse at 20% 0%, rgba(31,77,58,0.04) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 100%, rgba(122,50,32,0.03) 0%, transparent 50%);
        }
        /* Subtle dimple pattern (golf-ball texture) */
        .dimple-bg {
          background-image: radial-gradient(circle at 1px 1px, rgba(31,77,58,0.06) 1px, transparent 0);
          background-size: 14px 14px;
        }
        /* Checker strip — green & cream, 2 rows tall */
        .checker-strip {
          height: 12px;
          background-image:
            linear-gradient(45deg, #1f4d3a 25%, transparent 25%),
            linear-gradient(-45deg, #1f4d3a 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #1f4d3a 75%),
            linear-gradient(-45deg, transparent 75%, #1f4d3a 75%);
          background-size: 12px 12px;
          background-position: 0 0, 0 6px, 6px -6px, -6px 0;
          background-color: #f5efe2;
          opacity: 0.85;
        }
        .display-font { font-family: 'Fraunces', Georgia, serif; font-optical-sizing: auto; letter-spacing: -0.01em; }
        .mono-font { font-family: 'JetBrains Mono', monospace; }
        .hairline { border-color: #e8e2d3; }
        .leaflet-container { background: #f5efe2 !important; font-family: 'DM Sans', system-ui, sans-serif !important; }
        .leaflet-popup-content-wrapper { border-radius: 4px !important; box-shadow: 0 4px 16px rgba(0,0,0,0.12) !important; }
        .leaflet-popup-tip { box-shadow: 0 4px 16px rgba(0,0,0,0.12) !important; }
        @keyframes refresh-pulse {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes flag-wave {
          0%, 100% { transform: skewX(0deg); }
          50% { transform: skewX(-3deg); }
        }
        .pulsing { animation: refresh-pulse 0.6s ease-in-out; }
        .flag-icon { display: inline-block; transform-origin: left center; animation: flag-wave 3.5s ease-in-out infinite; }
        .filter-pill {
          background: transparent;
          border: 1px solid #d4cdb8;
          color: #5a5a55;
          font-size: 12px;
          font-weight: 500;
          padding: 6px 12px;
          border-radius: 999px;
          cursor: pointer;
          transition: all 0.15s ease;
          white-space: nowrap;
        }
        .filter-pill:hover { border-color: #1f4d3a; color: #1f4d3a; }
        .filter-pill.active {
          background: #1f4d3a;
          border-color: #1f4d3a;
          color: #fdfbf6;
        }
        .scroll-row { -webkit-overflow-scrolling: touch; scrollbar-width: none; }
        .scroll-row::-webkit-scrollbar { display: none; }
        .course-card {
          transition: all 0.18s ease;
          border: 1px solid #e8e2d3;
          position: relative;
          overflow: hidden;
        }
        .course-card:hover { border-color: #1f4d3a; }
        .course-card.selected {
          border-color: #7a3220;
          background: #fbf6ec;
        }
        /* Tiny checker accent in the corner of selected cards */
        .course-card.selected::before {
          content: "";
          position: absolute;
          top: 0;
          right: 0;
          width: 28px;
          height: 28px;
          background-image:
            linear-gradient(45deg, #1f4d3a 25%, transparent 25%),
            linear-gradient(-45deg, #1f4d3a 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #1f4d3a 75%),
            linear-gradient(-45deg, transparent 75%, #1f4d3a 75%);
          background-size: 7px 7px;
          background-position: 0 0, 0 3.5px, 3.5px -3.5px, -3.5px 0;
          background-color: #fdfbf6;
          opacity: 0.5;
          clip-path: polygon(100% 0, 100% 100%, 0 0);
        }
        .book-btn {
          background: #1f4d3a;
          color: #fdfbf6;
          font-weight: 600;
          font-size: 13px;
          padding: 10px 14px;
          border-radius: 4px;
          border: none;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: background 0.15s ease;
          text-decoration: none;
        }
        .book-btn:hover { background: #163829; }
        .ghost-btn {
          background: transparent;
          color: #1f4d3a;
          border: 1px solid #d4cdb8;
          font-weight: 500;
          font-size: 12px;
          padding: 8px 12px;
          border-radius: 4px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          text-decoration: none;
        }
        .ghost-btn:hover { border-color: #1f4d3a; }
      `}</style>

      {/* Header */}
      <header
        className="topo-bg"
        style={{
          borderBottom: "1px solid #e8e2d3",
          padding: "16px 16px 14px",
          position: "sticky",
          top: 0,
          background: "#fdfbf6",
          zIndex: 50,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <div>
            <button
              onClick={() => setShowLocationModal(true)}
              className="mono-font"
              style={{
                fontSize: 10,
                color: "#7a3220",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                marginBottom: 4,
                background: "transparent",
                border: "none",
                padding: 0,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontFamily: "'JetBrains Mono', monospace",
              }}
              aria-label="Change home location"
            >
              <MapPin size={10} />
              <span style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {home ? home.label : "Set home location"}
              </span>
              <Edit2 size={9} style={{ opacity: 0.6 }} />
            </button>
            <h1
              className="display-font"
              style={{ fontSize: 26, fontWeight: 600, lineHeight: 1, color: "#1f4d3a", margin: 0, display: "flex", alignItems: "center", gap: 8 }}
            >
              Tee Time Atlas
              {/* Cute little waving golf flag */}
              <svg
                className="flag-icon"
                width="22"
                height="26"
                viewBox="0 0 22 26"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                {/* Pole */}
                <line x1="3" y1="2" x2="3" y2="24" stroke="#1f4d3a" strokeWidth="1.5" strokeLinecap="round" />
                {/* Ground / hole */}
                <ellipse cx="6" cy="24" rx="5" ry="1" fill="#1f4d3a" opacity="0.25" />
                {/* Triangular flag */}
                <path
                  d="M3 3 L19 6 L3 9 Z"
                  fill="#7a3220"
                  stroke="#7a3220"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
              </svg>
            </h1>
          </div>
          <button
            onClick={handleRefresh}
            aria-label="Refresh"
            style={{
              background: "#1f4d3a",
              color: "#fdfbf6",
              border: "none",
              borderRadius: 4,
              padding: "10px 12px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "'DM Sans', system-ui, sans-serif",
            }}
          >
            <RefreshCw size={14} className={refreshPulse ? "pulsing" : ""} />
            <span>Refresh</span>
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 11, color: "#7a7a72" }}>
          <span>Links re-stamped {refreshLabel}</span>
          <span style={{ color: "#d4cdb8" }}>·</span>
          <span>{visible.length} of {COURSES.length} courses</span>
        </div>
      </header>

      {/* Decorative checker strip — green & cream */}
      <div className="checker-strip" aria-hidden="true" />

      {/* Filter row */}
      <div
        style={{
          padding: "14px 16px",
          borderBottom: "1px solid #e8e2d3",
          background: "#fdfbf6",
        }}
      >
        {/* Date */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <Calendar size={14} style={{ color: "#7a3220", flexShrink: 0 }} />
          <input
            type="date"
            value={formatDateInput(date)}
            onChange={(e) => {
              const [y, m, d] = e.target.value.split("-").map(Number);
              setDate(new Date(y, m - 1, d));
            }}
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
              fontWeight: 500,
              color: "#1f4d3a",
              background: "transparent",
              border: "none",
              borderBottom: "1px solid #d4cdb8",
              padding: "4px 0",
              outline: "none",
            }}
          />
        </div>

        {/* Holes */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
          <Flag size={12} style={{ color: "#7a7a72", flexShrink: 0, marginRight: 4 }} />
          <span style={{ fontSize: 11, color: "#7a7a72", marginRight: 4, textTransform: "uppercase", letterSpacing: "0.05em" }}>Holes</span>
          {["any", "9", "18"].map((h) => (
            <button key={h} className={`filter-pill ${holes === h ? "active" : ""}`} onClick={() => setHoles(h)}>
              {h === "any" ? "Any" : h}
            </button>
          ))}
        </div>

        {/* Sort + distance */}
        <div className="scroll-row" style={{ display: "flex", alignItems: "center", gap: 6, overflowX: "auto" }}>
          <ArrowUpDown size={12} style={{ color: "#7a7a72", flexShrink: 0, marginRight: 4 }} />
          <span style={{ fontSize: 11, color: "#7a7a72", marginRight: 4, textTransform: "uppercase", letterSpacing: "0.05em", flexShrink: 0 }}>Sort</span>
          {[
            ["distance", "Nearest"],
            ["rating", "Top rated"],
            ["price", "Cheapest"],
            ["name", "A–Z"],
          ].map(([k, label]) => (
            <button key={k} className={`filter-pill ${sortBy === k ? "active" : ""}`} onClick={() => setSortBy(k)}>
              {label}
            </button>
          ))}
          <span style={{ color: "#d4cdb8", margin: "0 4px" }}>|</span>
          {[5, 10, 15].map((d) => (
            <button key={d} className={`filter-pill ${maxDist === d ? "active" : ""}`} onClick={() => setMaxDist(d)}>
              ≤{d}mi
            </button>
          ))}
        </div>
      </div>

      {/* View toggle (mobile) */}
      <div style={{ display: "flex", borderBottom: "1px solid #e8e2d3", background: "#fdfbf6" }}>
        {[
          ["list", "List", List],
          ["map", "Map", MapIcon],
          ["split", "Both", null],
        ].map(([k, label, Icon]) => (
          <button
            key={k}
            onClick={() => setView(k)}
            style={{
              flex: 1,
              background: view === k ? "#1f4d3a" : "transparent",
              color: view === k ? "#fdfbf6" : "#7a7a72",
              border: "none",
              padding: "10px 0",
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "'DM Sans', system-ui, sans-serif",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              borderRight: k !== "split" ? "1px solid #e8e2d3" : "none",
            }}
          >
            {Icon && <Icon size={13} />}
            {label}
          </button>
        ))}
      </div>

      {/* Map */}
      <div
        ref={mapContainerRef}
        style={{
          height: view === "list" ? 0 : view === "map" ? "calc(100vh - 280px)" : 280,
          minHeight: view === "list" ? 0 : 240,
          overflow: "hidden",
          transition: "height 0.2s ease",
          borderBottom: "1px solid #e8e2d3",
        }}
      />

      {/* Course list */}
      {view !== "map" && (
        <div style={{ padding: "8px 12px 120px" }}>
          {visible.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#7a7a72" }}>
              <Info size={24} style={{ marginBottom: 8 }} />
              <p style={{ fontSize: 14 }}>No courses match these filters.</p>
            </div>
          ) : (
            visible.map((c) => (
              <CourseCard
                key={c.id}
                course={c}
                date={date}
                selected={selectedId === c.id}
                included={!excluded.has(c.id)}
                onToggleIncluded={() => toggleExcluded(c.id)}
                onSelect={() => setSelectedId(selectedId === c.id ? null : c.id)}
                lastRefresh={lastRefresh}
                tick={tick}
              />
            ))
          )}

          {/* Footer note */}
          <div
            style={{
              marginTop: 24,
              padding: 14,
              background: "#f5efe2",
              borderRadius: 4,
              border: "1px solid #e8e2d3",
              fontSize: 11,
              color: "#5a5a55",
              lineHeight: 1.5,
            }}
          >
            <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <Info size={13} style={{ flexShrink: 0, marginTop: 1, color: "#7a3220" }} />
              <div>
                <strong style={{ color: "#1f4d3a" }}>How filters carry through.</strong> Only Applewood's platform (ClubCaddie) accepts URL params — its card shows the green "Deep-linked" badge and opens with your date pre-filled. The MemberSports platform (everything else: Foothills, Meadows, Fox Hollow, Homestead, Broken Tee, all 6 Denver Golf courses) doesn't accept URL params, so those open to the search page and you'll set the date and players in their form. That's a wall on their end. <strong>If only one tab opens,</strong> your browser's blocking popups — allow them for this site once and they'll all open every time after.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky bottom action bar */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "10px 14px calc(10px + env(safe-area-inset-bottom)) 14px",
          background: "rgba(253,251,246,0.96)",
          backdropFilter: "blur(8px)",
          borderTop: "1px solid #e8e2d3",
          zIndex: 60,
        }}
      >
        <button
          onClick={handleOpenAll}
          disabled={selectedCourses.length === 0}
          style={{
            width: "100%",
            background: selectedCourses.length === 0 ? "#d4cdb8" : "#1f4d3a",
            color: "#fdfbf6",
            border: "none",
            borderRadius: 6,
            padding: "14px 18px",
            fontSize: 15,
            fontWeight: 600,
            fontFamily: "'DM Sans', system-ui, sans-serif",
            cursor: selectedCourses.length === 0 ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            letterSpacing: "0.01em",
            boxShadow: selectedCourses.length === 0 ? "none" : "0 4px 14px rgba(31,77,58,0.25)",
            transition: "all 0.15s ease",
          }}
        >
          <Layers size={17} />
          <span>
            {selectedCourses.length === 0
              ? "Tap checkmarks to include courses"
              : `Open ${selectedCourses.length} site${selectedCourses.length === 1 ? "" : "s"} at once`}
          </span>
        </button>
      </div>

      {/* Location Modal */}
      {showLocationModal && (
        <LocationModal
          currentHome={home}
          isFirstTime={!home}
          onClose={() => setShowLocationModal(false)}
          onSave={(newHome) => {
            setHome(newHome);
            setShowLocationModal(false);
            showToast(`Home set to ${newHome.label}`, "ok");
          }}
        />
      )}

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 88,
            left: 16,
            right: 16,
            padding: "12px 14px",
            background: toast.kind === "warn" ? "#7a3220" : toast.kind === "ok" ? "#1f4d3a" : "#1a1a18",
            color: "#fdfbf6",
            borderRadius: 6,
            fontSize: 13,
            fontWeight: 500,
            fontFamily: "'DM Sans', system-ui, sans-serif",
            display: "flex",
            alignItems: "flex-start",
            gap: 8,
            boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
            zIndex: 70,
            lineHeight: 1.4,
          }}
        >
          <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          <span style={{ flex: 1 }}>{toast.msg}</span>
          <button
            onClick={() => setToast(null)}
            style={{ background: "transparent", border: "none", color: "#fdfbf6", cursor: "pointer", padding: 0, opacity: 0.7 }}
            aria-label="Dismiss"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================
// COURSE CARD
// ============================================================
function CourseCard({ course, date, selected, included, onToggleIncluded, onSelect, lastRefresh, tick }) {
  const url = useMemo(() => buildBookingUrl(course, date), [course, date, lastRefresh]);
  const stampLabel = useMemo(() => timeAgo(lastRefresh), [lastRefresh, tick]);

  return (
    <div
      className={`course-card ${selected ? "selected" : ""}`}
      style={{
        background: "#fdfbf6",
        borderRadius: 4,
        padding: 14,
        marginBottom: 10,
        cursor: "pointer",
        opacity: included ? 1 : 0.5,
        transition: "opacity 0.15s ease",
      }}
      onClick={onSelect}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
            <h3
              className="display-font"
              style={{
                fontSize: 17,
                fontWeight: 600,
                color: "#1a1a18",
                margin: 0,
                lineHeight: 1.15,
              }}
            >
              {course.name}
            </h3>
            {course.userProvided && (
              <span
                className="mono-font"
                style={{
                  fontSize: 8,
                  color: "#7a3220",
                  background: "#f5efe2",
                  padding: "2px 5px",
                  borderRadius: 2,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  flexShrink: 0,
                }}
                title="From the URLs you provided"
              >
                Yours
              </span>
            )}
          </div>
          <div style={{ fontSize: 12, color: "#7a7a72", marginBottom: 8 }}>
            {course.address}, {course.city}
          </div>

          {/* Stats row */}
          <div
            className="mono-font"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              fontSize: 11,
              color: "#5a5a55",
              marginBottom: 8,
              alignItems: "center",
            }}
          >
            <span style={{ color: "#1f4d3a", fontWeight: 600 }}>
              {course.distance.toFixed(1)} mi
            </span>
            <span>{course.holes.join("/")} holes</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
              <Star size={10} fill="#7a3220" stroke="#7a3220" /> {course.rating}
            </span>
            <span style={{ color: "#7a3220", fontWeight: 600 }}>{course.tier}</span>
          </div>

          {course.note && (
            <p
              style={{
                fontSize: 12,
                color: "#5a5a55",
                lineHeight: 1.4,
                margin: "0 0 10px",
                fontStyle: "italic",
              }}
            >
              {course.note}
            </p>
          )}

          {/* Action row */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="book-btn"
              onClick={(e) => e.stopPropagation()}
            >
              Book on {course.platform}
              <ExternalLink size={12} />
            </a>
            <a
              href={`tel:${course.phone}`}
              className="ghost-btn"
              onClick={(e) => e.stopPropagation()}
              aria-label={`Call ${course.name}`}
            >
              <Phone size={12} />
            </a>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(course.address + ", " + course.city + ", CO")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ghost-btn"
              onClick={(e) => e.stopPropagation()}
              aria-label="Directions"
            >
              <Navigation size={12} />
            </a>
            {course.supportsParams && (
              <span
                className="mono-font"
                style={{
                  fontSize: 9,
                  color: "#1f4d3a",
                  background: "#e8f0e8",
                  padding: "3px 6px",
                  borderRadius: 2,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
                title="Date & player count pre-filled in URL"
              >
                Deep-linked
              </span>
            )}
          </div>
        </div>
        {/* Include-in-batch checkbox */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleIncluded();
          }}
          aria-label={included ? "Exclude from Open All" : "Include in Open All"}
          title={included ? "Included in Open All — tap to skip" : "Excluded from Open All — tap to include"}
          style={{
            flexShrink: 0,
            width: 28,
            height: 28,
            borderRadius: 4,
            border: included ? "1.5px solid #1f4d3a" : "1.5px solid #d4cdb8",
            background: included ? "#1f4d3a" : "transparent",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: included ? "#fdfbf6" : "transparent",
            padding: 0,
          }}
        >
          <Check size={16} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
}

// ============================================================
// LOCATION MODAL — first-visit prompt + edit anytime
// ============================================================
function LocationModal({ currentHome, isFirstTime, onClose, onSave }) {
  const [input, setInput] = useState(currentHome?.label || "");
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = useCallback(async () => {
    const q = input.trim();
    if (!q) {
      setError("Type an address or city.");
      return;
    }
    setError(null);
    setSearching(true);
    try {
      // Nominatim free geocoder — biased to Colorado for better results
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, {
        headers: { "Accept": "application/json" },
      });
      if (!res.ok) throw new Error("Geocoder unavailable");
      const data = await res.json();
      if (!data || data.length === 0) {
        setError("Couldn't find that address. Try adding city or state.");
        setSearching(false);
        return;
      }
      const hit = data[0];
      const lat = parseFloat(hit.lat);
      const lng = parseFloat(hit.lon);
      // Trim the display name to something reasonable
      const parts = (hit.display_name || q).split(",").map((s) => s.trim());
      const label = parts.slice(0, 3).join(", "); // street, city, state
      onSave({ lat, lng, label });
    } catch (e) {
      setError("Couldn't reach the geocoder. Check your connection.");
      setSearching(false);
    }
  }, [input, onSave]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(26,26,24,0.55)",
        backdropFilter: "blur(4px)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        fontFamily: "'DM Sans', system-ui, sans-serif",
      }}
      onClick={(e) => {
        // Only allow click-out close if not first time
        if (e.target === e.currentTarget && !isFirstTime) onClose();
      }}
    >
      <div
        style={{
          background: "#fdfbf6",
          borderRadius: 8,
          padding: 20,
          width: "100%",
          maxWidth: 380,
          boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
          position: "relative",
        }}
      >
        {/* Close button (only if not first-time) */}
        {!isFirstTime && (
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "#7a7a72",
              padding: 4,
              display: "flex",
            }}
          >
            <X size={18} />
          </button>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <MapPin size={18} style={{ color: "#7a3220" }} />
          <h2
            className="display-font"
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: "#1f4d3a",
              margin: 0,
              fontFamily: "'Fraunces', Georgia, serif",
            }}
          >
            {isFirstTime ? "Welcome — set your home" : "Change your home"}
          </h2>
        </div>

        <p style={{ fontSize: 13, color: "#5a5a55", lineHeight: 1.5, margin: "0 0 14px" }}>
          We'll show courses near you and sort by distance. Just an address, cross-street, or city — whatever's easiest.
        </p>

        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
          placeholder="e.g. 1234 Main St, Lakewood CO"
          autoFocus
          style={{
            width: "100%",
            padding: "10px 12px",
            fontSize: 14,
            fontFamily: "'DM Sans', system-ui, sans-serif",
            border: "1px solid #d4cdb8",
            borderRadius: 4,
            background: "#fbf6ec",
            color: "#1a1a18",
            outline: "none",
            boxSizing: "border-box",
            marginBottom: 8,
          }}
        />

        {error && (
          <div
            style={{
              fontSize: 12,
              color: "#7a3220",
              marginBottom: 10,
              display: "flex",
              alignItems: "flex-start",
              gap: 6,
            }}
          >
            <AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        <button
          onClick={handleSearch}
          disabled={searching}
          style={{
            width: "100%",
            padding: "12px 14px",
            fontSize: 14,
            fontWeight: 600,
            fontFamily: "'DM Sans', system-ui, sans-serif",
            background: searching ? "#5a7a6a" : "#1f4d3a",
            color: "#fdfbf6",
            border: "none",
            borderRadius: 4,
            cursor: searching ? "wait" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            transition: "background 0.15s ease",
          }}
        >
          {searching ? (
            <>
              <Loader2 size={15} className="pulsing" />
              <span>Looking up address…</span>
            </>
          ) : (
            <>
              <Search size={15} />
              <span>{isFirstTime ? "Set my location" : "Update location"}</span>
            </>
          )}
        </button>

        <p style={{ fontSize: 10, color: "#7a7a72", marginTop: 12, textAlign: "center" }}>
          Address stays in your browser only — never sent anywhere except a free geocoder to find the coordinates.
        </p>
      </div>
    </div>
  );
}

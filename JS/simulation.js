document.addEventListener("DOMContentLoaded", function () {

    // ======================================================
    // 1. MASTER CONFIGURATION
    // ======================================================

    const STOVE_SIZE_RATIOS = {
        small:  0.50, // Small burner uses 50% of the stove's max rated power
        medium: 0.75, // Medium burner uses 75%
        large:  1.00  // Large burner uses 100%
    };

    const STOVE_PROGRAMS = {
        s_low:  { label: "Small Burner - Low (Simmer)",  size: 'small',  ratio: 0.15 },
        s_med:  { label: "Small Burner - Medium",        size: 'small',  ratio: 0.50 },
        s_high: { label: "Small Burner - High (Boil)",   size: 'small',  ratio: 1.00 },

        m_low:  { label: "Medium Burner - Low (Simmer)", size: 'medium', ratio: 0.15 },
        m_med:  { label: "Medium Burner - Medium",       size: 'medium', ratio: 0.50 },
        m_high: { label: "Medium Burner - High (Boil)",  size: 'medium', ratio: 1.00 },

        l_low:  { label: "Large Burner - Low (Simmer)",  size: 'large',  ratio: 0.15 },
        l_med:  { label: "Large Burner - Medium",        size: 'large',  ratio: 0.50 },
        l_high: { label: "Large Burner - High (Boil)",   size: 'large',  ratio: 1.00 }
    };

    const THERMOSTAT_CONFIG = {
        electric_oven:    { rampMinutes: 15, maintRatio: 0.4 },
        air_fryer:        { rampMinutes: 5,  maintRatio: 0.6 },
        iron:             { rampMinutes: 3,  maintRatio: 0.25},
        electric_heater:  { rampMinutes: 20, maintRatio: 0.5 },
        electric_stove:   { rampMinutes: 10, maintRatio: 0.5 }
    };

    const PHONE_CHARGE_DURATIONS = [
        180, // Index 0: Small/Older (5W) -> ~3 Hours
        90,  // Index 1: Mid-Range (18W)  -> ~1.5 Hours
        60   // Index 2: High-End (30W)   -> ~1 Hour
    ];

    const EV_CHARGER_PROGRAMS = {
        phev_12:    { label: "PHEV / Small City Car (12kWh) - Full Charge", kwh: 12 },
        small_20:   { label: "Small EV (40kWh) - Daily Top-up (20%)",       kwh: 8 },
        small_50:   { label: "Small EV (40kWh) - Half Charge (50%)",        kwh: 20 },
        small_full: { label: "Small EV (40kWh) - Full Charge (0-100%)",     kwh: 40 },

        med_20:     { label: "Medium EV (60kWh) - Daily Top-up (20%)",      kwh: 12 },
        med_50:     { label: "Medium EV (60kWh) - Half Charge (50%)",       kwh: 30 },
        med_full:   { label: "Medium EV (60kWh) - Full Charge (0-100%)",    kwh: 60 },

        large_20:   { label: "Large EV (90kWh) - Daily Top-up (20%)",       kwh: 18 },
        large_50:   { label: "Large EV (90kWh) - Half Charge (50%)",        kwh: 45 },
        large_full: { label: "Large EV (90kWh) - Full Charge (0-100%)",     kwh: 90 },

        tesla_lr:   { label: "Long Range (75kWh) - Recovery (10-90%)",      kwh: 60 }
    };
    const DISHWASHER_PROGRAMS = {
        heavy: { label: "Heavy Duty", phases: [{i:1.0, d:30}, {i:0.1, d:60}, {i:0.8, d:30}] },
        normal: { label: "Normal",     phases: [{i:0.9, d:20}, {i:0.1, d:50}, {i:0.6, d:20}] },
        eco:   { label: "Eco",        phases: [{i:0.6, d:15}, {i:0.05, d:160}, {i:0.5, d:20}] },
        quick: { label: "Quick",      phases: [{i:1.0, d:30}] }
    };

    const WASHING_MACHINE_PROGRAMS = {
        cotton_60: { label: "Cotton 60°C (Hygiene)", phases: [{i:1.0, d:30}, {i:0.1, d:120}, {i:0.4, d:30}] },
        cotton_40: { label: "Cotton 40°C (Daily)",   phases: [{i:1.0, d:15}, {i:0.1, d:90},  {i:0.4, d:15}] },
        eco:       { label: "Eco 40-60",              phases: [{i:0.8, d:20}, {i:0.05, d:170},{i:0.4, d:20}] },
        quick_30:  { label: "Quick 30 (30°C)",        phases: [{i:1.0, d:5},  {i:0.15, d:15}, {i:0.5, d:10}] }
    };

    const CLOTHES_DRYER_PROGRAMS = {
        cotton_extra:    { label: "Cotton Extra Dry",    phases: [{i:1.0, d:110}, {i:0.1, d:10}] }, // ~120 min base
        cotton_cupboard: { label: "Cotton Cupboard Dry", phases: [{i:1.0, d:80},  {i:0.1, d:10}] }, // ~90 min base
        iron_dry:        { label: "Iron Dry (Damp)",     phases: [{i:1.0, d:60},  {i:0.1, d:10}] }, // ~70 min base
        synthetics:      { label: "Synthetics / Mix",    phases: [{i:0.8, d:55},  {i:0.1, d:5}]  }, // ~60 min base
        rapid:           { label: "Rapid 40'",           phases: [{i:1.0, d:35},  {i:0.1, d:5}]  }  // ~40 min base
    };

    const AC_MODES = {
        cool_24: { label: "24°C (Eco Cool)", intensity: 0.5 },
        cool_21: { label: "21°C (Comfort Cool)",  intensity: 0.75 },
        cool_18: { label: "18°C (Max Cool)", intensity: 1.0 },
        heat_20: { label: "20°C (Eco Heat)", intensity: 0.6 },
        heat_24: { label: "24°C (Comfort Heat)", intensity: 0.8 },
        heat_28: { label: "28°C (Max Heat)", intensity: 1.0 }
    };

    const WATER_HEATER_MODELS = [
        { name: "Electric 50L",   watts: 1500, standby: 30, vol: 50, src: "../Images/wh/wh_50L.png" },
        { name: "Electric 80L",   watts: 1500, standby: 45, vol: 80, src: "../Images/wh/wh_80L.png" },
        { name: "Electric 100L",  watts: 1800, standby: 55, vol: 100, src: "../Images/wh/wh_100L.png" },
        { name: "Electric 150L",  watts: 2000, standby: 65, vol: 150, src: "../Images/wh/wh_150L.png" },
        { name: "Electric 200L",  watts: 2500, standby: 80, vol: 200, src: "../Images/wh/wh_200L.png" }
    ];

    const HEAT_PUMP_MODELS = [
        { name: "Heat Pump 100L", watts: 400, backupWatts: 1500, standby: 30, vol: 100, copSummer: 3.2, copWinter: 2.3, src: "../Images/hp/hp_100L.png" },
        { name: "Heat Pump 150L", watts: 500, backupWatts: 2000, standby: 40, vol: 150, copSummer: 3.5, copWinter: 2.5, src: "../Images/hp/hp_150L.png" },
        { name: "Heat Pump 200L", watts: 700, backupWatts: 2400, standby: 50, vol: 200, copSummer: 3.8, copWinter: 2.6, src: "../Images/hp/hp_200L.png" },
        { name: "Heat Pump 270L", watts: 800, backupWatts: 3000, standby: 60, vol: 270, copSummer: 4.0, copWinter: 2.8, src: "../Images/hp/hp_270L.png" }
    ];

    const NEXT_DAY_MAP = {
        'summer-weekday': 'summer-weekday',
        'summer-saturday': 'summer-sunday',
        'summer-sunday':   'summer-weekday',
        'winter-weekday': 'winter-weekday',
        'winter-saturday': 'winter-sunday',
        'winter-sunday':   'winter-weekday'
    };

    const OVERFLOW_WEIGHTS = {
        'summer-sunday': 0.2,
        'winter-sunday': 0.2
    };

    const ALL_QUESTIONS_DB = [
        // --- KITCHEN ---
        {
            id: "kitchen_lighting",
            category: "Kitchen",
            title: "Kitchen Lighting",
            options: [
                { name: "Incandescent", watts: 60, src: "../Images/lights/incandescent_lightbulb.png" },
                { name: "Halogen",      watts: 42, src: "../Images/lights/halogen_lightbulb.png" },
                { name: "Fluorescent",  watts: 15, src: "../Images/lights/fluorescent_lightbulb.png" },
                { name: "LED",          watts: 9,  src: "../Images/lights/led_lightbulb.png" }
            ],
            defaults: {
                typeIndex: 3,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "07:20", end: "08:30" },
                    { day: "summer-weekday", start: "19:30", end: "23:00" },
                    { day: "summer-saturday", start: "08:00", end: "10:00" },
                    { day: "summer-saturday", start: "19:30", end: "23:30" },
                    { day: "summer-sunday",   start: "08:00", end: "10:00" },
                    { day: "summer-sunday",   start: "19:30", end: "23:30" },
                    { day: "winter-weekday", start: "07:20", end: "08:30" },
                    { day: "winter-weekday", start: "18:00", end: "23:00" },
                    { day: "winter-saturday", start: "08:00", end: "10:00" },
                    { day: "winter-saturday", start: "17:30", end: "23:30" },
                    { day: "winter-sunday",   start: "08:00", end: "10:00" },
                    { day: "winter-sunday",   start: "17:30", end: "23:30" }
                ]
            }
        },
        {
            id: "fridge",
            category: "Kitchen",
            title: "Refrigerator",
            options: [
                { name: "Compact / Mini Fridge (80 Liters)",      watts: 70,  src: "../Images/fridge/mini_fridge.png" },
                { name: "Older Fridge-Freezer (280 Liters)",      watts: 220, src: "../Images/fridge/old_fridge.png" },
                { name: "Modern Combination (320 Liters)",        watts: 110, src: "../Images/fridge/modern_combi.png" },
                { name: "American / Side-by-Side (550 Liters)",   watts: 300, src: "../Images/fridge/american_fridge.png" }
            ],
            defaults: {
                typeIndex: 2,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "00:00", end: "23:59" },
                    { day: "summer-saturday", start: "00:00", end: "23:59" },
                    { day: "summer-sunday",  start: "00:00", end: "23:59" },
                    { day: "winter-weekday", start: "00:00", end: "23:59" },
                    { day: "winter-saturday", start: "00:00", end: "23:59" },
                    { day: "winter-sunday",  start: "00:00", end: "23:59" }
                ]
            }
        },
        {
            id: "microwave",
            category: "Kitchen",
            title: "Microwave",
            options: [
                { name: "Compact / Dorm",       watts: 700,  src: "../Images/microwave/compact.png" },
                { name: "Standard Countertop",  watts: 900,  src: "../Images/microwave/countertop.png" },
                { name: "High-end",             watts: 1000, src: "../Images/microwave/high-end.png" }
            ],
            defaults: {
                typeIndex: 1,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "12:45", end: "12:50" },
                    { day: "summer-weekday", start: "20:00", end: "20:05" },
                    { day: "summer-saturday", start: "12:45", end: "12:50" },
                    { day: "summer-saturday", start: "20:00", end: "20:05" },
                    { day: "summer-sunday",  start: "12:45", end: "12:50" },
                    { day: "summer-sunday",  start: "20:00", end: "20:05" },
                    { day: "winter-weekday", start: "12:45", end: "12:50" },
                    { day: "winter-weekday", start: "20:00", end: "20:05" },
                    { day: "winter-saturday", start: "12:45", end: "12:50" },
                    { day: "winter-saturday", start: "20:00", end: "20:05" },
                    { day: "winter-sunday",  start: "12:45", end: "12:50" },
                    { day: "winter-sunday",  start: "20:00", end: "20:05" }
                ]
            }
        },
        {
            id: "toaster",
            category: "Kitchen",
            title: "Toaster / Grill",
            options: [
                { name: "Compact 2-Slice Toaster",     watts: 800,  src: "../Images/toaster/2_slice.png" },
                { name: "Family 4-Slice Toaster",      watts: 1500, src: "../Images/toaster/4_slice.png" },
                { name: "Sandwich Press / Toastie",    watts: 1000, src: "../Images/toaster/sandwich_press.png" },
                { name: "Toaster Oven (Countertop)",   watts: 1200, src: "../Images/toaster/toaster_oven.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "08:00", end: "08:05" },
                    { day: "summer-saturday", start: "09:00", end: "09:05" },
                    { day: "summer-sunday",  start: "09:00", end: "09:05" },
                    { day: "winter-weekday", start: "08:00", end: "08:05" },
                    { day: "winter-saturday", start: "09:00", end: "09:05" },
                    { day: "winter-sunday",  start: "09:00", end: "09:05" }
                ]
            }
        },
        {
            id: "electric_stove",
            category: "Kitchen",
            title: "Electric Stove Top",
            options: [
                { name: "Cast Iron Plates (Slow Heat)",        watts: 2000, src: "../Images/electric_stove/electric_plate.png" },
                { name: "Glass Ceramic / Induction (Fast)",    watts: 2500, src: "../Images/electric_stove/induction_vitro.png" },
                { name: "Portable Single Burner",              watts: 1500, src: "../Images/electric_stove/portable.png" }
            ],
            mode: "occasional",
            defaults: {
                typeIndex: 1,
                quantity: 1,
                habits: [
                    { season: "year", frequency: 2, period: "week", dayType: "weekday", time: "19:30", duration: 25, program: "m_med" },
                    { season: "year", frequency: 2, period: "week", dayType: "weekday", time: "19:30", duration: 25, program: "s_med" },
                    { season: "year", frequency: 1, period: "week", dayType: "saturday", time: "13:00", duration: 40, program: "l_med" },
                    { season: "year", frequency: 1, period: "week", dayType: "saturday", time: "13:00", duration: 20, program: "m_med" }
                ]
            }
        },
        {
            id: "electric_oven",
            category: "Kitchen",
            title: "Electric Oven",
            options: [
                { name: "Standard Built-in (60cm)", watts: 2500, src: "../Images/electric_oven/standard_60cm.png" },
                { name: "Compact Built-in (45cm)",  watts: 2000, src: "../Images/electric_oven/compact_45cm.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1,
                habits: [
                    { season: "year", frequency: 1, period: "week", dayType: "sunday", time: "11:30", duration: 60 }
                ],
                schedules: [
                    { day: "summer-sunday", start: "11:30", end: "12:30" },
                    { day: "winter-sunday", start: "11:30", end: "12:30" }
                ]
            }
        },
        {
            id: "coffee_machine",
            category: "Kitchen",
            title: "Coffee Machine",
            options: [
                { name: "Pod / Capsule",             watts: 1250, src: "../Images/coffee_machine/pod.png" },
                { name: "Espresso (Pump)",           watts: 1450, src: "../Images/coffee_machine/espresso.png" },
                { name: "Bean-to-Cup / Pro",         watts: 1550, src: "../Images/coffee_machine/bean.png" },
                { name: "Filter / Drip (Brewing)",   watts: 800,  src: "../Images/coffee_machine/drip.png" }
            ],
            mode: "occasional",
            defaults: {
                typeIndex: 0,
                quantity: 1,
                habits: []
            }
        },
        {
            id: "kettle",
            category: "Kitchen",
            title: "Electric Kettle",
            options: [
                { name: "Standard Kettle (1.7L)",    watts: 2200, src: "../Images/kettle/standard.png" },
                { name: "Rapid Boil",                watts: 3000, src: "../Images/kettle/rapid.png" },
                { name: "Travel / Compact (0.5L)",   watts: 1000, src: "../Images/kettle/compact.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "07:30", end: "07:33" },
                    { day: "summer-weekday", start: "19:30", end: "19:33" },
                    { day: "winter-weekday", start: "07:30", end: "07:33" },
                    { day: "winter-weekday", start: "19:30", end: "19:33" },
                    { day: "summer-saturday", start: "09:00", end: "09:03" },
                    { day: "summer-saturday", start: "16:00", end: "16:03" },
                    { day: "summer-sunday",   start: "09:00", end: "09:03" },
                    { day: "summer-sunday",   start: "16:00", end: "16:03" },
                    { day: "winter-saturday", start: "09:00", end: "09:03" },
                    { day: "winter-saturday", start: "16:00", end: "16:03" },
                    { day: "winter-sunday",   start: "09:00", end: "09:03" },
                    { day: "winter-sunday",   start: "16:00", end: "16:03" }
                ]
            }
        },
        {
            id: "dishwasher",
            category: "Kitchen",
            title: "Dishwasher",
            options: [
                { name: "Before 2010 Model", watts: 2200, src: "../Images/dishwasher/legacy.png" },
                { name: "Modern Eco Model",   watts: 1800, src: "../Images/dishwasher/modern.png" }
            ],
            mode: "occasional",
            defaults: {
                typeIndex: 1,
                quantity: 1,
                habits: []
            }
        },
        {
            id: "extractor_fan",
            category: "Kitchen",
            title: "Kitchen Extractor Fan",
            options: [
                { name: "Basic Under-Cabinet",      watts: 120, src: "../Images/extractor_fan/basic.png" },
                { name: "Modern Wall Chimney",      watts: 230, src: "../Images/extractor_fan/chimney.png" },
                { name: "Island / Ceiling Hood",    watts: 320, src: "../Images/extractor_fan/hood.png" },
                { name: "Pro Downdraft",            watts: 450, src: "../Images/extractor_fan/downdraft.png" }
            ],
            defaults: {
                typeIndex: 1,
                quantity: 1,
                habits: []
            }
        },
        {
            id: "air_fryer",
            category: "Kitchen",
            title: "Air Fryer",
            options: [
                { name: "Compact / Small (2-3L)",    watts: 1400, src: "../Images/air_fryer/compact.png" },
                { name: "Standard / Medium (3-4L)",  watts: 1700, src: "../Images/air_fryer/normal.png" },
                { name: "Large / XXL (6L+)",         watts: 2000, src: "../Images/air_fryer/large.png" },
                { name: "Dual Basket",               watts: 2400, src: "../Images/air_fryer/double.png" }
            ],
            defaults: {
                typeIndex: 1,
                quantity: 1,
                habits: [
                    { season: "year", frequency: 1, period: "week", dayType: "saturday", time: "13:00", duration: 30 }
                ],
                schedules: [
                    { day: "summer-saturday", start: "13:00", end: "13:30" },
                    { day: "summer-sunday",   start: "13:00", end: "13:30" },
                    { day: "winter-saturday", start: "13:00", end: "13:30" },
                    { day: "winter-sunday",   start: "13:00", end: "13:30" }
                ]
            }
        },
        {
            id: "kitchen_ac",
            category: "Kitchen",
            title: "Kitchen Air Conditioner",
            options: [
                { name: "Small Split (9000 BTU)",   watts: 800,  src: "../Images/ac/small.png" },
                { name: "Medium Split (12000 BTU)", watts: 1100, src: "../Images/ac/medium.png" },
                { name: "Large Unit (18000 BTU)",  watts: 1600, src: "../Images/ac/large.png" }
            ],
            mode: "occasional",
            defaults: {
                typeIndex: 1,
                quantity: 1,
                habits: [],
            }
        },
        {
            id: "mixer",
            category: "Kitchen",
            title: "Electric Mixer",
            options: [
                { name: "Basic Hand Mixer",         watts: 250, src: "../Images/mixer/basic.png" },
                { name: "Standard Stand Mixer",     watts: 325, src: "../Images/mixer/standard.png" },
                { name: "Pro / High-Performance",   watts: 600, src: "../Images/mixer/pro.png" },
                { name: "Heavy Duty / Commercial",  watts: 800, src: "../Images/mixer/heavy_duty.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1,
                habits: []
            }
        },

        // --- LIVING ROOM ---
        {
            id: "living_room_lighting",
            category: "Living Room",
            title: "Living Room Lighting",
            options: [
                { name: "Incandescent", watts: 60, src: "../Images/lights/incandescent_lightbulb.png" },
                { name: "Halogen",      watts: 42, src: "../Images/lights/halogen_lightbulb.png" },
                { name: "Fluorescent",  watts: 15, src: "../Images/lights/fluorescent_lightbulb.png" },
                { name: "LED",          watts: 9,  src: "../Images/lights/led_lightbulb.png" }
            ],
            defaults: {
                typeIndex: 3,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "07:20", end: "08:30" },
                    { day: "summer-weekday", start: "19:30", end: "23:00" },
                    { day: "summer-saturday", start: "08:00", end: "10:00" },
                    { day: "summer-saturday", start: "19:30", end: "23:30" },
                    { day: "summer-sunday",   start: "08:00", end: "10:00" },
                    { day: "summer-sunday",   start: "19:30", end: "23:30" },
                    { day: "winter-weekday", start: "07:20", end: "08:30" },
                    { day: "winter-weekday", start: "18:00", end: "23:00" },
                    { day: "winter-saturday", start: "08:00", end: "10:00" },
                    { day: "winter-saturday", start: "17:30", end: "23:30" },
                    { day: "winter-sunday",   start: "08:00", end: "10:00" },
                    { day: "winter-sunday",   start: "17:30", end: "23:30" }
                ]
            }
        },
        {
            id: "tv",
            category: "Living Room",
            title: "Television",
            options: [
                { name: "LCD / LED TV (20-32 inch)",   watts: 60,  src: "../Images/tv/lcdled2032.png" },
                { name: "LCD / LED TV (32-40 inch)",   watts: 60,  src: "../Images/tv/lcdled3240.png" },
                { name: "Large LED / QLED (55-65 inch)", watts: 120, src: "../Images/tv/ledqled5565.png" },
                { name: "OLED / High-End (65+ inch)",    watts: 180, src: "../Images/tv/qled65.png" },
                { name: "Old CRT / Plasma",              watts: 300, src: "../Images/tv/crtplasma.png" }
            ],
            defaults: {
                typeIndex: 1,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "19:00", end: "23:00" },
                    { day: "summer-saturday", start: "14:00", end: "23:00" },
                    { day: "summer-sunday",  start: "14:00", end: "23:00" },
                    { day: "winter-weekday", start: "18:00", end: "23:00" },
                    { day: "winter-saturday", start: "13:00", end: "23:00" },
                    { day: "winter-sunday",  start: "13:00", end: "23:00" }
                ]
            }
        },
        {
            id: "tv_box",
            category: "Living Room",
            title: "Television Box",
            options: [
                { name: "Standard TV Box", watts: 5,  src: "../Images/tvbox/tvbox.png" },
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "00:00", end: "23:59" },
                    { day: "summer-saturday", start: "00:00", end: "23:59" },
                    { day: "summer-sunday",  start: "00:00", end: "23:59" },
                    { day: "winter-weekday", start: "00:00", end: "23:59" },
                    { day: "winter-saturday", start: "00:00", end: "23:59" },
                    { day: "winter-sunday",  start: "00:00", end: "23:59" }
                ]
            }
        },
        {
            id: "sound_system",
            category: "Living Room",
            title: "Sound System / Home Cinema",
            options: [
                { name: "Soundbar (40W)",             watts: 40,  src: "../Images/soundsystem/soundbar.png" },
                { name: "Soundbar + Subwoofer (80W)", watts: 80,  src: "../Images/soundsystem/soundbar_and_subwoofer.png" },
                { name: "5.1 / 7.1 Receiver (150W)",  watts: 150, src: "../Images/soundsystem/receiver.png" },
                { name: "High-End / Audiophile (300W)", watts: 300, src: "../Images/soundsystem/high_end.png" }
            ],
            defaults: {
                typeIndex: 1,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "19:00", end: "23:00" },
                    { day: "winter-weekday", start: "18:00", end: "23:00" },
                    { day: "summer-saturday", start: "14:00", end: "23:00" },
                    { day: "summer-sunday",   start: "14:00", end: "23:00" },
                    { day: "winter-saturday", start: "13:00", end: "23:00" },
                    { day: "winter-sunday",   start: "13:00", end: "23:00" }
                ]
            }
        },
        {
            id: "dvd_player",
            category: "Living Room",
            title: "DVD / Blu-Ray Player",
            options: [
                { name: "Standard DVD Player (15W)",   watts: 15, src: "../Images/dvdvideoplayer/dvd.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1
            }
        },
        {
            id: "wifi_router",
            category: "Living Room",
            title: "WiFi Router / Modem",
            options: [
                { name: "Standard ISP Router (MEO, NOS, ETC.)",   watts: 12, src: "../Images/wifi/wifi.png" },
                { name: "High-Performance / Mesh",                watts: 25, src: "../Images/wifi/wifi.png" },
                { name: "Gaming / Enterprise",                    watts: 40, src: "../Images/wifi/wifi.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "00:00", end: "23:59" },
                    { day: "summer-saturday", start: "00:00", end: "23:59" },
                    { day: "summer-sunday",   start: "00:00", end: "23:59" },
                    { day: "winter-weekday", start: "00:00", end: "23:59" },
                    { day: "winter-saturday", start: "00:00", end: "23:59" },
                    { day: "winter-sunday",   start: "00:00", end: "23:59" }
                ]
            }
        },
        {
            id: "console",
            category: "Living Room",
            title: "Gaming Console",
            options: [
                { name: "Retro / Mini Console / Handheld",      watts: 15,  src: "../Images/console/handheld.png" },
                { name: "Slim / lower end console",             watts: 100, src: "../Images/console/lower_power.png" },
                { name: "High-Performance",                     watts: 200, src: "../Images/console/high_power.png" }
            ],
            defaults: {
                typeIndex: 2,
                quantity: 1,
                habits: []
            }
        },
        {
            id: "living_room_ac",
            category: "Living Room",
            title: "Living Room Air Conditioner",
            options: [
                { name: "Small Split (9000 BTU)",   watts: 800,  src: "../Images/ac/small.png" },
                { name: "Medium Split (12000 BTU)", watts: 1100, src: "../Images/ac/medium.png" },
                { name: "Large Unit (18000 BTU)",  watts: 1600, src: "../Images/ac/large.png" }
            ],
            mode: "occasional",
            defaults: {
                typeIndex: 1,
                quantity: 1,
                habits: [],
            }
        },
        {
            id: "electric_heater",
            category: "Living Room",
            title: "Living Room Heater",
            options: [
                { name: "Oil Radiator",       watts: 2000, src: "../Images/electric_heater/oil_radiator.png" },
                { name: "Convector Heater",   watts: 1500, src: "../Images/electric_heater/convector.png" },
                { name: "Fan Heater",         watts: 2000, src: "../Images/electric_heater/fan.png" },
                { name: "Halogen Infrared ", watts: 1200, src: "../Images/electric_heater/halogen_infrared.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1,
                habits: [
                    { season: "winter", frequency: 5, period: "week", dayType: "weekday", time: "19:00", duration: 120 },
                    { season: "winter", frequency: 1, period: "week", dayType: "saturday", time: "18:00", duration: 180 },
                    { season: "winter", frequency: 1, period: "week", dayType: "sunday",   time: "14:00", duration: 240 }
                ],
                schedules: [
                    { day: "winter-weekday", start: "19:00", end: "21:00" },
                    { day: "winter-saturday", start: "18:00", end: "21:00" },
                    { day: "winter-sunday",   start: "14:00", end: "18:00" }
                ]
            }
        },
        {
            id: "dehumidifier",
            category: "Living Room",
            title: "Dehumidifier",
            options: [
                { name: "Small 10-12L",      watts: 190, src: "../Images/dehumidifier/compact.png" },
                { name: "Standard 16-20L",   watts: 320, src: "../Images/dehumidifier/standard.png" },
                { name: "Large 25L", watts: 650, src: "../Images/dehumidifier/large.png" }
            ],
            defaults: {
                typeIndex: 1,
                quantity: 1,
            }
        },

        // --- BEDROOM ---
        {
            id: "bedroom_lighting",
            category: "Bedroom",
            title: "Bedroom Lighting",
            options: [
                { name: "Incandescent", watts: 60, src: "../Images/lights/incandescent_lightbulb.png" },
                { name: "Halogen",      watts: 42, src: "../Images/lights/halogen_lightbulb.png" },
                { name: "Fluorescent",  watts: 15, src: "../Images/lights/fluorescent_lightbulb.png" },
                { name: "LED",          watts: 9,  src: "../Images/lights/led_lightbulb.png" }
            ],
            defaults: {
                typeIndex: 3,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "07:00", end: "07:15" },
                    { day: "summer-weekday", start: "22:30", end: "23:00" },
                    { day: "summer-saturday", start: "23:00", end: "23:30" },
                    { day: "summer-sunday",   start: "23:00", end: "23:30" },
                    { day: "winter-weekday", start: "07:00", end: "07:15" },
                    { day: "winter-weekday", start: "22:30", end: "23:00" },
                    { day: "winter-saturday", start: "23:00", end: "23:30" },
                    { day: "winter-sunday",   start: "23:00", end: "23:30" }
                ]
            }
        },
        {
            id: "phone_charger",
            category: "Bedroom",
            title: "Phone Charging",
            options: [
                { name: "Small / Older Phone (5W Charger)",  watts: 5,  src: "../Images/phonecharger/phonecharger.png" },
                { name: "Mid-Range Phone (18W Charger)",     watts: 18, src: "../Images/phonecharger/phonecharger.png" },
                { name: "High-End / Flagship (30W Charger)", watts: 30, src: "../Images/phonecharger/phonecharger.png" }
            ],
            mode: "occasional",
            defaults: {
                typeIndex: 1,
                quantity: 1,
                habits: [
                    { season: "year", frequency: 7, period: "week", dayType: "weekday", time: "23:00", duration: 90 },
                    { season: "year", frequency: 1, period: "week", dayType: "saturday", time: "23:00", duration: 90 },
                    { season: "year", frequency: 1, period: "week", dayType: "sunday",   time: "23:00", duration: 90 }
                ]
            }
        },
        {
            id: "bedroom_ac",
            category: "Bedroom",
            title: "Bedroom Air Conditioner",
            options: [
                { name: "Small Split (9000 BTU)",   watts: 800,  src: "../Images/ac/small.png" },
                { name: "Medium Split (12000 BTU)", watts: 1100, src: "../Images/ac/medium.png" },
                { name: "Large Unit (18000 BTU)",  watts: 1600, src: "../Images/ac/large.png" }
            ],
            mode: "occasional",
            defaults: {
                typeIndex: 0,
                quantity: 1,
                habits: [],
            }
        },

        // --- LAUNDRY ---
        {
            id: "laundry_lighting",
            category: "Laundry",
            title: "Laundry Room Lighting",
            options: [
                { name: "Incandescent", watts: 60, src: "../Images/lights/incandescent_lightbulb.png" },
                { name: "Halogen",      watts: 42, src: "../Images/lights/halogen_lightbulb.png" },
                { name: "Fluorescent",  watts: 15, src: "../Images/lights/fluorescent_lightbulb.png" },
                { name: "LED",          watts: 9,  src: "../Images/lights/led_lightbulb.png" }
            ],
            defaults: {
                typeIndex: 3,
                quantity: 1,
            }
        },
        {
            id: "washing_machine",
            category: "Laundry",
            title: "Washing Machine",
            options: [
                { name: "Slim / Small Capacity (4-5kg)", watts: 1800, src: "../Images/wm/slim.png" },
                { name: "Compact (6kg)",                 watts: 2000, src: "../Images/wm/compact.png" },
                { name: "Standard (8kg)",                watts: 2300, src: "../Images/wm/standard.png" },
                { name: "Large / Family (10kg+)",        watts: 2600, src: "../Images/wm/large.png" },
                { name: "Top Loader (5-7kg)",            watts: 2100, src: "../Images/wm/top_loader.png" }
            ],
            mode: "occasional",
            defaults: {
                typeIndex: 2,
                quantity: 1,
                habits: [
                    { season: "year", frequency: 1, period: "week", dayType: "saturday", time: "10:00", duration: 180, program: "cotton_60" },
                    { season: "year", frequency: 1, period: "week", dayType: "saturday", time: "15:00", duration: 180, program: "cotton_60" }
                ]
            }
        },
        {
            id: "clothes_dryer",
            category: "Laundry",
            title: "Clothes Dryer",
            options: [
                { name: "Vented Dryer (C Class)",       watts: 2500, src: "../Images/clothes_drier/standard.png" },
                { name: "Condenser Dryer (B Class)",    watts: 2300, src: "../Images/clothes_drier/condenser.png" },
                { name: "Heat Pump Dryer (A++ Class)",  watts: 900,  src: "../Images/clothes_drier/with_hp.png" }
            ],
            mode: "occasional",
            defaults: {
                typeIndex: 1,
                quantity: 1,
                habits: [
                    { season: "winter", frequency: 1, period: "week", dayType: "saturday", time: "14:00", duration: 90, program: "cotton_cupboard" }
                ],
                schedules: [
                    { day: "summer-saturday", start: "14:00", end: "15:30" },
                    { day: "winter-saturday", start: "14:00", end: "15:30" }
                ]
            }
        },
        {
            id: "iron",
            category: "Laundry",
            title: "Steam Iron / Station",
            options: [
                { name: "Travel Iron",          watts: 800,  src: "../Images/iron/travel.png" },
                { name: "Standard Steam Iron",  watts: 2000, src: "../Images/iron/standard.png" },
                { name: "Steam Generator Station", watts: 2400, src: "../Images/iron/with_station.png" }
            ],
            defaults: {
                typeIndex: 1,
                quantity: 1,
                habits: [
                    { season: "year", frequency: 1, period: "week", dayType: "sunday", time: "15:00", duration: 60 }
                ],
                schedules: [
                    { day: "summer-sunday",   start: "15:00", end: "16:00" },
                    { day: "winter-sunday",   start: "15:00", end: "16:00" }
                ]
            }
        },
        {
            id: "vacuum",
            category: "Laundry",
            title: "Vacuum Cleaner",
            options: [
                { name: "Standard Eco Cylinder",   watts: 800,  src: "../Images/vacuum/modern.png" },
                { name: "Old High-Power Model",    watts: 2200, src: "../Images/vacuum/old.png" },
                { name: "Cordless Stick",          watts: 30,   src: "../Images/vacuum/stick.png" },
                { name: "Robot Vacuum",            watts: 40,   src: "../Images/vacuum/cleaner_robot.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1,
                habits: [
                    { season: "year", frequency: 1, period: "week", dayType: "saturday", time: "10:30", duration: 45 }
                ],
                schedules: [
                    { day: "summer-saturday", start: "10:30", end: "11:15" },
                    { day: "winter-saturday", start: "10:30", end: "11:15" }
                ]
            }
        },

        // --- BATHROOM ---
        {
            id: "bathroom_lighting",
            category: "Bathroom",
            title: "Bathroom Lighting",
            options: [
                { name: "Incandescent", watts: 60, src: "../Images/lights/incandescent_lightbulb.png" },
                { name: "Halogen",      watts: 42, src: "../Images/lights/halogen_lightbulb.png" },
                { name: "Fluorescent",  watts: 15, src: "../Images/lights/fluorescent_lightbulb.png" },
                { name: "LED",          watts: 9,  src: "../Images/lights/led_lightbulb.png" }
            ],
            defaults: {
                typeIndex: 3,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "07:30", end: "07:50" },
                    { day: "summer-weekday", start: "20:30", end: "21:00" },
                    { day: "summer-saturday", start: "08:00", end: "08:30" },
                    { day: "summer-saturday", start: "20:30", end: "21:00" },
                    { day: "summer-sunday",   start: "08:00", end: "08:30" },
                    { day: "summer-sunday",   start: "20:30", end: "21:00" },
                    { day: "winter-weekday", start: "07:30", end: "08:50" },
                    { day: "winter-weekday", start: "20:30", end: "21:00" },
                    { day: "winter-saturday", start: "08:00", end: "08:30" },
                    { day: "winter-saturday", start: "20:30", end: "21:00" },
                    { day: "winter-sunday",   start: "08:00", end: "08:30" },
                    { day: "winter-sunday",   start: "20:30", end: "21:00" }
                ]
            }
        },
        {
            id: "towel_warmer",
            category: "Bathroom",
            title: "Bathroom Towel Warmer",
            options: [
                { name: "Standard Rail",       watts: 100, src: "../Images/towl_warmer/standard.png" },
                { name: "Large Rail",          watts: 300, src: "../Images/towl_warmer/large.png" },
                { name: "Electric Radiator",   watts: 700, src: "../Images/towl_warmer/84_room_warmer.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1,
                habits: [
                    { season: "winter", frequency: 7, period: "week", dayType: "weekday", time: "07:00", duration: 120 },
                    { season: "winter", frequency: 1, period: "week", dayType: "saturday", time: "09:00", duration: 120 },
                    { season: "winter", frequency: 1, period: "week", dayType: "sunday",   time: "09:00", duration: 120 }
                ],
                schedules: [
                    { day: "winter-weekday", start: "07:00", end: "09:00" },
                    { day: "winter-saturday", start: "09:00", end: "11:00" },
                    { day: "winter-sunday",   start: "09:00", end: "11:00" }
                ]
            }
        },
        {
            id: "hair_dryer",
            category: "Bathroom",
            title: "Hair Dryer",
            options: [
                { name: "Travel / Compact",   watts: 1200, src: "../Images/hairdrier/compact.png" },
                { name: "Standard",           watts: 1800, src: "../Images/hairdrier/standard.png" },
                { name: "Pro / High-Speed",   watts: 2200, src: "../Images/hairdrier/high_tech.png" }
            ],
            defaults: {
                typeIndex: 1,
                quantity: 1,
                habits: [
                    { season: "year", frequency: 5, period: "week", dayType: "weekday", time: "07:45", duration: 10 },
                    { season: "year", frequency: 1, period: "week", dayType: "saturday", time: "19:00", duration: 10 }
                ],
                schedules: [
                    { day: "summer-weekday", start: "07:45", end: "07:55" },
                    { day: "summer-saturday", start: "19:00", end: "19:10" },
                    { day: "winter-weekday", start: "07:45", end: "07:55" },
                    { day: "winter-saturday", start: "19:00", end: "19:10" },
                ]
            }
        },
        {
            id: "water_heater",
            category: "Bathroom",
            title: "Electric Water Heater",
            options: WATER_HEATER_MODELS,
            mode: "occasional",
            defaults: {
                typeIndex: 1,
                quantity: 1,
                habits: [
                    { season: "year", frequency: 5, period: "week", dayType: "weekday", time: "07:30", duration: 10 },
                    { season: "year", frequency: 1, period: "week", dayType: "saturday", time: "09:00", duration: 10 },
                    { season: "year", frequency: 1, period: "week", dayType: "sunday",   time: "09:00", duration: 10 }
                ]
            }
        },
        {
            id: "heat_pump",
            category: "Bathroom",
            title: "Heat Pump Water Heater",
            options: HEAT_PUMP_MODELS,
            mode: "occasional",
            defaults: {
                typeIndex: 1,
                quantity: 1,
                habits: [
                    { season: "year", frequency: 5, period: "week", dayType: "weekday", time: "07:30", duration: 10 },
                    { season: "year", frequency: 1, period: "week", dayType: "saturday", time: "09:00", duration: 10 },
                    { season: "year", frequency: 1, period: "week", dayType: "sunday",   time: "09:00", duration: 10 }
                ]
            }
        },

        // --- OFFICE ---
        {
            id: "office_lighting",
            category: "Office",
            title: "Office Lighting",
            options: [
                { name: "Incandescent", watts: 60, src: "../Images/lights/incandescent_lightbulb.png" },
                { name: "Halogen",      watts: 42, src: "../Images/lights/halogen_lightbulb.png" },
                { name: "Fluorescent",  watts: 15, src: "../Images/lights/fluorescent_lightbulb.png" },
                { name: "LED",          watts: 9,  src: "../Images/lights/led_lightbulb.png" }
            ],
            defaults: {
                typeIndex: 3,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "19:00", end: "23:00" },
                    { day: "summer-saturday", start: "14:00", end: "18:00" },
                    { day: "summer-sunday",   start: "14:00", end: "18:00" },
                    { day: "winter-weekday", start: "19:00", end: "23:00" },
                    { day: "winter-saturday", start: "14:00", end: "18:00" },
                    { day: "winter-sunday",   start: "14:00", end: "18:00" }
                ]
            }
        },
        {
            id: "laptop",
            category: "Office",
            title: "Laptop Computer",
            options: [
                { name: "Ultrabook / Tablet",   watts: 30,  src: "../Images/laptop/laptop.png" },
                { name: "Standard Office",      watts: 65,  src: "../Images/laptop/laptop.png" },
                { name: "Performance / Gaming", watts: 150, src: "../Images/laptop/laptop.png" },
                { name: "High-End Gaming",     watts: 240, src: "../Images/laptop/laptop.png" }
            ],
            defaults: {
                typeIndex: 1,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "19:00", end: "23:00" },
                    { day: "summer-saturday", start: "14:00", end: "18:00" },
                    { day: "summer-sunday",   start: "14:00", end: "18:00" },
                    { day: "winter-weekday", start: "19:00", end: "23:00" },
                    { day: "winter-saturday", start: "14:00", end: "18:00" },
                    { day: "winter-sunday",   start: "14:00", end: "18:00" }
                ]
            }
        },
        {
            id: "desktop",
            category: "Office",
            title: "Desktop Computer (including Monitor)",
            options: [
                { name: "Standard Office Tower",    watts: 150, src: "../Images/desktop/desktop.png" },
                { name: "Mid-Range Gaming PC",      watts: 350, src: "../Images/desktop/desktop.png" },
                { name: "High-End Gaming PC",       watts: 600, src: "../Images/desktop/desktop.png" }
            ],
            defaults: {
                typeIndex: 1,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "19:00", end: "23:00" },
                    { day: "winter-weekday", start: "19:00", end: "23:00" },
                    { day: "summer-saturday", start: "14:00", end: "18:00" },
                    { day: "summer-sunday",   start: "14:00", end: "18:00" },
                    { day: "winter-saturday", start: "14:00", end: "18:00" },
                    { day: "winter-sunday",   start: "14:00", end: "18:00" }
                ]
            }
        },
        {
            id: "printer",
            category: "Office",
            title: "Printer",
            options: [
                { name: "Inkjet (Home/Student)",   watts: 30,  src: "../Images/printer/printer.png" },
                { name: "Laser (Home Office)",    watts: 400, src: "../Images/printer/printer.png" },
                { name: "Office Multi-Function",  watts: 600, src: "../Images/printer/printer.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1
            }
        },
        {
            id: "scanner",
            category: "Office",
            title: "Scanner",
            options: [
                { name: "Flatbed USB",      watts: 15, src: "../Images/scanner/scanner.png" },
                { name: "Photo / High-Res", watts: 25, src: "../Images/scanner/scanner.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1
            }
        },

        // --- GARAGE/OUTSIDE ---
        {
            id: "garage_door",
            category: "Garage/outside",
            title: "Automatic Garage Door",
            options: [
                { name: "Standard 1/2 HP Motor (400W)",   watts: 400, src: "../Images/garage_door/garage_door.png" },
                { name: "Powerful 3/4 HP Motor (600W)",   watts: 600, src: "../Images/garage_door/garage_door.png" },
                { name: "Heavy Duty 1 HP Motor (800W)",    watts: 800, src: "../Images/garage_door/garage_door.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1,
                schedules: [
                    { day: "summer-weekday", start: "08:30", end: "08:32" },
                    { day: "summer-weekday", start: "18:30", end: "18:32" },
                    { day: "winter-weekday", start: "08:00", end: "08:02" },
                    { day: "winter-weekday", start: "18:30", end: "18:32" },

                    { day: "summer-saturday", start: "10:00", end: "10:02" },
                    { day: "summer-saturday", start: "14:00", end: "14:02" },
                    { day: "summer-sunday",   start: "11:00", end: "11:02" },
                    { day: "summer-sunday",   start: "16:00", end: "16:02" },

                    { day: "winter-saturday", start: "10:00", end: "10:02" },
                    { day: "winter-saturday", start: "14:00", end: "14:02" },
                    { day: "winter-sunday",   start: "11:00", end: "11:02" },
                    { day: "winter-sunday",   start: "16:00", end: "16:02" }
                ]
            }
        },
        {
            id: "grass_mower",
            category: "Garage/outside",
            title: "Lawn Mower",
            options: [
                { name: "Corded Electric",    watts: 1500, src: "../Images/grassmower/corded.png" },
                { name: "Battery Push",       watts: 100,  src: "../Images/grassmower/battery.png" },
                { name: "Electric Ride-on",   watts: 500, src: "../Images/grassmower/ride.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1,
                habits: [
                    { season: "summer", frequency: 2, period: "month", dayType: "saturday", time: "10:00", duration: 60 }
                ],
                schedules: [
                    { day: "summer-saturday", start: "10:00", end: "11:00" },
                    { day: "winter-saturday", start: "10:00", end: "11:00" }
                ]
            }
        },
        {
            id: "leaf_blower",
            category: "Garage/outside",
            title: "Leaf Blower",
            options: [
                { name: "Corded Handheld",    watts: 2500, src: "../Images/blower/corded.png" },
                { name: "Battery Handheld",   watts: 80, src: "../Images/blower/handheld.png" },
                { name: "Pro Backpack",       watts: 250,    src: "../Images/blower/backpack.png" }
            ],
            defaults: {
                typeIndex: 0,
                quantity: 1,
                habits: [
                    { season: "winter", frequency: 3, period: "month", dayType: "sunday", time: "14:00", duration: 45 }
                ],
                schedules: [
                    { day: "summer-sunday",   start: "14:00", end: "14:45" },
                    { day: "winter-sunday",   start: "14:00", end: "14:45" }
                ]
            }
        },
        {
            id: "ev_charger",
            category: "Garage/outside",
            title: "Electric Vehicle Charger",
            options: [
                { name: "Domestic Socket (2.3 kW)",   watts: 2300,  src: "../Images/charging_station/small.png" },
                { name: "Small Wallbox (3.7 kW)",     watts: 3700,  src: "../Images/charging_station/3.7kw.png" },
                { name: "Standard Wallbox (7.4 kW)",  watts: 7400,  src: "../Images/charging_station/7,4kw.png" },
                { name: "3-Phase Wallbox (11 kW)",    watts: 11000, src: "../Images/charging_station/11kw.png" }
            ],
            mode: "occasional",
            defaults: {
                typeIndex: 2,
                quantity: 1,
                habits: [
                    { season: "year", frequency: 3, period: "week", dayType: "weekday", time: "19:00", duration: 0, program: "med_20" }
                ]
            }
        }
    ];

    // ======================================================
    // 2. LOAD & FILTER QUESTIONS
    // ======================================================

    const savedConfigJSON = localStorage.getItem("simulationConfig");

    if (!savedConfigJSON) {
        window.location.href = "selectAppliances.html";
        return;
    }

    const userConfig = JSON.parse(savedConfigJSON);

    const QUESTIONS = ALL_QUESTIONS_DB.filter(q => {
        return userConfig.some(item => item.id === q.id);
    });

    QUESTIONS.forEach(q => {
        const configItem = userConfig.find(item => item.id === q.id);
        if (configItem) {
            if(q.mode) { /* keep DB default */ }
            else { q.mode = configItem.mode; }
        }
    });

    if (QUESTIONS.length === 0) {
        alert("No appliances selected for simulation.");
        window.location.href = "selectAppliances.html";
        return;
    }

    // ======================================================
    // 3. STATE VARIABLES
    // ======================================================
    let currentQuestionIndex = 0;
    let currentApplianceId = null;
    let currentOptions = [];
    let currentOptionIndex = 3;
    let currentHabits = [];

    // ======================================================
    // 4. DOM ELEMENTS
    // ======================================================
    const questionTitle = document.getElementById("question-title");
    const typeSelect = document.getElementById("appliance-type-select");
    const powerInput = document.getElementById("appliance-power-input");
    const quantityInput = document.getElementById("appliance-quantity-input");

    const carouselImage = document.getElementById("carousel-image");
    const carouselLabel = document.getElementById("carousel-label");
    const prevSlideBtn = document.getElementById("prev-slide-btn");
    const nextSlideBtn = document.getElementById("next-slide-btn");

    const qtyMinusBtn = document.getElementById("qty-minus");
    const qtyPlusBtn = document.getElementById("qty-plus");
    const tabButtons = document.querySelectorAll(".tab-btn");
    const addTimeButtons = document.querySelectorAll(".add-btn");
    const copyButtons = document.querySelectorAll(".copy-btn");
    const copySeasonButtons = document.querySelectorAll(".copy-season-btn");
    const switchSeasonButtons = document.querySelectorAll(".switch-season-btn");

    const regularContainer = document.getElementById("regular-mode-container");
    const occasionalContainer = document.getElementById("occasional-mode-container");

    const habitSeason = document.getElementById("habit-season");
    const habitFreq = document.getElementById("habit-freq");
    const habitPeriod = document.getElementById("habit-period");
    const habitDay = document.getElementById("habit-day");
    const habitTime = document.getElementById("habit-time");
    const habitDuration = document.getElementById("habit-duration");
    const btnAddHabit = document.getElementById("add-habit-btn");
    const habitsListContainer = document.getElementById("habits-list-container");

    const durationGroup = document.getElementById("duration-input-group");
    const dishGroup     = document.getElementById("dishwasher-input-group");
    const dishSelect    = document.getElementById("habit-program-dish");
    const acGroup       = document.getElementById("ac-input-group");
    const acSelect      = document.getElementById("habit-program-ac");
    const heaterGroup   = document.getElementById("heater-input-group");

    const nextQuestionBtns = [
        document.getElementById("top-next-btn"),
        document.getElementById("bottom-next-btn"),
        document.getElementById("bottom-next-btn-2"),
        document.getElementById("bottom-next-btn-occ")
    ];

    const prevQuestionBtns = [
        document.getElementById("top-prev-btn"),
        document.getElementById("bottom-prev-btn"),
        document.getElementById("bottom-prev-btn-2"),
        document.getElementById("bottom-prev-btn-occ")
    ];

    const sections = {
        'summer-weekday': 'chart-summer-weekday',
        'summer-saturday': 'chart-summer-saturday',
        'summer-sunday': 'chart-summer-sunday',
        'winter-weekday': 'chart-winter-weekday',
        'winter-saturday': 'chart-winter-saturday',
        'winter-sunday': 'chart-winter-sunday'
    };

    const chartInstances = {};

    // ======================================================
    // 5. CHART INITIALIZATION
    // ======================================================
    function minutesToTime(totalMinutes) {
        const h = Math.floor(totalMinutes / 60);
        const m = totalMinutes % 60;
        const hS = h < 10 ? "0" + h : h;
        const mS = m < 10 ? "0" + m : m;
        return `${hS}:${mS}`;
    }

    function initChart(canvasId) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return null;

        const ctx = canvas.getContext('2d');
        return new Chart(ctx, {
            type: 'line',
            data: {
                labels: Array.from({length: 1440}, (_, i) => i),
                datasets: [{
                    label: 'Watts',
                    data: new Array(1440).fill(0),
                    borderColor: '#ffd700',
                    backgroundColor: 'rgba(255, 215, 0, 0.2)',
                    borderWidth: 2,
                    tension: 0.1,
                    fill: true,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: false,
                interaction: { mode: 'index', intersect: false },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Watts', color: '#ccc', font: { size: 12, weight: 'bold', family: "'Baloo 2', cursive" } },
                        grid: { color: 'rgba(255,255,255,0.1)' },
                        ticks: { color: '#aaa' }
                    },
                    x: {
                        type: 'linear', min: 0, max: 1440,
                        title: { display: true, text: 'Time of Day', color: '#ccc', font: { size: 12, weight: 'bold', family: "'Baloo 2', cursive" } },
                        grid: { display: false },
                        ticks: {
                            color: '#aaa',
                            stepSize: 60,
                            autoSkip: false,
                            maxRotation: 90,
                            callback: val => minutesToTime(val)
                        }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: true,
                        displayColors: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#ffd700',
                        bodyFont: { size: 14 },
                        callbacks: {
                            title: ctx => "Time: " + minutesToTime(ctx[0].parsed.x),
                            label: ctx => "Consumption: " + ctx.raw + " Watts"
                        }
                    }
                }
            }
        });
    }

    for (const [key, canvasId] of Object.entries(sections)) {
        chartInstances[key] = initChart(canvasId);
    }

    // ======================================================
    // 6. CALCULATION & UPDATE LOGIC (REGULAR MODE)
    // ======================================================
    function getMinutes(timeStr) {
        if (!timeStr) return 0;
        const [h, m] = timeStr.split(":").map(Number);
        return h * 60 + m;
    }

    function addToProfile(profileArr, start, end, watts) {
        for (let i = start; i < end; i++) {
            if(i >= 0 && i < 1440) profileArr[i] += watts;
        }
    }

    function updateAllGraphs() {
        const profiles = {};
        const overflowFlags = {};

        for(const k of Object.keys(sections)) {
            profiles[k] = new Array(1440).fill(0);
            overflowFlags[k] = false;
        }

        const watts = parseInt(powerInput.value) || 0;
        const qty = parseInt(quantityInput.value) || 1;
        const totalLoad = watts * qty;

        const mode = QUESTIONS[currentQuestionIndex].mode;

        if (mode === 'regular') {
            for (const sectionKey of Object.keys(sections)) {
                const containerId = `slots-${sectionKey}`;
                const container = document.getElementById(containerId);
                if (!container) continue;

                const rows = container.querySelectorAll(".time-slot-row");
                rows.forEach(row => {
                    const s = row.querySelector(".slot-start").value;
                    const e = row.querySelector(".slot-end").value;
                    if (s && e) {
                        let startM = getMinutes(s);
                        let endM = getMinutes(e);

                        // --- START OF NEW RAMP UP LOGIC FOR REGULAR MODE ---
                        let duration = (endM > startM) ? (endM - startM) : (1440 - startM + endM);
                        let rampDur = 0;
                        let maintDur = duration;
                        let rampLoad = totalLoad;
                        let maintLoad = totalLoad;

                        const thermo = THERMOSTAT_CONFIG[currentApplianceId];
                        if (thermo) {
                            rampDur = Math.min(duration, thermo.rampMinutes);
                            maintDur = duration - rampDur;
                            maintLoad = totalLoad * thermo.maintRatio;
                        }

                        // Apply Ramp Up Phase
                        if (rampDur > 0) {
                            let rEnd = startM + rampDur;
                            if (rEnd <= 1440) {
                                addToProfile(profiles[sectionKey], startM, rEnd, rampLoad);
                            } else {
                                // Ramp crosses midnight
                                addToProfile(profiles[sectionKey], startM, 1440, rampLoad);
                                if (NEXT_DAY_MAP[sectionKey]) {
                                    const nextKey = NEXT_DAY_MAP[sectionKey];
                                    const weight = OVERFLOW_WEIGHTS[sectionKey] || 1.0;
                                    addToProfile(profiles[nextKey], 0, rEnd - 1440, rampLoad * weight);
                                }
                            }
                        }

                        // Apply Maintenance Phase
                        if (maintDur > 0) {
                            let mStart = (startM + rampDur);
                            // mStart is minutes from the start of the day if < 1440
                            // But if ramp pushed past midnight, mStart > 1440.
                            // The duration is `maintDur`.
                            // We need to plot this duration starting from `mStart`.

                            // Let's normalize start/end relative to "today" and "tomorrow"
                            // Effectively, we add `maintLoad` from `mStart` to `mStart + maintDur`
                            // handling the modulo 1440 logic.

                            let mEnd = mStart + maintDur;

                            // Part in "Today" (0 to 1440)
                            if (mStart < 1440) {
                                let endToday = Math.min(mEnd, 1440);
                                addToProfile(profiles[sectionKey], mStart, endToday, maintLoad);
                            }

                            // Part in "Tomorrow" (Overflow)
                            if (mEnd > 1440) {
                                if (NEXT_DAY_MAP[sectionKey]) {
                                    const nextKey = NEXT_DAY_MAP[sectionKey];
                                    const weight = OVERFLOW_WEIGHTS[sectionKey] || 1.0;

                                    let startNext = Math.max(0, mStart - 1440);
                                    let endNext = mEnd - 1440;
                                    addToProfile(profiles[nextKey], startNext, endNext, maintLoad * weight);
                                    overflowFlags[nextKey] = true;
                                }
                            }
                        }
                        // --- END OF NEW RAMP UP LOGIC ---

                    }
                });
            }
        } else {
            // OCCASIONAL MODE PREVIEW
            const isThermostat = THERMOSTAT_CONFIG[currentApplianceId];

            currentHabits.forEach(habit => {
                let season = habit.season;
                let dayType = habit.dayType;
                let startM = getMinutes(habit.time);

                let duration = habit.duration;
                // If it's a cycle machine with a program, use that duration
                if (habit.program) {
                    if (currentApplianceId === 'dishwasher') duration = getDishwasherDuration(habit.program, currentOptionIndex);
                    if (currentApplianceId === 'washing_machine') duration = getWashingMachineDuration(habit.program);
                    if (currentApplianceId === 'clothes_dryer') duration = getClothesDryerDuration(habit.program, currentOptionIndex);
                }

                // Determine watts for the preview graph
                // We want to show the "Spike + Drop" for thermostat appliances

                for (const sectionKey of Object.keys(sections)) {
                    const [secSeason, secDay] = sectionKey.split('-');

                    const seasonMatch = (season === 'year' || season === secSeason);
                    const dayMatch = (dayType === secDay);

                    if (seasonMatch && dayMatch) {
                        let endM = startM + duration;

                        if (isThermostat) {
                            // Step logic: Full power for ramp, then reduced
                            const rampMins = isThermostat.rampMinutes;
                            const maintPower = totalLoad * isThermostat.maintRatio;

                            for(let m=0; m<duration; m++) {
                                let t = startM + m;
                                let w = (m < rampMins) ? totalLoad : maintPower;

                                if(t < 1440) {
                                    profiles[sectionKey][t] += w;
                                } else {
                                    // Overflow to next day logic?
                                    if (NEXT_DAY_MAP[sectionKey]) {
                                        const nextKey = NEXT_DAY_MAP[sectionKey];
                                        let nextT = t - 1440;
                                        if(nextT >= 0 && nextT < 1440) {
                                            profiles[nextKey][nextT] += w;
                                            overflowFlags[nextKey] = true;
                                        }
                                    }
                                }
                            }
                        } else {
                            // Standard flat load
                            if (endM <= 1440) {
                                addToProfile(profiles[sectionKey], startM, endM, totalLoad);
                            } else {
                                addToProfile(profiles[sectionKey], startM, 1440, totalLoad);
                                if (NEXT_DAY_MAP[sectionKey]) {
                                    const nextKey = NEXT_DAY_MAP[sectionKey];
                                    addToProfile(profiles[nextKey], 0, endM - 1440, totalLoad);
                                    overflowFlags[nextKey] = true;
                                }
                            }
                        }
                    }
                }
            });
        }

        for (const [key, data] of Object.entries(profiles)) {
            if(chartInstances[key]) {
                chartInstances[key].data.datasets[0].data = data;
                chartInstances[key].update();

                const tooltipEl = document.getElementById(`tooltip-${key}`);
                if(tooltipEl) {
                    if (overflowFlags[key]) {
                        tooltipEl.classList.remove('hidden');
                    } else {
                        tooltipEl.classList.add('hidden');
                    }
                }
            }
        }

        if(currentApplianceId) saveState();
    }

    // ======================================================
    // 7. STATE MANAGEMENT
    // ======================================================
    function saveState() {
        if(!currentApplianceId) return;

        const currentMode = QUESTIONS[currentQuestionIndex].mode;
        const storageKey = "sim_" + currentApplianceId;

        let previousState = {};
        try {
            const stored = localStorage.getItem(storageKey);
            if (stored) previousState = JSON.parse(stored);
        } catch(e) { }

        let state = {
            applianceId: currentApplianceId,
            typeIndex: currentOptionIndex,
            power: powerInput.value,
            quantity: quantityInput.value,
            mode: currentMode,
            schedules: previousState.schedules || {},
            habits: currentHabits
        };

        if (currentMode === 'regular') {
            const scheduleData = {};
            for (const key of Object.keys(sections)) {
                const container = document.getElementById(`slots-${key}`);
                const rows = container.querySelectorAll(".time-slot-row");
                const timeSlots = [];
                rows.forEach(row => {
                    timeSlots.push({
                        start: row.querySelector(".slot-start").value,
                        end: row.querySelector(".slot-end").value
                    });
                });
                scheduleData[key] = timeSlots;
            }
            state.schedules = scheduleData;
        } else {
            state.habits = currentHabits;
        }

        localStorage.setItem(storageKey, JSON.stringify(state));
    }

    function loadState() {
        for (const key of Object.keys(sections)) {
            document.getElementById(`slots-${key}`).innerHTML = "";
        }
        currentHabits = [];
        renderHabitsList();

        const savedJson = localStorage.getItem("sim_" + currentApplianceId);

        if (!savedJson) {
            loadDefaults();
            return;
        }

        const state = JSON.parse(savedJson);

        if (state.typeIndex !== undefined) updateCarousel(state.typeIndex);
        if (state.power) powerInput.value = state.power;
        if (state.quantity) quantityInput.value = state.quantity;

        const mode = QUESTIONS[currentQuestionIndex].mode;

        if (mode === 'regular') {
            let hasSchedule = false;
            if(state.schedules) {
                for(const k in state.schedules) {
                    if(state.schedules[k].length > 0) hasSchedule = true;
                }
            }

            if (hasSchedule) {
                for (const [sectionKey, slots] of Object.entries(state.schedules)) {
                    slots.forEach(slot => {
                        createTimeSlotRow(`slots-${sectionKey}`, slot.start, slot.end);
                    });
                }
            } else {
                loadDefaults();
                return;
            }
            updateAllGraphs();
        } else {
            if (state.habits) {
                currentHabits = state.habits;
                renderHabitsList();
            }
        }
    }

    function loadDefaults() {
        const q = QUESTIONS[currentQuestionIndex];
        const def = q.defaults || {};

        updateCarousel(def.typeIndex !== undefined ? def.typeIndex : 3);
        quantityInput.value = def.quantity || 1;

        if (q.mode === 'regular' && def.schedules) {
            def.schedules.forEach(s => {
                createTimeSlotRow("slots-" + s.day, s.start, s.end);
            });
            updateAllGraphs();
        }

        else {
            if (def.habits) {
                currentHabits = JSON.parse(JSON.stringify(def.habits));
                currentHabits.forEach(h => h.id = Date.now() + Math.random());
                renderHabitsList();
            }
        }
    }

    // ======================================================
    // 8. HABIT BUILDER LOGIC
    // ======================================================

    function getUsageDensity(freq, dayType) {
        const days = (dayType === 'weekday') ? 5 : 1;
        return freq / days;
    }

    function getDishwasherDuration(programKey, modelIndex) {
        const program = DISHWASHER_PROGRAMS[programKey];
        if (!program) return 120;
        const mult = (modelIndex === 0) ? 0.8 : 1.4;
        let totalBaseMins = program.phases.reduce((acc, p) => acc + p.d, 0);
        return Math.round(totalBaseMins * mult);
    }

    function getWashingMachineDuration(programKey) {
        const program = WASHING_MACHINE_PROGRAMS[programKey];
        if (!program) return 120;
        return program.phases.reduce((acc, p) => acc + p.d, 0);
    }

    function getClothesDryerDuration(programKey, modelIndex) {
        const program = CLOTHES_DRYER_PROGRAMS[programKey];
        if (!program) return 90;

        // Model 2 is Heat Pump, which takes longer (~1.5x)
        // Models 0 & 1 are Standard Heating Elements
        const mult = (modelIndex === 2) ? 1.5 : 1.0;

        let totalBaseMins = program.phases.reduce((acc, p) => acc + p.d, 0);
        return Math.round(totalBaseMins * mult);
    }

    function getStoveWatts(programKey, modelIndex) {
        const prog = STOVE_PROGRAMS[programKey];
        if (!prog) return 0;

        const baseWatts = STOVE_WATTS[prog.size][modelIndex];
        return baseWatts * prog.ratio;
    }

    function getEVDuration(programKey, modelIndex) {
        const program = EV_CHARGER_PROGRAMS[programKey];
        if (!program) return 120; // Default fallback

        const powers = [2300, 3700, 7400, 11000];
        const watts = powers[modelIndex] || 2300;

        // Calculate minutes needed
        // Formula: (kWh * 1000 / Watts) * 60
        const minutes = (program.kwh * 1000 / watts) * 60;
        return Math.round(minutes);
    }

    function getCoffeeDuration(frequency, period, dayType, machineIndex) {
        const daysInGroup = (dayType === 'weekday') ? 5 : 1;
        let totalCups = frequency;
        if (period === 'month') totalCups = frequency / 4.333;
        const avgDailyCups = totalCups / daysInGroup;
        const batchCups = (avgDailyCups < 1) ? 1 : Math.ceil(avgDailyCups);

        if (machineIndex === 3) {
            return (batchCups * 2) + 2;
        } else {
            return Math.max(1, batchCups * 1);
        }
    }

    function getCoffeeDisplayText(frequency, period, dayType, machineIndex) {
        const dur = getCoffeeDuration(frequency, period, dayType, machineIndex);
        return `~${Math.round(dur)} min`;
    }

    btnAddHabit.addEventListener("click", () => {
        if(!habitTime.value) { alert("Please select a time."); return; }

        const isPhoneCharger = (currentApplianceId === 'phone_charger');
        const isDishwasher = (currentApplianceId === 'dishwasher');
        const isCoffee = (currentApplianceId === 'coffee_machine');
        const isWashingMachine = (currentApplianceId === 'washing_machine');
        const isClothesDryer = (currentApplianceId === 'clothes_dryer');
        const isEVCharger = (currentApplianceId === 'ev_charger');
        const isStove = (currentApplianceId === 'electric_stove');

        let newDuration = parseInt(habitDuration.value) || 30;

        if (isDishwasher) {
            newDuration = getDishwasherDuration(dishSelect.value, currentOptionIndex);
        } else if (isWashingMachine) {
            newDuration = getWashingMachineDuration(dishSelect.value);
        } else if (isClothesDryer) {
            newDuration = getClothesDryerDuration(dishSelect.value, currentOptionIndex);
        } else if (isCoffee) {
            newDuration = getCoffeeDuration(
                parseInt(habitFreq.value),
                habitPeriod.value,
                habitDay.value,
                currentOptionIndex
            );
        } else if (isPhoneCharger) {
            newDuration = PHONE_CHARGE_DURATIONS[currentOptionIndex] || 90;
        } else if (isEVCharger) {
            newDuration = getEVDuration(dishSelect.value, currentOptionIndex);
        }

        const newStart = getMinutes(habitTime.value);
        const newEnd = newStart + newDuration;
        const newDay = habitDay.value;
        const newSeason = habitSeason.value;
        const userFreq = parseInt(habitFreq.value) || 1;

        // --- GLOBAL CAPACITY CHECK ---
        // Applies to ALL appliances.
        // Rule: You cannot have more concurrent usage density than quantity owned.

        let hasConflict = false;
        let conflictMsg = "";

        const qty = parseInt(quantityInput.value) || 1;

        // Calculate the density of the NEW habit
        let newDensity = 0;
        if (isCoffee) {
            newDensity = 1.0; // Coffee uses duration blocks
        } else {
            newDensity = getUsageDensity(userFreq, newDay);
        }

        // Iterate through time to check total density
        // [UPDATED] Skip this check if it's the stove, allowing multiple burners/habits
        if (!isStove) {
            for (let t = newStart; t < newEnd; t++) {
                let currentTotalDensity = 0;

                currentHabits.forEach(h => {
                    const seasonsOverlap = (h.season === 'year' || newSeason === 'year' || h.season === newSeason);
                    const daysOverlap = (h.dayType === newDay);

                    if (seasonsOverlap && daysOverlap) {
                        let hDur = h.duration;
                        if(isDishwasher && h.program) hDur = getDishwasherDuration(h.program, currentOptionIndex);
                        else if(isWashingMachine && h.program) hDur = getWashingMachineDuration(h.program);
                        else if(isClothesDryer && h.program) hDur = getClothesDryerDuration(h.program, currentOptionIndex);
                        else if(isCoffee) hDur = getCoffeeDuration(h.frequency, h.period, h.dayType, currentOptionIndex);

                        const hStart = getMinutes(h.time);
                        const hEnd = hStart + hDur;

                        if (t >= hStart && t < hEnd) {
                            if (isCoffee) currentTotalDensity += 1.0;
                            else currentTotalDensity += getUsageDensity(h.frequency, h.dayType);
                        }
                    }
                });

                if ((currentTotalDensity + newDensity) > qty) {
                    hasConflict = true;
                    conflictMsg = `⚠️ Capacity Exceeded: You cannot add this habit.\n\nYour inputs suggest that ${(currentTotalDensity + newDensity).toFixed(1)} appliances would need to be active simultaneously at ${minutesToTime(t)}, but you only have ${qty}.\n\nPlease increase the quantity of appliances or adjust your schedule to avoid overlaps.`;
                    break;
                }
            }
        }

        if (hasConflict) {
            alert(conflictMsg);
            return;
        }

        let selectedProgram = null;
        if (isDishwasher || isWashingMachine || isClothesDryer || isEVCharger || isStove) selectedProgram = dishSelect.value;
        else if (['kitchen_ac', 'living_room_ac', 'bedroom_ac'].includes(currentApplianceId)) selectedProgram = acSelect.value;

        // Use user input directly (allows custom schedules like "3 times per week")
        let finalFreq = userFreq;

        const newHabit = {
            id: Date.now(),
            season: habitSeason.value,
            frequency: finalFreq,
            period: habitPeriod.value,
            dayType: habitDay.value,
            time: habitTime.value,
            duration: (isDishwasher || isCoffee || isWashingMachine || isClothesDryer || isPhoneCharger || isEVCharger) ? newDuration : parseInt(habitDuration.value),
            program: selectedProgram
        };

        currentHabits.push(newHabit);
        renderHabitsList();
        saveState();
    });

    function renderHabitsList() {
        habitsListContainer.innerHTML = "";

        if (currentHabits.length === 0) {
            habitsListContainer.innerHTML = '<p class="empty-msg">No habits added yet.</p>';
            return;
        }

        const isDishwasher = (currentApplianceId === 'dishwasher');
        const isCoffee = (currentApplianceId === 'coffee_machine');
        const isWashingMachine = (currentApplianceId === 'washing_machine');
        const isClothesDryer = (currentApplianceId === 'clothes_dryer');
        const isPhoneCharger = (currentApplianceId === 'phone_charger');
        const isEVCharger = (currentApplianceId === 'ev_charger');
        const isStove = (currentApplianceId === 'electric_stove');

        currentHabits.forEach(habit => {
            const card = document.createElement("div");
            card.className = "habit-card";

            let seasonIcon = habit.season === 'summer' ? '☀️' : (habit.season === 'winter' ? '❄️' : '📅');

            let text = `<strong>${seasonIcon} ${habit.season.charAt(0).toUpperCase() + habit.season.slice(1)}:</strong> `;

            if (isCoffee) {
                text += `${habit.frequency} cups / ${habit.period}`;
            } else {
                text += `${habit.frequency}x / ${habit.period}`;
            }

            if (habit.dayType === 'weekday') text += ` on Weekdays`;
            else if (habit.dayType === 'saturday') text += ` on Saturdays`;
            else if (habit.dayType === 'sunday') text += ` on Sundays`;

            if (habit.program) {
                let label = habit.program;
                if (DISHWASHER_PROGRAMS[habit.program]) {
                    label = DISHWASHER_PROGRAMS[habit.program].label;
                    const dDur = getDishwasherDuration(habit.program, currentOptionIndex);
                    text += ` at ${habit.time} running <strong>${label}</strong> (~${dDur} min)`;
                } else if (WASHING_MACHINE_PROGRAMS[habit.program]) {
                    label = WASHING_MACHINE_PROGRAMS[habit.program].label;
                    const wDur = getWashingMachineDuration(habit.program);
                    text += ` at ${habit.time} running <strong>${label}</strong> (~${wDur} min)`;
                } else if (CLOTHES_DRYER_PROGRAMS[habit.program]) {
                    label = CLOTHES_DRYER_PROGRAMS[habit.program].label;
                    const dDur = getClothesDryerDuration(habit.program, currentOptionIndex);
                    text += ` at ${habit.time} running <strong>${label}</strong> (~${dDur} min)`;
                } else if (AC_MODES[habit.program]) {
                    label = AC_MODES[habit.program].label;
                    text += ` at ${habit.time} set to <strong>${label}</strong> (${habit.duration} min)`;
                } else if (EV_CHARGER_PROGRAMS[habit.program]) {
                    label = EV_CHARGER_PROGRAMS[habit.program].label;
                    const evDur = getEVDuration(habit.program, currentOptionIndex);
                    text += ` at ${habit.time} for <strong>${label}</strong> (~${evDur} min)`;
                } else if (STOVE_PROGRAMS[habit.program]) {
                    label = STOVE_PROGRAMS[habit.program].label;
                    text += ` at ${habit.time} using <strong>${label}</strong> for ${habit.duration} min`;
                } else {
                    text += ` at ${habit.time}`;
                }
            } else {
                if (isCoffee) {
                    const dispDur = getCoffeeDisplayText(habit.frequency, habit.period, habit.dayType, currentOptionIndex);
                    text += ` at ${habit.time} (${dispDur})`;
                } else if (isPhoneCharger) {
                    text += ` at ${habit.time} (Charging time: ${habit.duration} min)`;
                }
                else text += ` at ${habit.time} for ${habit.duration} min`;
            }

            card.innerHTML = `
                <div class="habit-text">${text}</div>
                <button class="delete-habit-btn" data-id="${habit.id}">✕</button>
            `;

            card.querySelector(".delete-habit-btn").addEventListener("click", function() {
                const id = Number(this.getAttribute("data-id"));
                currentHabits = currentHabits.filter(h => h.id !== id);
                renderHabitsList();
                saveState();
            });

            habitsListContainer.appendChild(card);
        });
    }


    function loadQuestion(index) {
        if (currentApplianceId) saveState();

        currentQuestionIndex = index;
        const q = QUESTIONS[index];
        currentApplianceId = q.id;
        currentOptions = q.options;
        questionTitle.textContent = q.title;

        typeSelect.innerHTML = "";
        currentOptions.forEach((item, idx) => {
            const option = document.createElement("option");
            option.value = item.watts;
            option.textContent = item.name;
            option.setAttribute("data-index", idx);
            typeSelect.appendChild(option);
        });

        if (q.mode === 'occasional') {
            regularContainer.classList.add("hidden");
            occasionalContainer.classList.remove("hidden");

            const isPhoneCharger = (q.id === 'phone_charger');
            const isDishwasher = (q.id === 'dishwasher');
            const isWashingMachine = (q.id === 'washing_machine');
            const isClothesDryer = (q.id === 'clothes_dryer');
            const isAC = ['kitchen_ac', 'living_room_ac', 'bedroom_ac'].includes(q.id);
            const isHeater = (q.id === 'water_heater' || q.id === 'heat_pump');
            const isCoffee = (q.id === 'coffee_machine');
            const isEVCharger = (q.id === 'ev_charger');
            const isStove = (q.id === 'electric_stove');

            const usageText = document.getElementById("text-usage-context");
            const freqInput = document.getElementById("habit-freq");
            const freqSuffix = document.getElementById("text-freq-unit");

            // Reset visibilities
            freqInput.style.display = "inline-block";
            freqSuffix.textContent = "times per";

            if (usageText) {
                if (isHeater) {
                    usageText.textContent = ", there is a shower";
                } else if (isCoffee) {
                    usageText.textContent = ", I make";
                    freqSuffix.textContent = "cups of coffee per";
                } else if (isDishwasher || isWashingMachine || isClothesDryer) {
                    usageText.textContent = ", I run a cycle";
                    freqInput.style.display = "inline-block";
                    freqSuffix.textContent = "times per";
                } else if (isPhoneCharger) {
                    usageText.textContent = ", I charge my phone";
                    freqSuffix.textContent = "times per";
                } else if (isEVCharger) {
                    usageText.textContent = ", I plug in my car";
                    freqSuffix.textContent = "times per";
                } else if (isStove) {
                    usageText.textContent = ", I cook using";
                    freqSuffix.textContent = "times per";
                } else {
                    usageText.textContent = ", I use this";
                }
            }

            durationGroup.classList.remove("hidden");
            dishGroup.classList.add("hidden");
            acGroup.classList.add("hidden");
            if (heaterGroup) heaterGroup.classList.add("hidden");

            if (isDishwasher) {
                durationGroup.classList.add("hidden");
                dishGroup.classList.remove("hidden");
                dishSelect.innerHTML = "";
                for (const [key, val] of Object.entries(DISHWASHER_PROGRAMS)) {
                    const opt = document.createElement("option");
                    opt.value = key;
                    opt.textContent = val.label;
                    dishSelect.appendChild(opt);
                }
            } else if (isWashingMachine) {
                // Reuse dishGroup container for Washing Machine programs
                durationGroup.classList.add("hidden");
                dishGroup.classList.remove("hidden");
                dishSelect.innerHTML = "";
                for (const [key, val] of Object.entries(WASHING_MACHINE_PROGRAMS)) {
                    const opt = document.createElement("option");
                    opt.value = key;
                    opt.textContent = val.label;
                    dishSelect.appendChild(opt);
                }
            } else if (isClothesDryer) {
                durationGroup.classList.add("hidden");
                dishGroup.classList.remove("hidden"); // Reuse the program dropdown container
                dishSelect.innerHTML = "";
                for (const [key, val] of Object.entries(CLOTHES_DRYER_PROGRAMS)) {
                    const opt = document.createElement("option");
                    opt.value = key;
                    opt.textContent = val.label;
                    dishSelect.appendChild(opt);
                }
            } else if (isAC) {
                acGroup.classList.remove("hidden");
                acSelect.innerHTML = "";
                for (const [key, val] of Object.entries(AC_MODES)) {
                    const opt = document.createElement("option");
                    opt.value = key;
                    opt.textContent = val.label;
                    acSelect.appendChild(opt);
                }
            } else if (isCoffee) {
                durationGroup.classList.add("hidden");
            } else if (isHeater) {
                if (heaterGroup) heaterGroup.classList.remove("hidden");
            } else if (isPhoneCharger) {
                durationGroup.classList.add("hidden");
                dishGroup.classList.add("hidden");
            } else if (isEVCharger) {
                durationGroup.classList.add("hidden");
                dishGroup.classList.remove("hidden");
                dishSelect.innerHTML = "";
                for (const [key, val] of Object.entries(EV_CHARGER_PROGRAMS)) {
                    const opt = document.createElement("option");
                    opt.value = key;
                    opt.textContent = val.label;
                    dishSelect.appendChild(opt);
                }
            } else if (isStove) {
                durationGroup.classList.remove("hidden");
                dishGroup.classList.remove("hidden");
                dishSelect.innerHTML = "";
                for (const [key, val] of Object.entries(STOVE_PROGRAMS)) {
                    const opt = document.createElement("option");
                    opt.value = key;
                    opt.textContent = val.label;
                    dishSelect.appendChild(opt);
                }
            }
        } else {
            regularContainer.classList.remove("hidden");
            occasionalContainer.classList.add("hidden");
        }

        prevQuestionBtns.forEach(btn => {
            if(btn) btn.style.display = (index === 0) ? "none" : "inline-flex";
        });

        nextQuestionBtns.forEach(btn => {
            if(btn) {
                if (index === QUESTIONS.length - 1) {
                    btn.textContent = "Finish & Calculate ➜";
                    btn.style.backgroundColor = "#ff9800";
                } else {
                    btn.textContent = "Next Question ➜";
                    btn.style.backgroundColor = "#2e7d32";
                }
            }
        });

        const summerTabBtn = document.querySelector('.tab-btn[data-tab="summer"]');
        if (summerTabBtn) {
            summerTabBtn.click();
        }

        loadState();

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    nextQuestionBtns.forEach(btn => {
        if(!btn) return;
        btn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });

            if (currentQuestionIndex < QUESTIONS.length - 1) {
                loadQuestion(currentQuestionIndex + 1);
            } else {
                saveState();
                window.location.href = "results.html";
            }
        });
    });

    prevQuestionBtns.forEach(btn => {
        if(!btn) return;
        btn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });

            if (currentQuestionIndex > 0) {
                loadQuestion(currentQuestionIndex - 1);
            }
        });
    });

    function updateCarousel(index) {
        if (!currentOptions || currentOptions.length === 0) return;
        if (index < 0) index = currentOptions.length - 1;
        if (index >= currentOptions.length) index = 0;
        currentOptionIndex = index;
        const item = currentOptions[index];
        carouselImage.src = item.src;
        carouselLabel.textContent = item.name;
        typeSelect.selectedIndex = index;
        powerInput.value = item.watts;
    }

    function handleModelChange(newIndex) {
        if (!currentOptions || currentOptions.length === 0) return;
        if (newIndex < 0) newIndex = currentOptions.length - 1;
        if (newIndex >= currentOptions.length) newIndex = 0;

        const oldIndex = currentOptionIndex;
        updateCarousel(newIndex);
        updateAllGraphs();

        const isCoffee = (currentApplianceId === 'coffee_machine');
        const isDishwasher = (currentApplianceId === 'dishwasher');
        const isWashingMachine = (currentApplianceId === 'washing_machine');
        const isClothesDryer = (currentApplianceId === 'clothes_dryer');
        const isPhoneCharger = (currentApplianceId === 'phone_charger');
        const isEVCharger = (currentApplianceId === 'ev_charger');

        if (isCoffee) {
            const isDripOld = (oldIndex === 3);
            const isDripNew = (newIndex === 3);
            if (isDripOld !== isDripNew) {
                currentHabits = [];
                renderHabitsList();
                saveState();
                alert("The drip filter machine works differently than the other machine designs. The habits added have been removed to avoid conflicts.");
                return;
            }
        }

        if (isDishwasher || isWashingMachine || isClothesDryer || isPhoneCharger || isEVCharger) {
            currentHabits.sort((a, b) => getMinutes(a.time) - getMinutes(b.time));

            let keptHabits = [];
            let removedCount = 0;
            let conflictsFound = false;

            for(let i=0; i<currentHabits.length; i++) {
                let h = currentHabits[i];
                let hStart = getMinutes(h.time);
                let hDur = 0;

                if(isDishwasher && h.program) hDur = getDishwasherDuration(h.program, newIndex);
                else if(isWashingMachine && h.program) hDur = getWashingMachineDuration(h.program);
                else if(isClothesDryer && h.program) hDur = getClothesDryerDuration(h.program, newIndex);
                else if(isPhoneCharger) hDur = PHONE_CHARGE_DURATIONS[newIndex] || 90; // This will now work correctly
                else if(isEVCharger && h.program) hDur = getEVDuration(h.program, newIndex);
                else hDur = h.duration;

                let hEnd = hStart + hDur;
                let overlap = false;

                for(let k=0; k<keptHabits.length; k++) {
                    let existing = keptHabits[k];
                    let seasonMatch = (h.season === 'year' || existing.season === 'year' || h.season === existing.season);
                    let dayMatch = (h.dayType === existing.dayType);

                    if (seasonMatch && dayMatch) {
                        let eDur = 0;
                        if(isDishwasher && existing.program) eDur = getDishwasherDuration(existing.program, newIndex);
                        else if(isWashingMachine && existing.program) eDur = getWashingMachineDuration(existing.program);
                        else if(isClothesDryer && existing.program) eDur = getClothesDryerDuration(existing.program, newIndex);
                        else if(isPhoneCharger) eDur = PHONE_CHARGE_DURATIONS[newIndex] || 90; // Added for safety
                        else eDur = existing.duration;

                        let eStart = getMinutes(existing.time);
                        let eEnd = eStart + eDur;

                        if (hStart < eEnd && hEnd > eStart) {
                            overlap = true;
                            break;
                        }
                    }
                }

                if (!overlap) {
                    // Update the habit duration permanently if it's valid
                    if(isPhoneCharger) h.duration = hDur;
                    keptHabits.push(h);
                } else {
                    conflictsFound = true;
                    removedCount++;
                }
            }

            if (conflictsFound) {
                currentHabits = keptHabits;
                renderHabitsList();
                saveState();
                alert(`⚠️ Warning: Switching models caused ${removedCount} habit(s) to overlap due to different cycle durations. Conflicting habits were removed.`);
            } else {
                // If phone charger, we need to save the new durations even if no conflicts
                if(isPhoneCharger) {
                    currentHabits.forEach(h => h.duration = (PHONE_CHARGE_DURATIONS[newIndex] || 90));
                    saveState();
                }
                renderHabitsList();
            }
        }
    }

    function handleQuantityChange(newQty) {
        if(newQty < 1) newQty = 1;
        quantityInput.value = newQty;
        updateAllGraphs();

        const isDishwasher = (currentApplianceId === 'dishwasher');
        const isCoffee = (currentApplianceId === 'coffee_machine');
        const isWashingMachine = (currentApplianceId === 'washing_machine');
        const isClothesDryer = (currentApplianceId === 'clothes_dryer');

        // Universal Check for Quantity Reduction
        if (currentHabits.length > 0) {
            let removedCount = 0;
            let validHabits = [];

            currentHabits.sort((a, b) => getMinutes(a.time) - getMinutes(b.time));

            for (let i = 0; i < currentHabits.length; i++) {
                let h = currentHabits[i];
                let hDensity = isCoffee ? 1.0 : getUsageDensity(h.frequency, h.dayType);
                let hStart = getMinutes(h.time);
                let hDur = h.duration;

                if(isDishwasher && h.program) hDur = getDishwasherDuration(h.program, currentOptionIndex);
                else if(isWashingMachine && h.program) hDur = getWashingMachineDuration(h.program);
                else if(isClothesDryer && h.program) hDur = getClothesDryerDuration(h.program, currentOptionIndex);
                else if(isCoffee) hDur = getCoffeeDuration(h.frequency, h.period, h.dayType, currentOptionIndex);

                let hEnd = hStart + hDur;
                let fits = true;

                for (let t = hStart; t < hEnd; t++) {
                    let densityAtT = 0;
                    validHabits.forEach(vh => {
                        const seasonsOverlap = (h.season === 'year' || vh.season === 'year' || h.season === vh.season);
                        const daysOverlap = (h.dayType === vh.dayType);
                        if (seasonsOverlap && daysOverlap) {
                            let vhDur = vh.duration;
                            if(isDishwasher && vh.program) vhDur = getDishwasherDuration(vh.program, currentOptionIndex);
                            else if(isWashingMachine && vh.program) vhDur = getWashingMachineDuration(vh.program);
                            else if(isClothesDryer && vh.program) vhDur = getClothesDryerDuration(vh.program, currentOptionIndex);
                            else if(isCoffee) vhDur = getCoffeeDuration(vh.frequency, vh.period, vh.dayType, currentOptionIndex);

                            let vhStart = getMinutes(vh.time);
                            let vhEnd = vhStart + vhDur;
                            if (t >= vhStart && t < vhEnd) {
                                if (isCoffee) densityAtT += 1.0;
                                else densityAtT += getUsageDensity(vh.frequency, vh.dayType);
                            }
                        }
                    });

                    if ((densityAtT + hDensity) > newQty) {
                        fits = false;
                        break;
                    }
                }

                if (fits) {
                    validHabits.push(h);
                } else {
                    removedCount++;
                }
            }

            if (removedCount > 0) {
                currentHabits = validHabits;
                renderHabitsList();
                saveState();
                alert(`⚠️ Warning: Reducing quantity caused ${removedCount} habit(s) to exceed capacity. They have been removed.`);
            }
        }
    }

    prevSlideBtn.addEventListener("click", () => { handleModelChange(currentOptionIndex - 1); });
    nextSlideBtn.addEventListener("click", () => { handleModelChange(currentOptionIndex + 1); });

    typeSelect.addEventListener("change", function() {
        const index = parseInt(this.options[this.selectedIndex].getAttribute("data-index"));
        if (!isNaN(index)) {
            handleModelChange(index);
        }
    });

    qtyMinusBtn.addEventListener("click", function() {
        let val = parseInt(quantityInput.value) || 1;
        handleQuantityChange(val - 1);
    });

    qtyPlusBtn.addEventListener("click", function() {
        let val = parseInt(quantityInput.value) || 0;
        handleQuantityChange(val + 1);
    });

    quantityInput.addEventListener("change", function() {
        let val = parseInt(this.value) || 1;
        handleQuantityChange(val);
    });

    tabButtons.forEach(btn => {
        btn.addEventListener("click", function() {
            tabButtons.forEach(b => b.classList.remove("active"));
            document.querySelectorAll(".season-content").forEach(c => c.classList.remove("active"));
            this.classList.add("active");
            document.getElementById("tab-" + this.getAttribute("data-tab")).classList.add("active");
        });
    });

    function createTimeSlotRow(targetContainerId, defaultStart = "", defaultEnd = "") {
        const container = document.getElementById(targetContainerId);
        if (!container) return;

        const div = document.createElement("div");
        div.className = "time-slot-row";
        div.innerHTML = `
            <div class="time-input-group">
                <label>Start</label>
                <input type="time" class="slot-start" value="${defaultStart}">
            </div>
            <div class="time-input-group">
                <label>End</label>
                <input type="time" class="slot-end" value="${defaultEnd}">
            </div>
            <button type="button" class="remove-slot-btn" title="Remove">✕</button>
        `;

        div.querySelector(".remove-slot-btn").addEventListener("click", function() {
            div.remove();
            updateAllGraphs();
            saveState();
        });

        div.querySelectorAll("input").forEach(input => {
            input.addEventListener("change", () => {
                updateAllGraphs();
                saveState();
            });
        });

        container.appendChild(div);
    }

    addTimeButtons.forEach(btn => {
        btn.addEventListener("click", function() {
            const targetId = this.getAttribute("data-target");
            createTimeSlotRow(targetId);
            updateAllGraphs()
            saveState();
        });
    });

    copyButtons.forEach(btn => {
        btn.addEventListener("click", function() {
            const sourceId = this.getAttribute("data-source");
            const targetId = this.getAttribute("data-target");
            const sourceContainer = document.getElementById(sourceId);
            const targetContainer = document.getElementById(targetId);
            if(!sourceContainer || !targetContainer) return;

            targetContainer.innerHTML = "";
            const sourceRows = sourceContainer.querySelectorAll(".time-slot-row");
            sourceRows.forEach(row => {
                const s = row.querySelector(".slot-start").value;
                const e = row.querySelector(".slot-end").value;
                createTimeSlotRow(targetId, s, e);
            });
            updateAllGraphs();
            saveState();
        });
    });

    copySeasonButtons.forEach(btn => {
        let holdTimer = null;
        let holdProgress = null;
        const HOLD_DURATION = 300;

        const executeCopy = function() {
            const srcSeason = btn.getAttribute("data-source-season");
            const tgtSeason = btn.getAttribute("data-target-season");
            const days = ['weekday', 'saturday', 'sunday'];

            days.forEach(day => {
                const sourceId = `slots-${srcSeason}-${day}`;
                const targetId = `slots-${tgtSeason}-${day}`;
                const sourceContainer = document.getElementById(sourceId);
                const targetContainer = document.getElementById(targetId);

                if(sourceContainer && targetContainer) {
                    targetContainer.innerHTML = "";
                    const sourceRows = sourceContainer.querySelectorAll(".time-slot-row");
                    sourceRows.forEach(row => {
                        const s = row.querySelector(".slot-start").value;
                        const e = row.querySelector(".slot-end").value;
                        createTimeSlotRow(targetId, s, e);
                    });
                    updateAllGraphs()
                }
            });
            saveState();
        };

        const startHold = function(e) {
            e.preventDefault();
            btn.classList.add('holding');
            
            holdTimer = setTimeout(() => {
                btn.classList.remove('holding');
                btn.classList.add('hold-complete');
                executeCopy();
                setTimeout(() => {
                    btn.classList.remove('hold-complete');
                }, 300);
            }, HOLD_DURATION);
        };

        const cancelHold = function(e) {
            if (holdTimer) {
                clearTimeout(holdTimer);
                holdTimer = null;
            }
            btn.classList.remove('holding');
            btn.classList.remove('hold-complete');
        };

        btn.addEventListener("mousedown", startHold);
        btn.addEventListener("mouseup", cancelHold);
        btn.addEventListener("mouseleave", cancelHold);
        btn.addEventListener("touchstart", startHold);
        btn.addEventListener("touchend", cancelHold);
        btn.addEventListener("touchcancel", cancelHold);
    });

    switchSeasonButtons.forEach(btn => {
        btn.addEventListener("click", function() {
            const targetTab = this.getAttribute("data-target-tab");
            const tabToClick = document.querySelector(`.tab-btn[data-tab="${targetTab}"]`);
            if (tabToClick) {
                tabToClick.click();
                document.getElementById('schedule-tabs-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    function renderSideMenu() {
        const menuContainer = document.getElementById("sidebar-menu-content");
        if (!menuContainer) return;
        menuContainer.innerHTML = "";

        // 1. Group Questions by Category
        const categories = {};
        QUESTIONS.forEach((q, index) => {
            const cat = q.category || "Other";
            if (!categories[cat]) categories[cat] = [];
            categories[cat].push({ ...q, index: index });
        });

        // 2. Build HTML
        for (const [catName, items] of Object.entries(categories)) {
            // Category Header
            const catBtn = document.createElement("button");
            catBtn.className = "sidebar-category-btn";
            catBtn.innerHTML = `<span>${catName}</span> <span class="arrow">▼</span>`;

            // Sub-menu Container
            const subMenu = document.createElement("div");
            subMenu.className = "sidebar-submenu";

            // Appliance Links
            items.forEach(item => {
                const link = document.createElement("div");
                link.className = "sidebar-link";
                link.textContent = item.title;
                link.setAttribute("data-index", item.index);

                // Click to jump
                link.addEventListener("click", () => {
                    // Highlight active
                    document.querySelectorAll(".sidebar-link").forEach(l => l.classList.remove("active"));
                    link.classList.add("active");

                    loadQuestion(item.index);
                });

                subMenu.appendChild(link);
            });

            // Toggle Dropdown Logic
            catBtn.addEventListener("click", function() {
                this.classList.toggle("active");

                // Toggle between specific height (open) and null (closed/css default)
                if (subMenu.style.maxHeight) {
                    subMenu.style.maxHeight = null;
                } else {
                    subMenu.style.maxHeight = subMenu.scrollHeight + "px";
                }
            });

            menuContainer.appendChild(catBtn);
            menuContainer.appendChild(subMenu);
        }
    }
    powerInput.addEventListener("change", updateAllGraphs);
    renderSideMenu()
    loadQuestion(0);
});
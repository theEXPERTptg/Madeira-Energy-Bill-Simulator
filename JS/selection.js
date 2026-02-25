document.addEventListener("DOMContentLoaded", function () {

    // --- 1. CONFIGURATION ---
    const APPLIANCES_DB = [
        // KITCHEN
        { id: "kitchen_lighting", name: "Kitchen Lighting", icon: "../Images/lights/incandescent_lightbulb.png",  category: "Kitchen", defaultMode: "regular", defaultOwned: true },
        { id: "fridge",           name: "Refrigerator",     icon: "../Images/fridge/modern_combi.png",            category: "Kitchen", defaultMode: "regular", defaultOwned: true },
        { id: "microwave",        name: "Microwave",        icon: "../Images/microwave/countertop.png",           category: "Kitchen", defaultMode: "regular", defaultOwned: true },
        { id: "toaster",          name: "Toaster",          icon: "../Images/toaster/2_slice.png",                category: "Kitchen", defaultMode: "regular", defaultOwned: true },
        { id: "electric_stove",   name: "Electric Stove",   icon: "../Images/electric_stove/induction_vitro.png", category: "Kitchen", defaultMode: "occasional", defaultOwned: true},
        { id: "electric_oven",    name: "Electric Oven",    icon: "../Images/electric_oven/standard_60cm.png",    category: "Kitchen", defaultMode: "occasional", defaultOwned: false },
        { id: "coffee_machine",   name: "Coffee Machine",   icon: "../Images/coffee_machine/pod.png",             category: "Kitchen", defaultMode: "regular", defaultOwned: false },
        { id: "kettle",           name: "Electric Kettle",  icon: "../Images/kettle/standard.png",                category: "Kitchen", defaultMode: "occasional", defaultOwned: true },
        { id: "dishwasher",       name: "Dishwasher",       icon: "../Images/dishwasher/legacy.png",              category: "Kitchen", defaultMode: "occasional", defaultOwned: false },
        { id: "extractor_fan",    name: "Extractor Fan",    icon: "../Images/extractor_fan/chimney.png",          category: "Kitchen", defaultMode: "occasional", defaultOwned: false },
        { id: "air_fryer",        name: "Air Fryer",        icon: "../Images/air_fryer/compact.png",              category: "Kitchen", defaultMode: "occasional", defaultOwned: false },
        { id: "kitchen_ac",       name: "Kitchen AC",       icon: "../Images/ac/medium.png",                      category: "Kitchen", defaultMode: "occasional", defaultOwned: false },
        { id: "mixer",            name: "Electric Mixer",   icon: "../Images/mixer/basic.png",                    category: "Kitchen", defaultMode: "occasional", defaultOwned: false },

        // LIVING ROOM
        { id: "living_room_lighting", name: "Living Room Lighting", icon: "../Images/lights/incandescent_lightbulb.png",      category: "Living Room", defaultMode: "regular", defaultOwned: true },
        { id: "tv",                   name: "Television",           icon: "../Images/tv/ledqled5565.png",                     category: "Living Room", defaultMode: "regular", defaultOwned: true },
        { id: "tv_box",               name: "Television Box",       icon: "../Images/tvbox/tvbox.png",                        category: "Living Room", defaultMode: "regular", defaultOwned: true },
        { id: "sound_system",         name: "Sound System",         icon: "../Images/soundsystem/soundbar_and_subwoofer.png", category: "Living Room", defaultMode: "regular", defaultOwned: false},
        { id: "dvd_player",           name: "DVD / Video Player",   icon: "../Images/dvdvideoplayer/dvd.png",                 category: "Living Room", defaultMode: "regular", defaultOwned: false},
        { id: "wifi_router",          name: "WiFi Router",          icon: "../Images/wifi/wifi.png",                          category: "Living Room", defaultMode: "regular", defaultOwned: true},
        { id: "console",              name: "Gaming Console",       icon: "../Images/console/lower_power.png",                category: "Living Room", defaultMode: "occasional", defaultOwned: false },
        { id: "living_room_ac",       name: "Living Room AC",       icon: "../Images/ac/medium.png",                          category: "Living Room", defaultMode: "occasional", defaultOwned: false },
        { id: "electric_heater",      name: "Electric Heater",      icon: "../Images/electric_heater/oil_radiator.png",       category: "Living Room", defaultMode: "occasional", defaultOwned: false },
        { id: "dehumidifier",         name: "Dehumidifier",         icon: "../Images/dehumidifier/compact.png",               category: "Living Room", defaultMode: "occasional", defaultOwned: false },
        // BEDROOM
        { id: "bedroom_lighting",     name: "Bedroom Lighting", icon: "../Images/lights/incandescent_lightbulb.png",          category: "Bedroom", defaultMode: "regular", defaultOwned: true },
        { id: "phone_charger",        name: "Phone Charger",    icon: "../Images/phonecharger/phonecharger.png",              category: "Bedroom", defaultMode: "occasional", defaultOwned: true},
        { id: "bedroom_ac",           name: "Bedroom AC",       icon: "../Images/ac/medium.png",                              category: "Bedroom", defaultMode: "occasional", defaultOwned: false },
        //LAUNDRY
        { id: "laundry_lighting",     name: "Laundry Room Lighting", icon: "../Images/lights/incandescent_lightbulb.png",     category: "Laundry", defaultMode: "regular", defaultOwned: false },
        { id: "washing_machine",      name: "Washing Machine",       icon: "../Images/wm/standard.png",                       category: "Laundry", defaultMode: "occasional", defaultOwned: true },
        { id: "clothes_dryer",        name: "Clothes Dryer",         icon: "../Images/clothes_drier/standard.png",            category: "Laundry", defaultMode: "occasional", defaultOwned: false},
        { id: "iron",                 name: "Steam Iron",            icon: "../Images/iron/standard.png",                     category: "Laundry", defaultMode: "occasional", defaultOwned: false},
        { id: "vacuum",               name: "Vacuum Cleaner",        icon: "../Images/vacuum/modern.png",                     category: "Laundry", defaultMode: "occasional", defaultOwned: true},
        //BATHROOM
        { id: "bathroom_lighting",    name: "Bathroom Lighting", icon: "../Images/lights/incandescent_lightbulb.png",       category: "Bathroom", defaultMode: "regular", defaultOwned: true },
        { id: "towel_warmer",         name: "Towel Warmer",      icon: "../Images/towl_warmer/large.png",                   category: "Bathroom", defaultMode: "occasional", defaultOwned: false },
        { id: "hair_dryer",           name: "Hair Dryer",        icon: "../Images/hairdrier/standard.png",                  category: "Bathroom", defaultMode: "occasional", defaultOwned: false },
        { id: "water_heater",         name: "Water Heater",      icon: "../Images/wh/wh_100L.png",                          category: "Bathroom", defaultMode: "occasional", defaultOwned: true },
        { id: "heat_pump",            name: "Heat Pump",         icon: "../Images/hp/hp_150L.png",                          category: "Bathroom", defaultMode: "occasional", defaultOwned: false },
        //OFFICE
        { id: "office_lighting",      name: "Office Lighting", icon: "../Images/lights/incandescent_lightbulb.png",         category: "Office", defaultMode: "regular", defaultOwned: true },
        { id: "laptop",               name: "Laptop",          icon: "../Images/laptop/laptop.png",                         category: "Office", defaultMode: "regular", defaultOwned: true },
        { id: "desktop",              name: "Desktop PC",      icon: "../Images/desktop/desktop.png",                       category: "Office", defaultMode: "regular", defaultOwned: false},
        { id: "printer",              name: "Printer",         icon: "../Images/printer/printer.png",                       category: "Office", defaultMode: "occasional", defaultOwned: false},
        { id: "scanner",              name: "Scanner",         icon: "../Images/scanner/scanner.png",                       category: "Office", defaultMode: "occasional", defaultOwned: false},
        //GARAGE/OUTSIDE
        { id: "garage_door",          name: "Garage Door",     icon: "../Images/garage_door/garage_door.png",               category: "Garage/outside", defaultMode: "regular", defaultOwned: false},
        { id: "grass_mower",          name: "Grass Mower",     icon: "../Images/grassmower/corded.png",                     category: "Garage/outside", defaultMode: "occasional", defaultOwned: false},
        { id: "leaf_blower",          name: "Leaf Blower",     icon: "../Images/blower/handheld.png",                       category: "Garage/outside", defaultMode: "occasional", defaultOwned: false},
        { id: "ev_charger",           name: "EV Charger",      icon: "../Images/charging_station/7,4kw.png",                category: "Garage/outside", defaultMode: "occasional", defaultOwned: false},
    ];

    // State
    let inventoryIDs = [];
    let regularIDs = [];

    // DOM Elements
    const stepInventory = document.getElementById("step-inventory");
    const stepUsage = document.getElementById("step-usage");
    const inventoryWrapper = document.getElementById("grid-inventory");
    const usageWrapper = document.getElementById("grid-usage");
    const btnToStep2 = document.getElementById("btn-to-step2");
    const btnBack = document.getElementById("btn-back-step1");
    const btnStart = document.getElementById("btn-start-sim");

    // --- HELPER ---
    function getGroupedAppliances(applianceList) {
        const groups = {};
        applianceList.forEach(app => {
            if (!groups[app.category]) groups[app.category] = [];
            groups[app.category].push(app);
        });
        return groups;
    }

    // --- RENDER FUNCTIONS ---
    function renderInventory() {
        inventoryWrapper.innerHTML = "";
        inventoryWrapper.className = "";

        const grouped = getGroupedAppliances(APPLIANCES_DB);

        for (const [category, apps] of Object.entries(grouped)) {
            const section = document.createElement("div");
            section.className = "category-section";

            const title = document.createElement("h3");
            title.className = "category-title";
            title.textContent = category;
            section.appendChild(title);

            const grid = document.createElement("div");
            grid.className = "appliance-grid";

            apps.forEach(app => {
                const tile = createTile(app, inventoryIDs.includes(app.id));
                tile.addEventListener("click", () => {
                    if (inventoryIDs.includes(app.id)) {
                        inventoryIDs = inventoryIDs.filter(id => id !== app.id);
                        tile.classList.remove("selected");
                    } else {
                        inventoryIDs.push(app.id);
                        tile.classList.add("selected");
                    }
                    updateStep1Button();
                    saveLocalConfig();
                });
                grid.appendChild(tile);
            });

            section.appendChild(grid);
            inventoryWrapper.appendChild(section);
        }
        updateStep1Button();
    }

    function renderUsage() {
        usageWrapper.innerHTML = "";
        usageWrapper.className = "";

        const ownedApps = APPLIANCES_DB.filter(app => inventoryIDs.includes(app.id));
        const grouped = getGroupedAppliances(ownedApps);

        for (const [category, apps] of Object.entries(grouped)) {
            const section = document.createElement("div");
            section.className = "category-section";
            const title = document.createElement("h3");
            title.className = "category-title";
            title.textContent = category;
            section.appendChild(title);

            const grid = document.createElement("div");
            grid.className = "appliance-grid";

            apps.forEach(app => {
                const isRegular = regularIDs.includes(app.id);
                const tile = createTile(app, isRegular);

                tile.addEventListener("click", () => {
                    if (regularIDs.includes(app.id)) {
                        regularIDs = regularIDs.filter(id => id !== app.id);
                        tile.classList.remove("selected");
                    } else {
                        regularIDs.push(app.id);
                        tile.classList.add("selected");
                    }
                    saveLocalConfig();
                });
                grid.appendChild(tile);
            });

            section.appendChild(grid);
            usageWrapper.appendChild(section);
        }
    }

    function createTile(app, isSelected) {
        const tile = document.createElement("div");
        tile.className = "appliance-tile";
        if (isSelected) tile.classList.add("selected");

        tile.innerHTML = `
            <img src="${app.icon}" alt="${app.name}">
            <span>${app.name}</span>
        `;
        return tile;
    }

    function updateStep1Button() {
        btnToStep2.disabled = inventoryIDs.length === 0;
    }

    // --- NAVIGATION HANDLERS ---

    btnToStep2.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        // --- SMART DEFAULTS LOGIC ---
        // Determine if we should auto-select items as "Regular"

        // 1. Get previous config to see if user explicitly made something 'occasional' before
        const saved = localStorage.getItem("simulationConfig");
        let previousConfig = [];
        if(saved) {
            try { previousConfig = JSON.parse(saved); } catch(e){}
        }

        inventoryIDs.forEach(id => {
            const app = APPLIANCES_DB.find(a => a.id === id);

            // If it's not already in the Regular list...
            if (!regularIDs.includes(id)) {

                // And it is meant to be Regular by default (like a Fridge)...
                if (app.defaultMode === 'regular') {

                    // Check if the user *explicitly* set it to Occasional previously.
                    // If it was in the saved config as 'occasional', we respect that decision.
                    const prevSetting = previousConfig.find(item => item.id === id);
                    const explicitlyOccasional = (prevSetting && prevSetting.mode === 'occasional');

                    // If they never explicitly set it to occasional (e.g. it's new, or was regular before), force it to Regular.
                    if (!explicitlyOccasional) {
                        regularIDs.push(id);
                    }
                }
            }
        });

        stepInventory.classList.remove("active");
        stepInventory.classList.add("hidden");
        stepUsage.classList.remove("hidden");
        stepUsage.classList.add("active");
        renderUsage();
    });

    btnBack.addEventListener("click", () => {
        stepUsage.classList.remove("active");
        stepUsage.classList.add("hidden");
        stepInventory.classList.remove("hidden");
        stepInventory.classList.add("active");
    });

    btnStart.addEventListener("click", () => {
        saveLocalConfig();
        window.location.href = "simulation.html";
    });

    function saveLocalConfig() {
        const finalConfig = inventoryIDs.map(id => ({
            id: id,
            mode: regularIDs.includes(id) ? 'regular' : 'occasional'
        }));
        localStorage.setItem("simulationConfig", JSON.stringify(finalConfig));
    }

    // --- STARTUP ---
    function loadLocalState() {
        const saved = localStorage.getItem("simulationConfig");

        if (saved) {
            // CASE A: User has visited before
            try {
                const config = JSON.parse(saved);
                inventoryIDs = config.map(item => item.id);
                regularIDs = config.filter(item => item.mode === 'regular').map(item => item.id);
            } catch (e) {
                console.error("Error loading config", e);
            }
        } else {
            // CASE B: First time visit (or storage cleared)
            console.log("No config found. Loading default owned appliances...");

            // 1. Find all items that should be owned by default
            const defaultItems = APPLIANCES_DB.filter(app => app.defaultOwned === true);

            // 2. Populate Inventory
            inventoryIDs = defaultItems.map(app => app.id);

            // 3. Populate Regular Habits (if their default mode is regular)
            regularIDs = defaultItems
                .filter(app => app.defaultMode === 'regular')
                .map(app => app.id);

            // 4. Save immediately so we don't have to re-calculate next time
            saveLocalConfig();
        }
    }

    loadLocalState();
    renderInventory();
});
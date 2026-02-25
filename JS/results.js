document.addEventListener("DOMContentLoaded", function () {

    // ======================================================
    // 1. CONFIGURATION & PRICES
    // ======================================================

    const POWER_TIERS = [
        { kva: 1.15,  limit: 1150,  price_simple: 0.0666, price_bi_tri: 0.0666 },
        { kva: 2.30,  limit: 2300,  price_simple: 0.1181, price_bi_tri: 0.1181 },
        { kva: 3.45,  limit: 3450,  price_simple: 0.1635, price_bi_tri: 0.1668 },
        { kva: 4.60,  limit: 4600,  price_simple: 0.2128, price_bi_tri: 0.2164 },
        { kva: 5.75,  limit: 5750,  price_simple: 0.2599, price_bi_tri: 0.2629 },
        { kva: 6.90,  limit: 6900,  price_simple: 0.3085, price_bi_tri: 0.3126 },
        { kva: 10.35, limit: 10350, price_simple: 0.4545, price_bi_tri: 0.4600 },
        { kva: 13.80, limit: 13800, price_simple: 0.5991, price_bi_tri: 0.6071 },
        { kva: 17.25, limit: 17250, price_simple: 0.7436, price_bi_tri: 0.7548 },
        { kva: 20.70, limit: 20700, price_simple: 0.8882, price_bi_tri: 0.9025 },
        { kva: 27.60, limit: 27600, price_simple: null,   price_bi_tri: 1.1093, tri_only: true },
        { kva: 34.50, limit: 34500, price_simple: null,   price_bi_tri: 1.3590, tri_only: true },
        { kva: 41.40, limit: 41400, price_simple: null,   price_bi_tri: 1.6082, tri_only: true }
    ];

    const RATES_STD = {
        simple: 0.1601,
        bi:  { empty: 0.0997, out: 0.1888 },
        tri: { empty: 0.0997, full: 0.1684, peak: 0.2185 }
    };

    const RATES_LOW = { simple: 0.1518 };
    const RATES_HIGH = { tri: { empty: 0.0753, full: 0.1498, peak: 0.3013 } };

    // --- AC MODES ---
    const AC_MODES = {
        cool_18: { intensity: 1.0 },
        cool_21: { intensity: 0.75 },
        cool_24: { intensity: 0.5 },
        heat_28: { intensity: 1.0 },
        heat_24: { intensity: 0.8 },
        heat_20: { intensity: 0.6 }
    };

    const STOVE_SIZE_RATIOS = {
        small:  0.50,
        medium: 0.75,
        large:  1.00
    };

    const STOVE_PROGRAMS = {
        s_low:  { size: 'small',  ratio: 0.15 },
        s_med:  { size: 'small',  ratio: 0.50 },
        s_high: { size: 'small',  ratio: 1.00 },
        m_low:  { size: 'medium', ratio: 0.15 },
        m_med:  { size: 'medium', ratio: 0.50 },
        m_high: { size: 'medium', ratio: 1.00 },
        l_low:  { size: 'large',  ratio: 0.15 },
        l_med:  { size: 'large',  ratio: 0.50 },
        l_high: { size: 'large',  ratio: 1.00 }
    };

    // --- COFFEE MACHINE SPECS ---
    const COFFEE_SPECS = {
        warmRatio: 0.6,
        cooldownMinutes: 5
    };

    const EV_CHARGER_PROGRAMS = {
        phev_12:    { kwh: 12 },
        small_20:   { kwh: 8 },
        small_50:   { kwh: 20 },
        small_full: { kwh: 40 },
        med_20:     { kwh: 12 },
        med_50:     { kwh: 30 },
        med_full:   { kwh: 60 },
        large_20:   { kwh: 18 },
        large_50:   { kwh: 45 },
        large_full: { kwh: 90 },
        tesla_lr:   { kwh: 60 }
    };

    // --- THERMOSTAT APPLIANCES CONFIGURATION ---
    // rampMinutes: Time spent at 100% power to reach temp.
    // maintRatio: Power usage % during the rest of the time (cycling).
    const THERMOSTAT_CONFIG = {
        electric_oven:    { rampMinutes: 15, maintRatio: 0.4 }, // Takes 15m to heat, then cycles
        air_fryer:        { rampMinutes: 5,  maintRatio: 0.6 }, // Small volume, fast heat, but loses heat fast
        iron:             { rampMinutes: 3,  maintRatio: 0.25}, // Fast heat up, barely uses power to maintain
        electric_heater:  { rampMinutes: 20, maintRatio: 0.5 }, // Oil radiators take time
        toaster:          { rampMinutes: 0,  maintRatio: 1.0 }, // Always 100% (short duration)
        kettle:           { rampMinutes: 0,  maintRatio: 1.0 }  // Always 100%
    };

    const CLOTHES_DRYER_PROGRAMS = {
        cotton_extra:    { phases: [{i:1.0, d:110}, {i:0.1, d:10}] },
        cotton_cupboard: { phases: [{i:1.0, d:80},  {i:0.1, d:10}] },
        iron_dry:        { phases: [{i:1.0, d:60},  {i:0.1, d:10}] },
        synthetics:      { phases: [{i:0.8, d:55},  {i:0.1, d:5}]  },
        rapid:           { phases: [{i:1.0, d:35},  {i:0.1, d:5}]  }
    };

    const WATER_HEATER_MODELS = [
        { name: "Electric 50L",   watts: 1500, standby: 30, vol: 50 },
        { name: "Electric 80L",   watts: 1500, standby: 45, vol: 80 },
        { name: "Electric 100L",  watts: 1800, standby: 55, vol: 100 },
        { name: "Electric 150L",  watts: 2000, standby: 65, vol: 150 },
        { name: "Electric 200L",  watts: 2500, standby: 80, vol: 200 }
    ];

    const HEAT_PUMP_MODELS = [
        { name: "Heat Pump 100L", watts: 400, backupWatts: 1500, standby: 30, vol: 100, copSummer: 3.2, copWinter: 2.3 },
        { name: "Heat Pump 150L", watts: 500, backupWatts: 2000, standby: 40, vol: 150, copSummer: 3.5, copWinter: 2.5 },
        { name: "Heat Pump 200L", watts: 700, backupWatts: 2400, standby: 50, vol: 200, copSummer: 3.8, copWinter: 2.6 },
        { name: "Heat Pump 270L", watts: 800, backupWatts: 3000, standby: 60, vol: 270, copSummer: 4.0, copWinter: 2.8 }
    ];

    const WEIGHTS = {
        'summer-weekday': 153 * (5/7),
        'summer-saturday': 153 * (1/7),
        'summer-sunday':   153 * (1/7),
        'winter-weekday': 212.25 * (5/7),
        'winter-saturday': 212.25 * (1/7),
        'winter-sunday':   212.25 * (1/7)
    };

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

    const aggregatedData = {
        'summer-weekday': new Array(1440).fill(0), 'summer-saturday': new Array(1440).fill(0), 'summer-sunday': new Array(1440).fill(0),
        'winter-weekday': new Array(1440).fill(0), 'winter-saturday': new Array(1440).fill(0), 'winter-sunday': new Array(1440).fill(0)
    };

    const peakLoadData = {
        'summer-weekday': new Array(1440).fill(0), 'summer-saturday': new Array(1440).fill(0), 'summer-sunday': new Array(1440).fill(0),
        'winter-weekday': new Array(1440).fill(0), 'winter-saturday': new Array(1440).fill(0), 'winter-sunday': new Array(1440).fill(0)
    };

    const activeAppliancesMap = {};
    for (let key in peakLoadData) {
        activeAppliancesMap[key] = Array.from({length: 1440}, () => []);
    }

    const hasOverflowMap = {};
    const averagedAppliances = [];

    let currentCycle = 'daily';
    let currentTariff = 'simple';
    let activeCharts = [];

    // ======================================================
    // 2. HELPER FUNCTIONS
    // ======================================================
    function getMinutes(timeStr) {
        if (!timeStr) return 0;
        const [h, m] = timeStr.split(":").map(Number);
        return h * 60 + m;
    }

    function minutesToTime(val) {
        const h = Math.floor(val / 60), m = val % 60;
        return `${h<10?'0'+h:h}:${m<10?'0'+m:m}`;
    }

    function addLoadToProfile(arr, start, end, watts) {
        if(isNaN(watts)) return;
        for (let i = start; i < end; i++) {
            if(i >= 0 && i < 1440) arr[i] += watts;
        }
    }

    function addToSpecificMinute(arr, minute, watts) {
        if(isNaN(watts)) return;
        if(minute >= 0 && minute < 1440) arr[minute] += watts;
    }

    function trackApplianceUsage(profileKey, start, end, name, watts) {
        if (!activeAppliancesMap[profileKey]) return;
        if(isNaN(watts)) return;

        let duration = end - start;
        if (duration < 0) duration += 1440;
        for (let i = 0; i < duration; i++) {
            let t = (start + i) % 1440;
            let existing = activeAppliancesMap[profileKey][t].find(item => item.name === name);
            if (existing) { existing.watts += watts; }
            else { activeAppliancesMap[profileKey][t].push({ name: name, watts: watts }); }
        }
    }

    function distributeLoad(profileKey, startM, duration, watts, peakWatts, niceName) {
        if(isNaN(watts) || isNaN(peakWatts)) return;

        const endM = startM + duration;
        if (endM <= 1440) {
            addLoadToProfile(aggregatedData[profileKey], startM, endM, watts);
            addLoadToProfile(peakLoadData[profileKey], startM, endM, peakWatts);
            trackApplianceUsage(profileKey, startM, endM, niceName, peakWatts);
        } else {
            addLoadToProfile(aggregatedData[profileKey], startM, 1440, watts);
            addLoadToProfile(peakLoadData[profileKey], startM, 1440, peakWatts);
            trackApplianceUsage(profileKey, startM, 1440, niceName, peakWatts);

            const nextKey = NEXT_DAY_MAP[profileKey];
            if (nextKey) {
                const remaining = endM - 1440;
                const weight = OVERFLOW_WEIGHTS[profileKey] || 1.0;
                const weightedWatts = watts * weight;
                const weightedPeak = peakWatts * weight;

                addLoadToProfile(aggregatedData[nextKey], 0, remaining, weightedWatts);
                addLoadToProfile(peakLoadData[nextKey], 0, remaining, weightedPeak);
                trackApplianceUsage(nextKey, 0, remaining, niceName, weightedPeak);

                hasOverflowMap[nextKey] = true;
            }
        }
    }

    // ======================================================
    // 3. LOAD DATA & CALCULATE
    // ======================================================
    const configStr = localStorage.getItem("simulationConfig");
    let validIDs = [];
    if (configStr) {
        try { validIDs = JSON.parse(configStr).map(item => item.id); } catch(e){}
    }

    validIDs.forEach(id => {
        const key = "sim_" + id;
        const savedJson = localStorage.getItem(key);

        if (savedJson) {
            try {
                const item = JSON.parse(savedJson);
                const basePower = parseInt(item.power) || 0;
                const qty = parseInt(item.quantity) || 1;
                const niceName = id.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

                // A. REGULAR MODE
                if (item.mode === 'regular' && item.schedules) {
                    const totalLoad = basePower * qty;

                    // APPLY THERMOSTAT LOGIC FOR SCHEDULES (Simplification: Average it out)
                    // Since schedules are usually long blocks, we use the average consumption ratio
                    // But keep Peak kVA at max.
                    let avgLoad = totalLoad;
                    const thermo = THERMOSTAT_CONFIG[id];
                    if (thermo) {
                        // Estimate: (Ramp + Maint) / Total Time?
                        // For Schedule mode, it's safer to just assume a conservative duty cycle
                        // e.g. 0.6 for Air Fryer, 0.5 for Oven
                        // Let's use the maintRatio + 10% buffer as a rough average
                        avgLoad = totalLoad * (thermo.maintRatio + 0.1);
                        if(avgLoad > totalLoad) avgLoad = totalLoad;
                    }

                    for (const [k, slots] of Object.entries(item.schedules)) {
                        slots.forEach(s => {
                            const start = getMinutes(s.start);
                            const end = getMinutes(s.end);
                            let duration = end - start;
                            if (duration < 0) duration += 1440;

                            distributeLoad(k, start, duration, avgLoad, totalLoad, niceName);
                        });
                    }
                }

                // B. OCCASIONAL MODE
                else if (item.mode === 'occasional' && item.habits) {
                    if (!averagedAppliances.includes(niceName)) averagedAppliances.push(niceName);

                    const IS_DISHWASHER = (id === 'dishwasher');
                    const IS_WASHING_MACHINE = (id === 'washing_machine');
                    const IS_CLOTHES_DRYER = (id === 'clothes_dryer');
                    const IS_AC = ['kitchen_ac', 'living_room_ac', 'bedroom_ac'].includes(id);
                    const IS_WATER_HEATER = (id === 'water_heater');
                    const IS_HEAT_PUMP = (id === 'heat_pump');
                    const IS_COFFEE_MACHINE = (id === 'coffee_machine');
                    const IS_EV_CHARGER = (id === 'ev_charger');
                    const IS_STOVE = (id === 'electric_stove');

                    let totalLoad = basePower;
                    if (IS_AC) totalLoad = basePower * qty;

                    // 1. HEATER LOGIC
                    if (IS_WATER_HEATER || IS_HEAT_PUMP) {
                        // ... (Heater logic unchanged) ...
                        let heaterSpecs;
                        if (IS_HEAT_PUMP) {
                            heaterSpecs = HEAT_PUMP_MODELS[item.typeIndex] || HEAT_PUMP_MODELS[0];
                        } else {
                            heaterSpecs = WATER_HEATER_MODELS[item.typeIndex] || WATER_HEATER_MODELS[1];
                        }
                        const pooledVol = heaterSpecs.vol * qty;
                        const pooledStandby = heaterSpecs.standby * qty;
                        const demandProfiles = {};
                        for (const k of Object.keys(aggregatedData)) { demandProfiles[k] = new Array(1440).fill(0); }

                        item.habits.forEach(habit => {
                            const season = habit.season;
                            const dayType = habit.dayType;
                            const startM = getMinutes(habit.time);
                            const duration = habit.duration || 10;
                            let relevantDays = (dayType === 'weekday') ? 5 : 1;
                            let multiplier = 0;
                            if (habit.period === 'week') multiplier = habit.frequency / relevantDays;
                            else if (habit.period === 'month') multiplier = habit.frequency / (relevantDays * 4.333);

                            for (const key of Object.keys(demandProfiles)) {
                                const [gSeason, gDay] = key.split('-');
                                if (season !== 'year' && season !== gSeason) continue;
                                if (dayType !== gDay) continue;
                                const isWinter = (gSeason === 'winter');
                                const inletTemp = isWinter ? 10 : 20;
                                const targetTemp = 60;
                                const deltaT = targetTemp - inletTemp;
                                const wattsPerLiter = deltaT * 1.163;
                                const showerTemp = 40;
                                const hotRatio = (showerTemp - inletTemp) / (targetTemp - inletTemp);
                                const flowRateHot = 10 * hotRatio;
                                const drainWatts = (flowRateHot * wattsPerLiter * 60) * multiplier;
                                for (let m = 0; m < duration; m++) {
                                    let t = startM + m;
                                    if (t < 1440) demandProfiles[key][t] += drainWatts;
                                }
                            }
                        });

                        for (const [profileKey, demandArray] of Object.entries(demandProfiles)) {
                            const isWinter = profileKey.includes('winter');
                            const maxCapacityWh = pooledVol * (60 - (isWinter?10:20)) * 1.163;
                            const currentCOP = IS_HEAT_PUMP ? (isWinter ? heaterSpecs.copWinter : heaterSpecs.copSummer) : 1.0;
                            const standardWatts = heaterSpecs.watts * qty;
                            const backupWatts = IS_HEAT_PUMP ? (heaterSpecs.backupWatts * qty) : standardWatts;
                            let energyDeficitWh = 0;

                            for (let m = 0; m < 1440 + 300; m++) {
                                const currentM = m % 1440;
                                const demandWatts = (m < 1440) ? demandArray[m] : 0;
                                const drainWh = demandWatts / 60;
                                energyDeficitWh += drainWh;
                                if (energyDeficitWh > maxCapacityWh) energyDeficitWh = maxCapacityWh;
                                const isPanic = (energyDeficitWh / maxCapacityWh) > 0.8;
                                let activePower = 0;
                                let activeEfficiency = 1.0;
                                if (energyDeficitWh > 0.5) {
                                    if (IS_HEAT_PUMP) {
                                        if (isPanic) { activePower = backupWatts; activeEfficiency = 1.0; }
                                        else { activePower = standardWatts; activeEfficiency = currentCOP; }
                                    } else { activePower = standardWatts; activeEfficiency = 1.0; }
                                }
                                const potentialRecoveryWh = (activePower * activeEfficiency) / 60;
                                let heatingDrawWatts = 0;
                                if (potentialRecoveryWh >= energyDeficitWh) {
                                    heatingDrawWatts = (energyDeficitWh * 60) / activeEfficiency;
                                    energyDeficitWh = 0;
                                } else {
                                    heatingDrawWatts = activePower;
                                    energyDeficitWh -= potentialRecoveryWh;
                                }
                                const totalDrawWatts = heatingDrawWatts + pooledStandby;
                                let label = niceName + " (Standby)";
                                if (heatingDrawWatts > 10) label = niceName + (isPanic && IS_HEAT_PUMP ? " (Backup)" : " (Heating)");

                                if (m < 1440) {
                                    aggregatedData[profileKey][currentM] += totalDrawWatts;
                                    peakLoadData[profileKey][currentM] += totalDrawWatts;
                                    trackApplianceUsage(profileKey, currentM, currentM+1, label, totalDrawWatts);
                                } else {
                                    const nextKey = NEXT_DAY_MAP[profileKey];
                                    if (nextKey) {
                                        const weight = OVERFLOW_WEIGHTS[profileKey] || 1.0;
                                        const extraLoad = Math.max(0, heatingDrawWatts);
                                        if (extraLoad > 0) {
                                            aggregatedData[nextKey][currentM] += (extraLoad * weight);
                                            peakLoadData[nextKey][currentM] += (extraLoad * weight);
                                            trackApplianceUsage(nextKey, currentM, currentM+1, label, (extraLoad * weight));
                                        }
                                    }
                                }
                            }
                        }
                        return; // Done Heater
                    }

                    // 2. COFFEE MACHINE LOGIC
                    if (IS_COFFEE_MACHINE) {
                        // ... (Coffee Logic Unchanged) ...
                        const machineWatts = parseInt(item.power);
                        const warmWatts = machineWatts * COFFEE_SPECS.warmRatio;
                        const isDrip = (item.typeIndex === 3);
                        const minutesPerCup = isDrip ? 2 : 1;

                        for (const profileKey of Object.keys(aggregatedData)) {
                            const [gSeason, gDay] = profileKey.split('-');
                            let dayHabits = item.habits.filter(h => {
                                const seasonMatch = (h.season === 'year' || h.season === gSeason);
                                const dayMatch = (h.dayType === gDay);
                                return seasonMatch && dayMatch;
                            });
                            dayHabits.sort((a, b) => getMinutes(a.time) - getMinutes(b.time));

                            let lastCupFinishTime = -9999;

                            dayHabits.forEach(habit => {
                                const startM = getMinutes(habit.time);
                                const daysInGroup = (habit.dayType === 'weekday') ? 5 : 1;
                                let totalCupsInPeriod = habit.frequency;
                                if(habit.period === 'month') totalCupsInPeriod = habit.frequency / 4.333;

                                const avgDailyCups = totalCupsInPeriod / daysInGroup;
                                const baseCups = Math.floor(avgDailyCups);
                                const remainder = avgDailyCups - baseCups;

                                let currentMinute = startM;

                                if (isDrip && avgDailyCups > 0) {
                                    const warmupProb = Math.min(1.0, avgDailyCups);
                                    for(let w=0; w<2; w++) {
                                        let t = currentMinute + w;
                                        if(t < 1440) {
                                            addToSpecificMinute(aggregatedData[profileKey], t, machineWatts * warmupProb);
                                            addToSpecificMinute(peakLoadData[profileKey], t, machineWatts);
                                            trackApplianceUsage(profileKey, t, t+1, niceName + " (Warmup)", machineWatts);
                                        }
                                    }
                                    currentMinute += 2;
                                }

                                for(let b=0; b<baseCups; b++) {
                                    for(let m=0; m<minutesPerCup; m++) {
                                        let t = currentMinute + m;
                                        let power = machineWatts;
                                        if(!isDrip) {
                                            if (b === 0 && (startM - lastCupFinishTime) <= COFFEE_SPECS.cooldownMinutes) power = warmWatts;
                                            else if (b > 0) power = warmWatts;
                                        }
                                        if(t < 1440) {
                                            addToSpecificMinute(aggregatedData[profileKey], t, power * 1.0);
                                            addToSpecificMinute(peakLoadData[profileKey], t, power);
                                            trackApplianceUsage(profileKey, t, t+1, niceName, power);
                                        }
                                    }
                                    currentMinute += minutesPerCup;
                                }

                                if(remainder > 0) {
                                    for(let m=0; m<minutesPerCup; m++) {
                                        let t = currentMinute + m;
                                        let power = machineWatts;
                                        if(!isDrip && (baseCups > 0 || (startM - lastCupFinishTime) <= COFFEE_SPECS.cooldownMinutes)) {
                                            power = warmWatts;
                                        }
                                        if(t < 1440) {
                                            addToSpecificMinute(aggregatedData[profileKey], t, power * remainder);
                                            addToSpecificMinute(peakLoadData[profileKey], t, power);
                                            trackApplianceUsage(profileKey, t, t+1, niceName, power);
                                        }
                                    }
                                    currentMinute += minutesPerCup;
                                }
                                lastCupFinishTime = currentMinute;
                            });
                        }
                        return; // Done Coffee
                    }

                    // 3. DISHWASHER LOGIC
                    if (IS_DISHWASHER) {
                        // ... (Dishwasher Logic Unchanged) ...
                        const dwDurationMult = (item.typeIndex === 0) ? 0.8 : 1.4;
                        const DW_PROGRAMS = {
                            heavy: { phases: [{i:1.0, d:30}, {i:0.1, d:60}, {i:0.8, d:30}] },
                            normal: { phases: [{i:0.9, d:20}, {i:0.1, d:50}, {i:0.6, d:20}] },
                            eco:   { phases: [{i:0.6, d:15}, {i:0.05, d:160}, {i:0.5, d:20}] },
                            quick: { phases: [{i:1.0, d:30}] }
                        };

                        item.habits.forEach(habit => {
                            const startM = getMinutes(habit.time);
                            let relevantDays = (habit.dayType === 'weekday') ? 5 : 1;
                            let freq = habit.frequency || 1;
                            let frequencyPerDay = 0;
                            if (habit.period === 'week') frequencyPerDay = freq / relevantDays;
                            else if (habit.period === 'month') frequencyPerDay = freq / (relevantDays * 4.333);

                            const density = frequencyPerDay;

                            if (habit.program) {
                                const program = DW_PROGRAMS[habit.program];
                                if (program) {
                                    let currentOffset = 0;
                                    program.phases.forEach(phase => {
                                        const phaseWatts = (phase.i * totalLoad);
                                        const avgPhaseWatts = phaseWatts * density;
                                        const peakPhaseWatts = phaseWatts * Math.ceil(density);
                                        const pDur = Math.round(phase.d * dwDurationMult);

                                        for (const graphKey of Object.keys(aggregatedData)) {
                                            const [gSeason, gDay] = graphKey.split('-');
                                            if (habit.season !== 'year' && habit.season !== gSeason) continue;
                                            if (habit.dayType !== gDay) continue;

                                            distributeLoad(graphKey, startM + currentOffset, pDur, avgPhaseWatts, peakPhaseWatts, niceName);
                                        }
                                        currentOffset += pDur;
                                    });
                                }
                            }
                        });
                        return; // Done Dishwasher
                    }

                    // 4. WASHING MACHINE LOGIC
                    if (IS_WASHING_MACHINE) {
                        // ... (Washing Machine Logic Unchanged) ...
                        const WM_PROGRAMS = {
                            cotton_60: { phases: [{i:1.0, d:30}, {i:0.1, d:120}, {i:0.4, d:30}] },
                            cotton_40: { phases: [{i:1.0, d:15}, {i:0.1, d:90},  {i:0.4, d:15}] },
                            eco:       { phases: [{i:0.8, d:20}, {i:0.05, d:170},{i:0.4, d:20}] },
                            quick_30:  { phases: [{i:1.0, d:5},  {i:0.15, d:15}, {i:0.5, d:10}] }
                        };

                        item.habits.forEach(habit => {
                            const startM = getMinutes(habit.time);
                            let relevantDays = (habit.dayType === 'weekday') ? 5 : 1;
                            let freq = habit.frequency || 1;
                            let frequencyPerDay = 0;
                            if (habit.period === 'week') frequencyPerDay = freq / relevantDays;
                            else if (habit.period === 'month') frequencyPerDay = freq / (relevantDays * 4.333);

                            const density = frequencyPerDay;

                            if (habit.program) {
                                const program = WM_PROGRAMS[habit.program];
                                if (program) {
                                    let currentOffset = 0;
                                    program.phases.forEach(phase => {
                                        const phaseWatts = (phase.i * totalLoad);
                                        const avgPhaseWatts = phaseWatts * density;
                                        const peakPhaseWatts = phaseWatts * Math.ceil(density);
                                        const pDur = phase.d;

                                        for (const graphKey of Object.keys(aggregatedData)) {
                                            const [gSeason, gDay] = graphKey.split('-');
                                            if (habit.season !== 'year' && habit.season !== gSeason) continue;
                                            if (habit.dayType !== gDay) continue;

                                            distributeLoad(graphKey, startM + currentOffset, pDur, avgPhaseWatts, peakPhaseWatts, niceName);
                                        }
                                        currentOffset += pDur;
                                    });
                                }
                            }
                        });
                        return; // Done Washing Machine
                    }

                    if (IS_CLOTHES_DRYER) {
                        // Model 2 is Heat Pump (index 2), which takes 1.5x longer
                        const dryerDurationMult = (item.typeIndex === 2) ? 1.5 : 1.0;

                        item.habits.forEach(habit => {
                            const startM = getMinutes(habit.time);
                            let relevantDays = (habit.dayType === 'weekday') ? 5 : 1;
                            let freq = habit.frequency || 1;
                            let frequencyPerDay = 0;
                            if (habit.period === 'week') frequencyPerDay = freq / relevantDays;
                            else if (habit.period === 'month') frequencyPerDay = freq / (relevantDays * 4.333);

                            const density = frequencyPerDay;

                            if (habit.program) {
                                const program = CLOTHES_DRYER_PROGRAMS[habit.program];
                                if (program) {
                                    let currentOffset = 0;
                                    program.phases.forEach(phase => {
                                        // Calculate Load
                                        const phaseWatts = (phase.i * totalLoad);
                                        const avgPhaseWatts = phaseWatts * density;
                                        const peakPhaseWatts = phaseWatts * Math.ceil(density);

                                        // Calculate Duration (Applying Heat Pump Multiplier)
                                        const pDur = Math.round(phase.d * dryerDurationMult);

                                        for (const graphKey of Object.keys(aggregatedData)) {
                                            const [gSeason, gDay] = graphKey.split('-');
                                            if (habit.season !== 'year' && habit.season !== gSeason) continue;
                                            if (habit.dayType !== gDay) continue;

                                            distributeLoad(graphKey, startM + currentOffset, pDur, avgPhaseWatts, peakPhaseWatts, niceName);
                                        }
                                        currentOffset += pDur;
                                    });
                                }
                            }
                        });
                        return; // Done Clothes Dryer
                    }

                    if (IS_EV_CHARGER) {
                        item.habits.forEach(habit => {
                            const startM = getMinutes(habit.time);
                            let relevantDays = (habit.dayType === 'weekday') ? 5 : 1;
                            let freq = habit.frequency || 1;
                            let frequencyPerDay = 0;
                            if (habit.period === 'week') frequencyPerDay = freq / relevantDays;
                            else if (habit.period === 'month') frequencyPerDay = freq / (relevantDays * 4.333);

                            const density = frequencyPerDay;

                            if (habit.program) {
                                const program = EV_CHARGER_PROGRAMS[habit.program];
                                if (program) {
                                    // Calculate Duration in Minutes: (kWh * 1000 / Watts) * 60
                                    // item.power is the wattage of the selected charger (e.g., 7400)
                                    const safeLoad = (totalLoad > 0) ? totalLoad : 2300;
                                    const requiredMins = (program.kwh * 1000 / totalLoad) * 60;
                                    const duration = Math.round(requiredMins);

                                    const avgWatts = totalLoad * density;
                                    const peakWatts = totalLoad; // Even if rare, when it's on, it pulls full power

                                    for (const graphKey of Object.keys(aggregatedData)) {
                                        const [gSeason, gDay] = graphKey.split('-');
                                        if (habit.season !== 'year' && habit.season !== gSeason) continue;
                                        if (habit.dayType !== gDay) continue;

                                        distributeLoad(graphKey, startM, duration, avgWatts, peakWatts, niceName);
                                    }
                                }
                            }
                        });
                        return; // Done EV Charger
                    }
                    if (IS_STOVE) {
                        item.habits.forEach(habit => {
                            const startM = getMinutes(habit.time);
                            let relevantDays = (habit.dayType === 'weekday') ? 5 : 1;
                            let multiplier = 0;
                            if (habit.period === 'week') multiplier = habit.frequency / relevantDays;
                            else if (habit.period === 'month') multiplier = habit.frequency / (relevantDays * 4.333);

                            if (habit.program) {
                                const prog = STOVE_PROGRAMS[habit.program];
                                if (prog) {
                                    // 1. Determine Base Power (User Input = Max Power of Largest Burner)
                                    // totalLoad comes from the input field on the simulation page
                                    const userMaxPower = (totalLoad > 0) ? totalLoad : 2000;

                                    // 2. Apply Burner Size Ratio (Small vs Medium vs Large)
                                    const sizeRatio = STOVE_SIZE_RATIOS[prog.size] || 1.0;
                                    const maxBurnerWatts = userMaxPower * sizeRatio;

                                    // 3. Determine Target Power (Heat Level: Low/Med/High)
                                    const targetWatts = maxBurnerWatts * prog.ratio;

                                    // 4. Ramp Up Logic (UPDATED)
                                    const modelIdx = item.typeIndex || 0; // 0=Iron, 1=Vitro/Induction, 2=Portable

                                    let rampDur = 0;

                                    // FIX: Apply Ramp Up to ALL models if not on 'High' heat.
                                    // This ensures the graph shows the "Spike -> Drop" shape.
                                    if (prog.ratio < 1.0) {
                                        if (modelIdx === 0) {
                                            // Cast Iron: Slow to heat up (10 mins)
                                            rampDur = 10;
                                        } else {
                                            // Glass Ceramic / Induction: Faster (5 mins) but still needs a spike
                                            rampDur = 5;
                                        }
                                    }

                                    let duration = habit.duration || 20;

                                    // Safety: Ramp cannot be longer than the total duration
                                    if (rampDur > duration) rampDur = duration;

                                    let maintDur = duration - rampDur;

                                    for (const graphKey of Object.keys(aggregatedData)) {
                                        const [gSeason, gDay] = graphKey.split('-');
                                        if (habit.season !== 'year' && habit.season !== gSeason) continue;
                                        if (habit.dayType !== gDay) continue;

                                        // Phase A: Ramp Up (Spike at Max Power)
                                        // This draws the high "mountain" at the start
                                        if (rampDur > 0) {
                                            const rAvg = maxBurnerWatts * multiplier;
                                            const rPeak = maxBurnerWatts;
                                            distributeLoad(graphKey, startM, rampDur, rAvg, rPeak, niceName + " (Heating)");
                                        }

                                        // Phase B: Cooking (Drop to Target Power)
                                        // This draws the lower "plateau" for the rest of the time
                                        if (maintDur > 0) {
                                            const mAvg = targetWatts * multiplier;
                                            const mPeak = maxBurnerWatts; // Peak remains high because thermostat cycles on/off
                                            distributeLoad(graphKey, startM + rampDur, maintDur, mAvg, mPeak, niceName);
                                        }
                                    }
                                }
                            }
                        });
                        return; // Done Stove
                    }
                    // 5. STANDARD APPLIANCES (Fallback with new Thermostat Logic)
                    item.habits.forEach(habit => {
                        const startM = getMinutes(habit.time);
                        let relevantDays = (habit.dayType === 'weekday') ? 5 : 1;
                        let multiplier = 0;
                        if (habit.period === 'week') multiplier = habit.frequency / relevantDays;
                        else if (habit.period === 'month') multiplier = habit.frequency / (relevantDays * 4.333);

                        // --- SMART THERMOSTAT LOGIC ---
                        const thermo = THERMOSTAT_CONFIG[id];

                        if (IS_AC && habit.program) {
                            const mode = AC_MODES[habit.program];
                            const intensity = mode ? mode.intensity : 1.0;
                            const fullWatts = totalLoad * intensity;
                            const avgWatts = fullWatts * multiplier;

                            let duration = habit.duration || 60;
                            for (const graphKey of Object.keys(aggregatedData)) {
                                const [gSeason, gDay] = graphKey.split('-');
                                if (habit.season !== 'year' && habit.season !== gSeason) continue;
                                if (habit.dayType !== gDay) continue;
                                distributeLoad(graphKey, startM, duration, avgWatts, fullWatts, niceName);
                            }
                        }
                        else if (thermo) {
                            // SPLIT INTO RAMP AND MAINTENANCE
                            let fullDuration = habit.duration || 30;
                            let rampDur = Math.min(fullDuration, thermo.rampMinutes);
                            let maintDur = fullDuration - rampDur;

                            // Phase 1: Ramp Up (100% Power)
                            // Peak is 100%, Avg is 100% * multiplier
                            const rampAvg = totalLoad * multiplier;
                            const rampPeak = totalLoad;

                            // Phase 2: Maintenance (Cycling Power)
                            // Peak is 100% (when on), Avg is (100% * ratio) * multiplier
                            const maintAvg = (totalLoad * thermo.maintRatio) * multiplier;
                            const maintPeak = totalLoad; // Still spikes to max

                            for (const graphKey of Object.keys(aggregatedData)) {
                                const [gSeason, gDay] = graphKey.split('-');
                                if (habit.season !== 'year' && habit.season !== gSeason) continue;
                                if (habit.dayType !== gDay) continue;

                                // Plot Ramp
                                if (rampDur > 0) {
                                    distributeLoad(graphKey, startM, rampDur, rampAvg, rampPeak, niceName + " (Heating)");
                                }

                                // Plot Maintenance
                                if (maintDur > 0) {
                                    distributeLoad(graphKey, startM + rampDur, maintDur, maintAvg, maintPeak, niceName);
                                }
                            }
                        }
                        else {
                            // Standard Constant Load (Lights, TV, etc.)
                            let duration = habit.duration;
                            const fullWatts = totalLoad;
                            const avgWatts = totalLoad * multiplier;

                            for (const graphKey of Object.keys(aggregatedData)) {
                                const [gSeason, gDay] = graphKey.split('-');
                                if (habit.season !== 'year' && habit.season !== gSeason) continue;
                                if (habit.dayType !== gDay) continue;
                                distributeLoad(graphKey, startM, duration, avgWatts, fullWatts, niceName);
                            }
                        }
                    });
                }
            } catch (e) { console.warn("Error processing", id, e); }
        }
    });

    // ======================================================
    // 4. BILL & PEAK POWER CALCULATION
    // ======================================================
    function toKwh(w) { return (w/1000)/60; }

    function calcCostForProfile(data, dt, szn, tariffType, rates, cycleType) {
        let cost=0, kwh=0, empty=0, out=0, full=0, peak=0;
        for (let i=0; i<1440; i++) {
            const k = toKwh(data[i]);
            kwh += k;
            if (tariffType === 'simple') {
                cost += k * rates.simple;
            } else {
                const zone = getZone(i, tariffType, cycleType, szn, dt);
                if (zone === 'empty') { cost += k * rates.empty; empty += k; }
                else if (zone === 'out') { cost += k * rates.out; out += k; }
                else if (zone === 'full') { cost += k * rates.full; full += k; }
                else if (zone === 'peak') { cost += k * rates.peak; peak += k; }
            }
        }
        return { cost, kwh, empty, out, full, peak };
    }

    function calculateBill() {
        let globalMaxWatts = 0;
        let peakDetails = { time: 0, profile: '', value: 0 };
        for (const [profileKey, loadArray] of Object.entries(peakLoadData)) {
            for (let i = 0; i < 1440; i++) {
                if (loadArray[i] > globalMaxWatts) {
                    globalMaxWatts = loadArray[i];
                    peakDetails = { time: i, profile: profileKey, value: loadArray[i] };
                }
            }
        }
        let selTier = POWER_TIERS.find(t => globalMaxWatts <= t.limit) || POWER_TIERS[POWER_TIERS.length-1];
        if(globalMaxWatts === 0) selTier = {kva:0, price_simple:0, price_bi_tri:0};

        document.getElementById("peak-power-display").textContent = `${selTier.kva} kVA`;

        const tooltipEl = document.getElementById("peak-tooltip-content");
        if (globalMaxWatts > 0 && tooltipEl) {
            const timeStr = minutesToTime(peakDetails.time);
            const prettyProfile = peakDetails.profile.replace('-', ' ').toUpperCase();

            const culpritList = activeAppliancesMap[peakDetails.profile][peakDetails.time] || [];
            const validCulprits = culpritList.filter(c => c && !isNaN(c.watts));

            validCulprits.sort((a, b) => b.watts - a.watts);

            const listHTML = validCulprits.map(c =>
                `<li>${c.name}: <strong>${Math.round(c.watts)} W</strong></li>`
            ).join('');

            tooltipEl.innerHTML = `
                <span class="tooltip-title">Max Load: ${Math.round(globalMaxWatts)}W</span>
                Occurred during <strong>${prettyProfile}</strong> at <strong>${timeStr}</strong>.<br>
                Active appliances: <ul class="tooltip-list">${listHTML}</ul>
                <span class="tooltip-hint">Tip: Avoid running these together!</span>
            `;
        } else {
            if(tooltipEl) tooltipEl.innerHTML = "No data available.";
        }

        let std = RATES_STD;
        if (selTier.kva <= 2.3) std = { ...RATES_STD, simple: RATES_LOW.simple };
        if (selTier.tri_only) std = { ...RATES_STD, tri: RATES_HIGH.tri };

        const tariffPlans = [
            { id: 'simple',      name: 'Simple Tariff',       fixed: selTier.price_simple, rates: { simple: std.simple }, type: 'simple', cycle: 'daily' },
            { id: 'bi-daily',    name: 'Bi-Time Daily',       fixed: selTier.price_bi_tri, rates: std.bi,     type: 'bi',     cycle: 'daily' },
            { id: 'bi-weekly',   name: 'Bi-Time Weekly',      fixed: selTier.price_bi_tri, rates: std.bi,     type: 'bi',     cycle: 'weekly' },
            { id: 'tri-daily',   name: 'Tri-Time Daily',      fixed: selTier.price_bi_tri, rates: std.tri,    type: 'tri',    cycle: 'daily' },
            { id: 'tri-weekly',  name: 'Tri-Time Weekly',     fixed: selTier.price_bi_tri, rates: std.tri,    type: 'tri',    cycle: 'weekly' }
        ];

        const grid = document.getElementById('tariff-grid');
        grid.innerHTML = "";
        let bestPrice = Infinity, bestId = "";

        tariffPlans.forEach(plan => {
            if (plan.fixed === null) return;
            let summerCostTotal = 0, winterCostTotal = 0;
            let summerStats = { kwh: 0, empty: 0, out: 0, full: 0, peak: 0 };
            let winterStats = { kwh: 0, empty: 0, out: 0, full: 0, peak: 0 };

            for (const [key, weight] of Object.entries(WEIGHTS)) {
                const [szn, dt] = key.split('-');
                const res = calcCostForProfile(aggregatedData[key], dt, szn, plan.type, plan.rates, plan.cycle);
                const weightedCost = res.cost * weight;
                if (szn === 'summer') {
                    summerCostTotal += weightedCost;
                    summerStats.kwh += res.kwh * weight;
                    summerStats.empty += res.empty * weight;
                    summerStats.out += res.out * weight;
                    summerStats.full += res.full * weight;
                    summerStats.peak += res.peak * weight;
                } else {
                    winterCostTotal += weightedCost;
                    winterStats.kwh += res.kwh * weight;
                    winterStats.empty += res.empty * weight;
                    winterStats.out += res.out * weight;
                    winterStats.full += res.full * weight;
                    winterStats.peak += res.peak * weight;
                }
            }
            const monthlyFixed = plan.fixed * 30;
            const avgSummerMonthCost = (summerCostTotal / 5) + monthlyFixed;
            const avgWinterMonthCost = (winterCostTotal / 7) + monthlyFixed;
            const totalAnnualCost = (summerCostTotal + winterCostTotal) + (plan.fixed * 30 * 12);

            if(totalAnnualCost < bestPrice && totalAnnualCost > 0) {
                bestPrice = totalAnnualCost;
                bestId = plan.id;
            }

            function getRow(label, kwhTotal, monthsCount) {
                const avg = kwhTotal / monthsCount;
                return `<div class="detail-row"><span class="detail-label">${label}</span><span class="detail-val">${avg.toFixed(1)} kWh</span></div>`;
            }

            let summerBreakdown = `<div style="margin-top:10px; border-bottom:1px solid #555; margin-bottom:5px; color:#ff9800; font-weight:bold;">☀️ Summer (Avg/Month)</div>`;
            summerBreakdown += getRow('Total', summerStats.kwh, 5);
            if(plan.type !== 'simple') {
                summerBreakdown += getRow('Empty', summerStats.empty, 5);
                if(plan.type === 'bi') summerBreakdown += getRow('Out of Empty', summerStats.out, 5);
                if(plan.type === 'tri') {
                    summerBreakdown += getRow('Full', summerStats.full, 5);
                    summerBreakdown += getRow('Peak', summerStats.peak, 5);
                }
            }

            let winterBreakdown = `<div style="margin-top:10px; border-bottom:1px solid #555; margin-bottom:5px; color:#00bcd4; font-weight:bold;">❄️ Winter (Avg/Month)</div>`;
            winterBreakdown += getRow('Total', winterStats.kwh, 7);
            if(plan.type !== 'simple') {
                winterBreakdown += getRow('Empty', winterStats.empty, 7);
                if(plan.type === 'bi') winterBreakdown += getRow('Out of Empty', winterStats.out, 7);
                if(plan.type === 'tri') {
                    winterBreakdown += getRow('Full', winterStats.full, 7);
                    winterBreakdown += getRow('Peak', winterStats.peak, 7);
                }
            }

            const card = document.createElement('div');
            card.className = `tariff-card ${plan.id}`;
            card.innerHTML = `
                <div class="tariff-name">${plan.name}</div>
                <div class="price-display">
                     <div class="price-item"><span class="price-label">Summer (Avg)</span><span class="price-value">${avgSummerMonthCost.toFixed(2)}€</span></div>
                     <div class="price-item"><span class="price-label">Winter (Avg)</span><span class="price-value">${avgWinterMonthCost.toFixed(2)}€</span></div>
                </div>
                <button class="see-more-btn" onclick="this.nextElementSibling.classList.toggle('show')">See Breakdown ▼</button>
                <div class="details-container">
                    <div class="detail-row"><span class="detail-label">Fixed Cost</span><span class="detail-val">${monthlyFixed.toFixed(2)} €</span></div>
                    <div class="detail-row"><span class="detail-label" style="color:#ffd700">Contract</span><span class="detail-val" style="color:#ffd700">${selTier.kva} kVA</span></div>
                    ${summerBreakdown}
                    ${winterBreakdown}
                </div>
            `;
            grid.appendChild(card);
        });
        if(bestId) {
            const best = document.querySelector(`.tariff-card.${bestId}`);
            if(best) {
                best.classList.add('best-option');
                best.innerHTML += `<div class="best-badge">Best Deal</div>`;
            }
        }

        // Save simulation summary for history
        saveSimulationSummary(selTier, tariffPlans, bestId, bestPrice);
    }

    function saveSimulationSummary(selTier, tariffPlans, bestId, bestPrice) {
        // Get all tariff costs for the chart
        const monthlyCosts = [];
        const planNames = [];
        const tariffDetails = [];
        let totalKwhSummer = 0, totalKwhWinter = 0;
        
        tariffPlans.forEach((plan, idx) => {
            if (plan.fixed !== null) {
                let summerCostTotal = 0, winterCostTotal = 0;
                let summerKwh = 0, winterKwh = 0;
                for (const [key, weight] of Object.entries(WEIGHTS)) {
                    const [szn, dt] = key.split('-');
                    const res = calcCostForProfile(aggregatedData[key], dt, szn, plan.type, plan.rates, plan.cycle);
                    const weightedCost = res.cost * weight;
                    if (szn === 'summer') {
                        summerCostTotal += weightedCost;
                        summerKwh += res.kwh * weight;
                    } else {
                        winterCostTotal += weightedCost;
                        winterKwh += res.kwh * weight;
                    }
                }
                if (idx === 0) {
                    totalKwhSummer = summerKwh;
                    totalKwhWinter = winterKwh;
                }
                const monthlyFixed = plan.fixed * 30;
                const avgSummerMonthCost = (summerCostTotal / 5) + monthlyFixed;
                const avgWinterMonthCost = (winterCostTotal / 7) + monthlyFixed;
                const avgMonthlyCost = (avgSummerMonthCost * 5 + avgWinterMonthCost * 7) / 12;
                
                monthlyCosts.push(avgMonthlyCost);
                planNames.push(plan.name);
                tariffDetails.push({
                    name: plan.name,
                    summerPrice: avgSummerMonthCost,
                    winterPrice: avgWinterMonthCost
                });
            }
        });

        // Get the best plan's monthly cost
        let bestMonthlyCost = 0;
        if (bestId) {
            const bestPlan = tariffPlans.find(p => p.id === bestId);
            if (bestPlan && bestPlan.fixed !== null) {
                let summerCostTotal = 0, winterCostTotal = 0;
                for (const [key, weight] of Object.entries(WEIGHTS)) {
                    const [szn, dt] = key.split('-');
                    const res = calcCostForProfile(aggregatedData[key], dt, szn, bestPlan.type, bestPlan.rates, bestPlan.cycle);
                    const weightedCost = res.cost * weight;
                    if (szn === 'summer') {
                        summerCostTotal += weightedCost;
                    } else {
                        winterCostTotal += weightedCost;
                    }
                }
                const monthlyFixed = bestPlan.fixed * 30;
                const avgSummerMonthCost = (summerCostTotal / 5) + monthlyFixed;
                const avgWinterMonthCost = (winterCostTotal / 7) + monthlyFixed;
                bestMonthlyCost = (avgSummerMonthCost * 5 + avgWinterMonthCost * 7) / 12;
            }
        }

        // Calculate average monthly consumption
        const avgMonthlyConsumption = ((totalKwhSummer / 5) * 5 + (totalKwhWinter / 7) * 7) / 12;

        // Create simulation summary
        const simulationSummary = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            name: '', // Will be set to "Simulation #X" by default
            icon: '🏠', // Default icon
            peakPower: selTier.kva,
            bestPlan: bestId || '',
            bestMonthlyCost: bestMonthlyCost,
            monthlyCosts: monthlyCosts,
            planNames: planNames,
            tariffDetails: tariffDetails,
            avgMonthlyConsumption: avgMonthlyConsumption,
            config: JSON.parse(localStorage.getItem("simulationConfig") || "[]")
        };

        // Get existing simulations
        let simulations = [];
        try {
            const saved = localStorage.getItem("simulationHistory");
            if (saved) {
                simulations = JSON.parse(saved);
            }
        } catch(e) {
            console.error("Error loading simulation history", e);
        }

        // Add new simulation at the beginning
        simulations.unshift(simulationSummary);

        // Keep only last 50 simulations
        if (simulations.length > 50) {
            simulations = simulations.slice(0, 50);
        }

        // Save back to localStorage
        localStorage.setItem("simulationHistory", JSON.stringify(simulations));
    }

    calculateBill();

    // ======================================================
    // 5. COLORS & ZONES
    // ======================================================
    const COLORS = { 'empty': '#2f7e31', 'out': '#baab26', 'full': '#baab26', 'peak': '#b33229', 'simple': '#17679e' };

    function getZone(minute, tariffType, cycleType, season, dayType) {
        if (tariffType === 'simple') return 'simple';
        if (tariffType === 'bi') {
            if (cycleType === 'daily') {
                if (minute < 540 || minute >= 1380) return 'empty';
                return 'out';
            }
            else if (cycleType === 'weekly') {
                if (dayType === 'sunday') return 'empty';
                if (season === 'summer') {
                    if (dayType === 'weekday') return (minute < 420) ? 'empty' : 'out';
                    if (minute < 660 || (minute >= 870 && minute < 1170) || minute >= 1380) return 'empty';
                    return 'out';
                } else {
                    if (dayType === 'weekday') return (minute < 420) ? 'empty' : 'out';
                    if (minute < 690 || (minute >= 840 && minute < 1080) || minute >= 1350) return 'empty';
                    return 'out';
                }
            }
        }
        if (tariffType === 'tri') {
            if (cycleType === 'daily') {
                if (season === 'winter') {
                    if (minute < 540) return 'empty';
                    if (minute < 630 || (minute >= 720 && minute < 1110) || (minute >= 1260 && minute < 1380)) return 'full';
                    if (minute < 720 || minute < 1260) return 'peak';
                    return 'empty';
                } else {
                    if (minute < 540) return 'empty';
                    if (minute < 630 || (minute >= 780 && minute < 1230) || (minute >= 1320 && minute < 1380)) return 'full';
                    if (minute < 780 || minute < 1320) return 'peak';
                    return 'empty';
                }
            }
            else if (cycleType === 'weekly') {
                if (dayType === 'sunday') return 'empty';
                if (season === 'summer') {
                    if (dayType === 'weekday') {
                        if (minute < 420) return 'empty';
                        if (minute < 660 || (minute >= 840 && minute < 1200) || minute >= 1320) return 'full';
                        return 'peak';
                    }
                    if (minute < 660 || (minute >= 870 && minute < 1170) || minute >= 1380) return 'empty';
                    return 'full';
                } else {
                    if (dayType === 'weekday') {
                        if (minute < 420) return 'empty';
                        if (minute < 1140 || minute >= 1320) return 'full';
                        return 'peak';
                    }
                    if (minute < 690 || (minute >= 840 && minute < 1080) || minute >= 1350) return 'empty';
                    return 'full';
                }
            }
        }
        return 'simple';
    }

    // ======================================================
    // 6. CHART RENDERING
    // ======================================================
    const container = document.getElementById('charts-container');

    function getWeightedProfile(target) {
        const result = new Array(1440).fill(0);
        let totalWeight = 0;
        for (const [key, weight] of Object.entries(WEIGHTS)) {
            const [szn, dt] = key.split('-');
            if (target !== 'all' && dt !== target) continue;
            const data = aggregatedData[key];
            for(let i=0; i<1440; i++) result[i] += data[i] * weight;
            totalWeight += weight;
        }
        if(totalWeight > 0) {
            for(let i=0; i<1440; i++) result[i] /= totalWeight;
        }
        return result;
    }

    function getSeasonalWeightedProfile(seasonName) {
        const result = new Array(1440).fill(0);
        let totalWeight = 0;
        for (const [key, weight] of Object.entries(WEIGHTS)) {
            const [szn, dt] = key.split('-');
            if (szn !== seasonName) continue;
            const data = aggregatedData[key];
            for(let i=0; i<1440; i++) result[i] += data[i] * weight;
            totalWeight += weight;
        }
        if(totalWeight > 0) {
            for(let i=0; i<1440; i++) result[i] /= totalWeight;
        }
        return result;
    }

    function renderCharts() {
        activeCharts.forEach(c => c.destroy());
        activeCharts = [];
        container.innerHTML = "";

        function toggleTooltip(wrapper, key) {
            const tip = wrapper.querySelector('.overflow-tooltip');
            if (tip) {
                if (hasOverflowMap[key]) tip.classList.remove('hidden');
                else tip.classList.add('hidden');
            }
        }

        if (currentTariff === 'simple') {
            const yearlyProfile = getWeightedProfile('all');
            const obj = createChartCard("Yearly Average Daily Profile");
            createChartInstance(obj.canvas, yearlyProfile, 'weekday', 'summer');
        } else {
            if (currentCycle === 'daily') {
                ['summer', 'winter'].forEach(szn => {
                    const col = document.createElement('div');
                    col.className = 'season-column';
                    col.innerHTML = `<h2 class="season-header ${szn}">${szn === 'summer' ? '☀️' : '❄️'} ${szn.charAt(0).toUpperCase() + szn.slice(1)}</h2>`;
                    const seasonAvgProfile = getSeasonalWeightedProfile(szn);
                    const card = document.createElement('div');
                    card.className = 'chart-card';
                    card.innerHTML = `<h3>Average Daily Usage</h3><div class="canvas-container"><canvas></canvas></div>`;
                    col.appendChild(card);
                    container.appendChild(col);
                    createChartInstance(card.querySelector('canvas'), seasonAvgProfile, 'weekday', szn);
                });
            } else {
                const seasons = ['summer', 'winter'];
                const days = ['weekday', 'saturday', 'sunday'];
                const labels = {'weekday': 'Monday to Friday', 'saturday': 'Saturday', 'sunday': 'Sunday'};
                seasons.forEach(szn => {
                    const col = document.createElement('div');
                    col.className = 'season-column';
                    col.innerHTML = `<h2 class="season-header ${szn}">${szn === 'summer' ? '☀️' : '❄️'} ${szn.charAt(0).toUpperCase() + szn.slice(1)}</h2>`;
                    days.forEach(day => {
                        const obj = createChartCard(labels[day]);
                        col.appendChild(obj.card);
                        toggleTooltip(obj.wrapper, `${szn}-${day}`);
                        createChartInstance(obj.canvas, aggregatedData[`${szn}-${day}`], day, szn);
                    });
                    container.appendChild(col);
                });
            }
        }
    }

    function createChartCard(title, extraClass = "") {
        const card = document.createElement('div');
        card.className = `chart-card ${extraClass}`;
        card.innerHTML = `
            <h3>${title}</h3>
            <div class="canvas-container">
                <div class="overflow-tooltip hidden">?</div>
                <canvas></canvas>
            </div>
        `;
        container.appendChild(card);
        return { card, canvas: card.querySelector('canvas'), wrapper: card.querySelector('.canvas-container') };
    }

    function createChartInstance(canvas, data, dayType, season) {
        const chart = new Chart(canvas.getContext('2d'), {
            type: 'line',
            data: {
                labels: Array.from({length: 1440}, (_, i) => i),
                datasets: [{
                    label: 'Watts',
                    data: data,
                    borderWidth: 2,
                    pointRadius: 0,
                    fill: true,
                    segment: {
                        borderColor: ctx => (COLORS[getZone(ctx.p0.parsed.x, currentTariff, currentCycle, season, dayType)] || COLORS.simple),
                        backgroundColor: ctx => (COLORS[getZone(ctx.p0.parsed.x, currentTariff, currentCycle, season, dayType)] || COLORS.simple) + "33"
                    }
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, grid: {color:'rgba(255,255,255,0.1)'}, ticks:{color:'#aaa'} },
                    x: {
                        type:'linear',
                        min:0,
                        max:1440,
                        ticks:{
                            stepSize:60,
                            autoSkip: false,
                            callback:v=>minutesToTime(v),
                            color:'#888'
                        },
                        grid:{display:false}
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: true,
                        displayColors: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#ffd700',
                        callbacks: {
                            title: ctx => "Time: " + minutesToTime(ctx[0].parsed.x),
                            label: ctx => "Avg Load: " + Math.round(ctx.raw) + " Watts"
                        }
                    }
                }
            }
        });
        activeCharts.push(chart);
    }

    document.querySelectorAll('.graph-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const type = this.getAttribute('data-type');
            document.querySelectorAll(`.graph-btn[data-type="${type}"]`).forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            if (type === 'cycle') currentCycle = this.getAttribute('data-val');
            if (type === 'tariff') currentTariff = this.getAttribute('data-val');
            renderCharts();
        });
    });

    renderCharts();
});
import { useState, useRef, useEffect } from "react";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, orderBy, query } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyDsOOhAQNlmStCbHLd6Q7rUzCzsz3V5N7g",
    authDomain: "realm-of-shadows-12493.firebaseapp.com",
    projectId: "realm-of-shadows-12493",
    storageBucket: "realm-of-shadows-12493.firebasestorage.app",
    messagingSenderId: "757070417568",
    appId: "1:757070417568:web:3ce96324db9fe5171683c5",
};
const fbApp = initializeApp(firebaseConfig);
const db = getFirestore(fbApp);

const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const clamp = (v, mn, mx) => Math.max(mn, Math.min(mx, v));
const miss = () => rand(1, 100) <= 5;

const SHEETS = {
    classes: "/realm-of-shadows/assets/images/classes.png",
    zone1: "/realm-of-shadows/assets/images/zone1.png",
    zone2: "/realm-of-shadows/assets/images/zone2.png",
    zone3: "/realm-of-shadows/assets/images/zone3.png",
    zone4: "/realm-of-shadows/assets/images/zone4.png",
    newbosses: "/realm-of-shadows/assets/images/newbosses.png",
    zone4extra: "/realm-of-shadows/assets/images/zone4_extra.png",
    zone5: "/realm-of-shadows/assets/images/zone5.png",
    zone6: "/realm-of-shadows/assets/images/zone6.png",
    zone7: "/realm-of-shadows/assets/images/zone7.png",
    zone8: "/realm-of-shadows/assets/images/zone8.png",
    zone6: "/realm-of-shadows/assets/images/zone6.png",
    zone7: "/realm-of-shadows/assets/images/zone7.png",
    zone8: "/realm-of-shadows/assets/images/zone8.png",
    equipment: "/realm-of-shadows/assets/images/equipment.png",
    extras: "/realm-of-shadows/assets/images/extras.png",
    equipment2: "/realm-of-shadows/assets/images/equipment2.png",
};

const SHEET_META = {
    classes: { cols: 4, rows: 2, w: 1357, h: 1023 },
    zone1: { cols: 3, rows: 2, w: 1019, h: 945 },
    zone2: { cols: 3, rows: 2, w: 1024, h: 1024 },
    zone3: { cols: 3, rows: 1, w: 1023, h: 926 },
    zone4: { cols: 2, rows: 2, w: 1024, h: 1024 },
    newbosses: { cols: 2, rows: 2, w: 1024, h: 1024 },
    zone4extra: { cols: 2, rows: 1, w: 1535, h: 760 },
    zone5: { cols: 3, rows: 2, w: 1364, h: 893 },
    zone6: { cols: 3, rows: 2, w: 1365, h: 900 },
    zone7: { cols: 3, rows: 2, w: 1365, h: 904 },
    zone8: { cols: 3, rows: 2, w: 1366, h: 900 },
    equipment: { cols: 6, rows: 5, w: 1024, h: 1024 },
    extras: { cols: 2, rows: 2, w: 930, h: 880 },
    equipment2: { cols: 5, rows: 7, w: 867, h: 1112 },
};

function Portrait({ sheetKey, col, row, displaySize = 56, radius = "50%", style = {}, glow = "#888", yOffset = 0, xOffset = 0, zoom = 1.0 }) {
    const meta = SHEET_META[sheetKey];
    if (!meta) return <div style={{ width: displaySize, height: displaySize, ...style }} />;
    const cellW = meta.w / meta.cols;
    const cellH = meta.h / meta.rows;
    const scale = displaySize / cellW;
    const scaledCellH = cellH * scale;

    let bgW, bgH, bgX, bgY;
    if (zoom === 1.0) {
        bgW = meta.w * scale;
        bgH = meta.h * scale;
        bgX = -(col * displaySize) - (xOffset * displaySize);
        bgY = -(row * scaledCellH) - (yOffset * scaledCellH);
    } else {
        const zW = meta.w * scale * zoom;
        const zH = meta.h * scale * zoom;
        const zCellW = cellW * scale * zoom;
        const zCellH = scaledCellH * zoom;
        bgW = zW;
        bgH = zH;
        bgX = -(col * zCellW) - (zCellW - displaySize) / 2 - (xOffset * zCellW);
        bgY = -(row * zCellH) - (zCellH - displaySize) / 2 - (yOffset * zCellH);
    }

    return (
        <div style={{ width: displaySize, height: displaySize, borderRadius: radius, overflow: "hidden", flexShrink: 0, border: `2px solid ${glow}88`, boxShadow: `0 0 10px ${glow}55`, ...style }}>
            <div style={{ width: bgW, height: bgH, backgroundImage: `url(${SHEETS[sheetKey]})`, backgroundSize: `${bgW}px ${bgH}px`, backgroundPosition: `${bgX}px ${bgY}px`, backgroundRepeat: "no-repeat" }} />
        </div>
    );
}

function ClassPortrait({ className, size = 56, style = {} }) {
    const MAP = {
        "Holy Knight":     { sheetKey: "classes", col: 0, row: 0 },
        "Demonic Beast":   { sheetKey: "classes", col: 1, row: 0 },
        "Arcane Magician": { sheetKey: "classes", col: 2, row: 0 },
        "Infernal Warden": { sheetKey: "classes", col: 3, row: 0, yOffset: 0.12, xOffset: 0.03 },
        "Ranged Assassin": { sheetKey: "classes", col: 0, row: 1 },
        "Arch Angel":      { sheetKey: "classes", col: 1, row: 1 },
        "Death Knight":    { sheetKey: "classes", col: 2, row: 1 },
    };
    const p = MAP[className];
    if (!p) return <div style={{ width: size, height: size, ...style }} />;
    const color = CLASSES[className]?.color || "#888";
    return <Portrait sheetKey={p.sheetKey} col={p.col} row={p.row} displaySize={size} glow={color} style={style} yOffset={p.yOffset || 0} xOffset={p.xOffset || 0} />;
}

function EnemyPortrait({ enemyId, size = 56, style = {} }) {
    const MAP = {
        "forest_wraith": { sheetKey: "zone1", col: 0, row: 0 },
        "dark_treant": { sheetKey: "zone1", col: 1, row: 0 },
        "shadow_wolf": { sheetKey: "zone1", col: 2, row: 0 },
        "bog_lurker": { sheetKey: "zone1", col: 0, row: 1 },
        "venomfang_spider": { sheetKey: "zone1", col: 1, row: 1 },
        "cursed_scarecrow": { sheetKey: "zone1", col: 2, row: 1 },
        "dungeon_troll": { sheetKey: "zone2", col: 0, row: 0 },
        "skeleton_mage": { sheetKey: "zone2", col: 1, row: 0 },
        "cursed_knight": { sheetKey: "zone2", col: 2, row: 0 },
        "stone_golem": { sheetKey: "zone2", col: 0, row: 1 },
        "shadow_assassin": { sheetKey: "zone2", col: 1, row: 1 },
        "plague_priest": { sheetKey: "zone2", col: 2, row: 1 },
        "demon_lord_falaxir": { sheetKey: "zone3", col: 0, row: 0, yOffset: 0.15 },
        "xaroon_dragon":      { sheetKey: "zone3", col: 1, row: 0, yOffset: 0.35 },
        "veltharion":         { sheetKey: "zone3", col: 2, row: 0, yOffset: 0.15 },
        "infernal_behemoth": { sheetKey: "zone4", col: 0, row: 0 },
        "infernal_behemoth_raged": { sheetKey: "zone4", col: 1, row: 0 },
        "abyssal_overlord": { sheetKey: "zone4", col: 0, row: 1 },
        "doomreaper": { sheetKey: "zone4", col: 1, row: 1 },
        "hellfire_imp": { sheetKey: "zone4extra", col: 1, row: 0, yOffset: -0.10, zoom: 1.4 },
        "ashen_knight": { sheetKey: "zone4extra", col: 0, row: 0, yOffset: -0.08, zoom: 1.4 },
        "mire_stalker":       { sheetKey: "zone5", col: 0, row: 0, yOffset: 0.02 },
        "rotfang_beast":      { sheetKey: "zone5", col: 1, row: 0, yOffset: 0.00 },
        "plague_channeler":   { sheetKey: "zone5", col: 2, row: 0, yOffset: 0.05 },
        "bog_knight":         { sheetKey: "zone5", col: 0, row: 1, yOffset: 0.08 },
        "swamp_wraith":       { sheetKey: "zone5", col: 1, row: 1, yOffset: 0.10 },
        "bone_legionnaire":   { sheetKey: "zone6", col: 0, row: 0, yOffset: 0.05 },
        "grave_arcanist":     { sheetKey: "zone6", col: 1, row: 0, yOffset: 0.03 },
        "crypt_assassin":     { sheetKey: "zone6", col: 2, row: 0, yOffset: 0.08 },
        "sanctified_fallen":  { sheetKey: "zone6", col: 0, row: 1, yOffset: 0.05 },
        "soul_binder_z6":     { sheetKey: "zone6", col: 1, row: 1, yOffset: 0.08 },
        "void_harbinger":     { sheetKey: "zone7", col: 0, row: 0, yOffset: 0.08 },
        "timebroken_knight":  { sheetKey: "zone7", col: 1, row: 0, yOffset: 0.05 },
        "void_seraph":        { sheetKey: "zone7", col: 2, row: 0, yOffset: 0.02 },
        "chrono_beast":       { sheetKey: "zone7", col: 0, row: 1, yOffset: 0.08 },
        "paradox_shade":      { sheetKey: "zone7", col: 1, row: 1, yOffset: 0.08 },
        "oblivion_knight":    { sheetKey: "zone8", col: 0, row: 0, yOffset: 0.05 },
        "entropy_beast":      { sheetKey: "zone8", col: 1, row: 0, yOffset: 0.02 },
        "soul_binder_z8":     { sheetKey: "zone8", col: 2, row: 0, yOffset: 0.02 },
        "rift_phantom":       { sheetKey: "zone8", col: 0, row: 1, yOffset: 0.08 },
        "soul_binder_z8b":    { sheetKey: "zone8", col: 1, row: 1, yOffset: 0.08 },
        "lord_threxil": { sheetKey: "newbosses", col: 0, row: 0, yOffset: -0.24, zoom: 1.9 },
        "aurelion":     { sheetKey: "newbosses", col: 1, row: 0, yOffset: -0.20, zoom: 1.9 },
        "vael_zyrr":    { sheetKey: "newbosses", col: 0, row: 1, yOffset: -0.26, zoom: 1.9 },
        "mal_korvax":   { sheetKey: "newbosses", col: 1, row: 1, yOffset: -0.18, zoom: 2.5 },
    };
    const p = MAP[enemyId];
    if (!p) {
        const clsKey = Object.keys(CLASSES).find(k => k.toLowerCase().replace(/ /g, "_") === enemyId);
        if (clsKey) return <ClassPortrait className={clsKey} size={size} style={{ borderRadius: "12px", ...style }} />;
        return <div style={{ width: size, height: size, borderRadius: "12px", background: "#222", ...style }} />;
    }
    return <Portrait sheetKey={p.sheetKey} col={p.col} row={p.row} displaySize={size} radius="12px" glow="#cc4444" style={style} yOffset={p.yOffset || 0} zoom={p.zoom || 1.0} />;
}

// ── Per-item yOffset values tuned by visual inspection of each sprite cell.
// The equipment sheet cells are 170×205px (non-square), and each item artwork
// is positioned differently within its cell, so each needs its own offset.
function ItemPortrait({ itemId, size = 32, style = {} }) {
    const MAP = {
        // Row 0 — helmets & staff2
        "helmet1":     { col: 0, row: 0, yOffset: 0.150 },
        "helmet2":     { col: 1, row: 0, yOffset: 0.150 },
        "helmet3":     { col: 2, row: 0, yOffset: 0.200 },
        "wizHat":      { col: 3, row: 0, yOffset: 0.150 },
        "orbHelm":     { col: 4, row: 0, yOffset: 0.150 },
        "staff2":      { col: 5, row: 0, yOffset: 0.150 },
        // Row 1 — weapons
        "blade1":      { col: 0, row: 1, yOffset: 0.125 },
        "blade2":      { col: 1, row: 1, yOffset: 0.125 },
        "axe1":        { col: 2, row: 1, yOffset: 0.125 },
        "sword1":      { col: 3, row: 1, yOffset: 0.175 },
        "staff1":      { col: 4, row: 1, yOffset: 0.150 },
        // Row 2 — body armor
        "armor1":      { col: 0, row: 2, yOffset: 0.200 },
        "armor2":      { col: 1, row: 2, yOffset: 0.200 },
        "robe1":       { col: 2, row: 2, yOffset: 0.200 },
        "archArmor":   { col: 3, row: 2, yOffset: 0.200 },
        "cursedArmor": { col: 5, row: 2, yOffset: 0.200 },
        // Row 3 — rings, health potion, revive gem
        "ring1":       { col: 0, row: 3, yOffset: 0.250 },
        "ring2":       { col: 1, row: 3, yOffset: 0.200 },
        "ring3":       { col: 2, row: 3, yOffset: 0.200 },
        "ring4":       { col: 3, row: 3, yOffset: 0.200 },
        "hpot":        { col: 4, row: 3, yOffset: 0.300 },
        "revive":      { col: 5, row: 3, yOffset: 0.250 },
        // Row 4 — relics, mana elixir, greater potion
        "boneFrag":    { col: 0, row: 4, yOffset: 0.150 },
        "cursedRoot":  { col: 1, row: 4, yOffset: 0.175 },
        "shadowEss":   { col: 2, row: 4, yOffset: 0.175 },
        "voidShard":   { col: 3, row: 4, yOffset: 0.175 },
        "mpot":        { col: 4, row: 4, yOffset: 0.200 },
        "gpot":        { col: 5, row: 4, yOffset: 0.200 },
        // equipment2 sheet — 5×7, row0=helmets, row1=weapons, row2=armor, row3=rings, row4=rings2, row5=boots, row6=potions
        // Row 0 — helmets
        "necropolisCrown":   { col: 0, row: 0, sheetKey: "equipment2", yOffset: 0.10 },
        "voidSentinelHelm":  { col: 1, row: 0, sheetKey: "equipment2", yOffset: 0.10 },
        "oblivionVisage":    { col: 2, row: 0, sheetKey: "equipment2", yOffset: 0.10 },
        "blightCowl":        { col: 3, row: 0, sheetKey: "equipment2", yOffset: 0.10 },
        "crownOblivion":     { col: 4, row: 0, sheetKey: "equipment2", yOffset: 0.10 },
        // Row 1 — weapons
        "voidBlade":         { col: 0, row: 1, sheetKey: "equipment2", yOffset: 0.10 },
        "staffEternity":     { col: 1, row: 1, sheetKey: "equipment2", yOffset: 0.10 },
        "blightFang":        { col: 2, row: 1, sheetKey: "equipment2", yOffset: 0.10 },
        "timebreakerEdge":   { col: 3, row: 1, sheetKey: "equipment2", yOffset: 0.10 },
        "wraithEdge":        { col: 4, row: 1, sheetKey: "equipment2", yOffset: 0.10 },
        // Row 2 — body armor
        "shroudSilence":     { col: 0, row: 2, sheetKey: "equipment2", yOffset: 0.10 },
        "oblivionPlate":     { col: 1, row: 2, sheetKey: "equipment2", yOffset: 0.10 },
        "chronoRobe":        { col: 2, row: 2, sheetKey: "equipment2", yOffset: 0.10 },
        "abyssCarapace":     { col: 3, row: 2, sheetKey: "equipment2", yOffset: 0.10 },
        "voidMantle":        { col: 4, row: 2, sheetKey: "equipment2", yOffset: 0.10 },
        // Row 3 — rings
        "ringVoid":          { col: 0, row: 3, sheetKey: "equipment2", yOffset: 0.15 },
        "eternityBand":      { col: 1, row: 3, sheetKey: "equipment2", yOffset: 0.15 },
        "timebreakerRing":   { col: 2, row: 3, sheetKey: "equipment2", yOffset: 0.15 },
        "oblivionSeal":      { col: 3, row: 3, sheetKey: "equipment2", yOffset: 0.15 },
        "sealSovereignty":   { col: 4, row: 3, sheetKey: "equipment2", yOffset: 0.15 },
        // Row 4 — rings II / legendary variants
        "ringVoid2":         { col: 0, row: 4, sheetKey: "equipment2", yOffset: 0.10 },
        "eternityBand2":     { col: 1, row: 4, sheetKey: "equipment2", yOffset: 0.10 },
        "timebreakerRing2":  { col: 2, row: 4, sheetKey: "equipment2", yOffset: 0.10 },
        "oblivionSeal2":     { col: 3, row: 4, sheetKey: "equipment2", yOffset: 0.10 },
        "sealEternity":      { col: 4, row: 4, sheetKey: "equipment2", yOffset: 0.10 },
        // Row 5 — boots (col3 undesigned, greavesChaos reuses col4)
        "phantomTreads":     { col: 0, row: 5, sheetKey: "equipment2", yOffset: 0.20 },
        "voidStriders":      { col: 1, row: 5, sheetKey: "equipment2", yOffset: 0.20 },
        "ironGreaves":       { col: 2, row: 5, sheetKey: "equipment2", yOffset: 0.20 },
        "bootsOblivion":     { col: 4, row: 5, sheetKey: "equipment2", yOffset: 0.20 },
        "greavesChaos":      { col: 4, row: 5, sheetKey: "equipment2", yOffset: 0.20 },
        // Row 6 — potions
        "gmpot":             { col: 0, row: 6, sheetKey: "equipment2", yOffset: 0.20 },
        "rpot":              { col: 1, row: 6, sheetKey: "equipment2", yOffset: 0.20 },
        // extras sheet — square cells, no yOffset needed
        "bloodVial":    { col: 0, row: 0, sheetKey: "extras" },
        "veilShadows":  { col: 1, row: 0, sheetKey: "extras" },
        "critRune":     { col: 1, row: 0, sheetKey: "extras" },
        "arcaneSliver": { col: 0, row: 1, sheetKey: "extras" },
        "heartFallen":  { col: 1, row: 1, sheetKey: "extras" },
    };
    const p = MAP[itemId];
    if (!p) return null;
    const sheet = p.sheetKey || "equipment";
    // Pass yOffset through so Portrait can center the item in its viewport
    return <Portrait sheetKey={sheet} col={p.col} row={p.row} displaySize={size} radius="6px" glow="#f0c060" style={style} yOffset={p.yOffset || 0} />;
}

const CLASS_NAMES = {
    "Holy Knight": [
        "Valdris", "Seraphon", "Aurelion", "Belthar", "Dawnsworn",
        "Solarius", "Brightmere", "Aldric", "Luminar", "Theron",
        "Vaelthas", "Orvandel", "Caelindra", "Stormveil", "Ironvow",
        "Goldenwrath", "Ashenveil", "Dawnbreaker", "Solenne", "Halveth",
    ],
    "Demonic Beast": [
        "Malachar", "Vexaroth", "Duskbane", "Zyr'ak", "Noctiver",
        "Hexulon", "Draeven", "Voidcaller", "Grimthar", "Soulrend",
        "Kraelvor", "Ashfang", "Skolveth", "Brimrak", "Devorath",
        "Hellmaw", "Cinderax", "Gorvash", "Thornspite", "Vyrax",
    ],
    "Arcane Magician": [
        "Syndrel", "Evorath", "Lumivex", "Aetherion", "Zylindra",
        "Mystvar", "Coravex", "Arcanis", "Velindra", "Runewick",
        "Thessival", "Orbindra", "Wavecrest", "Glyphvane", "Aelarith",
        "Vortivex", "Starlace", "Whisperune", "Nullvex", "Prismara",
    ],
    "Ranged Assassin": [
        "Tharix", "Veylan", "Shadowfen", "Nyxara", "Quilrath",
        "Slivren", "Duskwhisper", "Caeldris", "Wraithe", "Silentmark",
        "Ashveil", "Thornstep", "Ghostnock", "Vexshroud", "Rimevane",
        "Hollowshot", "Mirethis", "Dagenmoor", "Swiftbane", "Voidstep",
    ],
    "Arch Angel": [
        "Seraphiel", "Auranthos", "Luminex", "Celestara", "Dawnwing",
        "Solveran", "Radiantus", "Skywarden", "Exaltis", "Halcyonis",
        "Veilborne", "Etherwind", "Gloravel", "Purevane", "Ascendris",
        "Lightveil", "Caelindris", "Starbearer", "Thornhalo", "Ardenwing",
    ],
    "Death Knight": [
        "Morthis", "Gravenbane", "Duskravel", "Soulcleave", "Vorn",
        "Ashgrasp", "Necrath", "Dreadmaw", "Korvel", "Bonesworn",
        "Wraithbane", "Coldvein", "Marrowthane", "Skullvex", "Grimdark",
        "Hexbane", "Deathveil", "Blightmore", "Soulcrown", "Ravenmort",
    ],
    "Death Knight": [
        "Morthis", "Gravenbane", "Duskravel", "Soulcleave", "Vorn",
        "Ashgrasp", "Necrath", "Dreadmaw", "Korvel", "Bonesworn",
        "Wraithbane", "Coldvein", "Marrowthane", "Skullvex", "Grimdark",
        "Hexbane", "Deathveil", "Blightmore", "Soulcrown", "Ravenmort",
    ],
    "Infernal Warden": [
        "Ignareth", "Cindrax", "Pyrovel", "Ashenwrath", "Moltenkar",
        "Embervorn", "Scorchbane", "Infernoth", "Blazesworn", "Charmark",
        "Hellveil", "Cindermaw", "Asharuk", "Flamecrest", "Pyrethis",
        "Scorchveil", "Embermort", "Blazerak", "Hellcrown", "Infernis",
    ],
    "Infernal Warden": [
        "Ignareth", "Cindrax", "Pyrovel", "Ashenwrath", "Moltenkar",
        "Embervorn", "Scorchbane", "Infernoth", "Blazesworn", "Charmark",
        "Hellveil", "Cindermaw", "Asharuk", "Flamecrest", "Pyrethis",
        "Scorchveil", "Embermort", "Blazerak", "Hellcrown", "Infernis",
    ],
};

const CLASSES = {
    "Holy Knight": {
        icon: "⚔️", color: "#f0c060", desc: "Sacred warrior. High defense, healing properties.",
        stats: { hp: 120, maxHp: 120, mp: 40, maxMp: 40, atk: 18, def: 10, spd: 7, crit: 2, manaRegen: 5 },
        abilities: [
            { name: "Divine Strike", cost: 10, desc: "ATK + DEF + SPD · Holy dmg", damage: [18, 28], type: "atk" , scale: "Holy · ATK + DEF + SPD"},
            { name: "Holy Shield", cost: 8, desc: "DEF +50% for 6 turns", damage: [0, 0], type: "brace", scale: "DEF · Flat bonus · 6 turns" },
            { name: "Lay on Hands", cost: 15, desc: "Max HP · Heal 18-25%", damage: [0.18, 0.25], type: "scaleHeal" , scale: "Max HP · Flat heal"},
        ]
    },
    "Demonic Beast": {
        icon: "👹", color: "#c060f0", desc: "Dark pact-maker. High attack, fragile.",
        stats: { hp: 90, maxHp: 90, mp: 70, maxMp: 70, atk: 18, def: 5, spd: 9, crit: 5, manaRegen: 5 },
        abilities: [
            { name: "Hellfire", cost: 15, desc: "ATK + SPD · Fire dmg", damage: [22, 35], type: "atk" , scale: "Fire · ATK + SPD"},
            { name: "Soul Drain", cost: 12, desc: "ATK + SPD + Demon Pact · Steals dmg as HP", damage: [15, 25], type: "drain" , scale: "ATK + SPD + Demon Pact · Lifesteal"},
            { name: "Demon Pact", cost: 20, desc: "+30% dmg for 6 turns", damage: [0, 0], type: "demonPact" , scale: "Global DMG boost"},
        ]
    },
    "Arcane Magician": {
        icon: "🔮", color: "#60c0f0", desc: "Master of arcane arts. High magic, low defense.",
        stats: { hp: 85, maxHp: 85, mp: 100, maxMp: 100, atk: 10, def: 4, spd: 11, crit: 5, manaRegen: 5 },
        abilities: [
            { name: "Arcane Bolt", cost: 10, desc: "SPD + Ability Power", damage: [20, 32], type: "atk" , scale: "SPD + Ability Power"},
            { name: "Arcane Surge", cost: 18, desc: "+14 SPD, +5 MP/turn for 6 turns", damage: [0, 0], type: "arcaneBoost" , scale: "Passive · SPD & Regen"},
            { name: "Mana Burst", cost: 25, desc: "SPD + Ability Power · High dmg", damage: [35, 55], type: "atk" , scale: "SPD + Ability Power"},
        ]
    },
    "Ranged Assassin": {
        icon: "🏹", color: "#60f0a0", desc: "Swift shadow hunter. Extreme crit and burst.",
        stats: { hp: 80, maxHp: 80, mp: 60, maxMp: 60, atk: 16, def: 3, spd: 15, crit: 20, manaRegen: 5 },
        abilities: [
            { name: "Snipe", cost: 14, desc: "ATK + SPD · High Crit", damage: [28, 42], type: "atk" , scale: "ATK + SPD · +Crit"},
            { name: "Smoke Bomb", cost: 10, desc: "Reduce enemy ATK by 30% for 6 turns", damage: [0, 0], type: "smokeBomb" , scale: "Enemy ATK debuff"},
            { name: "Lethal Volley", cost: 20, desc: "ATK · 2-3 hits, ignores 40% DEF", damage: [12, 20], type: "multi" , scale: "ATK · Multi-hit"},
        ]
    },
    "Arch Angel": {
        icon: "😇", color: "#e8e0ff", desc: "Radiant celestial warrior. High HP and DEF.",
        stats: { hp: 130, maxHp: 130, mp: 70, maxMp: 70, atk: 12, def: 12, spd: 8, crit: 8, manaRegen: 6 },
        abilities: [
            { name: "Divine Wrath", cost: 18, desc: "Max HP · 20% as holy dmg", damage: [0, 0], type: "divineWrath" , scale: "Max HP · Holy"},
            { name: "Take Flight", cost: 30, desc: "Dodge next hit · +30% ATK x2", damage: [0, 0], type: "takeFlight" , scale: "DEF + Counter"},
            { name: "Celestial Heal", cost: 20, desc: "Max HP · Heal 15-22% + 10 MP", damage: [0.15, 0.22], type: "celestialHeal" , scale: "Max HP · Restore"},
        ]
    },
    "Death Knight": {
        icon: "☠️", color: "#cc2222", desc: "Dark warrior who trades life for power.",
        stats: { hp: 115, maxHp: 115, mp: 50, maxMp: 50, atk: 20, def: 6, spd: 8, crit: 8, manaRegen: 4 },
        abilities: [
            { name: "Dark Sacrifice", cost: 0, desc: "5% HP Cost · +50% ATK & DEF x6", damage: [0, 0], type: "darkSacrifice" , scale: "5% HP Cost · Flat buff"},
            { name: "Soul Rend", cost: 15, desc: "ATK + SPD · Ignores 30% DEF", damage: [25, 38], type: "soulRend" , scale: "ATK + SPD · Ignores DEF"},
            { name: "Death's Suffering", cost: 18, desc: "Enemy Max HP · 8% DoT x6", damage: [0, 0], type: "deathSuffering" , scale: "Max HP · DoT"},
        ]
    },
    "Infernal Warden": {
        icon: "🔥", color: "#ff6600", desc: "Unbreakable Infernal warrior. Burning enemies, absorbs heat into a molten armor.",
        stats: { hp: 115, maxHp: 115, mp: 60, maxMp: 60, atk: 20, def: 12, spd: 8, crit: 5, manaRegen: 3 },
        abilities: [
            { name: "Searing Grasp", cost: 12, desc: "Deal 30% of Max HP as fire dmg", damage: [0,0], type: "searingGrasp", scale: "Max HP · Fire dmg" },
            { name: "Inferno Aegis", cost: 20, desc: "30% dmg reduction · Reflect Armor as burn for 6 turns", damage: [0,0], type: "infernoAegis", scale: "DEF · Absorb + Reflect" },
            { name: "Hellbreaker", cost: 25, desc: "150% ATK burst · Enemy ATK −70% for 3 turns · Once per battle", damage: [0,0], type: "hellbreaker", scale: "ATK · Burst + Weaken" },
        ]
    },
};

const ZONES = [
    { name: "Whispering Forest",    bg: "linear-gradient(160deg,#0d1f0d 0%,#1a2e1a 60%,#0d1a0d 100%)", accent: "#3de060" },
    { name: "Shadow Dungeon",       bg: "linear-gradient(160deg,#0d0d1f 0%,#1a1a2e 60%,#0d0d1a 100%)", accent: "#6060f0" },
    { name: "Demon's Castle",       bg: "linear-gradient(160deg,#1f0d0d 0%,#2e1a1a 60%,#1a0d0d 100%)", accent: "#f06060" },
    { name: "Abyssal Inferno",      bg: "linear-gradient(160deg,#1a0000 0%,#2e0800 60%,#0d0000 100%)", accent: "#ff4400" },
    { name: "Cursed Marshes",       bg: "linear-gradient(160deg,#0a1a08 0%,#0f250a 60%,#061408 100%)", accent: "#66cc44" },
    { name: "Eternal Necropolis",   bg: "linear-gradient(160deg,#0d0010 0%,#180020 60%,#0a0010 100%)", accent: "#cc66ff" },
    { name: "Abyss Beyond Time",    bg: "linear-gradient(160deg,#000818 0%,#000f2e 60%,#000510 100%)", accent: "#44bbff" },
    { name: "Throne of Oblivion",   bg: "linear-gradient(160deg,#080008 0%,#120012 60%,#040004 100%)", accent: "#ff22aa" },
];

const MINOR_SUFFIXES = {
    venomous: { label: "🐍 Venomous", desc: "Poisons on hit (3 dmg/turn, 2 turns)", color: "#80ff80" },
    frenzied: { label: "😡 Frenzied", desc: "ATK +8 below 50% HP", color: "#ff8844" },
    thorned: { label: "🌵 Thorned", desc: "Reflects 15% melee damage", color: "#88ff44" },
    armored: { label: "🛡️ Armored", desc: "Extra +6 DEF", color: "#88aaff" },
    cursed: { label: "☠️ Cursed", desc: "Your heals are 30% less effective", color: "#cc44ff" },
    shadowed: { label: "🌑 Shadowed", desc: "20% chance to dodge your attacks", color: "#8888ff" },
};

const AFFIX_LABELS = {
    burn: "🔥 Hellbound", defBypass: "🐉 Dragonfire", atkCurse: "💀 Undying Curse",
    infernalRage: "😤 Infernal Rage", soulStun: "💀 Soul Stun", voidRupture: "👁️ Void Rupture", deathMark: "💀 Death Mark", healReduction: "💉 Heal Reduced",
};

const ENEMIES_BY_ZONE = [
    [
        { name: "Forest Wraith", id: "forest_wraith", icon: "👻", hp: 50, maxHp: 50, atk: 12, def: 3, xp: 60, gold: 10, style: "aggressive", crit: 5 },
        { name: "Dark Treant", id: "dark_treant", icon: "🌲", hp: 72, maxHp: 72, atk: 10, def: 9, xp: 65, gold: 15, style: "defensive", crit: 5 },
        { name: "Shadow Wolf", id: "shadow_wolf", icon: "🐺", hp: 55, maxHp: 55, atk: 16, def: 4, xp: 65, gold: 12, style: "aggressive", crit: 5 },
        { name: "Bog Lurker", id: "bog_lurker", icon: "🐸", hp: 60, maxHp: 60, atk: 13, def: 5, xp: 65, gold: 11, style: "defensive", crit: 5, minorSuffix: "venomous" },
        { name: "Venomfang Spider", id: "venomfang_spider", icon: "🕷️", hp: 44, maxHp: 44, atk: 17, def: 2, xp: 60, gold: 13, style: "aggressive", crit: 8, minorSuffix: "venomous" },
        { name: "Cursed Scarecrow", id: "cursed_scarecrow", icon: "🎃", hp: 65, maxHp: 65, atk: 11, def: 7, xp: 70, gold: 14, style: "magic", crit: 5, minorSuffix: "thorned" },
    ],
    [
        { name: "Dungeon Troll", id: "dungeon_troll", icon: "👾", hp: 90, maxHp: 90, atk: 18, def: 11, xp: 275, gold: 25, style: "defensive", crit: 5 },
        { name: "Skeleton Mage", id: "skeleton_mage", icon: "💀", hp: 68, maxHp: 68, atk: 23, def: 4, xp: 280, gold: 30, style: "magic", crit: 5 },
        { name: "Cursed Knight", id: "cursed_knight", icon: "🗡️", hp: 82, maxHp: 82, atk: 21, def: 9, xp: 280, gold: 28, style: "aggressive", crit: 5 },
        { name: "Stone Golem", id: "stone_golem", icon: "🪨", hp: 110, maxHp: 110, atk: 16, def: 16, xp: 285, gold: 27, style: "defensive", crit: 5, minorSuffix: "armored" },
        { name: "Shadow Assassin", id: "shadow_assassin", icon: "🌑", hp: 65, maxHp: 65, atk: 26, def: 3, xp: 285, gold: 32, style: "aggressive", crit: 12, minorSuffix: "shadowed" },
        { name: "Plague Priest", id: "plague_priest", icon: "☣️", hp: 75, maxHp: 75, atk: 20, def: 6, xp: 295, gold: 30, style: "plague", crit: 5, minorSuffix: "cursed" },
    ],
    [
        { name: "Demon Lord Falaxir", id: "demon_lord_falaxir", icon: "👿", hp: 190, maxHp: 190, atk: 25, def: 19, xp: 570, gold: 60, style: "magic", crit: 8, affix: "burn", elite: true, uniqueId: "falaxir" },
        { name: "Xaroon the Dragon", id: "xaroon_dragon", icon: "🐉", hp: 230, maxHp: 230, atk: 29, def: 22, xp: 620, gold: 80, style: "aggressive", crit: 8, affix: "defBypass", elite: true, uniqueId: "xaroon" },
        { name: "Veltharion the Undying", id: "veltharion", icon: "💀", hp: 200, maxHp: 200, atk: 34, def: 16, xp: 570, gold: 80, style: "magic", crit: 10, affix: "atkCurse", affix2: "healReduction", boss: true, uniqueId: "veltharion", deathMarked: false },
    ],
    [
        { name: "Infernal Behemoth", id: "infernal_behemoth", icon: "🔥", hp: 260, maxHp: 260, atk: 36, def: 16, xp: 895, gold: 90, style: "aggressive", crit: 8, affix: "infernalRage", elite: true, uniqueId: "ib", raged: false },
        { name: "The Abyssal Overlord", id: "abyssal_overlord", icon: "👁️", hp: 300, maxHp: 300, atk: 44, def: 20, xp: 1025, gold: 130, style: "magic", crit: 8, affix: "voidRupture", elite: true, uniqueId: "ao" },
        { name: "Doomreaper, the Eternal", id: "doomreaper", icon: "☠️", hp: 420, maxHp: 420, atk: 52, def: 18, xp: 1540, gold: 200, style: "magic", crit: 12, affix: "soulStun", affix2: "deathMark", affix3: "healReduction", boss: true, uniqueId: "dr", deathMarked: false },
        { name: "Abyssal Ravager", id: "hellfire_imp", icon: "😈", hp: 260, maxHp: 260, atk: 44, def: 14, xp: 895, gold: 85, style: "aggressive", crit: 14, minorSuffix: "venomous", affix: "infernalRage" },
        { name: "Ashen Knight", id: "ashen_knight", icon: "🗡️", hp: 290, maxHp: 290, atk: 38, def: 24, xp: 1025, gold: 90, style: "defensive", crit: 8, minorSuffix: "armored", affix: "defBypass" },
    ],
    // Zone 5 — Cursed Marshes (relief after zone 4, but still dangerous)
    [
        { name: "Mire Stalker", id: "mire_stalker", icon: "🕷️", hp: 290, maxHp: 290, atk: 56, def: 16, xp: 975, gold: 85, style: "aggressive", crit: 14, minorSuffix: "venomous", desc: "Strikes from stealth with venom" },
        { name: "Rotfang Beast", id: "rotfang_beast", icon: "🐗", hp: 330, maxHp: 330, atk: 60, def: 14, xp: 975, gold: 92, style: "aggressive", crit: 10, minorSuffix: "frenzied", desc: "Frenzies below 50% HP" },
        { name: "Plague Channeler", id: "plague_channeler", icon: "☣️", hp: 250, maxHp: 250, atk: 52, def: 12, xp: 975, gold: 86, style: "plague", crit: 8, minorSuffix: "cursed", desc: "Spreads stacking disease" },
        { name: "Bog Knight", id: "bog_knight", icon: "🛡️", hp: 390, maxHp: 390, atk: 46, def: 30, xp: 1050, gold: 102, style: "defensive", crit: 6, minorSuffix: "armored", elite: true, affix: "atkCurse", desc: "Tanky lifesteal warrior" },
        { name: "Swamp Wraith", id: "swamp_wraith", icon: "👻", hp: 265, maxHp: 265, atk: 58, def: 14, xp: 1050, gold: 90, style: "magic", crit: 10, minorSuffix: "shadowed", affix: "voidRupture", elite: true, desc: "Drains mana, phases through hits" },
        { name: "Lord Threxil, the Blight Tyrant", id: "lord_threxil", icon: "🧪", hp: 580, maxHp: 580, atk: 70, def: 26, xp: 2360, gold: 290, style: "plague", crit: 14, affix: "soulStun", affix2: "deathMark", affix3: "healReduction", boss: true, uniqueId: "threxil", deathMarked: false },
    ],
    // Zone 6 — Eternal Necropolis
    [
        { name: "Bone Legionnaire", id: "bone_legionnaire", icon: "💀", hp: 340, maxHp: 340, atk: 72, def: 28, xp: 1205, gold: 112, style: "defensive", crit: 8, minorSuffix: "armored", desc: "Undead shield wall fighter" },
        { name: "Grave Arcanist", id: "grave_arcanist", icon: "🔮", hp: 290, maxHp: 290, atk: 80, def: 14, xp: 1205, gold: 116, style: "magic", crit: 12, desc: "Casts soul-shattering spells" },
        { name: "Sanctified Fallen", id: "sanctified_fallen", icon: "😇", hp: 310, maxHp: 310, atk: 76, def: 24, xp: 1205, gold: 122, style: "magic", crit: 10, affix: "atkCurse", elite: true, desc: "Corrupted Arch Angel, curses ATK" },
        { name: "Crypt Assassin", id: "crypt_assassin", icon: "🗡️", hp: 265, maxHp: 265, atk: 90, def: 10, xp: 1180, gold: 120, style: "aggressive", crit: 20, minorSuffix: "shadowed", desc: "Extreme crit, dodge chance" },
        { name: "Soul Binder", id: "soul_binder_z6", icon: "⛓️", hp: 350, maxHp: 350, atk: 74, def: 22, xp: 1180, gold: 114, style: "magic", crit: 10, minorSuffix: "cursed", affix: "deathMark", elite: true, desc: "Binds souls, marks for death" },
        { name: "Aurelion, Warden of Silence", id: "aurelion", icon: "🦅", hp: 700, maxHp: 700, atk: 86, def: 34, xp: 2870, gold: 350, style: "magic", crit: 12, affix: "voidRupture", affix2: "atkCurse", affix3: "healReduction", boss: true, uniqueId: "aurelion" },
    ],
    // Zone 7 — Abyss Beyond Time
    [
        { name: "Void Harbinger", id: "void_harbinger", icon: "🌀", hp: 370, maxHp: 370, atk: 90, def: 24, xp: 1435, gold: 136, style: "magic", crit: 12, affix: "voidRupture", desc: "Tears rifts in reality" },
        { name: "Timebroken Knight", id: "timebroken_knight", icon: "⌛", hp: 420, maxHp: 420, atk: 86, def: 32, xp: 1435, gold: 142, style: "defensive", crit: 8, minorSuffix: "armored", affix: "soulStun", elite: true, desc: "Frozen in time, unstoppable" },
        { name: "Void Seraph", id: "void_seraph", icon: "😈", hp: 350, maxHp: 350, atk: 98, def: 20, xp: 1435, gold: 139, style: "magic", crit: 14, affix: "atkCurse", affix2: "healReduction", elite: true, desc: "Corrupted Arch Angel, silences" },
        { name: "Chrono Beast", id: "chrono_beast", icon: "🐲", hp: 460, maxHp: 460, atk: 92, def: 24, xp: 1425, gold: 144, style: "aggressive", crit: 10, minorSuffix: "frenzied", affix: "defBypass", desc: "Bends time, bypasses armor" },
        { name: "Paradox Shade", id: "paradox_shade", icon: "🌑", hp: 330, maxHp: 330, atk: 104, def: 16, xp: 1425, gold: 138, style: "aggressive", crit: 18, minorSuffix: "shadowed", desc: "Exists in two timelines at once" },
        { name: "Vael'Zyrr, The Timebreaker", id: "vael_zyrr", icon: "🐉", hp: 850, maxHp: 850, atk: 104, def: 32, xp: 3435, gold: 420, style: "aggressive", crit: 14, affix: "defBypass", affix2: "soulStun", affix3: "healReduction", boss: true, uniqueId: "vaelzyrr" },
    ],
    // Zone 8 — Throne of Oblivion
    [
        { name: "Rift Phantom", id: "rift_phantom", icon: "👁️", hp: 400, maxHp: 400, atk: 110, def: 22, xp: 1720, gold: 162, style: "magic", crit: 14, minorSuffix: "shadowed", affix: "voidRupture", desc: "Bleeds through dimensions" },
        { name: "Oblivion Knight", id: "oblivion_knight", icon: "🛡️", hp: 480, maxHp: 480, atk: 105, def: 40, xp: 1720, gold: 168, style: "defensive", crit: 8, minorSuffix: "armored", affix: "infernalRage", elite: true, desc: "Sworn guardian of the throne" },
        { name: "Soul Binder", id: "soul_binder_z8", icon: "⛓️", hp: 420, maxHp: 420, atk: 115, def: 28, xp: 1720, gold: 165, style: "magic", crit: 12, minorSuffix: "cursed", affix: "deathMark", desc: "Chains souls to Oblivion" },
        { name: "Entropy Beast", id: "entropy_beast", icon: "💥", hp: 520, maxHp: 520, atk: 120, def: 22, xp: 1770, gold: 172, style: "aggressive", crit: 12, minorSuffix: "frenzied", affix: "infernalRage", elite: true, desc: "Pure chaos given form" },
        { name: "Mal'Korvax, The Oblivion King", id: "mal_korvax", icon: "👑", hp: 1000, maxHp: 1000, atk: 130, def: 42, xp: 4485, gold: 520, style: "magic", crit: 15, affix: "soulStun", affix2: "voidRupture", affix3: "healReduction", boss: true, uniqueId: "malkorvax", deathMarked: false },
    ],
];

const CONSUMABLES = [
    { id: "hpot", name: "Health Potion", icon: "🧪", cost: 15, effect: "heal", amount: 40, desc: "Restore 40 HP" },
    { id: "gpot", name: "Greater Potion", icon: "🍶", cost: 50, effect: "heal", amount: 150, desc: "Restore 150 HP" },
    { id: "mpot", name: "Mana Elixir", icon: "💧", cost: 15, effect: "mp", amount: 50, desc: "Restore 50 MP" },
    { id: "revive", name: "Revive Gem", icon: "💎", cost: 100, effect: "revive", amount: 150, desc: "Revive: +150 HP, +80 MP" },
    { id: "gmpot", name: "Greater Mana Potion", icon: "🔮", cost: 40, effect: "mp", amount: 200, desc: "Restore 200 MP" },
    { id: "rpot", name: "Restorative Potion", icon: "💜", cost: 200, effect: "restore", amount: 300, mpAmount: 150, desc: "Restore 300 HP + 150 MP", minZone: 4 },
];

const MONSTER_RELICS = [
    { id: "boneFrag", name: "Bone Fragment", icon: "🦴", cost: 0, sellPrice: 12, stats: { atk: 3 }, desc: "+3 ATK", slot: "relic", type: "passive" },
    { id: "cursedRoot", name: "Cursed Root", icon: "🌿", cost: 0, sellPrice: 10, stats: { maxHp: 10 }, desc: "+10 Max HP", slot: "relic", type: "passive" },
    { id: "shadowEss", name: "Shadow Essence", icon: "💠", cost: 0, sellPrice: 15, stats: { crit: 4 }, desc: "+4% Crit", slot: "relic", type: "passive" },
    { id: "bloodVial", name: "Blood Vial", icon: "🩸", cost: 0, sellPrice: 18, stats: { maxHp: 25 }, desc: "Passive: +25 Max HP", slot: "relic", type: "passive" },
    { id: "thornSpike", name: "Thorn Spike", icon: "🌵", cost: 0, sellPrice: 14, stats: { def: 2, atk: 2 }, desc: "+2 ATK, +2 DEF", slot: "relic", type: "passive" },
    { id: "voidShard", name: "Void Shard", icon: "🔷", cost: 0, sellPrice: 20, stats: { atk: 4, crit: 3 }, desc: "+4 ATK, +3% Crit", slot: "relic", type: "passive" },
];

const TRINKETS = [
    { id: "veilShadows", name: "Veil of Shadows", icon: "🌑", cost: 0, sellPrice: 35, stats: { crit: 5 }, desc: "Passive: +5% Crit. Active: Enemy 25% miss 2 turns", activeName: "Blind", activeDesc: "Enemy misses 25% for 2 turns", activeType: "blind" },
    { id: "arcaneSliver", name: "Arcane Sliver", icon: "🔮", cost: 0, sellPrice: 30, stats: { manaRegen: 3 }, desc: "Passive: +3 MP/turn. Active: +25 MP instantly", activeName: "Surge", activeDesc: "Instantly restore 25 MP", activeType: "mpSurge" },
    { id: "heartFallen", name: "Heart of the Fallen", icon: "❤️", cost: 0, sellPrice: 32, stats: { maxHp: 15 }, desc: "Passive: +15 Max HP. Active: Heal 35 HP", activeName: "Mend", activeDesc: "Heal 35 HP", activeType: "mend" },
    { id: "critRune", name: "Rune of Precision", icon: "🎯", cost: 0, sellPrice: 55, stats: { crit: 5 }, desc: "Rare Passive: +5% Crit Chance. Active: +20% Crit for 3 turns", activeName: "ShArmor Pen.", activeDesc: "+20% Crit for 3 turns", activeType: "critBoost", rare: true },
];

const EQUIPMENT = [
    { id: "helmet1", name: "Iron Helmet", icon: "🪖", slot: "head", cost: 40, stats: { def: 4, maxHp: 15 }, desc: "+4 DEF, +15 HP" },
    { id: "helmet2", name: "Mithril Helm", icon: "🪖", slot: "head", cost: 90, stats: { def: 8, maxHp: 25 }, desc: "+8 DEF, +25 HP" },
    { id: "helmet3", name: "Crown of the Fallen", icon: "👑", slot: "head", cost: 140, stats: { def: 10, maxHp: 30 }, desc: "+10 DEF, +30 HP, reflect", passive: "reflect" },
    { id: "wizHat", name: "Wizard's Peaked Hat", icon: "🧙", slot: "head", cost: 80, stats: { maxMp: 35, spd: 8 }, desc: "+35 MP, +8 SPD" },
    { id: "orbHelm", name: "Orbim's Blessed Helm", icon: "🛡️", slot: "head", cost: 160, stats: { def: 14, maxHp: 40 }, desc: "+14 DEF, +40 HP, +2 HP/turn", passive: "holyAura" },
    { id: "blade1", name: "Shadow Blade", icon: "🗡️", slot: "weapon", cost: 50, stats: { atk: 6 }, desc: "+6 ATK" },
    { id: "blade2", name: "Blade of Saxav", icon: "🩸", slot: "weapon", cost: 110, stats: { atk: 10 }, desc: "+10 ATK, steals 5 HP", passive: "lifesteal" },
    { id: "axe1", name: "Graveborn Cleaver", icon: "🪓", slot: "weapon", cost: 140, stats: { atk: 14 }, desc: "+14 ATK, steals 8 HP", passive: "lifesteal2" },
    { id: "sword1", name: "Valdris's Judgement", icon: "⚔️", slot: "weapon", cost: 120, stats: { atk: 8, crit: 6 }, desc: "+8 ATK, +6% Crit, +15% Ability Power", passive: "abilityBonus" },
    { id: "staff1", name: "Arcane Staff", icon: "🔮", slot: "weapon", cost: 50, stats: { manaRegen: 5, maxMp: 20, spd: 5 }, desc: "+5 MP/turn, +20 MP, +5 SPD" },
    { id: "staff2", name: "Orb of Eternal Flame", icon: "🌟", slot: "weapon", cost: 130, stats: { manaRegen: 8, maxMp: 30, spd: 10 }, desc: "+8 MP/turn, +30 MP, +10 SPD, +15% ability dmg", passive: "abilityBonus" },
    { id: "armor1", name: "Chain Armor", icon: "🥋", slot: "body", cost: 45, stats: { def: 6, maxHp: 20 }, desc: "+6 DEF, +20 HP" },
    { id: "armor2", name: "Soulbound Plate", icon: "🛡️", slot: "body", cost: 140, stats: { def: 12, maxHp: 40 }, desc: "+12 DEF, +40 HP, -2 DR", passive: "flatDR" },
    { id: "robe1", name: "Arcane Robe", icon: "👘", slot: "body", cost: 45, stats: { def: 3, maxMp: 30 }, desc: "+3 DEF, +30 MP" },
    { id: "archArmor", name: "San'alath's Arch Armor", icon: "✨", slot: "body", cost: 180, stats: { def: 16, maxHp: 45, spd: 6 }, desc: "+16 DEF, +45 HP, +6 SPD, -4 magic DR", passive: "magicDR" },
    { id: "cursedArmor", name: "Karthous's Cursed Armor", icon: "💀", slot: "body", cost: 160, stats: { def: 10, maxHp: 30, atk: 12 }, desc: "+10 DEF, +30 HP, +12 ATK, -3 HP/turn", passive: "cursedPlate" },
    { id: "ring1", name: "Ring of Power", icon: "💍", slot: "ring", cost: 55, stats: { atk: 4, crit: 5 }, desc: "+4 ATK, +5% Crit" },
    { id: "ring2", name: "Ring of Vitality", icon: "💍", slot: "ring", cost: 55, stats: { maxHp: 30, manaRegen: 2 }, desc: "+30 HP, +2 MP/turn" },
    { id: "ring3", name: "Ring of the Arcanist", icon: "💍", slot: "ring", cost: 55, stats: { maxMp: 25, manaRegen: 5, spd: 7 }, desc: "+25 MP, +5 MP/turn, +7 SPD" },
    // Zone 5+ high-end items (locked until zone 4 complete)
    // Weapons
    { id: "voidBlade", name: "Void Blade", icon: "🌑", slot: "weapon", cost: 220, stats: { atk: 18, crit: 12 }, desc: "+18 ATK, +12% Crit, +20% Ability Power", passive: "abilityBonus", minZone: 4 },
    { id: "staffEternity", name: "Staff of Eternity", icon: "✨", slot: "weapon", cost: 240, stats: { manaRegen: 15, maxMp: 60, spd: 18 }, desc: "+15 MP/t, +60 MP, +18 SPD, +25% Ability Power", passive: "abilityBonus", minZone: 4 },
    { id: "blightFang", name: "Blight Fang", icon: "🦷", slot: "weapon", cost: 200, stats: { atk: 16, crit: 8 }, desc: "+16 ATK, +8% Crit, steals 12 HP", passive: "lifesteal3", minZone: 4 },
    { id: "timebreakerEdge", name: "Timebreaker Edge", icon: "⌛", slot: "weapon", cost: 260, stats: { atk: 20, spd: 15, crit: 10 }, desc: "+20 ATK, +15 SPD, +10% Crit, +20% Ability Power", passive: "abilityBonus", minZone: 4 },
    // Helmets
    { id: "necropolisCrown", name: "Necropolis Crown", icon: "💀", slot: "head", cost: 200, stats: { def: 20, maxHp: 60 }, desc: "+20 DEF, +60 HP, +4 HP/turn", passive: "holyAura2", minZone: 4 },
    { id: "voidSentinelHelm", name: "Void Sentinel Helm", icon: "👁️", slot: "head", cost: 220, stats: { def: 24, maxHp: 50 }, desc: "+24 DEF, +50 HP, −5 magic DR", passive: "magicDR2", minZone: 4 },
    { id: "oblivionVisage", name: "Oblivion Visage", icon: "🎭", slot: "head", cost: 240, stats: { def: 22, maxHp: 70 }, desc: "+22 DEF, +70 HP, reflect 15% damage", passive: "reflect2", minZone: 4 },
    { id: "blightCowl", name: "Blight Cowl", icon: "🧟", slot: "head", cost: 190, stats: { def: 16, maxHp: 45, crit: 6 }, desc: "+16 DEF, +45 HP, +6% Crit", minZone: 4 },
    // Body Armor
    { id: "shroudSilence", name: "Shroud of Silence", icon: "🌑", slot: "body", cost: 250, stats: { def: 22, maxHp: 60, spd: 8 }, desc: "+22 DEF, +60 HP, +8 SPD, −6 magic DR", passive: "magicDR3", minZone: 4 },
    { id: "oblivionPlate", name: "Oblivion Plate", icon: "🛡️", slot: "body", cost: 280, stats: { def: 28, maxHp: 80 }, desc: "+28 DEF, +80 HP, −6 flat DR", passive: "flatDR2", minZone: 4 },
    { id: "chronoRobe", name: "Chrono Robe", icon: "⏳", slot: "body", cost: 230, stats: { def: 12, maxMp: 80, manaRegen: 12, spd: 14 }, desc: "+12 DEF, +80 MP, +12 MP/t, +14 SPD", minZone: 4 },
    { id: "abyssCarapace", name: "Carapace of the Abyss", icon: "🌊", slot: "body", cost: 260, stats: { def: 25, maxHp: 70, atk: 14 }, desc: "+25 DEF, +70 HP, +14 ATK, −4 HP/turn", passive: "cursedPlate2", minZone: 4 },
    // Rings
    { id: "ringVoid", name: "Ring of the Void", icon: "🌑", slot: "ring", cost: 160, stats: { atk: 10, crit: 10, manaRegen: 6 }, desc: "+10 ATK, +10% Crit, +6 MP/t", minZone: 4 },
    { id: "eternityBand", name: "Eternity Band", icon: "♾️", slot: "ring", cost: 170, stats: { maxHp: 50, maxMp: 50, manaRegen: 6 }, desc: "+50 HP, +50 MP, +6 MP/t", minZone: 4 },
    { id: "timebreakerRing", name: "Timebreaker Ring", icon: "⌛", slot: "ring", cost: 180, stats: { spd: 18, crit: 8, manaRegen: 8 }, desc: "+18 SPD, +8% Crit, +8 MP/t", minZone: 4 },
    { id: "oblivionSeal", name: "Oblivion Seal", icon: "🖤", slot: "ring", cost: 200, stats: { atk: 12, crit: 12, maxHp: 60, manaRegen: 5 }, desc: "+12 ATK, +12% Crit, +60 HP, +5 MP/t", minZone: 4 },
    // Boots (new slot, unlocked zone 4)
    { id: "phantomTreads", name: "Phantom Treads", icon: "👟", slot: "boots", cost: 120, stats: { spd: 18, crit: 8 }, desc: "+18 SPD, +8% Crit", minZone: 4 },
    { id: "voidStriders", name: "Void Striders", icon: "🌑", slot: "boots", cost: 160, stats: { spd: 22, crit: 6, manaRegen: 4 }, desc: "+22 SPD, +6% Crit, +4 MP/t", minZone: 4 },
    { id: "ironGreaves", name: "Ironclad Greaves", icon: "🦵", slot: "boots", cost: 140, stats: { def: 8, maxHp: 30, spd: 10 }, desc: "+8 DEF, +30 HP, +10 SPD", minZone: 4 },
    { id: "bootsOblivion", name: "Boots of Oblivion", icon: "💀", slot: "boots", cost: 200, stats: { spd: 28, crit: 10, maxHp: 40 }, desc: "+28 SPD, +10% Crit, +40 HP", minZone: 4 },
    // Second ring slot
    { id: "ringVoid2", name: "Ring of the Void II", icon: "🌑", slot: "ring2", cost: 160, stats: { atk: 10, crit: 10, manaRegen: 6 }, desc: "+10 ATK, +10% Crit, +6 MP/t", minZone: 4 },
    { id: "eternityBand2", name: "Eternity Band II", icon: "♾️", slot: "ring2", cost: 170, stats: { maxHp: 50, maxMp: 50, manaRegen: 6 }, desc: "+50 HP, +50 MP, +6 MP/t", minZone: 4 },
    { id: "timebreakerRing2", name: "Timebreaker Ring II", icon: "⌛", slot: "ring2", cost: 180, stats: { spd: 18, crit: 8, manaRegen: 8 }, desc: "+18 SPD, +8% Crit, +8 MP/t", minZone: 4 },
    { id: "oblivionSeal2", name: "Oblivion Seal II", icon: "🖤", slot: "ring2", cost: 200, stats: { atk: 12, crit: 12, maxHp: 60, manaRegen: 5 }, desc: "+12 ATK, +12% Crit, +60 HP, +5 MP/t", minZone: 4 },
    // ── LEGENDARY DROP-ONLY ITEMS (zone 5+, drop only, no purchase) ──
    { id: "wraithEdge", name: "Wraith's Edge", icon: "🌑", slot: "weapon", cost: 0, sellPrice: 120, stats: { atk: 24, crit: 15, spd: 10 }, desc: "+24 ATK, +15% Crit, +10 SPD, +25% Ability Power · Steals 15 HP", passive: "abilityBonus", dropOnly: true },
    { id: "crownOblivion", name: "Crown of Oblivion", icon: "👑", slot: "head", cost: 0, sellPrice: 120, stats: { def: 28, maxHp: 90, crit: 8 }, desc: "+28 DEF, +90 HP, +8% Crit, +6 HP/turn · Reflects 20% damage", passive: "reflect2", dropOnly: true },
    { id: "voidMantle", name: "Void Mantle", icon: "🌀", slot: "body", cost: 0, sellPrice: 130, stats: { def: 32, maxHp: 100, manaRegen: 10, spd: 10 }, desc: "+32 DEF, +100 HP, +10 MP/t, +10 SPD · −8 magic DR", passive: "magicDR3", dropOnly: true },
    { id: "sealSovereignty", name: "Seal of Sovereignty", icon: "💎", slot: "ring", cost: 0, sellPrice: 110, stats: { atk: 16, crit: 16, maxHp: 70, manaRegen: 8 }, desc: "+16 ATK, +16% Crit, +70 HP, +8 MP/t", dropOnly: true },
    { id: "greavesChaos", name: "Greaves of Chaos", icon: "💥", slot: "boots", cost: 0, sellPrice: 100, stats: { spd: 34, crit: 12, maxHp: 50 }, desc: "+34 SPD, +12% Crit, +50 HP · −4 flat DR", passive: "flatDR", dropOnly: true },
    { id: "sealEternity", name: "Seal of Eternity", icon: "♾️", slot: "ring2", cost: 0, sellPrice: 110, stats: { maxHp: 80, maxMp: 80, manaRegen: 10, spd: 12 }, desc: "+80 HP, +80 MP, +10 MP/t, +12 SPD", dropOnly: true },
    { id: "shadowFang", name: "Shadow Fang", icon: "🦷", slot: "relic", cost: 0, sellPrice: 60, stats: { crit: 5 }, desc: "Passive: +5% Crit Chance", type: "passive" },
    { id: "ring4", name: "Ring of the Abyss", icon: "🖤", slot: "ring", cost: 120, stats: { atk: 6, crit: 6, manaRegen: 3 }, desc: "+6 ATK, +6% Crit, +3 MP/turn" },
];

const MONSTER_LOOT = [
    { type: "relic", id: "boneFrag", tier: 0, chance: 20 }, { type: "relic", id: "cursedRoot", tier: 0, chance: 20 },
    { type: "relic", id: "shadowEss", tier: 1, chance: 15 }, { type: "relic", id: "thornSpike", tier: 1, chance: 15 },
    { type: "relic", id: "bloodVial", tier: 0, chance: 10 }, { type: "relic", id: "voidShard", tier: 2, chance: 10 },
    { type: "trinket", id: "veilShadows", tier: 1, chance: 8 }, { type: "trinket", id: "arcaneSliver", tier: 1, chance: 8 },
    { type: "trinket", id: "heartFallen", tier: 1, chance: 8 }, { type: "trinket", id: "critRune", tier: 3, chance: 3 }, { type: "equipment", id: "orbHelm", tier: 2, chance: 6 },
    { type: "equipment", id: "axe1", tier: 2, chance: 6 }, { type: "equipment", id: "sword1", tier: 2, chance: 6 },
    { type: "equipment", id: "archArmor", tier: 3, chance: 5 }, { type: "equipment", id: "cursedArmor", tier: 3, chance: 5 }, { type: "relic", id: "shadowFang", tier: 3, chance: 4 },
    // Legendary drop-only items — tier 4, zone 5+ only
    { type: "equipment", id: "wraithEdge", tier: 4, chance: 7 },
    { type: "equipment", id: "crownOblivion", tier: 4, chance: 7 },
    { type: "equipment", id: "voidMantle", tier: 4, chance: 7 },
    { type: "equipment", id: "sealSovereignty", tier: 4, chance: 7 },
    { type: "equipment", id: "greavesChaos", tier: 4, chance: 7 },
    { type: "equipment", id: "sealEternity", tier: 4, chance: 7 },
];

const LOOT_TABLES = [
    [{ type: "consumable", id: "hpot", chance: 40 }, { type: "consumable", id: "mpot", chance: 30 }, { type: "equipment", id: "helmet1", chance: 10 }, { type: "equipment", id: "blade1", chance: 8 }, { type: "gold", amount: [8, 18], chance: 5 }, { type: "monsterLoot", tier: 0, chance: 7 }],
    [{ type: "consumable", id: "hpot", chance: 18 }, { type: "consumable", id: "gpot", chance: 8 }, { type: "consumable", id: "mpot", chance: 14 }, { type: "equipment", id: "helmet2", chance: 10 }, { type: "equipment", id: "armor1", chance: 10 }, { type: "equipment", id: "ring1", chance: 10 }, { type: "equipment", id: "staff1", chance: 8 }, { type: "gold", amount: [20, 40], chance: 8 }, { type: "monsterLoot", tier: 1, chance: 14 }],
    [{ type: "consumable", id: "gpot", chance: 12 }, { type: "consumable", id: "revive", chance: 8 }, { type: "equipment", id: "helmet3", chance: 10 }, { type: "equipment", id: "blade2", chance: 10 }, { type: "equipment", id: "staff2", chance: 10 }, { type: "equipment", id: "armor2", chance: 10 }, { type: "equipment", id: "ring4", chance: 10 }, { type: "gold", amount: [40, 70], chance: 10 }, { type: "monsterLoot", tier: 2, chance: 20 }],
    [{ type: "consumable", id: "gpot", chance: 12 }, { type: "consumable", id: "revive", chance: 15 }, { type: "equipment", id: "blade2", chance: 12 }, { type: "equipment", id: "staff2", chance: 12 }, { type: "equipment", id: "armor2", chance: 10 }, { type: "equipment", id: "ring4", chance: 8 }, { type: "monsterLoot", tier: 3, chance: 31 }],
    [{ type: "consumable", id: "gpot", chance: 12 }, { type: "consumable", id: "revive", chance: 12 }, { type: "equipment", id: "sword1", chance: 10 }, { type: "equipment", id: "staff2", chance: 10 }, { type: "equipment", id: "archArmor", chance: 8 }, { type: "monsterLoot", tier: 3, chance: 22 }, { type: "monsterLoot", tier: 4, chance: 10 }],
    [{ type: "consumable", id: "gpot", chance: 12 }, { type: "consumable", id: "revive", chance: 15 }, { type: "equipment", id: "orbHelm", chance: 8 }, { type: "equipment", id: "archArmor", chance: 8 }, { type: "monsterLoot", tier: 3, chance: 28 }, { type: "monsterLoot", tier: 4, chance: 12 }],
    [{ type: "consumable", id: "gpot", chance: 12 }, { type: "consumable", id: "revive", chance: 15 }, { type: "equipment", id: "sword1", chance: 8 }, { type: "monsterLoot", tier: 3, chance: 38 }, { type: "monsterLoot", tier: 4, chance: 14 }],
    [{ type: "consumable", id: "gpot", chance: 12 }, { type: "consumable", id: "revive", chance: 18 }, { type: "equipment", id: "archArmor", chance: 8 }, { type: "monsterLoot", tier: 3, chance: 32 }, { type: "monsterLoot", tier: 4, chance: 16 }],
];

const UPGRADES = [
    { id: "hp", label: "❤️ Health", desc: "+20 Max HP", apply: p => ({ ...p, maxHp: p.maxHp + 20, hp: Math.min(p.hp + 20, p.maxHp + 20) }) },
    { id: "mp", label: "💧 Mana", desc: "+40 Max MP", apply: p => ({ ...p, maxMp: p.maxMp + 40, mp: Math.min(p.mp + 40, p.maxMp + 40) }) },
    { id: "reg", label: "✨ Mana Regen", desc: "+4 per turn", apply: p => ({ ...p, manaRegen: p.manaRegen + 4 }) },
    { id: "atk", label: "⚔️ Attack", desc: "+5 Attack", apply: p => ({ ...p, atk: p.atk + 5 }) },
    { id: "def", label: "🛡️ Defense", desc: "+4 Defense", apply: p => ({ ...p, def: p.def + 4 }) },
    { id: "crit", label: "🎯 Critical Strike", desc: "+8% Crit Chance", apply: p => ({ ...p, crit: p.crit + 8 }) },
];

const getBonus = eq => { const b = { atk: 0, def: 0, maxHp: 0, maxMp: 0, crit: 0, manaRegen: 0, spd: 0 }; Object.values(eq).forEach(it => { if (it && it.stats) Object.entries(it.stats).forEach(([k, v]) => { b[k] = (b[k] || 0) + v; }); }); return b; };
const hasP = (eq, p) => Object.values(eq).some(it => it?.passive === p);
const effStats = (p, eq) => { const b = getBonus(eq); return { ...p, atk: p.atk + b.atk, def: p.def + b.def, spd: (p.spd || 0) + b.spd, crit: (p.crit || 2) + b.crit, manaRegen: (p.manaRegen || 5) + b.manaRegen }; };
const doEquip = (item, eq, p) => { let np = { ...p }; const old = eq[item.slot]; if (old) { if (old.stats.maxHp) { np.maxHp -= old.stats.maxHp; np.hp = clamp(np.hp - old.stats.maxHp, 1, np.maxHp); } if (old.stats.maxMp) { np.maxMp -= old.stats.maxMp; np.mp = clamp(np.mp - old.stats.maxMp, 0, np.maxMp); } } if (item.stats.maxHp) { np.maxHp += item.stats.maxHp; np.hp = clamp(np.hp + item.stats.maxHp, 1, np.maxHp); } if (item.stats.maxMp) { np.maxMp += item.stats.maxMp; np.mp = clamp(np.mp + item.stats.maxMp, 0, np.maxMp); } return { np, newEq: { ...eq, [item.slot]: item } }; };
const doUnequip = (slot, eq, p) => { const old = eq[slot]; if (!old) return { np: p, newEq: eq }; let np = { ...p }; if (old.stats.maxHp) { np.maxHp -= old.stats.maxHp; np.hp = clamp(np.hp - old.stats.maxHp, 1, np.maxHp); } if (old.stats.maxMp) { np.maxMp -= old.stats.maxMp; np.mp = clamp(np.mp - old.stats.maxMp, 0, np.maxMp); } return { np, newEq: { ...eq, [slot]: null } }; };

function AnimatedBar({ val, max, color, label }) {
    const [disp, setDisp] = useState(val); const [ghost, setGhost] = useState(val); const gt = useRef(null);
    useEffect(() => { if (val < disp) { setGhost(disp); clearTimeout(gt.current); gt.current = setTimeout(() => setGhost(val), 600); } setDisp(val); }, [val]);
    const pct = w => `${clamp((w / max) * 100, 0, 100)}%`;
    return (
        <div style={{ marginBottom: 5, position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#aaa", marginBottom: 2 }}>
                <span style={{ fontWeight: "bold" }}>{label}</span><span>{Math.max(0, val)}/{max}</span>
            </div>
            <div style={{ background: "#111", borderRadius: 6, height: 10, overflow: "visible", position: "relative", boxShadow: "inset 0 1px 3px #00000080" }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: pct(Math.max(ghost, disp)), background: "rgba(255,255,255,0.18)", height: "100%", borderRadius: 6, transition: "width 0.05s" }} />
                <div style={{ position: "absolute", left: 0, top: 0, width: pct(val), background: color, height: "100%", borderRadius: 6, transition: "width 0.55s ease-out", boxShadow: `0 0 6px ${color}99` }} />
            </div>
        </div>
    );
}

function StatusPill({ label, color }) {
    return <span style={{ background: color + "22", border: `1px solid ${color}66`, color, borderRadius: 99, padding: "1px 7px", fontSize: 9, fontWeight: "bold", whiteSpace: "nowrap" }}>{label}</span>;
}

// Visual overlay that plays on top of a card when an action fires.
// Shows a background sweep + centered emoji + value label all in one place.
const ANIM_CFG = {
    slash:  { emoji: "⚔️",  bg: "linear-gradient(90deg,#ff440000,#ff444488,#ff440000)", keyframe: "slashAnim",  dur: 500 },
    fire:   { emoji: "🔥",  bg: "linear-gradient(90deg,#ff660000,#ff664488,#ff660000)", keyframe: "fireAnim",   dur: 650 },
    arcane: { emoji: "🔮",  bg: "linear-gradient(90deg,#6040ff00,#6040ff88,#6040ff00)", keyframe: "arcaneAnim", dur: 600 },
    holy:   { emoji: "✨",  bg: "linear-gradient(90deg,#ffff8800,#ffff8877,#ffff8800)", keyframe: "holyAnim",   dur: 650 },
    dark:   { emoji: "💀",  bg: "linear-gradient(90deg,#44008800,#44008877,#44008800)", keyframe: "darkAnim",   dur: 600 },
    drain:  { emoji: "🩸",  bg: "linear-gradient(90deg,#cc006600,#cc006677,#cc006600)", keyframe: "drainAnim",  dur: 650 },
    arrow:  { emoji: "🏹",  bg: "linear-gradient(90deg,#00cc6600,#00cc6677,#00cc6600)", keyframe: "arrowAnim",  dur: 500 },
    heal:   { emoji: "💚",  bg: "linear-gradient(90deg,#00cc4400,#00cc4466,#00cc4400)", keyframe: "healAnim",   dur: 700 },
    poison: { emoji: "☣️", bg: "linear-gradient(90deg,#44cc0000,#44cc0066,#44cc0000)", keyframe: "poisonAnim", dur: 600 },
    buff:   { emoji: "⬆️",  bg: "linear-gradient(90deg,#ffff0000,#ffff0055,#ffff0000)", keyframe: "buffAnim",   dur: 750 },
    debuff: { emoji: "⬇️",  bg: "linear-gradient(90deg,#ff440000,#ff440055,#ff440000)", keyframe: "debuffAnim", dur: 700 },
    shield: { emoji: "🛡️", bg: "linear-gradient(90deg,#f0c06000,#f0c06066,#f0c06000)", keyframe: "buffAnim",   dur: 750 },
    power:  { emoji: "💥",  bg: "linear-gradient(90deg,#cc222200,#cc222266,#cc222200)", keyframe: "buffAnim",   dur: 750 },
    smoke:  { emoji: "💨",  bg: "linear-gradient(90deg,#00cc6600,#00cc6655,#00cc6600)", keyframe: "debuffAnim", dur: 700 },
    flight: { emoji: "😇",  bg: "linear-gradient(90deg,#e8e0ff00,#e8e0ff55,#e8e0ff00)", keyframe: "buffAnim",   dur: 750 },
};

function CombatAnimOverlay({ anim }) {
    if (!anim) return null;
    const cfg = anim.type ? (ANIM_CFG[anim.type] || ANIM_CFG.slash) : null;
    const keyframe = cfg ? cfg.keyframe : "floatUp";
    const dur = cfg ? cfg.dur : 900;
    return (
        <div style={{ position: "absolute", inset: 0, borderRadius: 10, overflow: "hidden", pointerEvents: "none", zIndex: 10 }}>
            {/* Background sweep — only when a type is set */}
            {cfg && <div style={{ position: "absolute", inset: 0, background: cfg.bg, animation: `${keyframe} ${dur}ms ease-out forwards` }} />}
            {/* Centered emoji + value label together */}
            <div style={{
                position: "absolute", top: "50%", left: "50%",
                transform: "translate(-50%, -50%)",
                display: "flex", alignItems: "center", gap: 5,
                animation: `${keyframe} ${dur}ms ease-out forwards`,
                filter: "drop-shadow(0 0 8px #0008)",
                pointerEvents: "none",
            }}>
                {/* Show type emoji only when there's no label — label carries its own emoji */}
                {cfg?.emoji && !anim.label && <span style={{ fontSize: 28, lineHeight: 1 }}>{cfg.emoji}</span>}
                {anim.label && (
                    <span style={{
                        fontSize: 18, fontWeight: "bold", fontFamily: "Georgia",
                        color: anim.labelColor || "#fff",
                        textShadow: `0 0 8px ${anim.labelColor || "#fff"}99, 0 1px 3px #000`,
                        whiteSpace: "nowrap",
                    }}>{anim.label}</span>
                )}
            </div>
        </div>
    );
}

function Particles() {
    const pts = Array.from({ length: 18 }, (_, i) => ({ id: i, x: rand(5, 95), delay: rand(0, 4000), dur: rand(3000, 7000), size: rand(2, 5), opacity: rand(20, 60) / 100 }));
    return (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
            {pts.map(p => <div key={p.id} style={{ position: "absolute", left: `${p.x}%`, bottom: "-10px", width: p.size, height: p.size, borderRadius: "50%", background: `rgba(240,192,96,${p.opacity})`, animation: `particleRise ${p.dur}ms ${p.delay}ms infinite ease-in`, boxShadow: `0 0 ${p.size * 2}px rgba(240,192,96,0.8)` }} />)}
        </div>
    );
}

const initInv = () => [{ ...CONSUMABLES[0], qty: 2 }, { ...CONSUMABLES[2], qty: 1 }];
const initEq = () => ({ head: null, weapon: null, body: null, ring: null, ring2: null, boots: null, trinket: null });

const CSS = `
    *, *::before, *::after { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #000; overflow-x: hidden; }
    @keyframes floatUp{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-40px)}}
    @keyframes particleRise{0%{opacity:0;transform:translateY(0)}20%{opacity:1}80%{opacity:.6}100%{opacity:0;transform:translateY(-120px)}}
    @keyframes glow{0%,100%{text-shadow:0 0 10px #f0c06088,0 0 20px #f0c06044}50%{text-shadow:0 0 20px #f0c060cc,0 0 40px #f0c06088}}
    @keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
    @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
    @keyframes flashRed{0%,100%{filter:none}50%{filter:brightness(1.8) saturate(2)}}
    @keyframes blink{0%,100%{opacity:1}50%{opacity:.5}}
    @keyframes slashAnim{0%{opacity:0;transform:translateX(-60%) skewX(-20deg) scaleX(0.2)}30%{opacity:1;transform:translateX(0%) skewX(-10deg) scaleX(1)}70%{opacity:0.8}100%{opacity:0;transform:translateX(20%) scaleX(1.1)}}
    @keyframes fireAnim{0%{opacity:0;transform:scale(0.5) translateY(10px)}30%{opacity:1;transform:scale(1.2) translateY(-5px)}70%{opacity:0.7;transform:scale(1) translateY(-10px)}100%{opacity:0;transform:scale(0.8) translateY(-20px)}}
    @keyframes arcaneAnim{0%{opacity:0;transform:scale(0.3) rotate(-20deg)}25%{opacity:1;transform:scale(1.15) rotate(5deg)}60%{opacity:0.8;transform:scale(1) rotate(0deg)}100%{opacity:0;transform:scale(1.3) rotate(10deg)}}
    @keyframes holyAnim{0%{opacity:0;transform:scale(0.4)}25%{opacity:1;transform:scale(1.2)}65%{opacity:0.9;transform:scale(1)}100%{opacity:0;transform:scale(1.4)}}
    @keyframes darkAnim{0%{opacity:0;transform:scale(1.2)}30%{opacity:1;transform:scale(0.95)}70%{opacity:0.8}100%{opacity:0;transform:scale(0.7) translateY(8px)}}
    @keyframes drainAnim{0%{opacity:0;transform:scale(0.5)}20%{opacity:1;transform:scale(1.1)}50%{opacity:0.9}80%{opacity:0.5}100%{opacity:0;transform:scale(0.8)}}
    @keyframes arrowAnim{0%{opacity:0;transform:translateX(-80%) scaleX(0.3)}25%{opacity:1;transform:translateX(0) scaleX(1)}60%{opacity:0.8}100%{opacity:0;transform:translateX(15%)}}
    @keyframes healAnim{0%{opacity:0;transform:scale(0.5) translateY(5px)}25%{opacity:1;transform:scale(1.1) translateY(-5px)}60%{opacity:0.9;transform:scale(1) translateY(-8px)}100%{opacity:0;transform:scale(1.2) translateY(-14px)}}
    @keyframes poisonAnim{0%{opacity:0;transform:scale(0.6)}30%{opacity:1;transform:scale(1.05)}70%{opacity:0.7}100%{opacity:0;transform:scale(0.9) translateY(6px)}}
    @keyframes buffAnim{0%{opacity:0;transform:scale(0.6) translateY(6px)}20%{opacity:1;transform:scale(1.15) translateY(-4px)}55%{opacity:1;transform:scale(1) translateY(0)}85%{opacity:0.6}100%{opacity:0;transform:scale(1.1) translateY(-6px)}}
    @keyframes debuffAnim{0%{opacity:0;transform:scale(1.1)}20%{opacity:1;transform:scale(0.95)}55%{opacity:0.9;transform:scale(1)}85%{opacity:0.5}100%{opacity:0;transform:scale(0.85) translateY(5px)}}
  `;

// ── Sound System ─────────────────────────────────────────────────────────────
// Uses Web Audio API for procedural SFX (no external files needed).
// Music: place zone audio files at /realm-of-shadows/assets/sounds/zone1.mp3 etc.
// SFX files (optional overrides): /realm-of-shadows/assets/sounds/sfx_*.mp3

const AudioCtx = typeof window !== "undefined" ? (window.AudioContext || window.webkitAudioContext) : null;
let _actx = null;
const getCtx = () => { if (!_actx && AudioCtx) { _actx = new AudioCtx(); } return _actx; };

function playTone({ freq = 440, freq2 = null, type = "sine", duration = 0.15, volume = 0.18, attack = 0.01, decay = 0.1, delay = 0 } = {}) {
    try {
        const ctx = getCtx(); if (!ctx) return;
        const t = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        if (freq2) osc.frequency.exponentialRampToValueAtTime(freq2, t + duration);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(volume, t + attack);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        osc.start(t); osc.stop(t + duration + 0.05);
    } catch (e) {}
}

function playNoise({ duration = 0.1, volume = 0.12, freq = 800, delay = 0 } = {}) {
    try {
        const ctx = getCtx(); if (!ctx) return;
        const t = ctx.currentTime + delay;
        const bufSize = ctx.sampleRate * duration;
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass"; filter.frequency.value = freq; filter.Q.value = 0.5;
        const gain = ctx.createGain();
        src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
        gain.gain.setValueAtTime(volume, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        src.start(t); src.stop(t + duration + 0.05);
    } catch (e) {}
}

const SFX = {
    attack:    () => { playTone({ freq: 320, freq2: 260, type: "sine", duration: 0.1, volume: 0.09 }); playTone({ freq: 200, type: "sine", duration: 0.08, volume: 0.06, delay: 0.05 }); },
    crit:      () => { playTone({ freq: 440, freq2: 660, type: "triangle", duration: 0.18, volume: 0.16 }); playTone({ freq: 660, type: "sine", duration: 0.15, volume: 0.1, delay: 0.1 }); },
    fire:      () => { playNoise({ freq: 350, duration: 0.2, volume: 0.12 }); playTone({ freq: 200, freq2: 140, type: "triangle", duration: 0.18, volume: 0.1, delay: 0.05 }); },
    arcane:    () => { playTone({ freq: 600, freq2: 900, type: "sine", duration: 0.15, volume: 0.15 }); playTone({ freq: 800, freq2: 500, type: "sine", duration: 0.2, volume: 0.1, delay: 0.08 }); },
    holy:      () => { [523, 659, 784].forEach((f, i) => playTone({ freq: f, type: "sine", duration: 0.25, volume: 0.1, delay: i * 0.06 })); },
    dark:      () => { playTone({ freq: 260, freq2: 180, type: "sine", duration: 0.28, volume: 0.12 }); playTone({ freq: 200, freq2: 140, type: "triangle", duration: 0.2, volume: 0.08, delay: 0.12 }); },
    arrow:     () => { playNoise({ freq: 2000, duration: 0.06, volume: 0.12 }); playTone({ freq: 400, freq2: 200, type: "sawtooth", duration: 0.1, volume: 0.1, delay: 0.03 }); },
    heal:      () => { [440, 554, 659].forEach((f, i) => playTone({ freq: f, type: "sine", duration: 0.3, volume: 0.1, attack: 0.05, delay: i * 0.07 })); },
    drink:     () => { playNoise({ freq: 800, duration: 0.06, volume: 0.08 }); playNoise({ freq: 400, duration: 0.08, volume: 0.08, delay: 0.06 }); playTone({ freq: 300, freq2: 250, type: "sine", duration: 0.15, volume: 0.07, delay: 0.1 }); },
    mana:      () => { playTone({ freq: 700, freq2: 1000, type: "sine", duration: 0.2, volume: 0.12 }); playTone({ freq: 900, freq2: 700, type: "sine", duration: 0.15, volume: 0.08, delay: 0.1 }); },
    shield:    () => { playTone({ freq: 480, freq2: 520, type: "sine", duration: 0.12, volume: 0.09 }); playTone({ freq: 600, type: "sine", duration: 0.1, volume: 0.06, delay: 0.09 }); },
    power:     () => { playTone({ freq: 340, freq2: 280, type: "sine", duration: 0.14, volume: 0.09 }); playTone({ freq: 260, freq2: 300, type: "sine", duration: 0.12, volume: 0.07, delay: 0.1 }); },
    smoke:     () => { playNoise({ freq: 600, duration: 0.15, volume: 0.1 }); playNoise({ freq: 300, duration: 0.2, volume: 0.08, delay: 0.08 }); },
    poison:    () => { playTone({ freq: 200, freq2: 150, type: "sawtooth", duration: 0.2, volume: 0.1 }); playNoise({ freq: 400, duration: 0.15, volume: 0.08, delay: 0.05 }); },
    drain:     () => { playTone({ freq: 420, freq2: 560, type: "sine", duration: 0.14, volume: 0.09 }); playTone({ freq: 320, freq2: 420, type: "sine", duration: 0.12, volume: 0.07, delay: 0.1 }); },
    debuff:    () => { playTone({ freq: 250, freq2: 180, type: "sawtooth", duration: 0.2, volume: 0.12 }); },
    miss:      () => { playNoise({ freq: 300, duration: 0.08, volume: 0.06 }); },
    levelup:   () => { [523, 659, 784, 1047].forEach((f, i) => playTone({ freq: f, type: "sine", duration: 0.3, volume: 0.12, delay: i * 0.08 })); },
    victory:   () => { [523, 659, 784, 659, 1047].forEach((f, i) => playTone({ freq: f, type: "sine", duration: 0.35, volume: 0.13, delay: i * 0.1 })); },
    loot:      () => { playTone({ freq: 800, freq2: 1000, type: "sine", duration: 0.12, volume: 0.1 }); playTone({ freq: 1000, type: "sine", duration: 0.15, volume: 0.08, delay: 0.1 }); },
    gameover:  () => { [400, 300, 200, 120].forEach((f, i) => playTone({ freq: f, type: "sawtooth", duration: 0.4, volume: 0.15, delay: i * 0.15 })); },
    explore:   () => { playNoise({ freq: 1000, duration: 0.05, volume: 0.07 }); playTone({ freq: 350, freq2: 400, type: "sine", duration: 0.1, volume: 0.08, delay: 0.03 }); },
    tab:       () => { playTone({ freq: 380, freq2: 420, type: "sine", duration: 0.08, volume: 0.07 }); },
    buy:       () => { playTone({ freq: 500, freq2: 650, type: "sine", duration: 0.1, volume: 0.09 }); playTone({ freq: 700, type: "sine", duration: 0.12, volume: 0.07, delay: 0.08 }); },
    flight:    () => { [600, 700, 800, 900].forEach((f, i) => playTone({ freq: f, type: "sine", duration: 0.15, volume: 0.08, delay: i * 0.04 })); },
};

// Map animType → sfx key
const ANIM_SFX = { slash: "attack", fire: "fire", arcane: "arcane", holy: "holy", dark: "dark", drain: "drain", arrow: "arrow", heal: "heal", poison: "poison", shield: "shield", power: "power", smoke: "smoke", debuff: "debuff", flight: "flight" };

// Zone music player
// Zone music player — plays from title through all screens with crossfade
// Victory track: public/assets/sounds/victory.mp3 (case-sensitive on server)
function useMusicPlayer(zone, screen, muteMusic, musicVolume) {
    const audioRef = useRef(null);
    const trackRef = useRef(null);
    const volumeRef = useRef(musicVolume);
    const fadersRef = useRef([]);
    const volMultRef = useRef(1);
    volumeRef.current = musicVolume;
    const ZONE_VOL_MULT = [1, 1, 0.6, 1, 1, 1, 1, 1];

    const MUSIC = [
        "/realm-of-shadows/assets/sounds/zone1.mp3",
        "/realm-of-shadows/assets/sounds/zone2.mp3",
        "/realm-of-shadows/assets/sounds/zone3.mp3",
        "/realm-of-shadows/assets/sounds/zone4.mp3",
        "/realm-of-shadows/assets/sounds/zone5.mp3",
        "/realm-of-shadows/assets/sounds/zone6.mp3",
        "/realm-of-shadows/assets/sounds/zone7.mp3",
        "/realm-of-shadows/assets/sounds/zone8.mp3",
    ];
    const VICTORY_TRACK = "/realm-of-shadows/assets/sounds/victory.mp3";

    const getTrack = (sc, z) => {
        if (sc === "victory") return VICTORY_TRACK;
        if (sc === "duelVictory") return MUSIC[0];
        if (sc === "gameover") return MUSIC[0];
        if (sc === "challengeIntro") return MUSIC[0];
        if (sc === "title" || sc === "naming" || sc === "hall") return MUSIC[0];
        return MUSIC[z] || MUSIC[0];
    };

    const clearFaders = () => { fadersRef.current.forEach(clearInterval); fadersRef.current = []; };

    const getVolMult = (sc, z) => ['title','naming','hall','gameover','victory','duelVictory','challengeIntro'].includes(sc) ? 1 : (ZONE_VOL_MULT[z] ?? 1);

    const fadeAndSwitch = (newTrack, muted, volMult = 1) => {
        clearFaders();
        volMultRef.current = volMult;
        const old = audioRef.current;
        if (old) {
            const startVol = old.volume;
            const step = startVol / 16;
            let ticks = 0;
            const fader = setInterval(() => {
                ticks++;
                old.volume = Math.max(0, old.volume - step);
                if (ticks >= 16) { clearInterval(fader); try { old.pause(); } catch(e){} }
            }, 50);
            fadersRef.current.push(fader);
        }
        audioRef.current = null;
        trackRef.current = null;
        if (!newTrack || muted) return;
        const audio = new Audio(newTrack);
        audio.loop = true;
        audio.volume = 0;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                // Autoplay blocked — attach persistent listener until it works
                const unlock = () => {
                    audio.play().then(() => {
                        document.removeEventListener("click", unlock);
                        document.removeEventListener("keydown", unlock);
                        document.removeEventListener("touchstart", unlock);
                        document.removeEventListener("pointerdown", unlock);
                    }).catch(() => {});
                };
                document.addEventListener("click", unlock);
                document.addEventListener("keydown", unlock);
                document.addEventListener("touchstart", unlock);
                document.addEventListener("pointerdown", unlock);
            });
        }
        audioRef.current = audio;
        trackRef.current = newTrack;
        const target = volumeRef.current * volMult;
        let ticks = 0;
        const fadeIn = setInterval(() => {
            ticks++;
            if (audio.volume < target - target/16) audio.volume = Math.min(target, audio.volume + target/16);
            if (ticks >= 16) { audio.volume = target; clearInterval(fadeIn); }
        }, 50);
        fadersRef.current.push(fadeIn);
    };

    // Zone or screen change → crossfade
    useEffect(() => {
        const desired = getTrack(screen, zone);
        if (desired !== trackRef.current) fadeAndSwitch(desired, muteMusic, getVolMult(screen, zone));
    }, [zone, screen]);

    // Mute toggle
    useEffect(() => {
        if (muteMusic) {
            clearFaders();
            if (audioRef.current) { try { audioRef.current.pause(); } catch(e){} audioRef.current = null; trackRef.current = null; }
        } else {
            const desired = getTrack(screen, zone);
            if (!audioRef.current) fadeAndSwitch(desired, false, getVolMult(screen, zone));
        }
    }, [muteMusic]);

    // Volume change — apply live without restarting track
    useEffect(() => {
        if (audioRef.current && !muteMusic) {
            audioRef.current.volume = Math.min(1, Math.max(0, musicVolume * volMultRef.current));
        }
    }, [musicVolume]);

    return audioRef;
}
// Standalone MusicControls — must be outside App to avoid stale closure issues
function MusicControls({ musicVolume, setMusicVolume, muteMusic, setMuteMusic, muteSfx, setMuteSfx }) {
    const sliderRef = useRef(null);
    const isDragging = useRef(false);
    const setVolumeRef = useRef(setMusicVolume);
    setVolumeRef.current = setMusicVolume;

    const calcVolume = useRef((clientX) => {
        const rect = sliderRef.current?.getBoundingClientRect();
        if (!rect) return;
        const pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        setVolumeRef.current(pct);
    });

    useEffect(() => {
        const onMove = (e) => { if (isDragging.current) calcVolume.current(e.clientX); };
        const onUp   = () => { isDragging.current = false; };
        const onTouchMove = (e) => { if (isDragging.current) { e.preventDefault(); calcVolume.current(e.touches[0].clientX); } };
        const onTouchEnd  = () => { isDragging.current = false; };
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
        window.addEventListener("touchmove", onTouchMove, { passive: false });
        window.addEventListener("touchend", onTouchEnd);
        return () => {
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseup", onUp);
            window.removeEventListener("touchmove", onTouchMove);
            window.removeEventListener("touchend", onTouchEnd);
        };
    }, []);

    return (
        <div style={{ position: "fixed", bottom: 10, right: 10, zIndex: 200, display: "flex", alignItems: "center", gap: 5, background: "#00000077", borderRadius: 22, padding: "5px 10px", backdropFilter: "blur(6px)", userSelect: "none" }}>
            <button onClick={() => setMuteMusic(m => !m)} title={muteMusic ? "Unmute music" : "Mute music"}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: 15, opacity: muteMusic ? 0.35 : 0.85, padding: "0 2px", lineHeight: 1 }}>
                {muteMusic ? "🔇" : "🎵"}
            </button>
            <div ref={sliderRef}
                onMouseDown={(e) => { isDragging.current = true; calcVolume.current(e.clientX); }}
                onTouchStart={(e) => { isDragging.current = true; calcVolume.current(e.touches[0].clientX); }}
                title={`Volume: ${Math.round(musicVolume * 100)}%`}
                style={{ width: 60, height: 18, display: "flex", alignItems: "center", cursor: "pointer", position: "relative", opacity: muteMusic ? 0.25 : 0.85 }}>
                <div style={{ width: "100%", height: 5, background: "#ffffff22", borderRadius: 3, position: "absolute" }} />
                <div style={{ width: `${musicVolume * 100}%`, height: 5, background: "linear-gradient(90deg,#f0c06088,#f0c060)", borderRadius: 3, position: "absolute", pointerEvents: "none" }} />
                <div style={{ position: "absolute", left: `${musicVolume * 100}%`, transform: "translateX(-50%)", width: 13, height: 13, background: "#f0c060", borderRadius: "50%", boxShadow: "0 0 5px #f0c06099", pointerEvents: "none" }} />
            </div>
            <button onClick={() => setMuteSfx(m => !m)} title={muteSfx ? "Unmute SFX" : "Mute SFX"}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: 15, opacity: muteSfx ? 0.35 : 0.85, padding: "0 2px", lineHeight: 1 }}>
                {muteSfx ? "🔕" : "🔔"}
            </button>
        </div>
    );
}


const FOURTH_ABILITIES = {
    "Holy Knight": [
        { name: "Sacred Barrier", cost: 22, desc: "All damage reduced 40% for 3 turns", damage: [0,0], type: "sacredBarrier", scale: "DEF · Damage absorb" },
        { name: "Radiant Strike", cost: 18, desc: "ATK × 1.8, heals 20% of dmg dealt", damage: [30,45], type: "atk", scale: "ATK + SPD · Lifesteal" },
        { name: "Consecrate", cost: 20, desc: "Deal 25% Max HP holy dmg to enemy", damage: [0,0], type: "consecrate", scale: "Max HP · Holy Nuke" },
    ],
    "Demonic Beast": [
        { name: "Chaos Nova", cost: 28, desc: "Massive dark explosion: ATK × 2.2", damage: [40,60], type: "atk", scale: "ATK + SPD · Dark burst" },
        { name: "Blood Ritual", cost: 0, desc: "Pay 30% HP: Heal 10% Max HP/turn × 6 turns", damage: [0,0], type: "bloodRitual", scale: "HP Cost · HoT Heal" },
        { name: "Plague Brand", cost: 22, desc: "Enemy max HP DoT: 12% × 4 turns", damage: [0,0], type: "deathSuffering", scale: "Max HP · DoT" },
    ],
    "Arcane Magician": [
        { name: "Time Warp", cost: 30, desc: "Take an extra action this turn", damage: [0,0], type: "timeWarp", scale: "SPD · Extra turn" },
        { name: "Mana Surge", cost: 20, desc: "Expend 30 MP for a surge: bonus dmg = MP spent × 1.5", damage: [25,40], type: "manaSurge", scale: "SPD + MP · Burst" },
        { name: "Arcane Mirror", cost: 25, desc: "Reflect 50% dmg taken back for 3 full turns", damage: [0,0], type: "arcaneMirror", scale: "DEF · Reflect" },
    ],
    "Ranged Assassin": [
        { name: "Death Mark", cost: 25, desc: "Mark enemy: +30% dmg taken for 4 turns", damage: [0,0], type: "smokeBomb", scale: "ATK · Vulnerability" },
        { name: "Rain of Arrows", cost: 30, desc: "4 arrow strikes ignoring 60% DEF", damage: [14,22], type: "multi", scale: "ATK · Multi-hit" },
        { name: "Shadow Step", cost: 20, desc: "Dodge next hit · +50% Crit bonus for 2 turns", damage: [0,0], type: "shadowStep", scale: "SPD · Evasion + Crit" },
    ],
    "Arch Angel": [
        { name: "Divine Judgment", cost: 35, desc: "Holy smite: 35% Max HP + heals 15%", damage: [0,0], type: "divineWrath", scale: "Max HP · Holy smite" },
        { name: "Seraph's Grace", cost: 25, desc: "Heal 30% Max HP + cleanse all debuffs", damage: [0.28,0.35], type: "celestialHeal", scale: "Max HP · Purify" },
        { name: "Angelic Shield", cost: 20, desc: "Absorb next 3 hits entirely", damage: [0,0], type: "takeFlight", scale: "DEF · Full absorb" },
    ],
    "Death Knight": [
        { name: "Apocalypse", cost: 0, desc: "Pay 35% HP: deal ATK × 2.5, ignores all DEF", damage: [45,65], type: "apocalypse", scale: "HP Cost · Ignores all DEF" },
        { name: "Undying Rage", cost: 18, desc: "+80% ATK & +40% SPD for 3 turns", damage: [0,0], type: "undyingRage", scale: "ATK + SPD · Berserk" },
        { name: "Soul Harvest", cost: 20, desc: "Drain 25% of enemy current HP as HP", damage: [20,30], type: "drain", scale: "Enemy HP · Lifesteal" },
    ],
    "Infernal Warden": [
        { name: "Molten Resilience", cost: 25, desc: "Immune to Stun · Regen 8% Max HP/turn × 6 turns", damage: [0,0], type: "moltenResilience", scale: "DEF · Stun Immune + HoT" },
        { name: "Pyroclasm", cost: 25, desc: "Ignite enemy: 8% Max HP burn/turn × 6 turns", damage: [0,0], type: "pyroclasm", scale: "Max HP · Fire DoT" },
        { name: "Hellfire Surge", cost: 0, desc: "Spend all MP: deal 50% of MP as fire dmg", damage: [0,0], type: "hellfireSurge", scale: "All MP · MP Nuke" },
    ],
};
function buildChampion(playerTitle, playerClass, level, gold, encounters, player, equipped, relics, effStatsFn, getRelicBonusFn) {
    const ep = effStatsFn(player, equipped);
    const rb = getRelicBonusFn();
    return {
        playerTitle,
        playerClass,
        level,
        gold,
        encounters,
        date: new Date().toLocaleDateString("sv-SE"),
        stats: {
            hp: player.maxHp, maxHp: player.maxHp,
            mp: player.maxMp, maxMp: player.maxMp,
            atk: ep.atk + rb.atk,
            def: ep.def + rb.def,
            spd: (ep.spd || 0) + rb.spd,
            crit: (ep.crit || 2) + rb.crit,
            manaRegen: ep.manaRegen + rb.manaRegen,
        },
        equippedNames: Object.fromEntries(
            Object.entries(equipped).filter(([, v]) => v).map(([k, v]) => [k, v.name])
        ),
        equippedIds: Object.fromEntries(
            Object.entries(equipped).filter(([, v]) => v).map(([k, v]) => [k, v.id])
        ),
        relicNames: relics.map(r => r.name),
        defeatedChallenger: null,  // filled in when champion defeats a challenge AI
    };
}

// ── VictoryScreen ───────────────────────────────────────────────────────────
function VictoryScreen({ player, playerTitle, playerClass, level, gold, encounters, equipped, relics, effStats, getRelicBonus, reset, challengeOnVictory }) {
    const [champName, setChampName] = useState("");
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveMsg, setSaveMsg] = useState("");
    const [copyMsg, setCopyMsg] = useState("");
    const [savedChamp, setSavedChamp] = useState(null);

    const handleSave = async () => {
        if (saving || saved) return;
        setSaving(true);
        try {
            const name = champName.trim() || playerTitle;
            const champ = buildChampion(name, playerClass, level, gold, encounters, player, equipped, relics, effStats, getRelicBonus);
            const docRef = await addDoc(collection(db, "champions"), champ);
            champ.id = docRef.id;
            setSavedChamp(champ);
            setSaved(true);
            setSaveMsg("Champion immortalized! ✅");
        } catch (e) {
            setSaveMsg("Failed to save. Check connection.");
        }
        setSaving(false);
    };

    const handleCopyLink = () => {
        if (!savedChamp) return;
        const encoded = btoa(JSON.stringify(savedChamp));
        const url = `${window.location.origin}${window.location.pathname}?challenge=${encoded}`;
        // Copy to clipboard AND show the URL so they can share it
        navigator.clipboard?.writeText(url).catch(() => {});
        setCopyMsg("Copied!"); setTimeout(() => setCopyMsg(""), 2000);
    };

    const handleOpenChallenge = () => {
        if (!savedChamp) return;
        const encoded = btoa(JSON.stringify(savedChamp));
        const url = `${window.location.origin}${window.location.pathname}?challenge=${encoded}`;
        window.open(url, "_blank");
    };

    const cls = CLASSES[playerClass];
    return (
        <div style={{ background: "linear-gradient(160deg,#0a0a00,#1a1800,#0d0d00)", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", fontFamily: "Georgia", color: "#eee", padding: 20, paddingTop: 28 }}>
            <style>{CSS}</style>
            <div style={{ fontSize: 48, filter: "drop-shadow(0 0 16px #f0c06099)" }}>🏆</div>
            <h2 style={{ color: "#f0c060", fontSize: 20, animation: "glow 2s infinite", marginBottom: 4 }}>The Abyss is Vanquished!</h2>
            <p style={{ color: "#ccc", textAlign: "center" }}>{playerTitle}</p>
            <p style={{ color: "#666", fontSize: 10, marginBottom: 10 }}>Level {level} · {gold} Gold · {encounters}/24 battles</p>
            {playerClass && <ClassPortrait className={playerClass} size={100} style={{ margin: "0 auto 14px" }} />}
            <div style={{ background: "#ffffff08", borderRadius: 10, padding: 12, textAlign: "left", width: "100%", maxWidth: 340, marginBottom: 12 }}>
                <div style={{ color: "#f0c060", fontWeight: "bold", fontSize: 12, marginBottom: 8 }}>🎽 Final Equipment</div>
                {["head", "weapon", "body", "ring", "ring2", "boots", "trinket"].map(slot => (
                    <div key={slot} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, borderBottom: "1px solid #ffffff08", paddingBottom: 6 }}>
                        <span style={{ color: "#555", textTransform: "capitalize", width: 46, flexShrink: 0, fontSize: 10 }}>{slot}:</span>
                        {equipped[slot] ? (
                            <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
                                <ItemPortrait itemId={equipped[slot].id} size={32} />
                                <div>
                                    <div style={{ color: "#eee", fontSize: 11, fontWeight: "bold" }}>{equipped[slot].name}</div>
                                    <div style={{ color: "#888", fontSize: 9 }}>{equipped[slot].desc}</div>
                                </div>
                            </div>
                        ) : <span style={{ color: "#333", fontSize: 10 }}>—</span>}
                    </div>
                ))}
                {relics.length > 0 && (
                    <div style={{ marginTop: 4 }}>
                        <div style={{ color: "#ffcc44", fontSize: 10, fontWeight: "bold", marginBottom: 4 }}>🦴 Relics</div>
                        {relics.map((r, i) => (
                            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                                <ItemPortrait itemId={r.id} size={24} />
                                <div>
                                    <div style={{ color: "#ffcc44", fontSize: 10, fontWeight: "bold" }}>{r.name}</div>
                                    <div style={{ color: "#888", fontSize: 9 }}>{r.desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                {/* Final stats summary */}
                {(() => {
                    const ep = effStats(player, equipped);
                    const rb = getRelicBonus();
                    return (
                        <div style={{ display: "flex", justifyContent: "space-around", marginTop: 10, paddingTop: 8, borderTop: "1px solid #ffffff10" }}>
                            {[["❤️", player.maxHp, "HP"], ["⚔️", ep.atk + rb.atk, "ATK"], ["🛡️", ep.def + rb.def, "DEF"], ["💨", ep.spd + rb.spd, "SPD"], ["🎯", `${(ep.crit||2)+rb.crit}%`, "CRIT"]].map(([icon, val, label]) => (
                                <div key={label} style={{ textAlign: "center" }}>
                                    <div style={{ fontSize: 13 }}>{icon}</div>
                                    <div style={{ color: "#eee", fontWeight: "bold", fontSize: 12 }}>{val}</div>
                                    <div style={{ color: "#555", fontSize: 9 }}>{label}</div>
                                </div>
                            ))}
                        </div>
                    );
                })()}
            </div>
            {!saved ? (
                <div style={{ width: "100%", maxWidth: 340, background: "#ffffff08", borderRadius: 10, padding: 12, marginBottom: 12 }}>
                    <div style={{ color: "#f0c060", fontWeight: "bold", fontSize: 12, marginBottom: 6 }}>⚔️ Immortalize Your Champion</div>
                    <div style={{ color: "#666", fontSize: 10, marginBottom: 8 }}>Save to the global Hall of Champions and challenge others!</div>
                    <input value={champName} onChange={e => setChampName(e.target.value.slice(0, 20))} placeholder={playerTitle} maxLength={20}
                        style={{ width: "100%", padding: "6px 10px", background: "#0d0d1a", border: "1px solid #f0c06055", borderRadius: 6, color: "#eee", fontFamily: "Georgia", fontSize: 11, marginBottom: 2, boxSizing: "border-box" }} />
                    <div style={{ textAlign: "right", fontSize: 9, color: champName.length >= 20 ? "#ff6060" : "#444", marginBottom: 6 }}>{champName.length}/20</div>
                    <button onClick={handleSave} disabled={saving}
                        style={{ width: "100%", padding: "8px", background: saving ? "#333" : "linear-gradient(90deg,#8a6000,#f0c060)", color: saving ? "#666" : "#0d0d0a", border: "none", borderRadius: 7, fontSize: 12, cursor: saving ? "default" : "pointer", fontFamily: "Georgia", fontWeight: "bold" }}>
                        {saving ? "Saving..." : "🏆 Save to Hall of Champions"}
                    </button>
                    {saveMsg && <div style={{ color: "#ff8060", fontSize: 10, marginTop: 5, textAlign: "center" }}>{saveMsg}</div>}
                </div>
            ) : (
                <div style={{ width: "100%", maxWidth: 340, background: "#ffffff08", borderRadius: 10, padding: 12, marginBottom: 12, textAlign: "center" }}>
                    <div style={{ color: "#60f060", fontSize: 12, marginBottom: 6 }}>{saveMsg}</div>
                    <div style={{ color: "#666", fontSize: 10, marginBottom: 8 }}>Challenge others with your champion:</div>
                    <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={handleOpenChallenge}
                            style={{ flex: 1, padding: "8px", background: "linear-gradient(90deg,#880000,#cc2222)", color: "#fff", border: "none", borderRadius: 7, fontSize: 11, cursor: "pointer", fontFamily: "Georgia", fontWeight: "bold" }}>
                            ⚔️ Open Challenge
                        </button>
                        <button onClick={handleCopyLink}
                            style={{ padding: "8px 12px", background: "linear-gradient(90deg,#004488,#0080ff)", color: "#fff", border: "none", borderRadius: 7, fontSize: 11, cursor: "pointer", fontFamily: "Georgia", fontWeight: "bold" }}>
                            {copyMsg ? "✅" : "📋"}
                        </button>
                    </div>
                </div>
            )}
            {challengeOnVictory && (
                <div style={{ width: "100%", maxWidth: 340, background: "linear-gradient(140deg,#1a0008,#2a0010)", border: "1px solid #ff446644", borderRadius: 10, padding: 12, marginBottom: 12, textAlign: "center" }}>
                    <div style={{ color: "#ff4466", fontWeight: "bold", fontSize: 12, marginBottom: 4 }}>⚔️ Pending Challenge!</div>
                    <div style={{ color: "#888", fontSize: 10, marginBottom: 8 }}>{challengeOnVictory.playerTitle} awaits your challenge.</div>
                    <button onClick={() => window.dispatchEvent(new CustomEvent("startDuel", { detail: challengeOnVictory }))}
                        style={{ width: "100%", padding: "8px", background: "linear-gradient(90deg,#880000,#cc2222)", color: "#fff", border: "none", borderRadius: 7, fontSize: 12, cursor: "pointer", fontFamily: "Georgia", fontWeight: "bold" }}>
                        ⚔️ Fight {challengeOnVictory.playerTitle}!
                    </button>
                </div>
            )}
            <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => window.dispatchEvent(new CustomEvent("gotoHall"))}
                    style={{ padding: "7px 16px", background: "#ffffff10", color: "#f0c060", border: "1px solid #f0c06044", borderRadius: 8, fontSize: 11, cursor: "pointer", fontFamily: "Georgia" }}>🏛️ Hall of Champions</button>
                <button onClick={reset}
                    style={{ padding: "7px 16px", background: "linear-gradient(90deg,#c0a020,#f0c060)", color: "#0d0d0a", border: "none", borderRadius: 8, fontSize: 11, cursor: "pointer", fontFamily: "Georgia", fontWeight: "bold" }}>Play Again</button>
            </div>
        </div>
    );
}

// ── DuelVictoryScreen ────────────────────────────────────────────────────────
function DuelVictoryScreen({ playerTitle, playerClass, duelVictory, player, equipped, relics, level, gold, encounters, effStats, getRelicBonus, reset }) {
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveMsg, setSaveMsg] = useState("");
    const [copied, setCopied] = useState(false);

    const handleSave = async () => {
        if (saving || saved) return;
        setSaving(true);
        try {
            const champ = buildChampion(playerTitle, playerClass, level, gold, encounters, player, equipped, relics, effStats, getRelicBonus);
            champ.defeatedChallenger = duelVictory;
            const docRef = await addDoc(collection(db, "champions"), champ);
            champ.id = docRef.id;
            setSaved(true);
            setSaveMsg("Champion saved! ✅");
        } catch {
            setSaveMsg("Failed to save.");
        }
        setSaving(false);
    };

    const cls = CLASSES[playerClass];
    return (
        <div style={{ background: "linear-gradient(160deg,#050510,#0d0d1a,#05050e)", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Georgia", color: "#eee", padding: 20, textAlign: "center" }}>
            <style>{CSS}</style>
            <div style={{ fontSize: 52, filter: "drop-shadow(0 0 20px #ff446699)", marginBottom: 8 }}>⚔️</div>
            <h2 style={{ color: "#ff4466", fontSize: 22, animation: "glow 2s infinite", marginBottom: 4 }}>Challenge Defeated!</h2>
            <p style={{ color: "#ccc", marginBottom: 2 }}>{playerTitle}</p>
            <p style={{ color: "#ff446699", fontSize: 12, marginBottom: 14 }}>conquered {duelVictory}</p>
            {playerClass && <ClassPortrait className={playerClass} size={80} style={{ margin: "0 auto 14px" }} />}
            <div style={{ width: "100%", maxWidth: 320, display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
                {!saved ? (
                    <div style={{ background: "#ffffff08", border: "1px solid #ff446633", borderRadius: 12, padding: 14 }}>
                        <div style={{ color: "#f0c060", fontWeight: "bold", fontSize: 12, marginBottom: 6 }}>🏆 Immortalize Your Victory</div>
                        <div style={{ color: "#666", fontSize: 10, marginBottom: 10 }}>Save your champion — the Hall of Champions will show you defeated {duelVictory}!</div>
                        <button onClick={handleSave} disabled={saving}
                            style={{ width: "100%", padding: "9px", background: saving ? "#333" : "linear-gradient(90deg,#8a6000,#f0c060)", color: saving ? "#666" : "#0d0d0a", border: "none", borderRadius: 8, fontSize: 12, cursor: saving ? "default" : "pointer", fontFamily: "Georgia", fontWeight: "bold", marginBottom: 4 }}>
                            {saving ? "Saving..." : "🏆 Save to Hall of Champions"}
                        </button>
                        {saveMsg && <div style={{ color: "#ff8060", fontSize: 10 }}>{saveMsg}</div>}
                    </div>
                ) : (
                    <div style={{ background: "#ffffff08", borderRadius: 12, padding: 14, textAlign: "center" }}>
                        <div style={{ color: "#60f060", fontSize: 13, marginBottom: 4 }}>✅ {saveMsg}</div>
                        <div style={{ color: "#666", fontSize: 10 }}>Your victory over {duelVictory} is recorded forever.</div>
                    </div>
                )}
            </div>
            <button onClick={reset}
                style={{ padding: "8px 24px", background: "#ffffff10", color: "#888", border: "1px solid #333", borderRadius: 8, fontSize: 11, cursor: "pointer", fontFamily: "Georgia" }}>← Back to Menu</button>
        </div>
    );
}

// ── HallScreen ───────────────────────────────────────────────────────────────
function HallScreen({ reset }) {
    const [champions, setChampions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [challenge, setChallenge] = useState(null);

    useEffect(() => {
        (async () => {
            try {
                const q = query(collection(db, "champions"), orderBy("date", "desc"));
                const snap = await getDocs(q);
                setChampions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            } catch { setChampions([]); }
            setLoading(false);
        })();
    }, []);

    const handleChallenge = (champ) => {
        const encoded = btoa(JSON.stringify(champ));
        const url = `${window.location.origin}${window.location.pathname}?challenge=${encoded}`;
        window.location.href = url;
    };

    const cls = challenge ? CLASSES[challenge.playerClass] : null;
    return (
        <div style={{ background: "linear-gradient(160deg,#050510,#0d0d1a)", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", fontFamily: "Georgia", color: "#eee", padding: 20, paddingTop: 28 }}>
            <style>{CSS}</style>
            <div style={{ fontSize: 36, filter: "drop-shadow(0 0 14px #f0c06099)" }}>🏛️</div>
            <h2 style={{ color: "#f0c060", fontSize: 18, animation: "glow 2s infinite", marginBottom: 2 }}>Hall of Champions</h2>
            <p style={{ color: "#555", fontSize: 10, marginBottom: 16, letterSpacing: 1 }}>THOSE WHO CONQUERED THE REALM</p>
            {loading ? (
                <div style={{ color: "#444", fontSize: 12, marginTop: 40 }}>Loading champions...</div>
            ) : champions.length === 0 ? (
                <div style={{ color: "#444", fontSize: 12, marginTop: 40 }}>No champions yet. Be the first to conquer the Realm!</div>
            ) : (
                <div style={{ width: "100%", maxWidth: 500, display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
                    {champions.map((champ, i) => {
                        const c = CLASSES[champ.playerClass];
                        return (
                            <div key={champ.id} style={{ background: "linear-gradient(140deg,#0d0d1a,#15152a)", border: `1px solid ${c?.color || "#444"}44`, borderRadius: 12, padding: "10px 12px", display: "flex", alignItems: "center", gap: 10 }}>
                                <ClassPortrait className={champ.playerClass} size={48} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ color: c?.color || "#f0c060", fontWeight: "bold", fontSize: 12 }}>{champ.playerTitle}</div>
                                    <div style={{ color: "#555", fontSize: 9 }}>Lv.{champ.level} · {champ.encounters} battles · {champ.date}</div>
                                    {champ.defeatedChallenger && <div style={{ color: "#ff4466", fontSize: 9, fontWeight: "bold" }}>⚔️ Defeated {champ.defeatedChallenger}</div>}
                                    <div style={{ color: "#777", fontSize: 9, marginTop: 2 }}>❤️{champ.stats?.hp} ⚔️{champ.stats?.atk} 🛡️{champ.stats?.def} 💨{champ.stats?.spd} 🎯{champ.stats?.crit}% ✨{champ.stats?.manaRegen}/t</div>
                                </div>
                                <button onClick={() => handleChallenge(champ)}
                                    style={{ padding: "6px 10px", background: "linear-gradient(90deg,#880000,#cc2222)", color: "#fff", border: "none", borderRadius: 7, fontSize: 10, cursor: "pointer", fontFamily: "Georgia", fontWeight: "bold", whiteSpace: "nowrap" }}>
                                    ⚔️ Challenge
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
            <button onClick={reset}
                style={{ padding: "7px 20px", background: "#ffffff10", color: "#888", border: "1px solid #333", borderRadius: 8, fontSize: 11, cursor: "pointer", fontFamily: "Georgia" }}>← Back to Menu</button>
        </div>
    );
}

export default function App() {
    // Parse challenge link synchronously on first render — avoids the useEffect race condition
    const [challengeOnVictory, setChallengeOnVictory] = useState(() => {
        try {
            const enc = new URLSearchParams(window.location.search).get("challenge");
            if (enc) return JSON.parse(atob(enc));
        } catch {}
        return null;
    });
    const [screen, setScreen] = useState(() => {
        try {
            const enc = new URLSearchParams(window.location.search).get("challenge");
            if (enc) { JSON.parse(atob(enc)); return "challengeIntro"; }
        } catch {}
        return "title";
    });
    const [pendingCls, setPendingCls] = useState(null);
    const [charName, setCharName] = useState("");
    const [playerClass, setPlayerClass] = useState(null);
    const [playerTitle, setPlayerTitle] = useState("");
    const [player, setPlayer] = useState(null);
    const [enemy, setEnemy] = useState(null);
    const [savedEnemy, setSavedEnemy] = useState(null);
    const [zone, setZone] = useState(0);
    const [fourthAbilityUnlocked, setFourthAbilityUnlocked] = useState(false);
    const [pickingFourth, setPickingFourth] = useState(false);
    const [extraAbility, setExtraAbility] = useState(null); // the chosen 4th ability
    const [log, setLog] = useState([]);
    const [finalLog, setFinalLog] = useState([]);
    const [turn, setTurn] = useState("player");
    const [combat, setCombat] = useState(false);
    const [inventory, setInventory] = useState(initInv());
    const [equipped, setEquipped] = useState(initEq());
    const [relics, setRelics] = useState([]);
    const [gold, setGold] = useState(50);
    const [xp, setXp] = useState(0);
    const [level, setLevel] = useState(1);
    const [buffs, setBuffs] = useState({ player: [], enemy: [] });
    const [se, setSe] = useState({ burn: 0, stunned: false, dodgeReady: false, flightBonus: 0, enemyDot: 0, playerPoison: 0, plagueDot: 0, enemyBlind: 0, demonPactBonus: 0, cursedPlateOn: false, frailCurse: 0, braceActive: 0, sacredBarrier: 0, timeWarpActive: false, arcaneMirror: 0, shadowStepActive: false, infernoAegis: 0, infernoAegisBurn: 0, hellbreakerUsed: false, moltenActive: false, pyroclasmDot: 0, stunImmune: false });
    const [encounters, setEncounters] = useState(0);
    const [defeatedUniques, setDefeatedUniques] = useState([]);
    const [showShop, setShowShop] = useState(false);
    const [shopTab, setShopTab] = useState("consumables");
    const [showEquip, setShowEquip] = useState(false);
    const [muteSfx, setMuteSfx] = useState(false);
    const [muteMusic, setMuteMusic] = useState(false);
    const [musicVolume, setMusicVolume] = useState(0.10);
    const [lvlUp, setLvlUp] = useState(false);
    const [lootNotif, setLootNotif] = useState(null);
    const [lootQueue, setLootQueue] = useState([]);
    const [showingLoot, setShowingLoot] = useState(false);
    const [shopMsg, setShopMsg] = useState("");
    const [trinketUsed, setTrinketUsed] = useState(false);
    const [hitFlash, setHitFlash] = useState(null);
    const [combatAnim, setCombatAnim] = useState(null); // { target: "enemy"|"player", type: "slash"|"fire"|"arcane"|"holy"|"dark"|"poison"|"arrow"|"heal"|"drain" }
    const [duelVictory, setDuelVictory] = useState(null); // stores defeated champ name when duel is won
    const [defeatedEnemy, setDefeatedEnemy] = useState(null); // holds slain enemy while loot shows
    const [pendingVictory, setPendingVictory] = useState(null); // deferred post-loot action

    // Hall nav event + challenge URL parsing
    useEffect(() => {
        const goHall = () => setScreen("hall");
        window.addEventListener("gotoHall", goHall);
        const onStartDuel = (e) => {
            const champ = e.detail;
            const cls = CLASSES[champ.playerClass] || {};
            const s = champ.stats || {};
            // Rebuild equipment bonus from saved IDs
            const eqBonus = { atk: 0, def: 0, maxHp: 0, maxMp: 0, crit: 0, manaRegen: 0, spd: 0 };
            const passives = [];
            Object.values(champ.equippedIds || {}).forEach(id => {
                const it = [...EQUIPMENT, ...TRINKETS].find(e => e.id === id);
                if (it?.stats) Object.entries(it.stats).forEach(([k, v]) => { eqBonus[k] = (eqBonus[k] || 0) + v; });
                if (it?.passive) passives.push(it.passive);
            });
            const maxMp = (cls.stats?.maxMp || 50) + (eqBonus.maxMp || 0);
            const manaRegen = (cls.stats?.manaRegen || 5) + (eqBonus.manaRegen || 0);
            const champEnemy = {
                name: champ.playerTitle,
                id: champ.playerClass?.toLowerCase().replace(/ /g, "_") || "champion",
                hp: s.hp || s.maxHp || 100,
                maxHp: s.maxHp || s.hp || 100,
                mp: maxMp,          // start at full MP
                maxMp,
                manaRegen,
                atk: s.atk || 10,
                def: s.def || 5,
                spd: s.spd || 8,
                crit: s.crit || 5,
                xp: 0, gold: 0,
                style: "duel",
                champClass: champ.playerClass,
                champAbilities: cls.abilities || [],
                passives,           // equipment passives (lifesteal, reflect, abilityBonus, etc.)
                duelOpened: false,
                duelHealed: false,
            };
            setEnemy(champEnemy);
            setSavedEnemy({ ...champEnemy });
            setCombat(true);
            setBuffs({ player: [], enemy: [] });
            setSe({ burn: 0, stunned: false, dodgeReady: false, flightBonus: 0, enemyDot: 0, playerPoison: 0, plagueDot: 0, enemyBlind: 0, demonPactBonus: 0, cursedPlateOn: hasP(equipped, "cursedPlate"), frailCurse: 0 });
            setTurn("player");
            setLog([{ msg: `⚔️ Duel begins! ${playerTitle} vs ${champ.playerTitle}!`, color: "#ff4466" }]);
            setScreen("explore");
        };
        window.addEventListener("startDuel", onStartDuel);
        // URL is parsed synchronously at state init above — no need to do it here
        return () => { window.removeEventListener("gotoHall", goHall); window.removeEventListener("startDuel", onStartDuel); };
    }, []);
    // Clean challenge URL from address bar after parsing
    useEffect(() => {
        if (window.location.search.includes("challenge=")) {
            window.history.replaceState({}, "", window.location.pathname);
        }
    }, []);
    const [headerHeight, setHeaderHeight] = useState(200);
    const headerRef = useRef(null);
    useEffect(() => {
        if (!headerRef.current) return;
        const obs = new ResizeObserver(() => {
            if (headerRef.current) setHeaderHeight(headerRef.current.offsetHeight);
        });
        obs.observe(headerRef.current);
        return () => obs.disconnect();
    }, []);
    const logRef = useRef(null);

    const addLog = (msg, color = "#ccc") => setLog(l => [...l, { msg, color }]);
    useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [log]);
    const flash = t => { setHitFlash(t); setTimeout(() => setHitFlash(null), 300); };
    const triggerAnim = (target, type, label = null, labelColor = null) => {
        setCombatAnim({ target, type, label, labelColor });
        setTimeout(() => setCombatAnim(null), 750);
        if (!muteSfx) {
            if (type && ANIM_SFX[type]) SFX[ANIM_SFX[type]]?.();
            else if (!type && label) {
                if (label.includes("MISS")) playSfx('miss');
                else if (label.includes("DODGE")) playSfx('miss');
            }
        }
    };
    const playSfx = (key) => { if (!muteSfx) SFX[key]?.(); };

    // Zone music
    useMusicPlayer(zone, screen, muteMusic, musicVolume);
    const notify = (msg, icon, desc, type) => {
        playSfx('loot');
        setLootQueue(q => [...q, { msg, icon, desc, type: type || "item" }]);
    };

    const reset = () => { actionLockRef.current = false; setScreen("title"); setPendingCls(null); setCharName(""); setPlayerClass(null); setPlayerTitle(""); setPlayer(null); setEnemy(null); setSavedEnemy(null); setZone(0); setLog([]); setFinalLog([]); setTurn("player"); setCombat(false); setInventory(initInv()); setEquipped(initEq()); setRelics([]); setGold(50); setXp(0); setLevel(1); setBuffs({ player: [], enemy: [] }); setSe({ burn: 0, stunned: false, dodgeReady: false, flightBonus: 0, enemyDot: 0, playerPoison: 0, plagueDot: 0, enemyBlind: 0, demonPactBonus: 0, cursedPlateOn: false, frailCurse: 0, braceActive: 0, sacredBarrier: 0, timeWarpActive: false, arcaneMirror: 0, shadowStepActive: false, infernoAegis: 0, infernoAegisBurn: 0, hellbreakerUsed: false, moltenActive: false, pyroclasmDot: 0, stunImmune: false }); setEncounters(0); setDefeatedUniques([]); setLvlUp(false); setLootNotif(null); setLootQueue([]); setShopMsg(""); setShowShop(false); setShowEquip(false); setTrinketUsed(false); setHitFlash(null); setCombatAnim(null); setDefeatedEnemy(null); setPendingVictory(null); setDuelVictory(null); setFourthAbilityUnlocked(false); setPickingFourth(false); setExtraAbility(null); };

    const selectClass = cls => { setPendingCls(cls); setCharName(""); setScreen("naming"); };
    const randomName = () => { const n = CLASS_NAMES[pendingCls]; setCharName(n[rand(0, n.length - 1)]); };
    const confirmName = () => { const names = CLASS_NAMES[pendingCls]; const name = charName.trim() || names[rand(0, names.length - 1)]; const title = `${name}, the ${pendingCls}`; setPlayerTitle(title); setPlayerClass(pendingCls); setPlayer({ ...CLASSES[pendingCls].stats }); setLog([{ msg: `${title} enters the Whispering Forest...`, color: "#f0c060" }]); setScreen("explore"); };

    const unequipSlot = slot => {
        const item = equipped[slot];
        if (!item) return;
        const { np, newEq } = doUnequip(slot, equipped, player);
        setEquipped(newEq);
        setPlayer(np);
        const alreadyInBag = inventory.some(i => i.id === item.id && i.isGear);
        if (!alreadyInBag) setInventory(inv => [...inv, { ...item, qty: 1, isGear: true }]);
        addLog(`Unequipped ${item.name} → moved to bag.`, "#aaa");
    };
    const equipFromBag = (item) => {
        const oldEquipped = equipped[item.slot];
        const { np: np2, newEq } = doEquip(item, equipped, player);
        setEquipped(newEq);
        setPlayer(np2);
        setInventory(inv => {
            let newInv = inv.filter(i => !(i.id === item.id && i.isGear));
            if (oldEquipped) newInv = [...newInv, { ...oldEquipped, qty: 1, isGear: true }];
            return newInv;
        });
        addLog(`🎽 Equipped ${item.icon} ${item.name}${oldEquipped ? ` (swapped from ${oldEquipped.name})` : ""}!`, "#c060f0");
    };
    const getRelicBonus = () => { const b = { atk: 0, def: 0, maxHp: 0, maxMp: 0, crit: 0, manaRegen: 0, spd: 0 }; relics.forEach(r => { if (r.stats) Object.entries(r.stats).forEach(([k, v]) => { b[k] = (b[k] || 0) + v; }); }); return b; };

    const applyLoot = (loot, np, eq, inv, g, rl) => {
        if (!loot) return { np, inv, g, rl };
        if (loot.type === "gold") { const amt = rand(loot.amount[0], loot.amount[1]); addLog(`🪙 +${amt} Gold!`, "#f0c060"); notify(`+${amt} Gold`, "🪙", null, "gold"); return { np, inv, g: g + amt, rl }; }
        if (loot.type === "monsterLoot") {
            const pool = MONSTER_LOOT.filter(m => m.tier <= zone); if (!pool.length) return { np, inv, g, rl }; if (rand(1, 100) > 40) return { np, inv, g, rl };
            const ml = pool[rand(0, pool.length - 1)];
            const rItem = [...MONSTER_RELICS, ...TRINKETS].find(x => x.id === ml.id);
            if (!rItem) return { np, inv, g, rl };
            if (ml.type === "trinket" && !eq.trinket) { const { np: nnp, newEq } = doEquip({ ...rItem, slot: "trinket" }, eq, np); setEquipped(newEq); addLog(`✨ Trinket: ${rItem.icon} ${rItem.name} (Equipped!)`, "#ff88ff"); notify(rItem.name, rItem.icon, rItem.desc, "equip"); return { np: nnp, inv, g, rl }; }
            if (ml.type === "relic" && rItem.type === "consumable") { addLog(`✨ Loot: ${rItem.icon} ${rItem.name}!`, "#60f0a0"); notify(rItem.name, rItem.icon, rItem.desc, "consumable"); const ex = inv.find(i => i.id === rItem.id); return { np, inv: ex ? inv.map(i => i.id === rItem.id ? { ...i, qty: i.qty + 1 } : i) : [...inv, { ...rItem, qty: 1 }], g, rl }; }
            if (ml.type === "relic" && rItem.type === "passive") { addLog(`✨ Relic: ${rItem.icon} ${rItem.name}!`, "#ffcc44"); notify(rItem.name, rItem.icon, rItem.desc, "relic"); return { np, inv, g, rl: [...rl, rItem] }; }
            if (ml.type === "trinket") { addLog(`✨ Trinket: ${rItem.icon} ${rItem.name}!`, "#ff88ff"); notify(`${rItem.icon} ${rItem.name}`); const ex = inv.find(i => i.id === rItem.id); return { np, inv: ex ? inv.map(i => i.id === rItem.id ? { ...i, qty: i.qty + 1 } : i) : [...inv, { ...rItem, qty: 1 }], g, rl }; }
            return { np, inv, g, rl };
        }
        if (loot.type === "consumable") { const item = CONSUMABLES.find(c => c.id === loot.id); if (!item) return { np, inv, g, rl }; if (item.id === "revive" && inv.some(i => i.id === "revive" && i.qty > 0)) return { np, inv, g, rl }; addLog(`✨ Loot: ${item.icon} ${item.name}!`, "#60f0a0"); notify(item.name, item.icon, item.desc, "consumable"); const ex = inv.find(i => i.id === item.id && !i.isGear); return { np, inv: ex ? inv.map(i => i.id === item.id && !i.isGear ? { ...i, qty: i.qty + 1 } : i) : [...inv, { ...item, qty: 1 }], g, rl }; }
        if (loot.type === "equipment") { const item = EQUIPMENT.find(e => e.id === loot.id); if (!item) return { np, inv, g, rl };
            // Auto-equip if slot empty; bag if slot occupied; auto-sell if already in bag
            const hasInBag = inv.some(i => i.id === item.id && i.isGear);
            if (hasInBag) {
                const sellPrice = item.sellPrice || Math.floor(item.cost / 2);
                addLog(`✨ Loot: ${item.icon} ${item.name} — Already owned, auto-sold for ${sellPrice}g!`, "#f0c060");
                return { np, inv, g: g + sellPrice, rl };
            }
            if (!eq[item.slot]) {
                const { np: nnp, newEq } = doEquip(item, eq, np); setEquipped(newEq);
                addLog(`✨ Loot: ${item.icon} ${item.name} — Auto-equipped!`, "#c060f0"); notify(item.name, item.icon, item.desc, "equip");
                return { np: nnp, inv, g, rl };
            }
            addLog(`✨ Loot: ${item.icon} ${item.name} → Added to bag!`, "#c060f0"); notify(item.name, item.icon, item.desc, "bag");
            return { np, inv: [...inv, { ...item, qty: 1, isGear: true }], g, rl };
        }
        return { np, inv, g, rl };
    };

    const getNextEnemy = (z, du) => {
        const pool = ENEMIES_BY_ZONE[z] || ENEMIES_BY_ZONE[Math.min(z, ENEMIES_BY_ZONE.length - 1)];

        // For any zone with bosses/elites/uniques: fight mobs & elites first, boss absolutely last
        const boss   = pool.find(e => e.boss   && !du.includes(e.uniqueId));
        const unique = pool.find(e => e.unique  && !du.includes(e.uniqueId));
        const elites = pool.filter(e => e.elite && e.uniqueId && !du.includes(e.uniqueId));
        const mobs   = pool.filter(e => !e.boss && !e.unique && !e.elite);

        // Count encounters within this zone (every 3 encounters = 1 zone)
        // Pick boss only when we've cleared mobs + elites in this zone
        const zoneEnc = encounters % 3; // 0, 1, 2 within current zone (3rd fight = boss)

        if (boss || unique) {
            // Force boss/unique only on the 3rd encounter of the zone
            if (zoneEnc === 2) return { ...(boss || unique), raged: false, deathMarked: false };
            // Before that: elites on 2nd, mobs on 1st
            if (zoneEnc === 1 && elites.length) return { ...elites[rand(0, elites.length - 1)], raged: false };
            // Mobs (or fallback to elite/boss if no mobs)
            if (mobs.length) return { ...mobs[rand(0, mobs.length - 1)] };
            if (elites.length) return { ...elites[rand(0, elites.length - 1)], raged: false };
            return { ...(boss || unique), raged: false, deathMarked: false };
        }
        // Zone has no boss — pure random pool
        return { ...pool[rand(0, pool.length - 1)] };
    };

    const startCombat = () => {
        playSfx('explore');
        if (lvlUp) return;
        const e = getNextEnemy(zone, defeatedUniques); if (!e) return;
        let ef = { ...e }; if (ef.minorSuffix === "armored") ef = { ...ef, def: ef.def + 6 };
        setDefeatedEnemy(null); setPendingVictory(null);
        setEnemy(ef); setSavedEnemy({ ...ef }); setCombat(true); setBuffs({ player: [], enemy: [] });
        setSe({ burn: 0, stunned: false, dodgeReady: false, flightBonus: 0, enemyDot: 0, playerPoison: 0, plagueDot: 0, enemyBlind: 0, demonPactBonus: 0, cursedPlateOn: hasP(equipped, "cursedPlate"), frailCurse: 0 });
        setTurn("player"); setTrinketUsed(false);
        const tags = [e.unique ? "💠 UNIQUE" : "", e.elite ? "⚡ ELITE" : "", e.affix ? `[${AFFIX_LABELS[e.affix]}]` : "", e.affix2 ? `[${AFFIX_LABELS[e.affix2]}]` : "", e.minorSuffix ? `[${MINOR_SUFFIXES[e.minorSuffix].label}]` : ""].filter(Boolean).join(" ");
        addLog(`⚔️ ${ef.name} appears! ${tags}`, e.unique ? "#ff8844" : e.elite ? "#ffaa00" : "#ff6060");
    };

    const calcDmg = (raw, def) => Math.max(1, raw - Math.floor(def / 2));
    const isCrit = pct => rand(1, 100) <= pct;

    const resolveVictory = (np, ne, nb, inv, g, eq, cse, rl) => {
        // Duel victory — special screen
        if (ne.style === "duel") {
            addLog(`🏆 ${ne.name} defeated in the duel!`, "#ff4466");
            setDuelVictory(ne.name);
            setCombat(false);
            setPlayer(np); setBuffs(nb); setSe(cse);
            setScreen("duelVictory");
            return;
        }
        addLog(`🏆 ${ne.name} defeated! +${ne.xp} XP, +${ne.gold} Gold`, "#f0c060"); if (ne.gold > 0) notify(`+${ne.gold} Gold`, "🪙", null, "gold");
        const hpRec = Math.floor(np.maxHp * (rand(15, 20) / 100)); const mpRec = Math.floor(np.maxMp * (rand(15, 20) / 100));
        np.hp = clamp(np.hp + hpRec, 0, np.maxHp); np.mp = clamp(np.mp + mpRec, 0, np.maxMp);
        addLog(`💫 Recovered ${hpRec} HP, ${mpRec} MP.`, "#a0f0c0");
        const earnedXp = xp + ne.xp, earnedGold = g + ne.gold;
        let newDU = [...defeatedUniques]; if (ne.unique) newDU = [...newDU, ne.uniqueId]; setDefeatedUniques(newDU);
        const loot = rand(1, 100) <= 65 ? LOOT_TABLES[zone][rand(0, LOOT_TABLES[zone].length - 1)] : null;
        const { np: fnp, inv: finv, g: fg, rl: frl } = applyLoot(loot, np, eq, inv, earnedGold, rl);
        const newEnc = encounters + 1; setEncounters(newEnc); setXp(earnedXp); setGold(fg); setInventory(finv); setRelics(frl);
        // Keep the dead enemy visible (grayed out) while loot popups show
        setDefeatedEnemy({ ...ne });
        setCombat(false); setEnemy(null); setSe({ burn: 0, stunned: false, dodgeReady: false, flightBonus: 0, enemyDot: 0, playerPoison: 0, plagueDot: 0, enemyBlind: 0, demonPactBonus: 0, cursedPlateOn: false, frailCurse: 0, braceActive: 0, sacredBarrier: 0, timeWarpActive: false, arcaneMirror: 0, shadowStepActive: false, infernoAegis: 0, infernoAegisBurn: 0, hellbreakerUsed: false, moltenActive: false, pyroclasmDot: 0, stunImmune: false });
        setFinalLog(l => l.length ? l : [...log]);
        setPlayer(fnp); setBuffs(nb);
        // Store what should happen after all loot popups are dismissed
        let afterLoot = null;
        if (earnedXp >= level * 130) afterLoot = "levelup";
        else if (newEnc >= 24) afterLoot = "victory";
        else if (newEnc % 3 === 0) {
            const nz = Math.min(7, zone + 1); setZone(nz);
            if (nz === 4 && !fourthAbilityUnlocked) { afterLoot = afterLoot || "fourthAbility"; }
            addLog(`🗺️ Descending into ${ZONES[nz].name}...`, nz >= 3 ? "#ff4400" : "#60c0f0");
        }
        setPendingVictory(afterLoot);
        // If no loot popups will appear, just fire the transition after a short pause
        // The corpse stays until startCombat clears it
        if (!loot && ne.gold <= 0) {
            setTimeout(() => {
                if (afterLoot === "levelup") { playSfx('levelup'); setLvlUp(true); setPendingVictory(null); }
                else if (afterLoot === "victory") { setScreen("victory"); setPendingVictory(null); }
                else if (afterLoot === "fourthAbility") { setPickingFourth(true); setPendingVictory(null); }
                else { setPendingVictory(null); }
            }, 1800);
        }
    };

    const useTrinket = () => {
        if (trinketUsed || !equipped.trinket) return;
        const t = equipped.trinket; let np = { ...player };
        if (t.activeType === "blind") { setSe(s => ({ ...s, enemyBlind: 2 })); addLog(`${t.icon} ${t.activeName}! Enemy 25% miss x 2!`, "#ff88ff"); }
        else if (t.activeType === "mpSurge") { np.mp = clamp(np.mp + 25, 0, np.maxMp); triggerAnim("player", "heal", "+25💧", "#60c0ff"); addLog(`${t.icon} ${t.activeName}! +25 MP!`, "#60c0ff"); }
        else if (t.activeType === "mend") { np.hp = clamp(np.hp + 35, 0, np.maxHp); triggerAnim("player", "heal", "+35❤️", "#ff6090"); addLog(`${t.icon} ${t.activeName}! +35 HP!`, "#ff6090"); }
        setPlayer(np); setTrinketUsed(true);
    };

    const actionLockRef = useRef(false);
    const playerAction = (type, payload) => {
        if (turn !== "player" || !combat) return;
        if (actionLockRef.current) return;
        actionLockRef.current = true;
        if (se.stunned && !se.stunImmune) { addLog("💀 Stunned — turn lost!", "#ff4444"); setSe(s => ({ ...s, stunned: false })); setTurn("enemy"); actionLockRef.current = false; setTimeout(() => enemyTurn({ ...player }, { ...enemy }, { player: [...buffs.player], enemy: [...buffs.enemy] }, [...inventory], gold, { ...equipped }, { ...se, stunned: false }, [...relics]), 900); return; }
        let np = { ...player }, ne = { ...enemy }, nb = { player: [...buffs.player], enemy: [...buffs.enemy] };
        let inv = [...inventory], g = gold, eq = { ...equipped }, cse = { ...se }, rl = [...relics];
        const ep = effStats(np, eq); const rb = getRelicBonus();
        const totalAtk = ep.atk + rb.atk + nb.player.filter(b => b.stat === "atk" && b.amount > 0).reduce((s, b) => s + b.amount, 0);
        const effEnemyDef = ne.def + nb.enemy.filter(b => b.stat === "def" && b.amount > 0).reduce((s, b) => s + b.amount, 0);
        const totalDef = ep.def + rb.def + nb.player.filter(b => b.stat === "def" && b.amount > 0).reduce((s, b) => s + b.amount, 0);
        const totalSpd = (ep.spd || 0) + rb.spd + nb.player.filter(b => b.stat === "spd" && b.amount > 0).reduce((s, b) => s + b.amount, 0);
        const spdMult = 1 + totalSpd * 0.015;
        const totalCrit = (ep.crit || 2) + rb.crit;
        const commitHolyAura = () => { if (hasP(eq, "holyAura")) { np.hp = clamp(np.hp + 2, 0, np.maxHp); triggerAnim("player", "heal", "+2✨", "#f0f060"); } };
        // tickStartEffects: runs only on committed actions — not on already-active / not-enough-MP no-ops
        const tickStartEffects = () => {
            if (cse.cursedPlateOn) { np.hp = clamp(np.hp - 3, 0, np.maxHp); triggerAnim("player", "dark", "-3💀", "#cc2222"); if (np.hp <= 0) { setPlayer(np); setFinalLog([...log]); playSfx('gameover'); setScreen("gameover"); return true; } }
            if (cse.braceActive > 0) cse.braceActive = Math.max(0, cse.braceActive - 1);
            if (cse.sacredBarrier > 0) cse.sacredBarrier = Math.max(0, cse.sacredBarrier - 1);
            if (cse.arcaneMirror > 0) cse.arcaneMirror = Math.max(0, cse.arcaneMirror - 1);
            if (cse.infernoAegis > 0) cse.infernoAegis = Math.max(0, cse.infernoAegis - 1);
            if (cse.pyroclasmDot > 0) { const pyroDmg = Math.max(1, Math.floor(ne.maxHp * 0.08)); ne.hp = Math.max(0, ne.hp - pyroDmg); cse.pyroclasmDot--; triggerAnim("enemy", "fire", `-${pyroDmg}🔥`, "#ff6600"); addLog(`🔥 Pyroclasm burns ${ne.name} for ${pyroDmg}! (${cse.pyroclasmDot} turns left)`, "#ff6600"); if (ne.hp <= 0) { nb.player = nb.player.map(b => ({ ...b, turns: b.turns - 1 })).filter(b => b.turns > 0); setSavedEnemy({...ne}); actionLockRef.current = false; resolveVictory(np, ne, nb, inv, g, eq, cse, rl); return true; } }
            if (cse.burn > 0) { np.hp = clamp(np.hp - 3, 0, np.maxHp); cse.burn--; triggerAnim("player", "fire", "-3🔥", "#ff6030"); if (np.hp <= 0) { setPlayer(np); setFinalLog([...log]); playSfx('gameover'); setScreen("gameover"); return true; } }
            if (cse.playerPoison > 0) { np.hp = clamp(np.hp - 3, 0, np.maxHp); cse.playerPoison--; triggerAnim("player", "poison", "-3🐍", "#80ff80"); if (np.hp <= 0) { setPlayer(np); setFinalLog([...log]); playSfx('gameover'); setScreen("gameover"); return true; } }
            if (cse.plagueDot > 0) { const pd = Math.max(1, Math.floor(np.maxHp * 0.15)); np.hp = clamp(np.hp - pd, 0, np.maxHp); cse.plagueDot--; triggerAnim("player", "poison", `-${pd}☣️`, "#cc44ff"); if (np.hp <= 0) { setPlayer(np); setFinalLog([...log]); playSfx('gameover'); setScreen("gameover"); return true; } }
            if (cse.enemyDot > 0 && ne.hp > 0) { const dd = Math.max(1, Math.floor(ne.maxHp * 0.08)); ne.hp -= dd; cse.enemyDot--; triggerAnim("enemy", "dark", `-${dd}💀`, "#a0ffa0"); if (ne.hp <= 0) { setEnemy(ne); setPlayer(np); actionLockRef.current = false; setTimeout(() => resolveVictory(np, ne, nb, inv, g, eq, cse, rl), 700); return true; } }
            return false;
        };
        const regenBuff = nb.player.filter(b => b.stat === "manaRegen" && b.amount > 0).reduce((s, b) => s + b.amount, 0);
        const regen = (ep.manaRegen || 5) + rb.manaRegen + regenBuff;
        // NOTE: regen is applied below only after a valid action completes — not on failed/cancelled actions
        const abilBonus = hasP(eq, "abilityBonus") ? 1.15 : 1.0;
        const healReduced = ne.affix3 === "healReduction" || ne.affix === "healReduction";
        const healMult = ne.minorSuffix === "cursed" ? 0.75 : (cse.frailCurse > 0 ? 0.75 : healReduced ? 0.75 : 1.0);
        const demonMult = 1 + (cse.demonPactBonus || 0);

        const dealDmg = (dmg, label, critHit, animType = "slash") => {
            if (ne.minorSuffix === "shadowed" && isCrit(20)) { triggerAnim("enemy", null, "DODGE!", "#8888ff"); addLog(`🌑 ${ne.name} dodges your attack!`, "#8888ff"); return 0; }
            if (miss()) { triggerAnim("player", null, "MISS!", "#888"); addLog(`You missed!`, "#888"); return 0; }
            ne.hp -= dmg; flash("enemy");
            if (critHit) playSfx('crit');
            const dmgLabel = `${critHit ? "⚡" : ""}-${dmg}`;
            triggerAnim("enemy", animType, dmgLabel, critHit ? "#ffdd00" : "#ff4444");
            addLog(`${label} hits for ${dmg}${critHit ? " 🎯 CRIT!" : ""}`, critHit ? "#ffdd00" : "#60f060"); return dmg;
        };

        if (type === "attack") {
            np.mp = clamp(np.mp + regen, 0, np.maxMp);
            const c = isCrit(totalCrit); const raw = rand(totalAtk - 2, totalAtk + 5);
            const fb = cse.flightBonus > 0 ? Math.floor(raw * 0.3) : 0;
            const dmg = calcDmg(c ? Math.floor((raw + fb) * 1.5 * demonMult) : (raw + fb) * demonMult | 0, effEnemyDef);
            dealDmg(dmg, "⚔️ Your attack", c);
            if (hasP(eq, "lifesteal")) { np.hp = clamp(np.hp + 5, 0, np.maxHp); triggerAnim("player", "drain", "+5🩸", "#ff6090"); }
            if (hasP(eq, "lifesteal2")) { np.hp = clamp(np.hp + 8, 0, np.maxHp); triggerAnim("player", "drain", "+8🩸", "#cc2222"); }
            if (hasP(eq, "lifesteal3")) { np.hp = clamp(np.hp + 12, 0, np.maxHp); triggerAnim("player", "drain", "+12🩸", "#cc2222"); }
            if (ne.minorSuffix === "thorned") { const ref = Math.max(1, Math.floor(dmg * 0.15)); np.hp = clamp(np.hp - ref, 0, np.maxHp); triggerAnim("player", null, `-${ref}🌵`, "#88ff44"); }
        } else if (type === "ability") {
            const ab = payload;
            if (ab.type === "brace") { if (np.mp < ab.cost) { addLog("Not enough MP!", "#ff9060"); actionLockRef.current = false; setPlayer(np); return; } if (cse.braceActive > 0) { addLog("🛡️ Holy Shield already active!", "#f0c060"); actionLockRef.current = false; setPlayer(np); return; } np.mp -= ab.cost; np.mp = clamp(np.mp + regen, 0, np.maxMp); const baseDefB = ep.def + rb.def; const db = Math.max(1, Math.floor(baseDefB * 0.5)); cse.braceActive = 6; nb.player.push({ stat: "def", amount: db, turns: 6, tag: "brace" }); triggerAnim("player", "shield", `🛡️+${db}DEF`, "#f0c060"); addLog(`🛡️ Holy Shield! +${db} DEF for 6 turns!`, "#f0c060"); nb.player = nb.player.map(b => { if (b.tag === "brace" || b.tag === "demonPact" || b.tag === "darkSacrifice" || b.tag === "arcaneBoost") return b; return { ...b, turns: b.turns - 1 }; }).filter(b => b.turns > 0); if (tickStartEffects()) return; commitHolyAura(); setSe(cse); setPlayer(np); setBuffs(nb); actionLockRef.current = false; setTurn("enemy"); setTimeout(() => enemyTurn(np, ne, nb, inv, g, eq, cse, rl), 900); return; }
            if (ab.type === "darkSacrifice") { const hc = Math.max(1, Math.floor(np.hp * 0.05)); if (np.hp - hc <= 0) { addLog("⚠️ Not enough HP!", "#ff6060"); actionLockRef.current = false; setPlayer(np); return; } if (nb.player.some(b => b.tag === "darkSacrifice")) { addLog("💀 Dark Sacrifice already active!", "#cc2222"); actionLockRef.current = false; setPlayer(np); return; } np.hp -= hc; np.mp = clamp(np.mp + regen, 0, np.maxMp); const baseAtkForSac = ep.atk + rb.atk; const baseDefForSac = ep.def + rb.def; const ab2 = Math.floor(baseAtkForSac * 0.5); const db2 = Math.floor(baseDefForSac * 0.5); nb.player.push({ stat: "atk", amount: ab2, turns: 6, tag: "darkSacrifice" }); nb.player.push({ stat: "def", amount: db2, turns: 6, tag: "darkSacrifice" }); triggerAnim("player", "power", `💀+${ab2}ATK`, "#cc2222"); addLog(`💀 Dark Sacrifice! -${hc} HP => ATK+${ab2}, DEF+${db2} x 6!`, "#cc2222"); nb.player = nb.player.map(b => { if (b.tag === "holyShield" || b.tag === "demonPact" || b.tag === "darkSacrifice" || b.tag === "arcaneBoost") return b; return { ...b, turns: b.turns - 1 }; }).filter(b => b.turns > 0); if (tickStartEffects()) return; commitHolyAura(); setSe(cse); setPlayer(np); setBuffs(nb); actionLockRef.current = false; setTurn("enemy"); setTimeout(() => enemyTurn(np, ne, nb, inv, g, eq, cse, rl), 900); return; }
            if (ab.type === "demonPact") { if (cse.demonPactBonus > 0) { addLog("👹 Demon Pact already active!", "#c060f0"); actionLockRef.current = false; setPlayer(np); return; } np.mp -= ab.cost; np.mp = clamp(np.mp + regen, 0, np.maxMp); cse.demonPactBonus = 0.30; nb.player.push({ stat: "atk", amount: 0, turns: 6, tag: "demonPact" }); triggerAnim("player", "dark", "👹+30%DMG", "#c060f0"); addLog(`👹 Demon Pact! +30% dmg x 6 turns!`, "#c060f0"); nb.player = nb.player.map(b => { if (b.tag === "demonPact") return b; return { ...b, turns: b.turns - 1 }; }).filter(b => b.turns > 0); if (tickStartEffects()) return; commitHolyAura(); setSe(cse); setPlayer(np); setBuffs(nb); actionLockRef.current = false; setTurn("enemy"); setTimeout(() => enemyTurn(np, ne, nb, inv, g, eq, cse, rl), 900); return; }
            if (np.mp < ab.cost) { addLog("Not enough MP!", "#ff9060"); actionLockRef.current = false; setPlayer(np); return; }
            np.mp -= ab.cost; np.mp = clamp(np.mp + regen, 0, np.maxMp);
            if (ab.type === "atk") { const c = isCrit(totalCrit); const atkBonus = Math.floor(totalAtk * 0.4); const defBonus = ab.name === "Divine Strike" ? Math.floor(totalDef * 0.3) : 0; const raw = rand(ab.damage[0], ab.damage[1]) + atkBonus + defBonus; const fb = cse.flightBonus > 0 ? Math.floor(raw * 0.3) : 0; const dmg = calcDmg(c ? Math.floor((raw + fb) * 1.5 * abilBonus * spdMult * demonMult) : Math.floor((raw + fb) * abilBonus * spdMult * demonMult), effEnemyDef); const animMap = { "Divine Strike": "holy", "Hellfire": "fire", "Arcane Bolt": "arcane", "Mana Burst": "arcane", "Snipe": "arrow" }; const animType = animMap[ab.name] || "slash"; dealDmg(dmg, `✨ Your ${ab.name}`, c, animType); }
            else if (ab.type === "soulRend") { const c = isCrit(totalCrit); const atkBonus = Math.floor(totalAtk * 0.4); const raw = rand(ab.damage[0], ab.damage[1]) + atkBonus; const dmg = calcDmg(c ? Math.floor(raw * 1.5 * spdMult * demonMult) : Math.floor(raw * spdMult * demonMult), Math.floor(effEnemyDef * 0.7)); dealDmg(dmg, "💀 Your Soul Rend", c, "dark"); }
            else if (ab.type === "deathSuffering") { if (cse.enemyDot > 0) { addLog("💀 Death's Suffering already active!", "#a0ffa0"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; } cse.enemyDot = 6; triggerAnim("enemy", "dark", "💀DoT", "#a0ffa0"); addLog("💀 Your Death's Suffering — 8% HP/turn x6!", "#a0ffa0"); }
            else if (ab.type === "heal") { const h = Math.floor(rand(-ab.damage[1], -ab.damage[0]) * healMult); np.hp = clamp(np.hp + h, 0, np.maxHp); triggerAnim("player", "heal", `+${h}`, "#60f0a0"); addLog(`💚 Your ${ab.name} restores ${h} HP`, "#60f0a0"); }
            else if (ab.type === "scaleHeal") { const pct = rand(Math.floor(ab.damage[0]*100), Math.floor(ab.damage[1]*100)) / 100; const h = Math.floor(np.maxHp * pct * healMult); np.hp = clamp(np.hp + h, 0, np.maxHp); triggerAnim("player", "heal", `+${h}`, "#60f0a0"); addLog(`💚 Your ${ab.name} restores ${h} HP (${Math.round(pct*100)}% MaxHP)`, "#60f0a0"); }
            else if (ab.type === "drain") { const atkBonus = Math.floor(totalAtk * 0.4); const raw = rand(ab.damage[0], ab.damage[1]) + atkBonus; const dmg = calcDmg(Math.floor(raw * abilBonus * spdMult * demonMult), ne.def); if (!miss()) { ne.hp -= dmg; flash("enemy"); const heal = Math.floor(dmg * healMult); np.hp = clamp(np.hp + heal, 0, np.maxHp); triggerAnim("enemy", "drain", `-${dmg}`, "#c060f0"); triggerAnim("player", null, `+${heal}`, "#c060f0"); addLog(`🩸 Your Soul Drain deals ${dmg} and steals ${heal} HP`, "#c060f0"); } else addLog("Your Soul Drain missed!", "#888"); }
            else if (ab.type === "arcaneBoost") { if (nb.player.some(b => b.tag === "arcaneBoost")) { addLog("🔮 Arcane Surge already active!", "#60c0f0"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; } nb.player.push({ stat: "spd", amount: 14, turns: 6, tag: "arcaneBoost" }); nb.player.push({ stat: "manaRegen", amount: 5, turns: 6, tag: "arcaneBoost" }); triggerAnim("player", "arcane", "🔮+14SPD +5MP/t", "#60c0f0"); addLog(`🔮 Arcane Surge! +14 SPD, +5 MP/turn x 6!`, "#60c0f0"); if (!cse.timeWarpActive) { nb.player = nb.player.map(b => { if (b.tag === "holyShield" || b.tag === "demonPact" || b.tag === "darkSacrifice" || b.tag === "arcaneBoost") return b; return { ...b, turns: b.turns - 1 }; }).filter(b => b.turns > 0); if (tickStartEffects()) return; commitHolyAura(); setSe(cse); setPlayer(np); setBuffs(nb); actionLockRef.current = false; setTurn("enemy"); setTimeout(() => enemyTurn(np, ne, nb, inv, g, eq, cse, rl), 900); return; } }
            else if (ab.type === "buff") { nb.player.push({ ...ab.buff }); addLog(`✨ ${ab.name}!`, "#f0f060"); }
            else if (ab.type === "debuff") { nb.enemy.push({ ...ab.debuff }); addLog(`💨 ${ab.name}! Enemy ATK reduced.`, "#60f0a0"); }
            else if (ab.type === "smokeBomb") { if (nb.enemy.some(b => b.tag === "smokeBomb")) { addLog("💨 Smoke Bomb already active!", "#60f0a0"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; } const reduction = Math.floor(ne.atk * 0.30); nb.enemy.push({ stat: "atk", amount: -reduction, turns: 12, tag: "smokeBomb" }); triggerAnim("enemy", "smoke", `💨-${reduction}ATK`, "#60f0a0"); addLog(`💨 Your Smoke Bomb reduces ${ne.name}'s ATK by ${reduction} for 6 turns`, "#60f0a0"); }
            else if (ab.type === "multi") { const hits = rand(2, 3); let tot = 0; const atkBonusM = Math.floor(totalAtk * 0.4); for (let i = 0; i < hits; i++) { if (!miss()) { const c = isCrit(totalCrit); const raw = rand(ab.damage[0], ab.damage[1]) + atkBonusM; const d = calcDmg(c ? Math.floor(raw * 1.5 * spdMult * demonMult) : Math.floor(raw * spdMult * demonMult), Math.floor(ne.def * 0.6)); ne.hp -= d; tot += d; } } flash("enemy"); triggerAnim("enemy", "arrow", `-${tot}`, "#60f0a0"); addLog(`🏹 Your Lethal Volley — ${hits} hits for ${tot} total`, "#60f0a0"); }
            else if (ab.type === "divineWrath") { const c = isCrit(totalCrit); const base = Math.floor(np.maxHp * 0.20); const dmg = calcDmg(c ? Math.floor(base * 1.5 * spdMult * demonMult) : Math.floor(base * spdMult * demonMult), effEnemyDef); dealDmg(dmg, "😇 Your Divine Wrath", c, "holy"); }
            else if (ab.type === "shadowStep") { if (cse.dodgeReady || cse.flightBonus > 0) { addLog("🌑 Shadow Step already active!", "#60f0a0"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; } cse.dodgeReady = true; cse.flightBonus = 2; cse.shadowStepActive = true; triggerAnim("player", "smoke", "🌑 Shadow Step!", "#60f0a0"); addLog("🌑 Your Shadow Step — next attack dodged, +50% Crit for 2 turns!", "#60f0a0"); }
            else if (ab.type === "takeFlight") { if (cse.dodgeReady || cse.flightBonus > 0) { addLog("😇 Take Flight already active!", "#e8e0ff"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; } cse.dodgeReady = true; cse.flightBonus = 2; cse.shadowStepActive = false; triggerAnim("player", "flight", "😇 Flight+Dodge", "#e8e0ff"); addLog("😇 Your Take Flight — next attack dodged, +30% dmg x2!", "#e8e0ff"); }
            else if (ab.type === "manaSurge") { const mpBurn = Math.min(30, np.mp); np.mp -= mpBurn; np.mp = clamp(np.mp + regen, 0, np.maxMp); const c = isCrit(totalCrit); const atkBonus2 = Math.floor(totalAtk * 0.4); const raw2 = rand(ab.damage[0], ab.damage[1]) + atkBonus2; const surgeBonus = Math.floor(mpBurn * 1.5); const dmg2 = calcDmg(c ? Math.floor((raw2 + surgeBonus) * 1.5 * abilBonus * spdMult * demonMult) : Math.floor((raw2 + surgeBonus) * abilBonus * spdMult * demonMult), effEnemyDef); dealDmg(dmg2, "💥 Your Mana Surge", c, "arcane"); addLog(`💥 Mana Surge! Burned ${mpBurn} MP for +${surgeBonus} bonus dmg!`, "#44bbff"); }
            else if (ab.type === "timeWarp") { if (cse.timeWarpActive) { addLog("⏰ Time Warp already used this turn!", "#44bbff"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; } cse.timeWarpActive = true; triggerAnim("player", "arcane", "⏰ WARP!", "#44bbff"); addLog("⏰ Time Warp! Your next ability or attack is FREE — enemy turn skipped!", "#44bbff"); setSe(cse); setPlayer(np); setBuffs(nb); setEnemy(ne); actionLockRef.current = false; return; /* Stay on player turn */ }
            else if (ab.type === "apocalypse") {
                const hcAp = Math.floor(np.hp * 0.35);
                if (np.hp - hcAp <= 0) { addLog("⚠️ Not enough HP for Apocalypse!", "#ff6060"); actionLockRef.current = false; setPlayer(np); return; }
                np.hp -= hcAp;
                np.mp = clamp(np.mp + regen, 0, np.maxMp);
                const atkBonus = Math.floor(totalAtk * 0.4);
                const raw = rand(ab.damage[0], ab.damage[1]) + atkBonus;
                const c = isCrit(totalCrit);
                const dmg = Math.max(1, Math.floor((c ? raw * 1.5 : raw) * 2.5 * spdMult * demonMult * abilBonus));
                dealDmg(dmg, "☠️ Your Apocalypse", c, "dark");
                addLog(`☠️ Apocalypse! -${hcAp} HP paid → ${dmg} dmg ignoring all DEF!`, "#cc2222");
            }
            else if (ab.type === "undyingRage") {
                if (nb.player.some(b => b.tag === "undyingRage")) { addLog("☠️ Undying Rage already active!", "#cc2222"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; }
                np.mp -= ab.cost; np.mp = clamp(np.mp + regen, 0, np.maxMp);
                const rageAtk = Math.floor((ep.atk + rb.atk) * 0.80);
                const rageSpd = Math.floor((ep.spd + rb.spd) * 0.40);
                nb.player.push({ stat: "atk", amount: rageAtk, turns: 3, tag: "undyingRage" });
                nb.player.push({ stat: "spd", amount: rageSpd, turns: 3, tag: "undyingRage" });
                triggerAnim("player", "power", `☠️+${rageAtk}ATK`, "#cc2222");
                addLog(`☠️ Undying Rage! ATK+${rageAtk}, SPD+${rageSpd} for 3 turns!`, "#cc2222");
                nb.player = nb.player.map(b => { if (b.tag === "undyingRage") return b; return { ...b, turns: b.turns - 1 }; }).filter(b => b.turns > 0);
                if (tickStartEffects()) return; commitHolyAura(); setSe(cse); setPlayer(np); setBuffs(nb); actionLockRef.current = false; setTurn("enemy"); setTimeout(() => enemyTurn(np, ne, nb, inv, g, eq, cse, rl), 900); return;
            }
            else if (ab.type === "bloodRitual") {
                const hcBR = Math.floor(np.hp * 0.30);
                if (np.hp - hcBR <= 0) { addLog("⚠️ Not enough HP for Blood Ritual!", "#ff6060"); actionLockRef.current = false; setPlayer(np); return; }
                np.hp -= hcBR;
                np.mp = clamp(np.mp + regen, 0, np.maxMp);
                // HoT: 10% max HP/turn × 6 turns stored as buff
                const hotAmount = Math.floor(np.maxHp * 0.10);
                nb.player.push({ stat: "hp", amount: hotAmount, turns: 6, tag: "bloodRitual" });
                triggerAnim("player", "heal", `🩸HoT+${hotAmount}/t`, "#cc44ff");
                addLog(`🩸 Blood Ritual! -${hcBR} HP → heal ${hotAmount} HP/turn × 6 turns!`, "#cc44ff");
                nb.player = nb.player.map(b => { if (b.tag === "bloodRitual") return b; return { ...b, turns: b.turns - 1 }; }).filter(b => b.turns > 0);
                if (tickStartEffects()) return; commitHolyAura(); setSe(cse); setPlayer(np); setBuffs(nb); actionLockRef.current = false; setTurn("enemy"); setTimeout(() => enemyTurn(np, ne, nb, inv, g, eq, cse, rl), 900); return;
            }
            else if (ab.type === "consecrate") {
                np.mp -= ab.cost; np.mp = clamp(np.mp + regen, 0, np.maxMp);
                const c = isCrit(totalCrit);
                const base = Math.floor(np.maxHp * 0.25);
                const dmg = calcDmg(c ? Math.floor(base * 1.5 * abilBonus * spdMult * demonMult) : Math.floor(base * abilBonus * spdMult * demonMult), effEnemyDef);
                dealDmg(dmg, "✝️ Your Consecrate", c, "holy");
            }
            else if (ab.type === "sacredBarrier") { if (cse.sacredBarrier > 0) { addLog("🔮 Sacred Barrier already active!", "#f0c060"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; } np.mp -= ab.cost; np.mp = clamp(np.mp + regen, 0, np.maxMp); cse.sacredBarrier = 3; triggerAnim("player", "shield", "🔮 Barrier!", "#f0c060"); addLog("🔮 Sacred Barrier! 40% dmg reduction for 3 turns!", "#f0c060"); }
            else if (ab.type === "arcaneMirror") { if (cse.arcaneMirror > 0) { addLog("🪞 Arcane Mirror already active!", "#60c0f0"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; } np.mp -= ab.cost; np.mp = clamp(np.mp + regen, 0, np.maxMp); cse.arcaneMirror = 3; triggerAnim("player", "arcane", "🪞 Mirror!", "#60c0f0"); addLog("🪞 Arcane Mirror! 50% of damage reflected for 3 turns!", "#60c0f0"); }
            // ── Infernal Warden Abilities ──
            else if (ab.type === "searingGrasp") {
                np.mp -= ab.cost; np.mp = clamp(np.mp + regen, 0, np.maxMp);
                const c = isCrit(totalCrit);
                const base = Math.floor(np.maxHp * 0.30);
                const dmg = calcDmg(c ? Math.floor(base * 1.5 * abilBonus * spdMult * demonMult) : Math.floor(base * abilBonus * spdMult * demonMult), 0);
                dealDmg(dmg, "🔥 Your Searing Grasp", c, "fire");
            }
            else if (ab.type === "infernoAegis") {
                if (cse.infernoAegis > 0) { addLog("🛡️ Inferno Aegis already active!", "#ff6600"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; }
                np.mp -= ab.cost; np.mp = clamp(np.mp + regen, 0, np.maxMp);
                const armorReflect = Math.floor((ep.def + rb.def) * 0.5);
                cse.infernoAegis = 6; cse.infernoAegisBurn = armorReflect;
                triggerAnim("player", "fire", "🔥 Aegis!", "#ff6600");
                addLog(`🛡️🔥 Inferno Aegis! 30% dmg reduction + reflects ${armorReflect} burn when hit for 6 turns!`, "#ff6600");
            }
            else if (ab.type === "hellbreaker") {
                if (cse.hellbreakerUsed) { addLog("💀 Hellbreaker already used this battle!", "#ff6600"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; }
                np.mp -= ab.cost; np.mp = clamp(np.mp + regen, 0, np.maxMp);
                cse.hellbreakerUsed = true;
                const c = isCrit(totalCrit);
                const burstDmg = Math.max(1, Math.floor(totalAtk * 1.5 * (c ? 1.5 : 1) * abilBonus * spdMult * demonMult));
                dealDmg(burstDmg, "💥 Your Hellbreaker", c, "fire");
                const atkReduction = Math.floor(ne.atk * 0.70);
                nb.enemy.push({ stat: "atk", amount: -atkReduction, turns: 6, tag: "hellbreaker" });
                triggerAnim("enemy", "debuff", `🔥-${atkReduction}ATK`, "#ff6600");
                addLog(`💥 Hellbreaker! ${ne.name}'s ATK crushed by ${atkReduction} for 3 turns!`, "#ff6600");
            }
            else if (ab.type === "moltenResilience") {
                if (cse.moltenActive) { addLog("🌋 Molten Resilience already active!", "#ff8800"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; }
                np.mp -= ab.cost; np.mp = clamp(np.mp + regen, 0, np.maxMp);
                const hotAmt = Math.floor(np.maxHp * 0.08);
                nb.player.push({ stat: "hp", amount: hotAmt, turns: 6, tag: "moltenResilience" });
                cse.stunImmune = true; cse.moltenActive = true;
                triggerAnim("player", "fire", "🌋 Molten!", "#ff8800");
                addLog(`🌋 Molten Resilience! Immune to Stun + ${hotAmt} HP/turn × 6 turns!`, "#ff8800");
                nb.player = nb.player.map(b => { if (b.tag === "moltenResilience") return b; return { ...b, turns: b.turns - 1 }; }).filter(b => b.turns > 0);
                if (tickStartEffects()) return; commitHolyAura(); setSe(cse); setPlayer(np); setBuffs(nb); actionLockRef.current = false; setTurn("enemy"); setTimeout(() => enemyTurn(np, ne, nb, inv, g, eq, cse, rl), 900); return;
            }
            else if (ab.type === "pyroclasm") {
                if (cse.pyroclasmDot > 0) { addLog("🔥 Pyroclasm already burning!", "#ff6600"); np.mp = clamp(np.mp + ab.cost - regen, 0, np.maxMp); actionLockRef.current = false; setPlayer(np); return; }
                np.mp -= ab.cost; np.mp = clamp(np.mp + regen, 0, np.maxMp);
                cse.pyroclasmDot = 6;
                triggerAnim("enemy", "fire", "🔥PYROCLASM", "#ff6600");
                addLog(`🔥 Pyroclasm! ${ne.name} ignited — 8% Max HP burn/turn × 6 turns!`, "#ff6600");
            }
            else if (ab.type === "hellfireSurge") {
                const mpSpent = np.mp;
                if (mpSpent < 10) { addLog("⚠️ Not enough MP for Hellfire Surge!", "#ff6060"); actionLockRef.current = false; setPlayer(np); return; }
                np.mp = 0; np.mp = clamp(np.mp + regen, 0, np.maxMp);
                const c = isCrit(totalCrit);
                const surgeDmg = Math.max(1, Math.floor(mpSpent * 0.5 * (c ? 1.5 : 1) * abilBonus * spdMult * demonMult));
                dealDmg(surgeDmg, "🔥 Your Hellfire Surge", c, "fire");
                addLog(`🔥 Hellfire Surge! ${mpSpent} MP → ${surgeDmg} fire dmg!`, "#ff6600");
            }

            else if (ab.type === "celestialHeal") { const pct = rand(Math.floor(ab.damage[0]*100), Math.floor(ab.damage[1]*100)) / 100; const h = Math.floor(np.maxHp * pct * healMult); np.hp = clamp(np.hp + h, 0, np.maxHp); np.mp = clamp(np.mp + 10, 0, np.maxMp); triggerAnim("player", "holy", `+${h}`, "#e8e0ff"); addLog(`😇 Your Celestial Heal restores ${h} HP (${Math.round(pct*100)}%) and +10 MP`, "#e8e0ff"); }
        } else if (type === "item") {
            const item = inventory[payload]; if (!item || item.qty <= 0) return;
            np.mp = clamp(np.mp + regen, 0, np.maxMp);
            if (item.effect === "heal") { const h = Math.floor(item.amount * healMult); np.hp = clamp(np.hp + h, 0, np.maxHp); playSfx('drink'); triggerAnim("player", "heal", `+${h} HP`, "#60f0a0"); addLog(`You use ${item.icon} ${item.name} — restored ${h} HP`, "#60f0a0"); }
            else if (item.effect === "mp") { np.mp = clamp(np.mp + item.amount, 0, np.maxMp); playSfx('drink'); triggerAnim("player", "arcane", `+${item.amount} MP`, "#60c0f0"); addLog(`You use ${item.icon} ${item.name} — restored ${item.amount} MP`, "#60c0f0"); }
            else if (item.effect === "restore") { const rh = Math.floor(item.amount * healMult); const rm = item.mpAmount || 0; np.hp = clamp(np.hp + rh, 0, np.maxHp); np.mp = clamp(np.mp + rm, 0, np.maxMp); playSfx('drink'); triggerAnim("player", "heal", `+${rh}HP`, "#cc88ff"); addLog(`You use ${item.icon} ${item.name} — restored ${rh} HP + ${rm} MP`, "#cc88ff"); }
            inv = inventory.map((it, i) => i === payload ? { ...it, qty: it.qty - 1 } : it).filter(it => it.qty > 0); setInventory(inv);
        } else if (type === "flee") {
            if (rand(1, 100) > 40) { addLog("🏃 Fled!", "#f0c060"); setCombat(false); setEnemy(null); actionLockRef.current = false; setPlayer(np); return; }
            else { np.mp = clamp(np.mp + regen, 0, np.maxMp); addLog("Couldn't escape!", "#ff6060"); }
        }
        // Consume Time Warp — if active, skip enemy turn this action (a killing blow falls through to the normal victory path)
        const warped = cse.timeWarpActive; cse.timeWarpActive = false;
        if (warped && ne.hp > 0) { if (tickStartEffects()) return; commitHolyAura(); setSe(cse); setPlayer(np); setEnemy(ne); setBuffs(nb); actionLockRef.current = false; return; }

        // Tick flightBonus every player action (not just on attack)
        if (cse.flightBonus > 0) cse.flightBonus--;

        // Apply HP HoT buffs (Blood Ritual)
        nb.player.filter(b => b.stat === "hp" && b.amount > 0).forEach(b => {
            np.hp = clamp(np.hp + b.amount, 0, np.maxHp);
            triggerAnim("player", "heal", `+${b.amount}🩸`, "#cc44ff");
        });
        nb.player = nb.player.map(b => { if (b.tag === "holyShield" || b.tag === "brace" || b.tag === "darkSacrifice" || b.tag === "arcaneBoost" || b.tag === "demonPact" || b.tag === "undyingRage" || b.tag === "bloodRitual") return b; return { ...b, turns: b.turns - 1 }; }).filter(b => b.turns > 0);
        nb.enemy = nb.enemy.map(b => ({ ...b, turns: b.turns - 1 })).filter(b => b.turns > 0);
        setSe(cse); setSavedEnemy({ ...ne });
        if (ne.hp <= 0) {
            // Show the killing blow animation — lock turn so no further input possible
            setEnemy(ne); setPlayer(np); setBuffs(nb); setTurn("resolving");
            setTimeout(() => { actionLockRef.current = false; resolveVictory(np, ne, nb, inv, g, eq, cse, rl); }, 700);
            return;
        }
        if (tickStartEffects()) return; commitHolyAura(); actionLockRef.current = false;
        setPlayer(np); setEnemy(ne); setBuffs(nb); setTurn("enemy");
        setTimeout(() => enemyTurn(np, ne, nb, inv, g, eq, cse, rl), 900);
    };

    const enemyTurn = (np, ne, nb, inv, g, eq, cse, rl) => {
        let fnp = { ...np }, fne = { ...ne }, fnb = { player: [...nb.player], enemy: [...nb.enemy] }, fse = { ...cse };
        const ep = effStats(fnp, eq); const rb = getRelicBonus();
        const pDef = ep.def + rb.def + fnb.player.filter(b => b.stat === "def").reduce((s, b) => s + b.amount, 0);
        const flatDR = hasP(eq, "flatDR2") ? 6 : hasP(eq, "flatDR") ? 2 : 0; const magicDR = hasP(eq, "magicDR3") ? 6 : hasP(eq, "magicDR2") ? 5 : hasP(eq, "magicDR") ? 4 : 0;
        const eAtkMod = fnb.enemy.filter(b => b.stat === "atk").reduce((s, b) => s + b.amount, 0);
        let eAtk = fne.atk + eAtkMod;
        if (fne.affix === "infernalRage" && !fne.raged && fne.hp <= (fne.maxHp * 0.5)) { fne = { ...fne, atk: fne.atk + 10, raged: true }; eAtk += 10; triggerAnim("enemy", "fire", "😤RAGE+10ATK", "#ff4400"); addLog(`🔥 Infernal Behemoth RAGES! +10 ATK!`, "#ff4400"); }
        if (fne.affix2 === "deathMark" && !fne.deathMarked && fne.hp <= (fne.maxHp * 0.5)) { fne = { ...fne, deathMarked: true }; fnb.player.push({ stat: "atk", amount: -6, turns: 99 }); triggerAnim("player", "dark", "💀DEATHMARK-6ATK", "#880000"); addLog(`💀 DEATH MARK! ATK -6 permanently!`, "#880000"); }
        if (fne.minorSuffix === "frenzied" && fne.hp <= (fne.maxHp * 0.5)) eAtk += 8;
        const doHit = (atkVal, defVal, bypassDef = false, isMagic = false) => {
            if (fse.dodgeReady) { const isShadow = fse.shadowStepActive; fse.dodgeReady = false; fse.shadowStepActive = false; addLog(isShadow ? `🌑 Shadow Step dodges!` : `😇 Take Flight dodges!`, "#e8e0ff"); return 0; }
            const mc = 5 + (fse.enemyBlind > 0 ? 25 : 0);
            if (rand(1, 100) <= mc) { triggerAnim("enemy", null, "MISS!", "#888"); addLog(`${fne.icon || ""} ${fne.name} missed!`, "#888"); return 0; }
            const c = isCrit(fne.crit || 5); const raw = rand(atkVal, atkVal + 4);
            const dr = isMagic ? magicDR : flatDR;
            const dmg = bypassDef ? Math.max(1, raw) : Math.max(0, calcDmg(c ? Math.floor(raw * 1.5) : raw, defVal) - dr);
            // Determine anim type from enemy style — must be declared BEFORE use
            const eStyle = fne.style || "aggressive";
            const eAnimType = isMagic ? "arcane" : eStyle === "plague" ? "poison" : "slash";
            const eAnimEmoji = { slash: "⚔️", arcane: "🔮", poison: "☣️", fire: "🔥" }[eAnimType] || "⚔️";
            let finalDmg = dmg;
            // Inferno Aegis: 30% damage reduction
            if (fse.infernoAegis > 0) {
                finalDmg = Math.max(0, Math.floor(finalDmg * 0.70));
            }
            flash("player"); fnp.hp -= finalDmg;
            triggerAnim("player", eAnimType, `${eAnimEmoji}${c ? "⚡" : ""}-${finalDmg}`, c ? "#ff2200" : "#ff6060");
            addLog(`${fne.icon || ""} ${fne.name} hits you for ${finalDmg}!${c ? " ☠️ CRIT!" : ""}`, c ? "#ff2200" : "#ff6060");
            // Inferno Aegis: reflect armor as burn damage
            if (fse.infernoAegis > 0 && fse.infernoAegisBurn > 0 && finalDmg > 0) {
                const burnReflect = Math.floor(fse.infernoAegisBurn * (1 + (fse.totalSpd || 0) * 0.01));
                fne.hp = Math.max(0, fne.hp - burnReflect);
                triggerAnim("enemy", "fire", `-${burnReflect}🔥`, "#ff6600");
                addLog(`🔥 Inferno Aegis reflects ${burnReflect} burn back!`, "#ff6600");
            }
            return finalDmg;
        };
        if (fne.style === "duel") {
            const champClass = fne.champClass || "";
            const abilities = fne.champAbilities || [];
            const passives = fne.passives || [];
            const hasPassive = (p) => passives.includes(p);
            const lowHp = fne.hp < fne.maxHp * 0.30;

            // Tick mana regen each turn
            if (fne.maxMp && fne.mp !== undefined) {
                fne.mp = Math.min(fne.maxMp, (fne.mp || 0) + (fne.manaRegen || 5));
            }

            // Priority 1: Greater Potion heal at <30% HP (once only)
            if (lowHp && !fne.duelHealed) {
                fne.duelHealed = true;
                const heal = Math.min(150, fne.maxHp - fne.hp);
                fne.hp = Math.min(fne.hp + 150, fne.maxHp);
                triggerAnim("enemy", "heal", `+${heal}💊`, "#60f0a0");
                addLog(`💊 ${fne.name} drinks a Greater Potion! +${heal} HP!`, "#60f0a0");
            }
            // Priority 2: Opening buff on turn 1
            else if (!fne.duelOpened) {
                fne.duelOpened = true;
                duelOpeningBuff();
            }
            // Priority 3: Use highest-cost affordable ability
            else {
                duelUseAbility();
            }

            // Apply equipment passives on hit received (reflect)
            if (hasPassive("reflect")) {
                const dmgTaken = Math.abs((fnp.hp || 0) - (ep?.hp || 0));
                if (dmgTaken > 0) {
                    const ref = Math.floor(dmgTaken * 0.10);
                    if (ref > 0) { fne.hp = Math.max(0, fne.hp - ref); triggerAnim("enemy", "holy", `-${ref}👑`, "#f0f060"); addLog(`👑 Reflected ${ref} damage back!`, "#f0f060"); }
                }
            }

            setEnemy(fne);

            function duelOpeningBuff() {
                if (champClass === "Death Knight") {
                    const hc = Math.floor(fne.hp * 0.20);
                    if (fne.hp - hc > 0) {
                        fne.hp -= hc;
                        const ab2 = Math.floor(eAtk * 0.5), db2 = Math.floor(fne.def * 0.5);
                        fnb.enemy.push({ stat: "atk", amount: ab2, turns: 6, tag: "duelSacrifice" });
                        fnb.enemy.push({ stat: "def", amount: db2, turns: 6, tag: "duelSacrifice" });
                        triggerAnim("enemy", "power", `💀+${ab2}ATK`, "#cc2222");
                        addLog(`💀 ${fne.name} opens with Dark Sacrifice! ATK+${ab2}, DEF+${db2}!`, "#cc2222");
                    } else doHit(eAtk, pDef);
                } else if (champClass === "Demonic Beast") {
                    const pactAtk = Math.floor(eAtk * 0.30);
                    fnb.enemy.push({ stat: "atk", amount: pactAtk, turns: 6, tag: "duelPact" });
                    triggerAnim("enemy", "power", `👹+${pactAtk}ATK`, "#c060f0");
                    addLog(`👹 ${fne.name} opens with Demon Pact! +30% ATK x 6!`, "#c060f0");
                } else if (champClass === "Holy Knight") {
                    const db = Math.max(1, Math.floor(fne.def * 0.5));
                    fnb.enemy.push({ stat: "def", amount: db, turns: 6, tag: "duelShield" });
                    triggerAnim("enemy", "shield", `🛡️+${db}DEF`, "#f0c060");
                    addLog(`⚔️ ${fne.name} opens with Holy Shield! DEF+${db} x 6!`, "#f0c060");
                } else if (champClass === "Arch Angel") {
                    fnb.enemy.push({ stat: "def", amount: Math.floor(fne.def * 0.3), turns: 4, tag: "duelArcane" });
                    triggerAnim("enemy", "flight", "😇 Flight!", "#e8e0ff");
                    addLog(`😇 ${fne.name} opens with Take Flight! Next hit dodged!`, "#e8e0ff");
                } else if (champClass === "Arcane Magician") {
                    fnb.enemy.push({ stat: "spd", amount: 10, turns: 6, tag: "duelArcane" });
                    triggerAnim("enemy", "arcane", "🔮+10SPD", "#60c0f0");
                    addLog(`🔮 ${fne.name} opens with Arcane Surge! +10 SPD x 6!`, "#60c0f0");
                } else if (champClass === "Ranged Assassin") {
                    // Smoke bomb opener
                    const reduction = Math.floor(eAtk * 0.30);
                    fnb.enemy.push({ stat: "atk", amount: -reduction, turns: 12, tag: "smokeBomb" });
                    triggerAnim("enemy", "smoke", `💨-${reduction}ATK`, "#60f0a0");
                    addLog(`💨 ${fne.name} opens with Smoke Bomb! Your ATK -${reduction}!`, "#60f0a0");
                } else doHit(eAtk, pDef);
            }

            function duelUseAbility() {
                const mp = fne.mp || 0;
                const abilBonus = hasPassive("abilityBonus") ? 1.15 : 1.0;

                // Sort abilities by cost descending — always try the highest-cost first
                const sorted = [...abilities].sort((a, b) => b.cost - a.cost);

                for (const ab of sorted) {
                    if (ab.cost > mp) continue; // can't afford

                    // Skip buff abilities already active
                    if (ab.type === "demonPact" && fnb.enemy.some(b => b.tag === "duelPact")) continue;
                    if (ab.type === "holyShield" && fnb.enemy.some(b => b.tag === "duelShield")) continue;
                    if (ab.type === "arcaneBoost" && fnb.enemy.some(b => b.tag === "duelArcane")) continue;
                    if (ab.type === "smokeBomb" && fnb.enemy.some(b => b.tag === "smokeBomb")) continue;
                    if (ab.type === "deathSuffering" && fse.enemyDot > 0) continue;
                    if (ab.type === "takeFlight" && fse.duelDodge) continue;

                    // Use this ability
                    fne.mp = Math.max(0, mp - ab.cost);
                    duelExecuteAbility(ab, abilBonus);
                    return;
                }

                // No affordable ability — use basic attack
                doHit(eAtk, pDef);
                if (hasPassive("lifesteal")) { fne.hp = Math.min(fne.hp + 5, fne.maxHp); triggerAnim("enemy", "drain", "+5🩸", "#cc2222"); }
                if (hasPassive("lifesteal2")) { fne.hp = Math.min(fne.hp + 8, fne.maxHp); triggerAnim("enemy", "drain", "+8🩸", "#cc2222"); }
            }

            function duelExecuteAbility(ab, abilBonus) {
                const spdMult = 1 + ((fne.spd || 8) * 0.015);
                const atkBonus = Math.floor(eAtk * 0.4);
                switch (ab.type) {
                    case "atk": {
                        const c = isCrit(fne.crit || 5);
                        const raw = rand(ab.damage[0], ab.damage[1]) + atkBonus;
                        const dmg = calcDmg(c ? Math.floor(raw * 1.5 * abilBonus * spdMult) : Math.floor(raw * abilBonus * spdMult), pDef);
                        const animMap = { "Divine Strike": "holy", "Hellfire": "fire", "Arcane Bolt": "arcane", "Mana Burst": "arcane", "Snipe": "arrow" };
                        if (fse.dodgeReady) { const isSh = fse.shadowStepActive; fse.dodgeReady = false; fse.shadowStepActive = false; addLog(isSh ? `🌑 Shadow Step dodges ${ab.name}!` : `😇 Take Flight dodges ${ab.name}!`, "#e8e0ff"); break; }
                        flash("player"); fnp.hp -= dmg; triggerAnim("player", animMap[ab.name] || "slash", `${c?"⚡":""}-${dmg}`, c ? "#ffdd00" : "#ff4444");
                        addLog(`✨ ${fne.name} uses ${ab.name} for ${dmg}!${c ? " 🎯 CRIT!" : ""}`, c ? "#ffdd00" : "#ff6060");
                        if (hasPassive("lifesteal")) { fne.hp = Math.min(fne.hp + 5, fne.maxHp); }
                        break;
                    }
                    case "soulRend": {
                        const c = isCrit(fne.crit || 5);
                        const raw = rand(ab.damage[0], ab.damage[1]) + atkBonus;
                        const dmg = calcDmg(c ? Math.floor(raw * 1.5 * spdMult) : Math.floor(raw * spdMult), Math.floor(pDef * 0.7));
                        if (fse.dodgeReady) { const isSh = fse.shadowStepActive; fse.dodgeReady = false; fse.shadowStepActive = false; addLog(isSh ? `🌑 Shadow Step dodges Soul Rend!` : `😇 Take Flight dodges Soul Rend!`, "#e8e0ff"); break; }
                        flash("player"); fnp.hp -= dmg; triggerAnim("player", "dark", `${c?"⚡":""}-${dmg}`, c ? "#ffdd00" : "#ff4444");
                        addLog(`💀 ${fne.name} Soul Rend for ${dmg}!${c ? " CRIT!" : ""}`, c ? "#ffdd00" : "#ff6060");
                        break;
                    }
                    case "drain": {
                        const raw = rand(ab.damage[0], ab.damage[1]) + atkBonus;
                        const dmg = calcDmg(Math.floor(raw * abilBonus * spdMult), pDef);
                        flash("player"); fnp.hp -= dmg;
                        const stolen = Math.floor(dmg * 0.5);
                        fne.hp = Math.min(fne.hp + stolen, fne.maxHp);
                        triggerAnim("player", "drain", `-${dmg}`, "#c060f0");
                        triggerAnim("enemy", "drain", `+${stolen}🩸`, "#c060f0");
                        addLog(`🩸 ${fne.name} Soul Drains for ${dmg}, steals ${stolen} HP!`, "#c060f0");
                        break;
                    }
                    case "multi": {
                        const hits = rand(2, 3); let tot = 0;
                        for (let i = 0; i < hits; i++) {
                            const c = isCrit(fne.crit || 5);
                            const raw = rand(ab.damage[0], ab.damage[1]) + atkBonus;
                            const d = calcDmg(c ? Math.floor(raw * 1.5 * spdMult) : Math.floor(raw * spdMult), Math.floor(pDef * 0.6));
                            fnp.hp -= d; tot += d;
                        }
                        flash("player"); triggerAnim("player", "arrow", `-${tot}`, "#ff4444");
                        addLog(`🏹 ${fne.name} Lethal Volley — ${hits} hits for ${tot}!`, "#ff6060");
                        break;
                    }
                    case "divineWrath": {
                        const base = Math.floor(fne.maxHp * 0.20);
                        const c = isCrit(fne.crit || 5);
                        const dmg = calcDmg(c ? Math.floor(base * 1.5 * spdMult) : Math.floor(base * spdMult), pDef);
                        flash("player"); fnp.hp -= dmg; triggerAnim("player", "holy", `${c?"⚡":""}-${dmg}`, c ? "#ffdd00" : "#ff8888");
                        addLog(`😇 ${fne.name} Divine Wrath for ${dmg}!${c ? " CRIT!" : ""}`, "#ff8888");
                        break;
                    }
                    case "deathSuffering": {
                        fse.enemyDot = 4;
                        triggerAnim("enemy", "dark", "💀DoT", "#a0ffa0");
                        addLog(`💀 ${fne.name} casts Death's Suffering — 8% HP/turn x4!`, "#a0ffa0");
                        break;
                    }
                    case "holyShield": {
                        const db = Math.max(1, Math.floor(fne.def * 0.5));
                        fnb.enemy.push({ stat: "def", amount: db, turns: 6, tag: "duelShield" });
                        triggerAnim("enemy", "shield", `🛡️+${db}DEF`, "#f0c060");
                        addLog(`⚔️ ${fne.name} Holy Shield! DEF+${db} x 6!`, "#f0c060");
                        break;
                    }
                    case "darkSacrifice": {
                        const hc = Math.floor(fne.hp * 0.20);
                        if (fne.hp - hc > 0) {
                            fne.hp -= hc;
                            const ab2 = Math.floor(eAtk * 0.5), db2 = Math.floor(fne.def * 0.5);
                            fnb.enemy.push({ stat: "atk", amount: ab2, turns: 6, tag: "duelSacrifice" });
                            fnb.enemy.push({ stat: "def", amount: db2, turns: 6, tag: "duelSacrifice" });
                            triggerAnim("enemy", "power", `💀+${ab2}ATK`, "#cc2222");
                            addLog(`💀 ${fne.name} Dark Sacrifice! ATK+${ab2}, DEF+${db2}!`, "#cc2222");
                        } else doHit(eAtk, pDef);
                        break;
                    }
                    case "demonPact": {
                        const pactAtk = Math.floor(eAtk * 0.30);
                        fnb.enemy.push({ stat: "atk", amount: pactAtk, turns: 6, tag: "duelPact" });
                        triggerAnim("enemy", "power", `👹+${pactAtk}ATK`, "#c060f0");
                        addLog(`👹 ${fne.name} Demon Pact! +30% ATK x 6!`, "#c060f0");
                        break;
                    }
                    case "arcaneBoost": {
                        fnb.enemy.push({ stat: "spd", amount: 10, turns: 6, tag: "duelArcane" });
                        triggerAnim("enemy", "arcane", "🔮+10SPD", "#60c0f0");
                        addLog(`🔮 ${fne.name} Arcane Surge! +10 SPD x 6!`, "#60c0f0");
                        break;
                    }
                    case "smokeBomb": {
                        const reduction = Math.floor(eAtk * 0.30);
                        fnb.enemy.push({ stat: "atk", amount: -reduction, turns: 12, tag: "smokeBomb" });
                        triggerAnim("enemy", "smoke", `💨-${reduction}ATK`, "#60f0a0");
                        addLog(`💨 ${fne.name} Smoke Bomb! Your ATK -${reduction}!`, "#60f0a0");
                        break;
                    }
                    case "takeFlight": {
                        fse.duelDodge = true;
                        triggerAnim("enemy", "flight", "😇 Flight!", "#e8e0ff");
                        addLog(`😇 ${fne.name} Take Flight! Next attack dodged!`, "#e8e0ff");
                        break;
                    }
                    case "scaleHeal": case "heal": case "celestialHeal": {
                        const pct = ab.type === "celestialHeal" ? rand(15, 22) / 100 : (ab.damage ? rand(Math.floor(ab.damage[0]*100), Math.floor(ab.damage[1]*100)) / 100 : 0.2);
                        const h = Math.floor(fne.maxHp * pct);
                        fne.hp = Math.min(fne.hp + h, fne.maxHp);
                        triggerAnim("enemy", "heal", `+${h}`, "#60f0a0");
                        addLog(`💚 ${fne.name} heals ${h} HP with ${ab.name}!`, "#60f0a0");
                        break;
                    }
                    default:
                        doHit(eAtk, pDef);
                }
            }
        } else if (fne.style === "aggressive") {
            // Xaroon the Dragon — Fire Breath + Wing Slam
            if (fne.id === "xaroon_dragon" && rand(1, 100) <= 30) {
                const roll2 = rand(1, 100);
                if (roll2 <= 50) {
                    // Fire Breath: SPD-based dmg + 2-turn burn
                    if (fse.dodgeReady) { const isSh = fse.shadowStepActive; fse.dodgeReady = false; fse.shadowStepActive = false; addLog(isSh ? `🌑 Shadow Step dodges Xaroon's Fire Breath!` : `😇 Take Flight dodges Xaroon's Fire Breath!`, "#e8e0ff"); }
                    else {
                        const spd = ep.spd + rb.spd; const dmg = Math.max(4, spd * 2);
                        fnp.hp -= dmg; flash("player"); triggerAnim("player", "fire", `-${dmg}🔥`, "#ff6030");
                        fse.burn = 2;
                        addLog(`🐉 Xaroon breathes fire — ${dmg} dmg + Burning 2 turns!`, "#ff6030");
                    }
                } else {
                    // Wing Slam: heavy hit + SPD debuff
                    const dmg = doHit(Math.floor(eAtk * 1.2), Math.floor(pDef * 0.5));
                    if (dmg > 0) { triggerAnim("player", "slash"); fnb.player.push({ stat: "spd", amount: -5, turns: 2, tag: "wingSlam" }); addLog(`🐉 Xaroon's Wing Slam! Your SPD -5 for 2 turns!`, "#ff8800"); }
                }
            } else {
                const bp = fne.affix === "defBypass" && isCrit(15); if (bp) addLog(`🐉 Dragonfire! DEF bypassed!`, "#ff8800"); doHit(eAtk, pDef, bp);
            }
            // Infernal Behemoth — Stomp + Frenzy Roar
            if (fne.id === "infernal_behemoth" && rand(1, 100) <= 30 && fnp.hp > 0) {
                const roll2 = rand(1, 100);
                if (roll2 <= 50) {
                    // Stomp: high dmg ignoring half DEF
                    const dmg = doHit(Math.floor(eAtk * 1.2), Math.floor(pDef * 0.5));
                    if (dmg > 0) { triggerAnim("player", "slash"); addLog(`🔥 Infernal Stomp! Crushed for ${dmg}!`, "#ff4400"); }
                } else {
                    // Frenzy Roar: self ATK buff
                    fnb.enemy.push({ stat: "atk", amount: 8, turns: 2, tag: "frenzyRoar" });
                    triggerAnim("enemy", "fire", "😤+8ATK", "#ff4400");
                    addLog(`😤 Infernal Behemoth Frenzy Roar! ATK +8 for 2 turns!`, "#ff4400");
                }
            }
        }
        else if (fne.style === "defensive") { if (rand(1, 100) > 50) doHit(eAtk - 2, pDef); else if (!fnb.enemy.some(b => b.tag === "enemyBrace")) { const defGain = Math.max(5, Math.floor(fne.def * 0.35)); fnb.enemy.push({ stat: "def", amount: defGain, turns: 8, tag: "enemyBrace" }); triggerAnim("enemy", "shield", `🛡️+${defGain}DEF`, "#f0a060"); addLog(`${fne.icon || "🛡️"} ${fne.name} braces! +${defGain} DEF for 4 turns`, "#f0a060"); } else doHit(eAtk - 2, pDef); }
        else if (fne.style === "magic") {
            // Demon Lord Falaxir — Hellblast + Dark Shroud
            if (fne.id === "demon_lord_falaxir" && rand(1, 100) <= 30) {
                if (rand(1, 100) <= 50) {
                    // Hellblast: magic dmg ignoring DEF
                    if (fse.dodgeReady) { const isSh = fse.shadowStepActive; fse.dodgeReady = false; fse.shadowStepActive = false; addLog(isSh ? `🌑 Shadow Step dodges Hellblast!` : `😇 Take Flight dodges Hellblast!`, "#e8e0ff"); }
                    else {
                        const dmg = Math.max(1, Math.floor(eAtk * 1.3) - magicDR);
                        fnp.hp -= dmg; flash("player"); triggerAnim("player", "fire", `-${dmg}🔥`, "#ff4400");
                        addLog(`👿 Falaxir's Hellblast — ${dmg} magic dmg (ignores DEF)!`, "#ff4400");
                    }
                } else {
                    // Dark Shroud: DEF debuff
                    fnb.player.push({ stat: "def", amount: -4, turns: 3, tag: "darkShroud" });
                    triggerAnim("player", "dark", "🌑-4DEF", "#cc44ff");
                    addLog(`👿 Falaxir's Dark Shroud — your DEF -4 for 3 turns!`, "#cc44ff");
                }
            }
            // Veltharion the Undying — Soul Leech + Curse of Frailty
            else if (fne.id === "veltharion" && rand(1, 100) <= 30) {
                if (rand(1, 100) <= 50) {
                    // Soul Leech: heals 15% of missing HP
                    const missing = fne.maxHp - fne.hp; const heal = Math.max(1, Math.floor(missing * 0.15));
                    fne.hp = Math.min(fne.hp + heal, fne.maxHp);
                    triggerAnim("enemy", "drain", `+${heal}🩸`, "#cc44ff");
                    addLog(`💀 Veltharion's Soul Leech — steals ${heal} HP from the void!`, "#cc44ff");
                } else {
                    // Curse of Frailty: halves heal effectiveness
                    fse.frailCurse = (fse.frailCurse || 0) + 3;
                    triggerAnim("player", "dark", "💀Frail", "#aa44ff");
                    addLog(`💀 Veltharion's Curse of Frailty — your heals halved for 3 turns!`, "#aa44ff");
                }
                if (fnp.hp > 0 && rand(1, 100) > 30) doHit(eAtk + 3, Math.floor(pDef / 2), false, true);
            }
            // Abyssal Overlord — Mind Shatter + Void Pull
            else if (fne.id === "abyssal_overlord" && rand(1, 100) <= 30) {
                if (rand(1, 100) <= 50) {
                    // Mind Shatter: ATK + DEF debuff
                    fnb.player.push({ stat: "atk", amount: -3, turns: 3, tag: "mindShatter" });
                    fnb.player.push({ stat: "def", amount: -3, turns: 3, tag: "mindShatter" });
                    triggerAnim("player", "arcane", "👁️Shatter", "#cc00ff");
                    addLog(`👁️ Abyssal Overlord's Mind Shatter — ATK & DEF -3 for 3 turns!`, "#cc00ff");
                } else {
                    // Void Pull: dmg scales with player's missing HP
                    if (fse.dodgeReady) { const isSh = fse.shadowStepActive; fse.dodgeReady = false; fse.shadowStepActive = false; addLog(isSh ? `🌑 Shadow Step dodges Void Pull!` : `😇 Take Flight dodges Void Pull!`, "#e8e0ff"); }
                    else {
                        const missingHp = fnp.maxHp - fnp.hp; const dmg = Math.max(5, Math.floor(missingHp * 0.2) - magicDR);
                        fnp.hp -= dmg; flash("player"); triggerAnim("player", "arcane", `-${dmg}👁️`, "#cc00ff");
                        addLog(`👁️ Void Pull — the abyss tears at your wounds for ${dmg}!`, "#cc00ff");
                    }
                }
                if (fnp.hp > 0 && rand(1, 100) > 30) { if (fne.affix === "voidRupture" && isCrit(20)) { addLog(`👁️ VOID RUPTURE — TWICE!`, "#cc00ff"); doHit(eAtk + 3, Math.floor(pDef / 2), false, true); if (fnp.hp > 0) doHit(eAtk + 3, Math.floor(pDef / 2), false, true); } else doHit(eAtk + 3, Math.floor(pDef / 2), false, true); }
            }
            // Doomreaper — Wither (max 2 uses, already has soulStun + deathMark + healReduction)
            else if (fne.id === "doomreaper") {
                // On first turn, apply heal reduction aura
                if (!fne.healAuraApplied) {
                    fne.healAuraApplied = true;
                    fse.frailCurse = 99; // permanent for this fight
                    triggerAnim("player", "debuff", "💉HEAL-50%", "#cc44ff");
                    addLog(`💉 Doomreaper's Death Aura — your healing is halved for this battle!`, "#cc44ff");
                }
                if (rand(1, 100) <= 25 && (fne.witherCount || 0) < 2) {
                    fne.witherCount = (fne.witherCount || 0) + 1;
                    const witherAmt = 10; fnp.maxHp = Math.max(20, fnp.maxHp - witherAmt); fnp.hp = Math.min(fnp.hp, fnp.maxHp);
                    triggerAnim("player", "dark", `☠️-${witherAmt}MaxHP`, "#880000");
                    addLog(`☠️ Doomreaper's Wither — your Max HP reduced by ${witherAmt} permanently!`, "#880000");
                    if (fnp.hp > 0) doHit(eAtk + 3, Math.floor(pDef / 2), false, true);
                } else {
                    if (fne.affix === "voidRupture" && isCrit(20)) { addLog(`👁️ VOID RUPTURE — TWICE!`, "#cc00ff"); doHit(eAtk + 3, Math.floor(pDef / 2), false, true); if (fnp.hp > 0) doHit(eAtk + 3, Math.floor(pDef / 2), false, true); } else doHit(eAtk + 3, Math.floor(pDef / 2), false, true);
                }
            }
            // Zone 5 boss: Lord Threxil — plague + stun combo
            else if (fne.id === "lord_threxil") {
                if (!fne.healAuraApplied) { fne.healAuraApplied = true; fse.frailCurse = 99; triggerAnim("player","debuff","💉BLIGHT","#66cc44"); addLog(`🧪 Lord Threxil's Blight Aura — your healing is cursed!`,"#66cc44"); }
                if (rand(1,100) <= 30) {
                    if (rand(1,100) <= 50) { fse.plagueDot = 3; triggerAnim("player","poison","☣️PLAGUE","#66cc44"); addLog(`🧪 Threxil's Death Plague — 15% HP/turn x 3!`,"#66cc44"); }
                    else { fnb.player.push({stat:"atk",amount:-5,turns:3,tag:"blightCurse"}); triggerAnim("player","debuff","🧪-5ATK","#66cc44"); addLog(`🧪 Threxil's Blight Brand — ATK -5 for 3 turns!`,"#66cc44"); }
                }
                doHit(eAtk, Math.floor(pDef * 0.7), false, true);
            }
            // Zone 6 boss: Aurelion — void + silence combo
            else if (fne.id === "aurelion") {
                if (!fne.healAuraApplied) { fne.healAuraApplied = true; fse.frailCurse = 99; triggerAnim("player","debuff","🦅SILENCE","#cc66ff"); addLog(`🦅 Aurelion's Warden's Silence — your healing is suppressed!`,"#cc66ff"); }
                if (rand(1,100) <= 30) {
                    if (rand(1,100) <= 50) { fnb.player.push({stat:"atk",amount:-5,turns:3,tag:"silenceCurse"}); fnb.player.push({stat:"def",amount:-4,turns:3,tag:"silenceCurse"}); triggerAnim("player","arcane","🦅SILENCE","#cc66ff"); addLog(`🦅 Aurelion's Silence — ATK -5, DEF -4 for 3 turns!`,"#cc66ff"); }
                    else { const dmg=Math.max(4,Math.floor((fnp.maxHp-fnp.hp)*0.22)-magicDR); fnp.hp-=dmg; flash("player"); triggerAnim("player","arcane",`-${dmg}👁️`,"#cc66ff"); addLog(`👁️ Void Collapse — ${dmg} void dmg from your wounds!`,"#cc66ff"); }
                }
                doHit(eAtk+2, Math.floor(pDef*0.6), false, true);
            }
            // Zone 7 boss: Vael'Zyrr — time manipulation, bypasses DEF
            else if (fne.id === "vael_zyrr") {
                if (!fne.healAuraApplied) { fne.healAuraApplied = true; fse.frailCurse = 99; triggerAnim("player","debuff","⏰TIMEBREAK","#44bbff"); addLog(`🐉 Vael'Zyrr shatters time — healing is disrupted!`,"#44bbff"); }
                // Time Fracture — once: sets player MP to 0
                if (!fne.timeFractureUsed && fnp.mp > 20) { fne.timeFractureUsed = true; const lostMp = fnp.mp; fnp.mp = 0; triggerAnim("player","arcane","💥MP→0","#44bbff"); addLog(`💥 Time Fracture — Vael'Zyrr drains ALL your MP (${lostMp})!`,"#44bbff"); }
                // Paradox Lock — marks player, repeats damage next turn
                if (fne.paradoxDmg > 0 && !fne.paradoxFired) { fne.paradoxFired = true; fnp.hp -= fne.paradoxDmg; flash("player"); triggerAnim("player","arcane",`-${fne.paradoxDmg}🔄`,"#44bbff"); addLog(`🔄 Paradox Lock triggers — repeating ${fne.paradoxDmg} damage!`,"#44bbff"); fne.paradoxDmg = 0; }
                if (rand(1,100) <= 35) {
                    const roll2 = rand(1,3);
                    if (roll2 === 1) { // Chrono Slash — moderate dmg, 50% chance to act again
                        const dmg = Math.max(4, Math.floor(eAtk * 1.0)); fnp.hp -= dmg; flash("player"); triggerAnim("player","slash",`-${dmg}⌛`,"#44bbff"); addLog(`⌛ Chrono Slash — ${dmg} dmg!`,"#44bbff");
                        if (rand(1,100) <= 50) { const dmg2 = Math.max(4, Math.floor(eAtk * 0.8)); fnp.hp -= dmg2; flash("player"); triggerAnim("player","slash",`-${dmg2}⌛`,"#44bbff"); addLog(`⌛ Chrono Slash echoes — ${dmg2} additional dmg!`,"#44bbff"); }
                    } else if (roll2 === 2) { // Rewind Fate — heals 30% of last damage
                        const healAmt = Math.floor(eAtk * 0.3); fne.hp = Math.min(fne.hp + healAmt, fne.maxHp); triggerAnim("enemy","heal",`+${healAmt}⌛`,"#44bbff"); addLog(`⌛ Rewind Fate — Vael'Zyrr rewinds time, healing ${healAmt} HP!`,"#44bbff");
                        doHit(eAtk, Math.floor(pDef*0.5), false, true);
                    } else { // Paradox Lock — marks for damage repeat next turn
                        const markDmg = Math.floor(eAtk * 0.9); fnp.hp -= markDmg; flash("player"); fne.paradoxDmg = markDmg; fne.paradoxFired = false; triggerAnim("player","arcane",`-${markDmg}🔄`,"#44bbff"); addLog(`🔄 Paradox Lock — ${markDmg} dmg + will repeat next turn!`,"#44bbff");
                    }
                } else doHit(eAtk, Math.floor(pDef*0.5), false, true);
            }
            // Zone 8 boss: Mal'Korvax — the most dangerous fight
            else if (fne.id === "mal_korvax") {
                if (!fne.healAuraApplied) { fne.healAuraApplied = true; fse.frailCurse = 3; triggerAnim("player","debuff","👑OBLIVION","#ff22aa"); addLog(`👑 Mal'Korvax's Oblivion Aura — your healing is 30% less effective!`,"#ff22aa"); }
                // Final Collapse — once below 30% HP
                if (!fne.finalCollapseUsed && fne.hp < fne.maxHp * 0.30) { fne.finalCollapseUsed = true; const collapseDmg = Math.max(10, Math.floor(fne.maxHp * 0.35)); fnp.hp -= collapseDmg; flash("player"); triggerAnim("player","dark",`-${collapseDmg}💥`,"#ff22aa"); addLog(`💥 FINAL COLLAPSE — Mal'Korvax unleashes his last power for ${collapseDmg}!`,"#ff22aa"); }
                // End of All Things — ATK increases every turn
                if (!fne.turnCount) fne.turnCount = 0; fne.turnCount++; const pressureBonus = Math.floor(fne.turnCount * 2);
                if (rand(1,100) <= 35) {
                    const roll = rand(1,3);
                    if (roll === 1) { // Void Rupture — double hit
                        doHit(eAtk+5, Math.floor(pDef*0.5), false, true);
                        if (fnp.hp > 0) doHit(eAtk+5, Math.floor(pDef*0.5), false, true);
                        addLog(`👑 Void Rupture — strikes TWICE through the oblivion!`,"#ff22aa");
                    } else if (roll === 2) { // Soul Drain on player
                        const dmg=Math.max(5,Math.floor(eAtk*1.3)-magicDR); fnp.hp-=dmg; flash("player");
                        fne.hp=Math.min(fne.hp+Math.floor(dmg*0.4),fne.maxHp);
                        triggerAnim("player","drain",`-${dmg}👑`,"#ff22aa"); addLog(`👑 Oblivion Drain — ${dmg} stolen, Mal'Korvax heals!`,"#ff22aa");
                    } else { // Stat wither
                        fnb.player.push({stat:"atk",amount:-6,turns:3,tag:"oblivionCurse"});
                        fnb.player.push({stat:"def",amount:-5,turns:3,tag:"oblivionCurse"});
                        triggerAnim("player","dark","👑WITHER","#ff22aa"); addLog(`👑 Oblivion Wither — ATK -6, DEF -5 for 3 turns!`,"#ff22aa");
                    }
                } else doHit(eAtk+3+(fne.turnCount?Math.floor(fne.turnCount*2):0), Math.floor(pDef*0.6), false, true);
            }
            // Generic magic fallback for any unhandled magic enemies
            else { doHit(eAtk, Math.floor(pDef * 0.7), false, true); }
        }
        else if (fne.style === "plague") { if (rand(1, 100) > 50) doHit(eAtk, pDef); else { fse.plagueDot = 2; triggerAnim("player", "poison", "☣️PLAGUE", "#cc44ff"); addLog(`☣️ Diseased Plague! 15% HP/turn x 2!`, "#cc44ff"); } }
        fnb.player = fnb.player.map(b => {
            if (b.tag === "holyShield") { const nt = b.turns - 1; return { ...b, turns: nt }; }
            if (b.tag === "darkSacrifice") { const nt = b.turns - 1; return { ...b, turns: nt }; }
            if (b.tag === "arcaneBoost") { const nt = b.turns - 1; return { ...b, turns: nt }; }
            if (b.tag === "demonPact") { const nt = b.turns - 1; if (nt <= 0) fse.demonPactBonus = 0; return { ...b, turns: nt }; }
            return { ...b, turns: b.turns - 1 };
        }).filter(b => b.turns > 0);
        if (fse.frailCurse > 0) fse.frailCurse--;
        if (fnp.hp > 0) {
            if (fne.affix === "burn" && isCrit(20)) { fse.burn = 2; triggerAnim("player", "fire"); addLog(`🔥 Hellbound! Burning 2 turns!`, "#ff6030"); }
            if (fne.affix === "atkCurse" && isCrit(15)) { fnb.player.push({ stat: "atk", amount: -4, turns: 2 }); triggerAnim("player", "debuff", "💀-4ATK", "#aa44ff"); addLog(`💀 Undying Curse! ATK -4 x 2!`, "#aa44ff"); }
            if (fne.affix === "soulStun" && isCrit(20)) { if (fse.stunImmune) { addLog(`🌋 Molten Resilience blocks the Soul Stun!`, "#ff8800"); } else { fse.stunned = true; triggerAnim("player", "dark", "💀STUNNED", "#cc44cc"); addLog(`💀 SOUL STUN!`, "#cc44cc"); } }
            if (fne.minorSuffix === "venomous" && isCrit(35)) { fse.playerPoison = 2; triggerAnim("player", "poison", "🐍POISON", "#80ff80"); addLog(`🐍 Poisoned!`, "#80ff80"); }
        }
        if (fse.enemyBlind > 0) fse.enemyBlind--;
        if (hasP(eq, "reflect") && fnp.hp > 0) { const ref = Math.floor(Math.abs(np.hp - fnp.hp) * 0.1); if (ref > 0) { fne.hp -= ref; triggerAnim("enemy", "holy", `-${ref}👑`, "#f0f060"); addLog(`👑 Reflects ${ref}!`, "#f0f060"); } }
        if (fse.arcaneMirror > 0 && fnp.hp > 0) { const dmgTaken = Math.max(0, np.hp - fnp.hp); const mirrorRef = Math.floor(dmgTaken * 0.5); if (mirrorRef > 0) { fne.hp = Math.max(0, fne.hp - mirrorRef); triggerAnim("enemy", "arcane", `-${mirrorRef}🪞`, "#60c0f0"); addLog(`🪞 Arcane Mirror reflects ${mirrorRef} dmg back!`, "#60c0f0"); } }
        fnb.enemy = fnb.enemy.map(b => ({ ...b, turns: b.turns - 1 })).filter(b => b.turns > 0);
        setSavedEnemy({ ...fne });
        if (fne.hp <= 0) { resolveVictory(fnp, fne, fnb, inv, g, eq, fse, rl); return; }
        if (fnp.hp <= 0) { fnp.hp = 0; setPlayer(fnp); setFinalLog([...log]); playSfx('gameover'); setScreen("gameover"); return; }
        setEnemy(fne); setPlayer(fnp); setBuffs(fnb); setSe(fse); setTurn("player");
    };

    const useItemOutside = idx => { const item = inventory[idx]; if (!item || item.qty <= 0 || item.effect === "revive") return; let np = { ...player }; if (item.effect === "heal") { np.hp = clamp(np.hp + item.amount, 0, np.maxHp); playSfx('drink'); triggerAnim("player", "heal", `+${item.amount}`, "#60f0a0"); } else if (item.effect === "mp") { np.mp = clamp(np.mp + item.amount, 0, np.maxMp); playSfx('drink'); triggerAnim("player", "arcane", `+${item.amount} MP`, "#60c0f0"); }
        else if (item.effect === "restore") { np.hp = clamp(np.hp + item.amount, 0, np.maxHp); np.mp = clamp(np.mp + (item.mpAmount||0), 0, np.maxMp); playSfx('drink'); triggerAnim("player", "heal", `+${item.amount}HP`, "#cc88ff"); } setInventory(inventory.map((it, i) => i === idx ? { ...it, qty: it.qty - 1 } : it).filter(it => it.qty > 0)); setPlayer(np); };
    const hasRevive = inventory.some(i => i.id === "revive" && i.qty > 0);
    const useRevive = () => { const idx = inventory.findIndex(i => i.id === "revive" && i.qty > 0); if (idx === -1) return; const e = { ...savedEnemy }; let np = { ...player, hp: clamp(150, 0, player.maxHp), mp: clamp((player.mp || 0) + 80, 0, player.maxMp) }; setInventory(inventory.map((it, i) => i === idx ? { ...it, qty: it.qty - 1 } : it).filter(it => it.qty > 0)); setPlayer(np); setEnemy(e); setCombat(true); setBuffs({ player: [], enemy: [] }); setSe({ burn: 0, stunned: false, dodgeReady: false, flightBonus: 0, enemyDot: 0, playerPoison: 0, plagueDot: 0, enemyBlind: 0, demonPactBonus: 0, cursedPlateOn: hasP(equipped, "cursedPlate"), frailCurse: 0 }); actionLockRef.current = false; setTurn("player"); setScreen("explore"); setTrinketUsed(false); addLog(`💎 Revived! ${e.name} has ${Math.max(0, e.hp)} HP!`, "#c060f0"); };
    const buyConsumable = item => { if ((item.minZone || 0) > zone) { setShopMsg("Available from zone " + item.minZone + "!"); setTimeout(() => setShopMsg(""), 2000); return; } if (gold < item.cost) { setShopMsg("Not enough gold!"); setTimeout(() => setShopMsg(""), 2000); return; } if (item.id === "revive" && hasRevive) { setShopMsg("Already have a Revive Gem!"); setTimeout(() => setShopMsg(""), 2000); return; } setGold(g => g - item.cost); setInventory(inv => { const ex = inv.find(i => i.id === item.id && !i.isGear); return ex ? inv.map(i => i.id === item.id && !i.isGear ? { ...i, qty: i.qty + 1 } : i) : [...inv, { ...item, qty: 1 }]; }); playSfx('buy'); setShopMsg(`Bought ${item.name}!`); setTimeout(() => setShopMsg(""), 2000); };
    const buyEquipment = item => { if (item.dropOnly) { setShopMsg("This item can only drop from monsters!"); setTimeout(() => setShopMsg(""), 2000); return; } if ((item.minZone || 0) > zone) { setShopMsg("Available from zone " + item.minZone + "!"); setTimeout(() => setShopMsg(""), 2000); return; } if (gold < item.cost) { setShopMsg("Not enough gold!"); setTimeout(() => setShopMsg(""), 2000); return; } setGold(g => g - item.cost); const old = equipped[item.slot]; const { np, newEq } = doEquip(item, equipped, player); setEquipped(newEq); setPlayer(np); if (old) { setInventory(inv => [...inv, { ...old, qty: 1, isGear: true }]); setShopMsg(`Equipped ${item.name}! ${old.name} → bag`); } else { setShopMsg(`Equipped ${item.name}!`); } playSfx('buy'); setTimeout(() => setShopMsg(""), 3000); };
    const sellItem = (item, idx) => { const price = item.sellPrice || Math.floor(item.cost / 2); setGold(g => g + price); setInventory(inv => inv.map((it, i) => i === idx ? { ...it, qty: it.qty - 1 } : it).filter(it => it.qty > 0)); setShopMsg(`Sold for ${price}g`); setTimeout(() => setShopMsg(""), 2000); };
    const sellEquipped = slot => { const item = equipped[slot]; if (!item) return; const price = item.sellPrice || Math.floor(item.cost / 2); const { np, newEq } = doUnequip(slot, equipped, player); setEquipped(newEq); setPlayer(np); setGold(g => g + price); setShopMsg(`Sold ${item.name} for ${price}g`); setTimeout(() => setShopMsg(""), 2000); };
    const sellRelic = idx => { const r = relics[idx]; if (!r) return; setGold(g => g + r.sellPrice); setRelics(rl => rl.filter((_, i) => i !== idx)); setShopMsg(`Sold ${r.name} for ${r.sellPrice}g`); setTimeout(() => setShopMsg(""), 2000); };
    const pickUpgrade = upg => { const np = upg.apply({ ...player }); setPlayer(np); setLevel(l => l + 1); setXp(x => Math.max(0, x - level * 130)); setLvlUp(false); playSfx('levelup'); addLog(`🌟 Level Up! ${upg.label}`, "#f0f060"); if (encounters >= 24) { setScreen("victory"); return; } if (encounters > 0 && encounters % 3 === 0) { const nz = Math.min(7, zone + 1); setZone(nz); addLog(`🗺️ Into ${ZONES[nz].name}...`, nz >= 3 ? "#ff4400" : "#60c0f0"); if (nz === 4 && !fourthAbilityUnlocked) { setPickingFourth(true); } } };

    const ep = player ? effStats(player, equipped) : null;
    const rb = getRelicBonus();
    const zoneData = ZONES[zone];
    const classData = playerClass ? CLASSES[playerClass] : null;

    const Btn = ({ onClick, disabled, border, bg, color = "#eee", children, style: s = {} }) => (
        <button onClick={onClick} disabled={disabled}
            style={{ background: bg, border: `1px solid ${border}`, color: disabled ? "#444" : color, borderRadius: 8, padding: "5px 9px", cursor: disabled ? "not-allowed" : "pointer", fontFamily: "Georgia", fontSize: 11, opacity: disabled ? 0.5 : 1, transition: "all 0.15s", boxShadow: disabled ? "none" : `0 0 5px ${border}33`, ...s }}
            onMouseEnter={e => { if (!disabled) { e.currentTarget.style.boxShadow = `0 0 10px ${border}88`; } }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = disabled ? "none" : `0 0 5px ${border}33`; }}
        >{children}</button>
    );

    const StatusPills = () => {
        const pills = [];
        if (se.burn > 0) pills.push(<StatusPill key="burn" label={`🔥 Burn(${se.burn})`} color="#ff6030" />);
        if (se.infernoAegis > 0) pills.push(<StatusPill key="ia" label={`🛡️🔥 Aegis(${se.infernoAegis})`} color="#ff6600" />);
        if (se.hellbreakerUsed) pills.push(<StatusPill key="hb" label="💥 Hellbreaker✓" color="#ff4400" />);
        if (se.stunImmune) pills.push(<StatusPill key="si" label="🌋 Stun Immune" color="#ff8800" />);
        if (se.pyroclasmDot > 0) pills.push(<StatusPill key="pyr" label={`🔥 Pyro(${se.pyroclasmDot})`} color="#ff6600" />);
        if (se.playerPoison > 0) pills.push(<StatusPill key="p" label={`🐍 Poison(${se.playerPoison})`} color="#80ff80" />);
        if (se.plagueDot > 0) pills.push(<StatusPill key="pl" label={`☣️ Plague(${se.plagueDot})`} color="#cc44ff" />);
        if (se.stunned) pills.push(<StatusPill key="st" label="💀 Stunned" color="#cc44cc" />);
        if (se.dodgeReady) pills.push(<StatusPill key="d" label="😇 Dodge" color="#e8e0ff" />);
        if (se.flightBonus > 0) pills.push(<StatusPill key="f" label={se.shadowStepActive ? `🌑 Dodge(${se.flightBonus})` : `✈️ Flight(${se.flightBonus})`} color={se.shadowStepActive ? "#60f0a0" : "#e8e0ff"} />);
        if (se.demonPactBonus > 0) { const pactBuff = buffs.player.find(b => b.tag === "demonPact"); pills.push(<StatusPill key="dp" label={`👹 Pact+30%${pactBuff ? `(${pactBuff.turns})` : ""}`} color="#c060f0" />); }
        if (se.frailCurse > 0) pills.push(<StatusPill key="frail" label={`💀 Frail(${se.frailCurse})`} color="#aa44ff" />);
        buffs.player.filter(b => b.amount > 0 && b.tag !== "demonPact").forEach((b, i) => pills.push(<StatusPill key={`pb${i}`} label={`${b.stat === "manaRegen" ? "MP/t" : b.stat === "spd" ? "SPD" : b.stat.toUpperCase()}+${b.amount}(${b.turns})`} color={b.tag === "holyShield" ? "#f0c060" : b.tag === "darkSacrifice" ? "#cc2222" : b.tag === "arcaneBoost" ? "#60c0f0" : "#f0f060"} />));
        buffs.player.filter(b => b.amount < 0).forEach((b, i) => pills.push(<StatusPill key={`nd${i}`} label={`${b.stat.toUpperCase()}${b.amount}(${b.turns === 99 ? "∞" : b.turns})`} color="#ff8888" />));
        return pills.length ? <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginTop: 3 }}>{pills}</div> : null;
    };

    const getEnemyPortraitId = (e) => {
        if (!e) return null;
        if (e.id === "infernal_behemoth" && e.raged) return "infernal_behemoth_raged";
        return e.id;
    };


    if (screen === "challengeIntro") {
        if (!challengeOnVictory) { setScreen("title"); return null; }
        const champ = challengeOnVictory;
        const cls = CLASSES[champ.playerClass];
        return (
            <div style={{ background: "linear-gradient(160deg,#0a0005,#1a0010,#0d000a)", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Georgia", color: "#eee", padding: 20 }}>
                <style>{CSS}</style>
                <MusicControls musicVolume={musicVolume} setMusicVolume={setMusicVolume} muteMusic={muteMusic} setMuteMusic={setMuteMusic} muteSfx={muteSfx} setMuteSfx={setMuteSfx} />
                <div style={{ fontSize: 42, filter: "drop-shadow(0 0 16px #ff006699)", marginBottom: 8 }}>⚔️</div>
                <h2 style={{ color: "#ff4466", fontSize: 18, animation: "glow 2s infinite", marginBottom: 12 }}>You Have Been Challenged!</h2>
                <div style={{ background: "#ffffff08", borderRadius: 14, padding: 16, textAlign: "center", marginBottom: 16, width: "100%", maxWidth: 320 }}>
                    <ClassPortrait className={champ.playerClass} size={90} style={{ margin: "0 auto 10px" }} />
                    <div style={{ color: cls?.color || "#f0c060", fontWeight: "bold", fontSize: 15, marginBottom: 2 }}>{champ.playerTitle}</div>
                    <div style={{ color: "#555", fontSize: 10, marginBottom: 10 }}>Level {champ.level} · {champ.date}</div>

                    {champ.equippedNames && Object.keys(champ.equippedNames).length > 0 && (
                        <div style={{ marginTop: 12, borderTop: "1px solid #ffffff10", paddingTop: 10 }}>
                            {Object.entries(champ.equippedNames).map(([slot, name]) => (
                                <div key={slot} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                                    {champ.equippedIds?.[slot] && <ItemPortrait itemId={champ.equippedIds[slot]} size={28} />}
                                    <div style={{ textAlign: "left" }}>
                                        <div style={{ color: "#eee", fontSize: 11, fontWeight: "bold" }}>{name}</div>
                                        <div style={{ color: "#555", fontSize: 9, textTransform: "capitalize" }}>{slot}{(() => { const it = EQUIPMENT.find(e => e.id === champ.equippedIds?.[slot]) || TRINKETS.find(e => e.id === champ.equippedIds?.[slot]); return it ? <span style={{ color: "#888", marginLeft: 4 }}>· {it.desc}</span> : null; })()}</div>
                                    </div>
                                </div>
                            ))}
                            {champ.relicNames?.length > 0 && champ.relicNames.map((r, i) => (
                                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                                    <div style={{ width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>💎</div>
                                    <div style={{ color: "#ffcc44", fontSize: 11 }}>{r}</div>
                                </div>
                            ))}
                        </div>
                    )}
                    <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 12, padding: "8px 0", borderTop: "1px solid #ffffff10", fontSize: 11, flexWrap: "wrap" }}>
                        <div style={{ textAlign: "center" }}><div style={{ color: "#ff6060", fontSize: 13 }}>❤️</div><div style={{ color: "#eee", fontWeight: "bold" }}>{champ.stats?.hp}</div><div style={{ color: "#555", fontSize: 9 }}>HP</div></div>
                        <div style={{ textAlign: "center" }}><div style={{ color: "#f0a060", fontSize: 13 }}>⚔️</div><div style={{ color: "#eee", fontWeight: "bold" }}>{champ.stats?.atk}</div><div style={{ color: "#555", fontSize: 9 }}>ATK</div></div>
                        <div style={{ textAlign: "center" }}><div style={{ color: "#60a0ff", fontSize: 13 }}>🛡️</div><div style={{ color: "#eee", fontWeight: "bold" }}>{champ.stats?.def}</div><div style={{ color: "#555", fontSize: 9 }}>DEF</div></div>
                        <div style={{ textAlign: "center" }}><div style={{ color: "#60c0f0", fontSize: 13 }}>💨</div><div style={{ color: "#eee", fontWeight: "bold" }}>{champ.stats?.spd}</div><div style={{ color: "#555", fontSize: 9 }}>SPD</div></div>
                        <div style={{ textAlign: "center" }}><div style={{ color: "#f0f060", fontSize: 13 }}>🎯</div><div style={{ color: "#eee", fontWeight: "bold" }}>{champ.stats?.crit}%</div><div style={{ color: "#555", fontSize: 9 }}>CRIT</div></div>
                        <div style={{ textAlign: "center" }}><div style={{ color: "#60f0a0", fontSize: 13 }}>✨</div><div style={{ color: "#eee", fontWeight: "bold" }}>{champ.stats?.manaRegen}/t</div><div style={{ color: "#555", fontSize: 9 }}>MP/t</div></div>
                    </div>
                </div>
                <p style={{ color: "#888", fontSize: 11, textAlign: "center", marginBottom: 6, maxWidth: 300, lineHeight: 1.6 }}>
                    To accept this challenge, you must first <strong style={{ color: "#f0c060" }}>beat the game</strong>.<br />
                    Conquer all 24 battles across 8 zones — then you'll face this champion on the victory screen!
                </p>
                <p style={{ color: "#555", fontSize: 10, textAlign: "center", marginBottom: 16, maxWidth: 300 }}>
                    Your score will be recorded if you win.
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                    <button onClick={() => setScreen("title")} style={{ padding: "10px 24px", background: "linear-gradient(90deg,#880000,#cc2222)", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, cursor: "pointer", fontFamily: "Georgia", fontWeight: "bold", boxShadow: "0 0 16px #ff000044" }}>
                        ⚔️ Accept Challenge
                    </button>
                    <button onClick={() => { setChallengeOnVictory(null); setScreen("title"); }} style={{ padding: "8px 16px", background: "#ffffff10", color: "#888", border: "1px solid #333", borderRadius: 8, fontSize: 11, cursor: "pointer", fontFamily: "Georgia" }}>
                        Decline
                    </button>
                </div>
            </div>
        );
    }

    if (screen === "title") return (<>
            <MusicControls musicVolume={musicVolume} setMusicVolume={setMusicVolume} muteMusic={muteMusic} setMuteMusic={setMuteMusic} muteSfx={muteSfx} setMuteSfx={setMuteSfx} />
        <div style={{ background: "linear-gradient(160deg,#050510,#0d0d1a,#05050e)", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Georgia", color: "#eee", padding: 16, position: "relative", overflow: "hidden" }}>
            <style>{CSS}</style>
            <Particles />
            <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ fontSize: 48, animation: "pulse 2s infinite", filter: "drop-shadow(0 0 14px #f0c06099)" }}>⚔️</div>
                <h1 style={{ fontSize: 26, margin: "6px 0 2px", animation: "glow 2.5s infinite", background: "linear-gradient(90deg,#f0c060,#fff8e0,#f0c060)", backgroundSize: "200% auto", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: 2 }}>Realm of Shadows</h1>
                <p style={{ color: "#555", marginBottom: 10, fontSize: 10, letterSpacing: 2 }}>8 ZONES · 24 BATTLES · 7 CLASSES</p>
                <button onClick={() => setScreen("hall")} style={{ marginBottom: 16, padding: "6px 20px", background: "#ffffff08", color: "#f0c060", border: "1px solid #f0c06044", borderRadius: 8, fontSize: 11, cursor: "pointer", fontFamily: "Georgia", letterSpacing: 1 }}>🏛️ Hall of Champions</button>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
                    {Object.entries(CLASSES).map(([cls, data]) => (
                        <div key={cls} onClick={() => selectClass(cls)}
                            style={{ background: "linear-gradient(140deg,#0d0d1a,#15152a)", border: `2px solid ${data.color}33`, borderRadius: 14, padding: "12px 10px", width: 128, cursor: "pointer", textAlign: "center", transition: "all 0.2s", boxShadow: `0 4px 14px ${data.color}18` }}
                            onMouseOver={e => { e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.border = `2px solid ${data.color}`; e.currentTarget.style.boxShadow = `0 10px 26px ${data.color}44`; }}
                            onMouseOut={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.border = `2px solid ${data.color}33`; e.currentTarget.style.boxShadow = `0 4px 14px ${data.color}18`; }}>
                            <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
                                <ClassPortrait className={cls} size={80} />
                            </div>
                            <div style={{ color: data.color, fontWeight: "bold", fontSize: 11, marginBottom: 2 }}>{cls}</div>
                            <div style={{ color: "#777", fontSize: 9, marginBottom: 4, lineHeight: 1.4 }}>{data.desc}</div>
                            <div style={{ fontSize: 9, color: "#555", borderTop: `1px solid ${data.color}22`, paddingTop: 3 }}>
                                HP {data.stats.maxHp} · DEF {data.stats.def} · ATK {data.stats.atk}<br />
                                Crit {data.stats.crit}% · MP {data.stats.maxMp} · SPD {data.stats.spd} · Reg {data.stats.manaRegen}/t
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </>);

    if (screen === "naming") {
        const cd = CLASSES[pendingCls]; return (<><MusicControls musicVolume={musicVolume} setMusicVolume={setMusicVolume} muteMusic={muteMusic} setMuteMusic={setMuteMusic} muteSfx={muteSfx} setMuteSfx={setMuteSfx} />
            <div style={{ background: "linear-gradient(160deg,#050510,#0d0d1a)", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Georgia", color: "#eee", padding: 20 }}>
                <style>{CSS}</style>
                <div style={{ textAlign: "center", animation: "fadeIn 0.4s ease-out" }}>
                    <ClassPortrait className={pendingCls} size={120} style={{ margin: "0 auto 12px" }} />
                    <h2 style={{ color: cd.color, marginBottom: 3, fontSize: 16, textShadow: `0 0 14px ${cd.color}` }}>{pendingCls}</h2>
                    <p style={{ color: "#888", marginBottom: 12, fontSize: 11 }}>Name your hero:</p>
                    <input value={charName} onChange={e => setCharName(e.target.value.slice(0, 20))} placeholder="Enter name..." maxLength={20}
                        style={{ background: "#0d0d1a", border: `1px solid ${cd.color}88`, borderRadius: 8, padding: "8px 14px", color: "#eee", fontFamily: "Georgia", fontSize: 13, width: 200, outline: "none", marginBottom: 4, textAlign: "center", boxShadow: `0 0 8px ${cd.color}44` }}
                        onKeyDown={e => e.key === "Enter" && confirmName()} />
                    <div style={{ fontSize: 9, color: charName.length >= 20 ? "#ff6060" : "#444", marginBottom: 8, textAlign: "center" }}>{charName.length}/20</div>
                    <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 10 }}>
                        <Btn onClick={randomName} border="#888" bg="#1a1a2e">🎲 Random</Btn>
                        <Btn onClick={confirmName} border={cd.color} bg="#1a1a2e" color={cd.color}>▶ Begin</Btn>
                    </div>
                    {charName && <p style={{ color: "#666", fontSize: 11, fontStyle: "italic" }}>"{charName}, the {pendingCls}"</p>}
                    <div style={{ marginTop: 14 }}><Btn onClick={() => setScreen("title")} border="#444" bg="#0d0d1a">← Back</Btn></div>
                </div>
            </div>
        </>);
    }

    if (screen === "gameover") return (<><MusicControls musicVolume={musicVolume} setMusicVolume={setMusicVolume} muteMusic={muteMusic} setMuteMusic={setMuteMusic} muteSfx={muteSfx} setMuteSfx={setMuteSfx} />
        <div style={{ background: "linear-gradient(160deg,#0d0000,#1a0000)", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Georgia", color: "#eee", padding: 20 }}>
            <style>{CSS}</style>
            <div style={{ textAlign: "center", animation: "fadeIn 0.5s" }}>
                <div style={{ fontSize: 52, filter: "drop-shadow(0 0 14px #ff000099)" }}>💀</div>
                <h2 style={{ color: "#ff4444", fontSize: 20, textShadow: "0 0 20px #ff0000", marginBottom: 4 }}>You have fallen...</h2>
                <p style={{ color: "#cc8888" }}>{playerTitle}</p>
                <p style={{ color: "#555", fontSize: 10, marginBottom: 12 }}>{zoneData.name} · Level {level} · {encounters}/24 battles</p>
                {playerClass && <ClassPortrait className={playerClass} size={80} style={{ margin: "0 auto 12px", filter: "grayscale(80%) brightness(0.4)" }} />}
                {hasRevive && (
                    <div style={{ margin: "10px 0", background: "#1a0d2e", border: "1px solid #c060f0", borderRadius: 10, padding: "10px 14px" }}>
                        <p style={{ color: "#c060f0", fontSize: 11, marginBottom: 6 }}>💎 You have a Revive Gem!</p>
                        <Btn onClick={useRevive} border="#c060f0" bg="#1a0d2e" color="#c060f0">💎 Revive (+100 HP, +30 MP)</Btn>
                    </div>
                )}
                <button onClick={reset} style={{ marginTop: 14, padding: "8px 20px", background: "linear-gradient(90deg,#cc2222,#ff4444)", color: "#fff", border: "none", borderRadius: 8, fontSize: 12, cursor: "pointer", fontFamily: "Georgia", boxShadow: "0 0 12px #ff000066" }}>New Game</button>
                <div style={{ background: "#00000050", borderRadius: 8, padding: 8, maxHeight: 130, overflowY: "auto", marginTop: 12, fontSize: 10, textAlign: "left" }}>
                    {(finalLog.length ? finalLog : log).slice(-20).map((l, i) => <div key={i} style={{ color: l.color, marginBottom: 2 }}>› {l.msg}</div>)}
                </div>
            </div>
        </div>
    </>);

    if (screen === "duelVictory") {
        if (!duelVictory) { setScreen("title"); return null; }
        return (<><MusicControls musicVolume={musicVolume} setMusicVolume={setMusicVolume} muteMusic={muteMusic} setMuteMusic={setMuteMusic} muteSfx={muteSfx} setMuteSfx={setMuteSfx} />
            <DuelVictoryScreen
                playerTitle={playerTitle} playerClass={playerClass} duelVictory={duelVictory}
                player={player} equipped={equipped} relics={relics} level={level} gold={gold} encounters={encounters}
                effStats={effStats} getRelicBonus={getRelicBonus} reset={reset}
            />
        </>);
    }
    if (screen === "victory") return <><MusicControls musicVolume={musicVolume} setMusicVolume={setMusicVolume} muteMusic={muteMusic} setMuteMusic={setMuteMusic} muteSfx={muteSfx} setMuteSfx={setMuteSfx} /><VictoryScreen player={player} playerTitle={playerTitle} playerClass={playerClass} level={level} gold={gold} encounters={encounters} equipped={equipped} relics={relics} effStats={effStats} getRelicBonus={getRelicBonus} reset={reset} challengeOnVictory={challengeOnVictory} /></>;

    if (screen === "hall") return <><MusicControls musicVolume={musicVolume} setMusicVolume={setMusicVolume} muteMusic={muteMusic} setMuteMusic={setMuteMusic} muteSfx={muteSfx} setMuteSfx={setMuteSfx} /><HallScreen reset={reset} /></>;

    if (lvlUp) return (
        <div style={{ background: "linear-gradient(160deg,#0a0a00,#1a1800)", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Georgia", color: "#eee", padding: 20 }}>
            <style>{CSS}</style>
            <MusicControls musicVolume={musicVolume} setMusicVolume={setMusicVolume} muteMusic={muteMusic} setMuteMusic={setMuteMusic} muteSfx={muteSfx} setMuteSfx={setMuteSfx} />
            <div style={{ fontSize: 40, filter: "drop-shadow(0 0 14px #f0f06099)" }}>🌟</div>
            <h2 style={{ color: "#f0f060", marginBottom: 3, textShadow: "0 0 16px #f0f060" }}>Level Up!</h2>
            <p style={{ color: "#888", marginBottom: 14, fontSize: 11 }}>{playerTitle} — Level {level + 1}. Choose a bonus:</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", animation: "fadeIn 0.4s" }}>
                {UPGRADES.map(upg => (
                    <div key={upg.id} onClick={() => pickUpgrade(upg)}
                        style={{ background: "linear-gradient(140deg,#1a1800,#252200)", border: "2px solid #f0f06055", borderRadius: 14, padding: "12px 10px", width: 108, cursor: "pointer", textAlign: "center", transition: "all 0.2s", boxShadow: "0 4px 12px #f0f06018" }}
                        onMouseOver={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.border = "2px solid #f0f060"; e.currentTarget.style.boxShadow = "0 8px 20px #f0f06044"; }}
                        onMouseOut={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.border = "2px solid #f0f06055"; e.currentTarget.style.boxShadow = "0 4px 12px #f0f06018"; }}>
                        <div style={{ fontSize: 18 }}>{upg.label.split(" ")[0]}</div>
                        <div style={{ color: "#f0f060", fontWeight: "bold", fontSize: 10, margin: "4px 0 2px" }}>{upg.label.split(" ").slice(1).join(" ")}</div>
                        <div style={{ color: "#888", fontSize: 9 }}>{upg.desc}</div>
                    </div>
                ))}
            </div>
        </div>
    );

    // ── 4th Ability Pick Screen ───────────────────────────────────────────────
    if (pickingFourth) {
        const choices = FOURTH_ABILITIES[playerClass] || [];
        const cls = CLASSES[playerClass];
        return (<><MusicControls musicVolume={musicVolume} setMusicVolume={setMusicVolume} muteMusic={muteMusic} setMuteMusic={setMuteMusic} muteSfx={muteSfx} setMuteSfx={setMuteSfx} />
            <div style={{ background: "linear-gradient(160deg,#080015,#100020,#080015)", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Georgia", color: "#eee", padding: 20 }}>
                <style>{CSS}</style>
                <div style={{ fontSize: 40, filter: "drop-shadow(0 0 16px #cc66ff99)", marginBottom: 8 }}>✨</div>
                <h2 style={{ color: "#cc66ff", fontSize: 18, animation: "glow 2s infinite", marginBottom: 4 }}>Mastery Unlocked!</h2>
                <p style={{ color: "#888", fontSize: 11, marginBottom: 16, textAlign: "center" }}>You have survived Zone 4. Choose your 4th ability:</p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
                    {choices.map((ab, i) => (
                        <div key={i} onClick={() => { setExtraAbility(ab); setFourthAbilityUnlocked(true); setPickingFourth(false); addLog(`✨ Mastery: ${ab.name} unlocked!`, "#cc66ff"); playSfx('levelup'); }}
                            style={{ background: "linear-gradient(140deg,#100020,#1a0030)", border: `2px solid ${cls?.color || "#cc66ff"}55`, borderRadius: 14, padding: "16px 14px", width: 140, cursor: "pointer", textAlign: "center", transition: "all 0.2s" }}
                            onMouseOver={e => { e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.border = `2px solid ${cls?.color || "#cc66ff"}`; }}
                            onMouseOut={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.border = `2px solid ${cls?.color || "#cc66ff"}55`; }}>
                            <div style={{ fontSize: 22, marginBottom: 6 }}>✨</div>
                            <div style={{ color: cls?.color || "#cc66ff", fontWeight: "bold", fontSize: 12, marginBottom: 4 }}>{ab.name}</div>
                            <div style={{ color: "#888", fontSize: 9, marginBottom: 4, lineHeight: 1.5 }}>{ab.desc}</div>
                            <div style={{ color: "#555", fontSize: 8 }}>{ab.scale}</div>
                            <div style={{ color: "#f0c060", fontSize: 8, marginTop: 4 }}>{ab.cost === 0 ? "HP Cost" : `${ab.cost} MP`}</div>
                        </div>
                    ))}
                </div>
            </div>
        </>);
    }

        // ── EXPLORE / COMBAT ───────────────────────────────────────────────────────
    return (
        <div style={{ background: zoneData.bg, minHeight: "100vh", fontFamily: "Georgia", color: "#eee", padding: "10px 10px 20px", paddingTop: 0, transition: "background 1.2s", position: "relative", overflowX: "hidden" }}>
            <style>{CSS}</style>
            <MusicControls musicVolume={musicVolume} setMusicVolume={setMusicVolume} muteMusic={muteMusic} setMuteMusic={setMuteMusic} muteSfx={muteSfx} setMuteSfx={setMuteSfx} />
            {lootQueue.length > 0 && (() => {
                const loot = lootQueue[0];
                const typeColors = { gold: "#f0c060", equip: "#c060f0", bag: "#60a0ff", relic: "#ffcc44", consumable: "#60f0a0" };
                const typeLabels = { gold: "Gold!", equip: "Equipped!", bag: "Saved to Bag", relic: "Relic Found!", consumable: "Item Found!" };
                const color = typeColors[loot.type] || "#c060f0";
                const dismissLoot = () => {
                    const remaining = lootQueue.length - 1;
                    setLootQueue(q => q.slice(1));
                    if (remaining === 0) {
                        // Fire deferred screen transition — but keep the corpse visible until Explore
                        if (pendingVictory === "levelup") { setLvlUp(true); setPendingVictory(null); }
                        else if (pendingVictory === "victory") { setScreen("victory"); setPendingVictory(null); }
                        else if (pendingVictory === "fourthAbility") { setPickingFourth(true); setPendingVictory(null); }
                        else { setPendingVictory(null); }
                    }
                };
                return (
                    <div style={{ position: "fixed", inset: 0, background: "#00000088", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}
                        onClick={dismissLoot}>
                        <div style={{ background: "linear-gradient(160deg,#0d0d1a,#1a1020)", border: `2px solid ${color}66`, borderRadius: 16, padding: "24px 28px", textAlign: "center", maxWidth: 260, width: "90%", boxShadow: `0 0 40px ${color}44`, animation: "fadeIn 0.2s" }}
                            onClick={e => e.stopPropagation()}>
                            <div style={{ fontSize: 10, color: color, letterSpacing: 2, marginBottom: 8, fontWeight: "bold" }}>{typeLabels[loot.type] || "LOOT!"}</div>
                            <div style={{ fontSize: 52, marginBottom: 8, filter: `drop-shadow(0 0 12px ${color}88)` }}>{loot.icon}</div>
                            <div style={{ color: "#eee", fontWeight: "bold", fontSize: 15, marginBottom: 4 }}>{loot.msg}</div>
                            {loot.desc && <div style={{ color: "#666", fontSize: 10, marginBottom: 16 }}>{loot.desc}</div>}
                            <button onClick={dismissLoot}
                                style={{ padding: "8px 28px", background: `linear-gradient(90deg,${color}44,${color}88)`, color: "#fff", border: `1px solid ${color}`, borderRadius: 8, fontSize: 12, cursor: "pointer", fontFamily: "Georgia", fontWeight: "bold" }}>
                                ✓ Continue{lootQueue.length > 1 ? ` (${lootQueue.length - 1} more)` : ""}
                            </button>
                        </div>
                    </div>
                );
            })()}

            {/* Fixed header — stays at top while page scrolls */}
            <div ref={headerRef} style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, background: zoneData.bg, padding: "8px 10px 4px", borderBottom: "1px solid #ffffff08", boxShadow: "0 2px 12px #00000088" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4, background: "#00000070", borderRadius: 10, padding: "5px 10px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        {playerClass && (
                            <div style={{ cursor: "default" }}>
                                <ClassPortrait className={playerClass} size={32} />
                            </div>
                        )}
                        <div>
                            <div style={{ color: classData?.color, fontWeight: "bold", fontSize: 11, textShadow: `0 0 6px ${classData?.color}88` }}>{playerTitle}</div>
                            <div style={{ color: "#555", fontSize: 9 }}>{zoneData.name}</div>
                        </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, fontSize: 10, alignItems: "center" }}>
                        <span style={{ color: "#f0c060", fontWeight: "bold" }}>💰{gold}</span>
                        <span style={{ color: "#a0c0ff" }}>Lv.{level}</span>
                        <span style={{ color: "#555" }}>⚔️{encounters}/24</span>
                    </div>
                </div>
                {/* XP bar */}
                {player && <div style={{ marginBottom: 3 }}>
                    <div style={{ background: "#111", borderRadius: 3, height: 3, boxShadow: "inset 0 1px 2px #000" }}>
                        <div style={{ width: `${Math.min(100, (xp / (level * 130)) * 100)}%`, height: "100%", background: "linear-gradient(90deg,#8080ff,#60f0ff)", borderRadius: 3, transition: "width 0.5s", boxShadow: "0 0 4px #60f0ff88" }} />
                    </div>
                    <div style={{ textAlign: "right", fontSize: 8, color: "#444", marginTop: 1 }}>{xp}/{level * 130} XP</div>
                </div>}
                {/* Player HP/MP bars + stats */}
                {player && ep && (
                    <div style={{ background: "#00000040", border: `1px solid ${classData?.color}22`, borderRadius: 10, padding: "6px 10px", animation: hitFlash === "player" ? "flashRed 0.3s" : undefined, position: "relative" }}>
                        <CombatAnimOverlay anim={combatAnim?.target === "player" ? combatAnim : null} />
                        <AnimatedBar val={player.hp} max={player.maxHp} color={player.hp / player.maxHp > 0.5 ? "#3de060" : player.hp / player.maxHp > 0.25 ? "#f0c060" : "#ff4444"} label="❤️ HP" />
                        <AnimatedBar val={player.mp} max={player.maxMp} color="#5080ff" label="💙 MP" floats={[]} />
                        <div style={{ fontSize: 10, color: "#666", marginTop: 2, display: "flex", gap: 5, flexWrap: "wrap" }}>
                            <span>⚔️<b style={{ color: "#f0a060" }}>{ep.atk + rb.atk}</b></span>
                            <span>🛡️<b style={{ color: "#60a0ff" }}>{ep.def + rb.def}</b></span>
                            <span>🎯<b style={{ color: "#f0f060" }}>{(ep.crit || 2) + rb.crit}%</b></span>
                            <span>💨<b style={{ color: "#80e0ff" }}>{ep.spd + rb.spd}</b></span>
                            <span>✨<b style={{ color: "#a0a0ff" }}>{ep.manaRegen + rb.manaRegen}/t</b></span>
                            {hasP(equipped, "lifesteal") && <span style={{ color: "#ff6090" }}>🩸LS5</span>}
                            {hasP(equipped, "lifesteal2") && <span style={{ color: "#cc2222" }}>🩸LS8</span>}
                            {hasP(equipped, "reflect") && <span style={{ color: "#f0f060" }}>👑Ref</span>}
                            {hasP(equipped, "flatDR") && <span style={{ color: "#60a0ff" }}>🛡-2DR</span>}
                            {hasP(equipped, "magicDR") && <span style={{ color: "#88ccff" }}>✨-4 magic DR</span>}
                            {hasP(equipped, "abilityBonus") && <span style={{ color: "#ffa060" }}>🌟+Abil</span>}
                            {hasP(equipped, "holyAura") && <span style={{ color: "#ffe0a0" }}>✨+2/t</span>}
                            {hasP(equipped, "cursedPlate") && <span style={{ color: "#cc2222" }}>💀-3/t</span>}
                        </div>
                        <StatusPills />
                    </div>
                )}
            </div>
            {/* Spacer — sized to exactly the fixed header so content starts below it */}
            <div style={{ height: headerHeight + 4 }} />

            {/* Defeated enemy — grayed out while loot popups are shown */}
            {defeatedEnemy && !combat && (
                <div style={{ background: "#00000050", border: "1px solid #44444433", borderRadius: 12, padding: "8px 10px", marginBottom: 5, filter: "grayscale(100%) brightness(0.45)", opacity: 0.7, transition: "opacity 0.4s" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <EnemyPortrait enemyId={getEnemyPortraitId(defeatedEnemy)} size={72} />
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 11, color: "#888", fontWeight: "bold", marginBottom: 2 }}>☠️ {defeatedEnemy.name} — Defeated</div>
                            <AnimatedBar val={0} max={defeatedEnemy.maxHp} color="#444" label="💔 HP" floats={[]} />
                        </div>
                    </div>
                </div>
            )}

            {/* Enemy card */}
            {combat && enemy && (
                <div style={{ background: "#00000050", border: `1px solid ${zone === 3 ? "#ff440044" : "#ff404033"}`, borderRadius: 12, padding: "8px 10px", marginBottom: 5, animation: hitFlash === "enemy" ? "flashRed 0.3s" : undefined, position: "relative" }}>
                    <CombatAnimOverlay anim={combatAnim?.target === "enemy" ? combatAnim : null} />
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <EnemyPortrait enemyId={getEnemyPortraitId(enemy)} size={72} />
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 11, color: zone === 3 ? "#ff8844" : enemy.elite ? "#ffaa00" : "#ff8080", fontWeight: "bold", marginBottom: 2 }}>{enemy.name}</div>
                            <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                                {enemy.boss && <StatusPill label="👑BOSS" color="#ff2266" />}
                                {enemy.unique && <StatusPill label="💠UNIQUE" color="#c060f0" />}
                                {enemy.elite && <StatusPill label="⚡ELITE" color="#ffaa00" />}
                                {enemy.affix && <StatusPill label={AFFIX_LABELS[enemy.affix]} color="#ff9944" />}
                                {enemy.affix2 && <StatusPill label={AFFIX_LABELS[enemy.affix2]} color="#cc3333" />}
                                {enemy.minorSuffix && <StatusPill label={MINOR_SUFFIXES[enemy.minorSuffix].label} color={MINOR_SUFFIXES[enemy.minorSuffix].color} />}
                                {enemy.raged && <StatusPill label="😤RAGED" color="#ff4400" />}
                                {enemy.deathMarked && <StatusPill label="💀DMARK" color="#880000" />}
                                {se.enemyBlind > 0 && <StatusPill label={`🌑Blind(${se.enemyBlind})`} color="#ff88ff" />}
                                {se.enemyDot > 0 && <StatusPill label={`💀DoT(${se.enemyDot})`} color="#a0ffa0" />}
                                {buffs.enemy.filter(b => b.amount < 0).map((b, i) => {
                                    const rounds = Math.ceil(b.turns / 2);
                                    const icon = b.tag === "smokeBomb" ? "💨" : "⬇️";
                                    return <StatusPill key={`ed${i}`} label={`${icon}${b.stat.toUpperCase()}${b.amount}(${rounds})`} color="#60f0a0" />;
                                })}
                                {buffs.enemy.filter(b => b.amount > 0).map((b, i) => {
                                    const rounds = Math.ceil(b.turns / 2);
                                    const icon = b.tag === "enemyBrace" ? "🛡️" : b.stat === "atk" ? "⚔️" : "⬆️";
                                    return <StatusPill key={`ep${i}`} label={`${icon}${b.stat.toUpperCase()}+${b.amount}(${rounds})`} color="#f0a060" />;
                                })}
                            </div>
                            <div style={{ fontSize: 9, color: "#555", marginTop: 2 }}>ATK {enemy.atk} · DEF {enemy.def}</div>
                        </div>
                    </div>
                    <AnimatedBar val={enemy.hp} max={enemy.maxHp} color={zone === 3 ? "#cc3300" : enemy.elite ? "#ff8800" : "#e05050"} label="💔 Enemy HP" />
                    {enemy.style === "duel" && enemy.maxMp > 0 && (
                        <AnimatedBar val={enemy.mp || 0} max={enemy.maxMp} color="#4080ff" label="💙 MP" />
                    )}
                </div>
            )}

            {/* Log */}
            <div ref={logRef} style={{ background: "#00000060", borderRadius: 8, padding: "5px 8px", height: 76, overflowY: "auto", marginBottom: 5, fontSize: 10, border: "1px solid #ffffff08" }}>
                {log.map((l, i) => <div key={i} style={{ color: l.color, marginBottom: 2, lineHeight: 1.3 }}>› {l.msg}</div>)}
            </div>

            {/* Combat actions */}
            {combat && turn === "player" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {equipped.trinket && !trinketUsed && (
                        <Btn onClick={useTrinket} border="#ff88ff" bg="#1a0d2e" color="#ff88ff">
                            {equipped.trinket.icon} {equipped.trinket.activeName} — {equipped.trinket.activeDesc} <span style={{ opacity: 0.5, fontSize: 9 }}>(Free)</span>
                        </Btn>
                    )}
                    {equipped.trinket && trinketUsed && <div style={{ fontSize: 9, color: "#333", marginBottom: 1 }}>{equipped.trinket.icon} {equipped.trinket.activeName} — used</div>}
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        <Btn onClick={() => playerAction("attack")} border="#60f060" bg="#0d2e0d" color="#60f060">⚔️ Attack</Btn>
                        <Btn onClick={() => playerAction("flee")} border="#f0a060" bg="#2e1a0d" color="#f0a060">🏃 Flee</Btn>
                    </div>
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {[...( classData?.abilities || []), ...(extraAbility ? [extraAbility] : [])].map((ab, i) => {
                            const isDarkSac = ab.type === "darkSacrifice";
                            const hpCost = isDarkSac && player ? Math.floor(player.hp * 0.2) : 0;
                            const cantAfford = isDarkSac ? (player && player.hp - hpCost <= 0) : (player && player.mp < ab.cost);
                            return (
                                <Btn key={i} onClick={() => playerAction("ability", ab)} disabled={cantAfford} border={classData.color} bg="#1a1a2e" color={classData.color}>
                                    <span style={{ lineHeight: 1.3 }}>
                                        {isDarkSac ? `☠️ ${ab.name} (-${hpCost}HP)` : `✨ ${ab.name}`}
                                        {!isDarkSac && <span style={{ opacity: 0.5, fontSize: 9 }}> ({ab.cost}MP)</span>}
                                        {ab.scale && <><br /><span style={{ opacity: 0.4, fontSize: 8 }}>{ab.scale}</span></>}
                                    </span>
                                </Btn>
                            );
                        })}
                    </div>
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {inventory.filter(it => it.effect !== "revive" && !it.isGear).map(item => (
                            <button key={item.id} onClick={() => playerAction("item", inventory.indexOf(item))}
                                style={{ background: "#0d1a2e", border: "1px solid #60c0f044", color: "#60c0f0", borderRadius: 8, padding: "4px 7px", cursor: "pointer", fontFamily: "Georgia", fontSize: 10, display: "flex", alignItems: "center", gap: 4, transition: "all 0.15s" }}
                                onMouseEnter={e => e.currentTarget.style.boxShadow = "0 0 8px #60c0f066"}
                                onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}>
                                <ItemPortrait itemId={item.id} size={22} />
                                <span style={{ lineHeight: 1.3 }}>{item.name}×{item.qty}{item.desc && <><br /><span style={{ fontSize: 8, color: "#60c0f055" }}>{item.desc}</span></>}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
            {combat && turn === "enemy" && (
                <div style={{ textAlign: "center", color: "#ff8080", padding: 8, fontSize: 11, background: "#ff000010", borderRadius: 8, animation: "blink 0.8s infinite" }}>
                    ⌛ Enemy acting...
                </div>
            )}

            {/* Explore / Shop / Equip / Sell */}
            {!combat && !lvlUp && (
                <div>
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 5 }}>
                        <Btn onClick={startCombat} border="#f0c060" bg="#2e2000" color="#f0c060">⚔️ Explore</Btn>
                        <Btn onClick={() => { setShowShop(s => { if (!s || shopTab === "sell") { setShopTab("consumables"); return true; } return false; }); setShowEquip(false); playSfx('tab'); }} border="#60c0f0" bg="#0d1a2e" color="#60c0f0">🏪 Shop</Btn>
                        <Btn onClick={() => { setShowEquip(s => !s); setShowShop(false); playSfx('tab'); }} border="#c060f0" bg="#1a0d2e" color="#c060f0">🎽 Equipment</Btn>
                        <Btn onClick={() => { setShowShop(s => { const next = !s || shopTab !== "sell"; if (next) setShopTab("sell"); return next; }); setShowEquip(false); playSfx('tab'); }} border="#f0a060" bg="#2e1a0d" color="#f0a060">💰 Sell</Btn>
                    </div>

                    {inventory.filter(it => it.effect !== "revive" && !it.isGear).length > 0 && (
                        <div style={{ marginBottom: 5 }}>
                            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                                {inventory.filter(it => it.effect !== "revive" && !it.isGear).map(item => {
                                    const disabled = showShop;
                                    return (
                                        <div key={item.id}>
                                            <button onClick={() => !disabled && useItemOutside(inventory.indexOf(item))}
                                                style={{ background: disabled ? "#0d0d0d" : "#0d1a2e", border: `1px solid ${disabled ? "#33333344" : "#60c0f033"}`, color: disabled ? "#444" : "#60c0f0", borderRadius: 8, padding: "4px 7px", cursor: disabled ? "not-allowed" : "pointer", fontFamily: "Georgia", fontSize: 10, display: "flex", alignItems: "center", gap: 4, opacity: disabled ? 0.5 : 1 }}>
                                                <ItemPortrait itemId={item.id} size={20} />
                                                <span style={{ lineHeight: 1.4 }}>
                                                    Use {item.name}×{item.qty}
                                                    {item.desc && <><br /><span style={{ fontSize: 8, color: disabled ? "#333" : "#60c0f055" }}>{item.desc}</span></>}
                                                </span>
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Shop */}
                    {showShop && (
                        <div style={{ background: "#00000055", border: "1px solid #60c0f022", borderRadius: 12, padding: 10, marginBottom: 5 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                                <span style={{ color: "#f0c060", fontWeight: "bold", fontSize: 11 }}>🏪 Merchant · 💰{gold}g</span>
                                {shopMsg && <span style={{ color: "#60f0a0", fontSize: 10 }}>{shopMsg}</span>}
                            </div>
                            {inventory.filter(it => it.effect !== "revive" && !it.isGear).length > 0 && (
                                <div style={{ background: "#1a0000", border: "1px solid #ff444444", borderRadius: 6, padding: "4px 8px", marginBottom: 8 }}>
                                    <span style={{ color: "#ff4444", fontSize: 9, fontWeight: "bold" }}>⚠️ Cannot use potions while shopping</span>
                                </div>
                            )}


                            {shopTab !== "sell" && <div style={{ marginBottom: 8 }}>
                                <div style={{ color: "#555", fontSize: 9, fontWeight: "bold", letterSpacing: 1, marginBottom: 4, borderBottom: "1px solid #ffffff08", paddingBottom: 2 }}>🧪 Consumables</div>
                                <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                                    {CONSUMABLES.map(item => {
                                        const zoneLocked = (item.minZone || 0) > zone;
                                        const ro = (item.id === "revive" && hasRevive) || zoneLocked;
                                        const owned = inventory.find(i => i.id === item.id && !i.isGear)?.qty || 0;
                                        return (
                                            <button key={item.id} onClick={() => buyConsumable(item)} disabled={gold < item.cost || ro}
                                                style={{ background: "#1a1a1a", border: "1px solid #555", color: gold < item.cost || ro ? "#444" : "#ddd", borderRadius: 8, padding: "6px 8px", cursor: gold < item.cost || ro ? "not-allowed" : "pointer", fontFamily: "Georgia", fontSize: 10, display: "flex", alignItems: "center", gap: 5, opacity: gold < item.cost || ro ? 0.5 : 1 }}>
                                                <ItemPortrait itemId={item.id} size={26} />
                                                <span style={{ lineHeight: 1.4 }}>
                                                    {item.name}
                                                    {owned > 0 && <span style={{ color: "#f0c06099", fontSize: 8 }}> ×{owned}</span>}
                                                    <br /><span style={{ fontSize: 9, color: "#aaa" }}>{item.desc}</span>
                                                    <br /><span style={{ fontSize: 8, color: "#f0c060" }}>{zoneLocked ? `🔒 Zone ${item.minZone}` : `${item.cost}g${item.id === "revive" && hasRevive ? " (owned)" : ""}`}</span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>}

                            {shopTab !== "sell" && (
                                <div>
                                    {[["head","🪖 Helmets"],["weapon","⚔️ Weapons"],["body","🥋 Body Armor"],["ring","💍 Rings"],["ring2","💍 Ring Slot II"],["boots","👟 Boots"]].map(([slot, label]) => (
                                        <div key={slot} style={{ marginBottom: 8 }}>
                                            <div style={{ color: "#555", fontSize: 9, fontWeight: "bold", letterSpacing: 1, marginBottom: 4, borderBottom: "1px solid #ffffff08", paddingBottom: 2 }}>{label}</div>
                                            <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                                                {EQUIPMENT.filter(e => e.slot === slot && !e.dropOnly).map(item => {
                                                    const owned = equipped[item.slot]?.id === item.id;
                                                    return (
                                                        <button key={item.id} onClick={() => buyEquipment(item)} disabled={gold < item.cost || owned}
                                                            style={{ background: owned ? "#0d2e0d" : "#1a1a1a", border: `1px solid ${owned ? "#60f060" : "#555"}`, color: gold < item.cost || owned ? "#555" : "#ddd", borderRadius: 8, padding: "6px 8px", cursor: gold < item.cost || owned ? "not-allowed" : "pointer", fontFamily: "Georgia", fontSize: 10, display: "flex", alignItems: "center", gap: 5, opacity: gold < item.cost ? 0.5 : 1 }}>
                                                            <ItemPortrait itemId={item.id} size={26} />
                                                            <span style={{ lineHeight: 1.3 }}>
                                                                {item.name}<br />
                                                                <span style={{ fontSize: 10, color: "#aaa" }}>{item.desc}</span><br />
                                                                <span style={{ fontSize: 8, color: (item.minZone||0) > zone ? "#cc4444" : "#f0c060" }}>{(item.minZone||0) > zone ? `🔒 Zone ${item.minZone}` : `${item.cost}g${owned ? " ✓" : ""}`}</span>
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {shopTab === "sell" && (
                                <div>
                                    <div style={{ color: "#555", fontSize: 9, marginBottom: 6 }}>Sell items from your bag (unequip first to sell gear):</div>
                                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                                        {inventory.map((item, idx) => (
                                            <button key={idx} onClick={() => sellItem(item, idx)}
                                                style={{ background: "#1a1a1a", border: "1px solid #555", color: "#ddd", borderRadius: 8, padding: "6px 8px", cursor: "pointer", fontFamily: "Georgia", fontSize: 10, display: "flex", alignItems: "center", gap: 5 }}>
                                                <ItemPortrait itemId={item.id} size={22} />
                                                <span style={{ lineHeight: 1.3 }}>{item.name}×{item.qty}<br /><span style={{ fontSize: 8, color: "#f0c060" }}>{item.sellPrice || Math.floor(item.cost / 2)}g</span></span>
                                            </button>
                                        ))}
                                        {relics.map((r, i) => (
                                            <button key={i} onClick={() => sellRelic(i)}
                                                style={{ background: "#1a1a1a", border: "1px solid #ffcc4444", color: "#ddd", borderRadius: 8, padding: "6px 8px", cursor: "pointer", fontFamily: "Georgia", fontSize: 10, display: "flex", alignItems: "center", gap: 5 }}>
                                                <ItemPortrait itemId={r.id} size={22} />
                                                <span style={{ lineHeight: 1.3 }}>{r.name}<br /><span style={{ fontSize: 8, color: "#f0c060" }}>{r.sellPrice}g</span></span>
                                            </button>
                                        ))}
                                        {inventory.length === 0 && relics.length === 0 && (
                                            <div style={{ color: "#333", fontSize: 10 }}>Nothing to sell. Unequip items first.</div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Equipment panel */}
                    {showEquip && (
                        <div style={{ background: "#00000055", border: "1px solid #c060f022", borderRadius: 12, padding: 10, marginBottom: 5 }}>
                            <div style={{ color: "#c060f0", marginBottom: 6, fontWeight: "bold", fontSize: 11 }}>🎽 Equipment</div>
                            {["head", "weapon", "body", "ring", "ring2", "boots", "trinket"].map(slot => (
                                <div key={slot} style={{ display: "flex", alignItems: "center", marginBottom: 5, gap: 5, fontSize: 10, borderBottom: "1px solid #ffffff06", paddingBottom: 4 }}>
                                    <span style={{ color: slot === "trinket" ? "#ff88ff" : slot === "ring2" ? "#c088ff" : slot === "boots" ? "#88ccff" : "#555", textTransform: "capitalize", width: 52, flexShrink: 0 }}>{slot === "ring2" ? "Ring II" : slot}:</span>
                                    {equipped[slot] ? (
                                        <div style={{ display: "flex", alignItems: "center", flex: 1, gap: 5 }}>
                                            <ItemPortrait itemId={equipped[slot].id} size={26} />
                                            <div style={{ flex: 1 }}>
                                                <div style={{ color: "#ddd" }}>{equipped[slot].name}</div>
                                                <div style={{ color: "#aaa", fontSize: 11 }}>{equipped[slot].desc}</div>
                                            </div>
                                            <Btn onClick={() => unequipSlot(slot)} border="#ff6060" bg="#2e0d0d" color="#ff6060" style={{ fontSize: 9, padding: "2px 6px" }}>Move to Bag</Btn>
                                        </div>
                                    ) : (
                                        <span style={{ color: "#333", fontSize: 9 }}>
                                            {slot === "trinket" ? "— drops from monsters only —" : (slot === "ring2" || slot === "boots") && zone < 4 ? <span style={{ color: "#cc4444", fontSize: 9 }}>🔒 Unlocked after Zone 4</span> : "— none equipped —"}
                                        </span>
                                    )}
                                </div>
                            ))}
                            {relics.length > 0 && (
                                <div style={{ marginTop: 4, paddingTop: 4 }}>
                                    <div style={{ color: "#ffcc44", fontSize: 10, marginBottom: 3 }}>🦴 Passive Relics</div>
                                    {relics.map((r, i) => (
                                        <div key={i} style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 3, fontSize: 9, color: "#ffcc44" }}>
                                            <ItemPortrait itemId={r.id} size={20} />{r.name} — {r.desc}
                                        </div>
                                    ))}
                                </div>
                            )}
                            {Object.values(getBonus(equipped)).some(v => v > 0) && (
                                <div style={{ marginTop: 4, fontSize: 9, color: "#60f0a0", borderTop: "1px solid #ffffff06", paddingTop: 4 }}>
                                    Bonuses: {Object.entries(getBonus(equipped)).filter(([, v]) => v > 0).map(([k, v]) => `+${v} ${k}`).join(" · ")}
                                </div>
                            )}
                            {inventory.filter(i => i.isGear).length > 0 && (
                                <div style={{ marginTop: 8, borderTop: "1px solid #ffffff10", paddingTop: 8 }}>
                                    <div style={{ color: "#f0c060", fontSize: 10, marginBottom: 6, fontWeight: "bold" }}>🎒 In Bag</div>
                                    {inventory.filter(i => i.isGear).map((item, idx) => (
                                        <div key={idx} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5, background: "#ffffff06", borderRadius: 7, padding: "4px 6px" }}>
                                            <ItemPortrait itemId={item.id} size={26} />
                                            <div style={{ flex: 1 }}>
                                                <div style={{ color: "#ddd", fontSize: 10, fontWeight: "bold" }}>{item.name}</div>
                                                <div style={{ color: "#aaa", fontSize: 9 }}>{item.desc}</div>
                                            </div>
                                            <Btn onClick={() => equipFromBag(item)} border="#60c060" bg="#0d2e0d" color="#60f060" style={{ fontSize: 9, padding: "2px 8px", flexShrink: 0 }}>Equip</Btn>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

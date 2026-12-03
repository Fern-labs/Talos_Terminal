/* Talos Terminal: Operators screen. A roster grid on the left (class icon, element badge, rarity strip, name) and a
   build panel on the right: best weapons, gear set and pieces, stat and skill priorities, and teams.
   Builds come from datafield.cc's calculations; each one links to its source.
   Portraits are initials on the element colour until art/portraits/<slug>.webp|.jpg|.png exists.
   GPL-3.0-or-later, like the rest of this project. */
(function () {
  "use strict";
  const { esc, color, url, EXT } = window.TT;
  const OPS = window.TT.ops, EL = window.TT.EL;
  const host = document.getElementById("ttOP");
  if (!host || !OPS) return;

  const CHECKED = "Dec 1, 2026", PATCH = "1.7";
  const ICY = "https://www.icy-veins.com/arknights-endfield/";

  /* ---------- builds ----------
     Weapons, gear, skill priority, teammates and teams are from datafield.cc (calculation-based, checked Dec 1, 2026).
     w: [weapon, damage relative to the signature at R4, in %]   gear: [[armor, gloves, kit 1, kit 2], note]
     tal: skill priority after Lv 9   teams: from datafield's team database, first entries shown */
  const DF = "https://datafield.cc/characters/";
  const BUILDS = {
    "Kay": { wt: "Polearm", role: "Vanguard who brings energy, healing from her Ultimate, and stagger.",
      tal: ["Combo", "Ultimate", "Skill", "Basic"],
      w: [["Sweet Deal R9", 108.8], ["Sweet Deal R4", 100], ["Blessing of Lustrous Carmine R9", 98.8], ["Raid Comet R9", 94.0], ["Blessing of Lustrous Carmine R4", 93.8]],
      gear: [[["Frontiers Armor T1", "Frontiers HVY Gauntlets", "Frontiers Composite RHA", "Eternal Xiranite Heavy Slab"], "Top pick. Needs about 86% Ultimate Gain Efficiency for 7 Combos."],
        [["Frontiers HVY Plate", "Frontiers HVY Gauntlets", "Frontiers Composite RHA", "Eternal Xiranite Heavy Slab"], "General build with more Ultimate Gain Efficiency."],
        [["Frontiers Armor T1", "Bonekrusha Wristband", "Frontiers Composite RHA", "Frontiers Composite RHA"], "If you don't care about Ultimate Gain Efficiency."]],
      mates: { best: ["Typhoeus", "Yvonne"], good: ["Rossi"] },
      teams: [["Typhoeus", "Kay", "Arcane", "Xaihi"], ["Yvonne", "Kay", "Arcane", "Xaihi"]],
      notes: [], src: [["datafield.cc: Kay", DF + "kay"]] },
    "Gilberta": { wt: "Arts Unit", role: "Supporter who pulls enemies together and boosts the whole team's Arts damage.",
      tal: ["Ultimate", "Basic", "Combo", "Skill"],
      w: [["Delivery Guaranteed R9", 106.6], ["Delivery Guaranteed R4", 100], ["Stanza of Memorials R9", 98.6], ["Stanza of Memorials R4", 95.2], ["Opus: Etch Figure R9", 94.6]],
      gear: [[["Swordmancer Light Armor", "Eternal Xiranite Gloves T1", "Swordmancer NAV Beacon", "Swordmancer NAV Beacon"], "For teams that need a lot of stagger."],
        [["Eternal Xiranite Armor", "Eternal Xiranite Gloves T1", "Eternal Xiranite Auxiliary Arm", "Eternal Xiranite Auxiliary Arm"], "Standard build."],
        [["Eternal Xiranite Armor", "Eternal Xiranite Gloves T1", "Eternal Xiranite Auxiliary Arm", "Hot Work Power Cartridge"], "For teams that apply Corrosion (Arts Intensity). Otherwise use a second Auxiliary Arm."]],
      mates: { best: ["Perlica", "Avywenna", "Laevatain"], good: ["Yvonne", "Last Rite", "Fluorite"] },
      teams: [["Mi Fu", "Rossi", "Gilberta", "Perlica"], ["Perlica", "Rossi", "Camille", "Gilberta"], ["Tangtang", "Xaihi", "Camille", "Gilberta"]],
      notes: ["datafield plans to recalculate her in teams where she doesn't wear Eternal Xiranite (work in progress)."], src: [["datafield.cc: Gilberta", DF + "gilberta"]] },
    "Rossi": { wt: "Sword", role: "Guard who deals mixed Physical and Heat damage, built around Critical hits.",
      tal: ["Ultimate", "Combo", "Skill", "Basic"],
      w: [["Lupine Scarlet R9", 119.9], ["Lupine Scarlet R4", 100], ["Glorious Memory R9", 93.1], ["Rapid Ascent R9", 88.7], ["Glorious Memory R4", 86.0]],
      gear: [[["MI Security Armor T1", "Redeemer Gloves", "MI Security Scope T1", "MI Security Scope T1"], "Safe all-round build with the most Crit Rate."],
        [["Frontiers Armor T3", "MI Security Gloves T1", "MI Security Scope T1", "MI Security Scope T1"], "For 100% energy without losing Crit Rate."],
        [["MI Security Armor T1", "MI Security Gloves T1", "MI Security Scope T1", "Type 50 Yinglung Radar T1"], "Most damage, but less Crit Rate. Use it once your other Crit Rate sources are maxed."]],
      mates: { best: ["Camille", "Mi Fu", "Akekuri", "Gilberta"], good: ["Perlica", "Pogranichnik", "Ardelia", "Wulfgard"] },
      teams: [["Mi Fu", "Rossi", "Gilberta", "Perlica"], ["Mi Fu", "Rossi", "Akekuri", "Pogranichnik"], ["Mi Fu", "Rossi", "Camille", "Pogranichnik"]],
      notes: [], src: [["datafield.cc: Rossi", DF + "rossi"]] },
    "Laevatain": { wt: "Sword", role: "Striker and Heat main damage dealer with strong area damage during her Ultimate.",
      tal: ["Ultimate", "Skill", "Basic", "Combo"],
      w: [["Forgeborn Scathe R9", 113.8], ["Forgeborn Scathe R4", 100], ["Umbral Torch R9", 92.1], ["Umbral Torch R4", 83.3], ["White Night Nova R9", 80.4]],
      gear: [[["Hot Work Exo-Rig", "Hot Work Gauntlets", "Hot Work Pyrometer", "LYNX Slab"], "Single target and bosses, 3 Combos."],
        [["Redeemer Armor", "Hot Work Gauntlets", "Hot Work Pyrometer", "Hot Work Pyrometer"], "2 or more enemies, 2 Combos."],
        [["Hot Work Exoskeleton", "Hot Work Gauntlets", "Hot Work Pyrometer", "LYNX Slab"], "3 or more enemies, 2 Combos (easy with Gilberta). Swap to Redeemer Armor for 1 Combo."]],
      mates: { best: ["Wulfgard", "Ardelia", "Gilberta"], good: ["Akekuri", "Antal"] },
      teams: [["Laevatain", "Antal", "Camille", "Ardelia"], ["Laevatain", "Wulfgard", "Camille", "Ardelia"], ["Arcane", "Laevatain", "Si", "Camille"]],
      notes: ["datafield's damage numbers assume a single target. Her single-target damage is fine, but she's strongest against groups."], src: [["datafield.cc: Laevatain", DF + "laevatain"]] },
    "Ardelia": { wt: "Arts Unit", role: "Supporter who heals and buffs the team.",
      tal: ["Skill", "Basic", "Combo", "Ultimate"],
      w: [["Dreams of the Starry Beach R9", 107.5], ["Dreams of the Starry Beach R4", 100], ["Stanza of Memorials R9", 99.3], ["Stanza of Memorials R4", 95.6], ["Monaihe R9", 89.4]],
      gear: [[["Eternal Xiranite Light Armor", "Eternal Xiranite Gloves T1", "Eternal Xiranite Auxiliary Arm", "Eternal Xiranite Auxiliary Arm"], "Full energy build: more sheep, more healing, but a smaller Corrosion buff."],
        [["Eternal Xiranite Armor", "Eternal Xiranite Gloves T1", "Eternal Xiranite Auxiliary Arm", "Hot Work Power Cartridge"], "Less healing, more Arts Intensity for a stronger Corrosion effect."],
        [["Eternal Xiranite Armor", "Hot Work Gloves", "Hot Work Power Cartridge", "Hot Work Power Cartridge"], "When the team doesn't need Xiranite and you want the most Corrosion."]],
      mates: { best: ["Rossi", "Avywenna", "Arcane", "Wulfgard"], good: [] },
      teams: [["Mi Fu", "Chen Qianyu", "Ardelia", "Pogranichnik"], ["Mi Fu", "Chen Qianyu", "Ardelia", "Lifeng"], ["Chen Qianyu", "Endministrator", "Pogranichnik", "Ardelia"]],
      notes: [], src: [["datafield.cc: Ardelia", DF + "ardelia"]] },
    "Yvonne": { wt: "Handcannon", role: "Striker and Cryo main damage dealer built for Critical hits.",
      tal: ["Ultimate", "Basic", "Skill", "Combo"],
      w: [["Artzy Tyrannical R9", 120.5], ["Artzy Tyrannical R4", 100], ["Wedge R9", 99.4], ["Navigator R9", 90.5], ["Wedge R4", 87.3]],
      gear: [[["MI Security Overalls", "MI Security Hands PPE", "MI Security Toolkit", "LYNX Slab"], "Any Fluorite team, or teams that apply Inflictions easily."],
        [["MI Security Overalls", "MI Security Hands PPE T1", "MI Security Toolkit", "LYNX Slab"], "T1 gloves if you need Crit Rate before your essences and kits are maxed."],
        [["Redeemer Armor", "MI Security Hands PPE", "MI Security Toolkit", "MI Security Toolkit"], "Assumes 2 Battle Skills and 2 Inflictions."]],
      mates: { best: ["Xaihi", "Si", "Arcane", "Tangtang"], good: ["Perlica", "Gilberta", "Fluorite"] },
      teams: [["Arcane", "Yvonne", "Xaihi", "Tangtang"], ["Yvonne", "Gilberta", "Arcane", "Purrchena"], ["Yvonne", "Perlica", "Arcane", "Purrchena"]],
      notes: [], src: [["datafield.cc: Yvonne", DF + "yvonne"]] },
    "Last Rite": { wt: "Greatsword", role: "Striker who deals burst Cryo damage through Combo Skills and her Ultimate.",
      tal: ["Basic", "Skill", "Combo", "Ultimate"],
      w: [["Khravengger R9", 112.2], ["Sundered Prince R9", 100.3], ["Khravengger R4", 100], ["Sundered Prince R4", 85.9], ["Exemplar R4", 81.6]],
      gear: [[["Swordmancer Light Armor", "Tide Surge Gauntlets", "Hanging River O2 Tube", "Hanging River O2 Tube"], "If you need Ultimate Gain Efficiency."],
        [["Wave Swell Heavy Armor", "Tide Surge Gauntlets", "Hanging River O2 Tube", "LYNX Slab"], "If you don't need Ultimate Gain Efficiency."]],
      mates: { best: ["Xaihi", "Si", "Arcane", "Tangtang"], good: ["Perlica", "Gilberta", "Fluorite", "Snowshine"] },
      teams: [["Tangtang", "Last Rite", "Xaihi", "Arcane"], ["Arcane", "Last Rite", "Si", "Tangtang"], ["Arcane", "Last Rite", "Si", "Xaihi"]],
      notes: ["Basic Attack is first only against bosses, thanks to her finisher. Otherwise it drops to third."], src: [["datafield.cc: Last Rite", DF + "last-rite"]] },
    "Pogranichnik": { wt: "Sword", role: "Vanguard who keeps a Physical team running.",
      tal: ["Ultimate", "Basic", "Combo", "Skill"],
      w: [["Never Rest R9", 115.3], ["Thermite Cutter R9", 113.5], ["Eminent Repute R9", 112.5], ["Thermite Cutter R4", 107.1], ["Eminent Repute R4", 106.6]],
      gear: [[["Bonekrusha Poncho T1", "Type 50 Yinglung Gloves T1", "Type 50 Yinglung Knife", "Type 50 Yinglung Knife"], "datafield has no gear sets for him yet. This one is from Icy Veins and Mobalytics."]],
      mates: { best: ["Mi Fu", "Rossi", "Lifeng", "Chen Qianyu"], good: ["Da Pan", "Ember", "Estella", "Endministrator"] },
      teams: [["Mi Fu", "Chen Qianyu", "Ardelia", "Pogranichnik"], ["Mi Fu", "Chen Qianyu", "Lifeng", "Pogranichnik"], ["Mi Fu", "Rossi", "Akekuri", "Pogranichnik"]],
      notes: [], src: [["datafield.cc: Pogranichnik", DF + "pogranichnik"], ["Icy Veins: Pogranichnik (gear)", ICY + "pogranichnik-guide-best-builds"]] },
    "Endministrator": { tal: ["Combo", "Basic", "Skill", "Ultimate"],
      w: [["Eminent Repute R9", 105.9], ["Grand Vision R9", 104.6], ["Grand Vision R4", 100.0], ["Eminent Repute R4", 98.5], ["Sundering Steel R9", 90.9]],
      gear: [[["Qingbo Heavy Armor", "Grizzled Edge Gauntlets T1", "Grizzled Edge Push Knife T1", "Grizzled Edge Push Knife T1"], "New BIS build witth energy piece for smoother rotations"]],
      mates: { best: ["Pogranichnik", "Lifeng", "Chen Qianyu", "Ember"], good: ["Alesh", "Estella", "Catcher"] },
      teams: [["Chen Qianyu", "Endministrator", "Pogranichnik", "Ardelia"], ["Argent Flow", "Chen Qianyu", "Endministrator", "Pogranichnik"]],
      notes: ["Any Endmin Calcs will get better with more potential unlocked so stay tuned"], src: [["datafield.cc: Endministrator", DF + "endministrator"]] },
    "Akekuri": { tal: ["Ultimate", "Basic", "Combo", "Skill"],
      w: [["Thermite Cutter R9", 107.1], ["Thermite Cutter R4", 100.0], ["OBJ Edge of Lightness R9", 95.8], ["Fortmaker R9", 95.6], ["Fortmaker R4", 95.5]],
      gear: [[["Frontiers Protection Suit", "Frontiers Fiber Gloves T1", "Frontiers Extra 02 Tube T1", "Redeemer Seal"], "Standard Akekuri Build (76.15% Ultimate Gain Efficiency)"]],
      mates: { best: [], good: [] },
      teams: [["Mi Fu", "Rossi", "Akekuri", "Pogranichnik"], ["Arcane", "Tangtang", "Akekuri", "Xaihi"], ["Arcane", "Perlica", "Liino", "Akekuri"]],
      notes: [], src: [["datafield.cc: Akekuri", DF + "akekuri"]] },
    "Alesh": { tal: ["Basic", "Combo", "Ultimate", "Skill"],
      w: [["Thermite Cutter R9", 103.6], ["Thermite Cutter R4", 100.0], ["Fortmaker R9", 99.1], ["Fortmaker R4", 99.0], ["Forgeborn Scathe R4", 95.6]],
      gear: [[["Frontiers Armor", "Frontiers Fiber Gloves T1", "Frontiers Extra O2 Tube", "Redeemer Seal"], "Generally the best build and option for energy and flexibility"], [["Frontiers Armor T3", "Eternal Xiranite Gloves", "Frontiers Extra O2 Tube", "Frontiers Extra O2 Tube"], "Possible build for no energy"], [["Frontiers Armor T3", "Eternal Xiranite Gloves", "Redeemer Seal", "Redeemer Seal"], "Alesh Ultimate in 2x Yvonne Skill (More Energy, P4 Required)"]],
      mates: { best: ["Endministrator", "Estella", "Xaihi", "Yvonne"], good: ["Gilberta"] },
      teams: [["Mi Fu", "Chen Qianyu", "Estella", "Alesh"]],
      notes: ["Weapons in cryo/phys teams still need to be calc'd out!"], src: [["datafield.cc: Alesh", DF + "alesh"]] },
    "Antal": { tal: ["Skill", "Ultimate", "Basic", "Combo"],
      w: [["Detonation Unit R9", 105.4], ["Stanza of Memorials R9", 102.4], ["Detonation Unit R4", 100.0], ["Stanza of Memorials R4", 98.3], ["OBJ Arts Identifier R9", 97.2]],
      gear: [[["Tide Fall Light Armor", "Eternal Xiranite Gloves", "Eternal Xiranite Power Core", "Eternal Xiranite Power Core"], "Standard Antal"], [["Eternal Xiranite Armor", "Eternal Xiranite Gloves", "Eternal Xiranite Power Core", "Turbid Cutting Torch"], "Slightly More DMG on Antal if you need less energy"]],
      mates: { best: ["Laevatain", "Wulfgard", "Ardelia"], good: ["Avywenna", "Perlica"] },
      teams: [["Laevatain", "Antal", "Camille", "Ardelia"], ["Argent Flow", "Antal", "Gilberta", "Arcane"], ["Argent Flow", "Antal", "Perlica", "Arclight"]],
      notes: [], src: [["datafield.cc: Antal", DF + "antal"]] },
    "Arcane": { tal: ["Ultimate", "Basic", "Combo", "Skill"],
      w: [["Type 42: Solemn Phalanx R9", 126.9], ["Type 42: Solemn Phalanx R4", 100.0], ["Oblivion R9", 90.0], ["Junction Point R9", 87.1]],
      gear: [[["Hot Work Exo-Rig", "Hot Work Hands PPE", "Hot Work Insulation Slab", "LYNX Slab"], "INT build (damage)"], [["Eternal Xiranite Light Armor", "Eternal Xiranite Wraps", "Eternal Xiranite Bracing Slab", "Eternal Xiranite Bracing Slab"], "WILL build (support)"], [["Rift Trekker Light Armor", "Hot Work Gauntlets T1", "Hot Work Power Cartridge", "Hot Work Power Cartridge"], "In Corrosion teams"]],
      mates: { best: ["Xaihi", "Tangtang", "Yvonne", "Liino"], good: ["Si", "Last Rite", "Gilberta"] },
      teams: [["Arcane", "Tangtang", "Gilberta", "Xaihi"], ["Arcane", "Yvonne", "Xaihi", "Tangtang"], ["Arcane", "Tangtang", "Akekuri", "Xaihi"]],
      notes: ["The skill priority shown is for her INT (DPS) form. In her WILL form, Combo comes first; the rest is the same."], src: [["datafield.cc: Arcane", DF + "arcane"]] },
    "Arclight": { tal: ["Basic", "Skill", "Combo", "Ultimate"],
      w: [["Thermite Cutter R9", 108.6], ["Thermite Cutter R4", 100.0], ["Fortmaker R9", 95.8], ["White Night Nova R9", 95.4], ["White Night Nova R4", 94.0]],
      gear: [[["Frontiers Armor T3", "Frontiers Fiber Gloves T1", "Frontiers Extra 02 Tube T1", "Frontiers Extra 02 Tube T1"], "Avywenna teams if you use her skill in the rotation to get her buffs"], [["Frontiers Armor T3", "MI Security Hands PPE", "Frontiers Extra 02 Tube T1", "Frontiers Extra 02 Tube T1"], "With Fortmaker you shouldn't need Ultimate Gain gear, so swap to MI Security gloves"], [["Frontiers Protection Suit", "Frontiers Fiber Gloves T1", "Frontiers Extra O2 Tube", "Redeemer Seal"], "Zhuang Fangyi teams"]],
      mates: { best: ["Avywenna", "Perlica", "Antal", "Gilberta"], good: [] },
      teams: [["Zhuang Fangyi", "Perlica", "Liino", "Arclight"], ["Argent Flow", "Antal", "Perlica", "Arclight"]],
      notes: [], src: [["datafield.cc: Arclight", DF + "arclight"]] },
    "Argent Flow": { tal: ["Ultimate", "Skill", "Combo", "Basic"],
      w: [["Lunar Calling R9", 118.7], ["Lunar Calling R4", 100.0], ["White Night Nova R9", 96.6], ["Complexed Industry R9", 91.3]],
      gear: [[["Pulser Labs Light Armor", "Pulser Labs Light Gauntlets", "Pulser Labs Calibrator", "LYNX Slab"], "No Ultimate Gain Efficiency needed, or Gilberta teams"], [["Eternal Xiranite Light Armor", "Pulser Labs Light Gauntlets", "Pulser Labs Armor Slab", "Pulser Labs Calibrator"], "Variant for 48% Ultimate Gain Efficiency"]],
      mates: { best: ["Gilberta", "Arcane", "Antal", "Liino"], good: ["Rossi", "Mi Fu", "Endministrator", "Pogranichnik"] },
      teams: [["Argent Flow", "Antal", "Gilberta", "Arcane"], ["Argent Flow", "Chen Qianyu", "Pogranichnik", "Mi Fu"], ["Argent Flow", "Chen Qianyu", "Endministrator", "Pogranichnik"]],
      notes: ["His talent's damage bonus on Sunderization is a separate multiplier, not added to other damage bonuses."], src: [["datafield.cc: Argent Flow", DF + "argent-flow"]] },
    "Avywenna": { tal: ["Skill", "Combo", "Ultimate", "Basic"],
      w: [["JET R9", 108.4], ["JET R4", 100.0], ["Cohesive Traction R9", 89.9], ["Valiant R9", 87.5], ["Golden Age R9", 85.1]],
      gear: [[["Bonekrusha Poncho T1", "Eternal Xiranite Hands", "Bonekrusha Figurine", "Bonekrusha Figurine"], "4 Combos before her final Skill"], [["Bonekrusha Poncho T1", "Bonekrusha Gloves", "Bonekrusha Figurine", "LYNX Slab"], "1 Combo, 1 Skill, then 3 Combos before her final Skill"], [["MI Security Overalls T2", "Bonekrusha Gloves", "Bonekrusha Figurine", "Bonekrusha Figurine"], "Content that starts at 100% energy, so no Ultimate Gain Efficiency needed"]],
      mates: { best: ["Perlica", "Gilberta", "Liino", "Akekuri"], good: ["Arclight"] },
      teams: [["Avywenna", "Perlica", "Liino", "Gilberta"]],
      notes: [], src: [["datafield.cc: Avywenna", DF + "avywenna"]] },
    "Camille": { tal: ["Combo", "Skill", "Ultimate", "Basic"],
      w: [["Blessing of Lustrous Carmine R9", 113.9], ["Beacon of Duty R9", 102.4], ["Blessing of Lustrous Carmine R4", 100.0]],
      gear: [[["Frontiers Protection Suit", "Eternal Xiranite Gloves T1", "Eternal Xiranite Auxiliary Arm", "Eternal Xiranite Auxiliary Arm"], "With his signature in teams that need more energy, like full Arts Rossi or Laevatain"], [["Frontiers Protection Suit", "Frontiers Fiber Gloves T1", "Frontiers Extra O2 Tube", "Redeemer Seal"], "With his signature or Battle Pass weapon in teams that need less energy, like Rossi + Mi Fu or Laevatain + Antal"]],
      mates: { best: ["Laevatain", "Rossi", "Tangtang", "Wulfgard"], good: [] },
      teams: [["Laevatain", "Antal", "Camille", "Ardelia"], ["Laevatain", "Wulfgard", "Camille", "Ardelia"], ["Mi Fu", "Rossi", "Camille", "Pogranichnik"]],
      notes: ["His potentials can change a lot in value between teams."], src: [["datafield.cc: Camille", DF + "camille"]] },
    "Catcher": { tal: [],
      w: [],
      gear: [],
      mates: { best: ["Mi Fu", "Endministrator", "Da Pan", "Pogranichnik"], good: [] },
      teams: [],
      notes: ["Calculations are a work in progress."], src: [["datafield.cc: Catcher", DF + "catcher"]] },
    "Chen Qianyu": { tal: ["Combo", "Ultimate", "Basic", "Skill"],
      w: [["Lupine Scarlet R9", 106.7], ["Rapid Ascent R9", 101.3], ["Lupine Scarlet R4", 100.0], ["Glorious Memory R9", 100.0], ["Eminent Repute R9", 99.6]],
      gear: [[["Swordmancer Heavy Armor T1", "Swordmancer TAC Gauntlets", "Swordmancer Flint", "Bonekrusha Mask"], "When more stagger is needed"], [["Swordmancer Heavy Armor T1", "Qingbo Gauntlets", "Qingbo Positioning Kit T1", "Qingbo Positioning Kit T1"], "Best build with Mi Fu; also works with Endministrator. Faster Combo"]],
      mates: { best: ["Mi Fu", "Pogranichnik", "Lifeng", "Endministrator"], good: ["Ember", "Catcher", "Da Pan"] },
      teams: [["Mi Fu", "Chen Qianyu", "Ardelia", "Pogranichnik"], ["Mi Fu", "Chen Qianyu", "Lifeng", "Pogranichnik"], ["Mi Fu", "Chen Qianyu", "Estella", "Alesh"]],
      notes: [], src: [["datafield.cc: Chen Qianyu", DF + "chen-qianyu"]] },
    "Da Pan": { tal: ["Basic", "Combo", "Skill", "Ultimate"],
      w: [["Exemplar R9", 105.6], ["Exemplar R4", 100.0], ["Khravengger R4", 95.1], ["Ancient Canal R9", 94.8], ["Sundered Prince R9", 93.6]],
      gear: [[["Æthertech Plating", "Swordmancer TAC Gloves", "Æthertech Stabilizer", "Æthertech Stabilizer"], "Good general build"], [["Æthertech Plating", "Swordmancer TAC Gloves", "Swordmancer NAV Beacon", "Swordmancer NAV Beacon"], "More stagger for boss content"], [["Swordmancer Light Armor", "Swordmancer TAC Gloves", "Swordmancer NAV Beacon", "Swordmancer NAV Beacon"], "When energy is needed"]],
      mates: { best: ["Pogranichnik", "Chen Qianyu", "Lifeng", "Ember"], good: ["Catcher"] },
      teams: [],
      notes: [], src: [["datafield.cc: Da Pan", DF + "da-pan"]] },
    "Ember": { tal: ["Ultimate", "Basic", "Skill", "Combo"],
      w: [["Sundered Prince R9", 104.2], ["Exemplar R9", 102.9], ["Exemplar R4", 100.7], ["Sundered Prince R4", 100.0], ["Thunderberge R4", 93.6]],
      gear: [[["Swordmancer Light Armor", "Swordmancer TAC Gloves", "Swordmancer Micro Filter", "Swordmancer Micro Filter"], "Standard build"], [["Æthertech Plating", "Swordmancer TAC Gloves", "Swordmancer Micro Filter", "Swordmancer Micro Filter"], "At P4, or when energy isn't needed"], [["Swordmancer Light Armor", "Swordmancer TAC Gloves", "Swordmancer NAV Beacon", "Swordmancer NAV Beacon"], "When more stagger is needed"]],
      mates: { best: ["Mi Fu", "Pogranichnik", "Lifeng"], good: ["Chen Qianyu", "Endministrator", "Da Pan"] },
      teams: [],
      notes: ["She can be the sustain in any team, but outside Physical teams the alternatives are better."], src: [["datafield.cc: Ember", DF + "ember"]] },
    "Estella": { tal: ["Combo", "Ultimate", "Basic", "Skill"],
      w: [["Valiant R9", 103.7], ["JET R9", 103.2], ["JET R4", 103.0], ["Valiant R4", 101.6], ["OBJ Razorhorn R9", 101.1]],
      gear: [[["Type 50 Yinglung Light Armor", "Eternal Xiranite Gloves T1", "Eternal Xiranite Auxiliary Arm", "Eternal Xiranite Auxiliary Arm"], "Best damage, but only in Solidification-focused teams"], [["Type 50 Yinglung Light Armor", "Swordmancer TAC Gauntlets", "Type 50 Yinglung Radar", "Type 50 Yinglung Radar"], "Fine in any team; switch to Xiranite if you need it"], [["Eternal Xiranite Armor", "LYNX Gloves", "Eternal Xiranite Auxiliary Arm", "Eternal Xiranite Auxiliary Arm"], "For the Mi Fu team with Alesh and Chen Qianyu"]],
      mates: { best: ["Yvonne", "Endministrator", "Alesh"], good: ["Mi Fu"] },
      teams: [["Mi Fu", "Chen Qianyu", "Estella", "Alesh"]],
      notes: ["Get the Combo Skill to Lv 10 first, then max the Ultimate and Basic Attack."], src: [["datafield.cc: Estella", DF + "estella"]] },
    "Fluorite": { tal: ["Combo", "Basic", "Skill", "Ultimate"],
      w: [["OBJ Velocitous R9", 100.2], ["OBJ Velocitous R4", 100.0], ["Clannibal R9", 100.0], ["Clannibal R4", 99.5], ["Wedge R9", 99.1]],
      gear: [[["Frontiers Armor T3", "Eternal Xiranite Gloves T1", "Redeemer Seal", "Redeemer Seal"], "Standard build in Last Rite teams; needs 118% Ultimate Gain Efficiency"], [["Bonekrusha Heavy Armor", "Eternal Xiranite Gloves T1", "Redeemer Seal", "Redeemer Seal"], "Without OBJ weapons; aim for 118% / 109% Ultimate Gain Efficiency"], [["Qingbo Heavy Armor", "MI Security Gloves T1", "Qingbo Bamboo Cutter", "Qingbo Bamboo Cutter"], "Typhoeus teams, used for applying effects; needs about 53% Ultimate Gain Efficiency"]],
      mates: { best: ["Typhoeus", "Last Rite", "Xaihi", "Yvonne"], good: ["Gilberta", "Estella", "Alesh"] },
      teams: [["Typhoeus", "Fluorite", "Xaihi", "Arcane"], ["Typhoeus", "Fluorite", "Gilberta", "Perlica"]],
      notes: ["Frontiers works, but datafield's tests favor alternating Combo cooldown and Ultimate."], src: [["datafield.cc: Fluorite", DF + "fluorite"]] },
    "Lifeng": { tal: ["Skill", "Ultimate", "Basic", "Combo"],
      w: [["Mountain Bearer R9", 105.6], ["Valiant R9", 104.4], ["Mountain Bearer R4", 100.0], ["Valiant R4", 99.3], ["JET R4", 93.2]],
      gear: [[["Swordmancer Heavy Armor", "Eternal Xiranite Gloves", "Eternal Xiranite Power Core", "Eternal Xiranite Power Core"], "General use while he isn't heavily invested"], [["Bonekrusha Heavy Armor T1", "Frontiers Fiber Gloves T1", "Bonekrusha Mask", "Bonekrusha Mask"], "Best when Swordmancer isn't needed and his own damage matters"], [["Qingbo Heavy Armor", "Frontiers Fiber Gloves T1", "Qingbo Positioning Kit T1", "Qingbo Positioning Kit T1"], "When his Combo can be used repeatedly on cooldown"]],
      mates: { best: ["Pogranichnik", "Mi Fu", "Endministrator", "Da Pan"], good: ["Chen Qianyu", "Ember"] },
      teams: [["Mi Fu", "Chen Qianyu", "Lifeng", "Pogranichnik"], ["Mi Fu", "Chen Qianyu", "Ardelia", "Lifeng"]],
      notes: [], src: [["datafield.cc: Lifeng", DF + "lifeng"]] },
    "Liino": { tal: ["Ultimate", "Skill", "Combo", "Basic"],
      w: [["Bedazzling Night Debut R9", 112.1], ["Bedazzling Night Debut R4", 100.0], ["Golden Age R9", 85.0], ["JET R9", 84.6]],
      gear: [[["Eternal Xiranite Light Armor", "Eternal Xiranite Hands", "Eternal Xiranite Bracing Slab T1", "LYNX Slab"], "Standard build, when she can cast 4 or more Combos"], [["Rift Trekker Light Armor", "Æthertech Light Gloves", "LYNX Slab", "LYNX Slab"], "Content that starts at full energy, when the team doesn't need Xiranite"]],
      mates: { best: ["Zhuang Fangyi", "Arcane", "Avywenna", "Perlica"], good: [] },
      teams: [["Zhuang Fangyi", "Perlica", "Liino", "Arclight"], ["Arcane", "Tangtang", "Liino", "Xaihi"], ["Zhuang Fangyi", "Perlica", "Liino", "Arcane"]],
      notes: ["Her Potentials 3 and 4 give different results in different teams."], src: [["datafield.cc: Liino", DF + "liino"]] },
    "Mi Fu": { tal: ["Basic", "Skill", "Ultimate", "Combo"],
      w: [["Amaranthine Tassel R9", 108.4], ["Amaranthine Tassel R4", 100.0], ["Exemplar R9", 96.1], ["Phantom Pain R9", 91.9], ["Exemplar R4", 89.4]],
      gear: [[["Grizzled Edge Armor", "Grizzled Edge Gauntlets", "Grizzled Edge Push Knife", "Swordmancer NAV Beacon"], "Most damage; use it when Mi Fu doesn't need energy in your team (also fine at P4)"], [["Swordmancer Light Armor", "Grizzled Edge Gauntlets", "Grizzled Edge Push Knife", "Grizzled Edge Push Knife"], "When the rotation needs energy, common in Ardelia teams"]],
      mates: { best: ["Rossi", "Chen Qianyu", "Pogranichnik", "Ardelia"], good: ["Lifeng", "Ember", "Catcher", "Estella"] },
      teams: [["Mi Fu", "Chen Qianyu", "Ardelia", "Pogranichnik"], ["Mi Fu", "Chen Qianyu", "Lifeng", "Pogranichnik"], ["Mi Fu", "Rossi", "Gilberta", "Perlica"]],
      notes: [], src: [["datafield.cc: Mi Fu", DF + "mi-fu"]] },
    "Perlica": { tal: ["Combo", "Ultimate", "Basic", "Skill"],
      w: [["Stanza of Memorials R9", 103.5], ["Stanza of Memorials R4", 100.0], ["Oblivion R9", 99.8]],
      gear: [[["Pulser Labs Disruptor Suit", "Qingbo Gloves", "Pulser Labs Calibrator", "Pulser Labs Calibrator"], "Get as much Ultimate Gain Efficiency on the gloves as you can"], [["Pulser Labs Disruptor Suit", "Pulser Labs Gloves", "Pulser Labs Calibrator", "Redeemer Seal"], "When you need 32.8% Ultimate Gain Efficiency"]],
      mates: { best: ["Avywenna", "Yvonne", "Liino"], good: ["Last Rite", "Antal", "Gilberta", "Wulfgard"] },
      teams: [["Mi Fu", "Rossi", "Gilberta", "Perlica"], ["Perlica", "Rossi", "Camille", "Gilberta"], ["Arcane", "Snowshine", "Perlica", "Xaihi"]],
      notes: ["Weapons shown are for off-field support in non-Electric teams; datafield also ranks an on-field Electric (Avywenna) setup."], src: [["datafield.cc: Perlica", DF + "perlica"]] },
    "Purrchena": { tal: ["Ultimate", "Combo", "Skill", "Basic"],
      w: [["Dessert Moment R9", 103.0], ["Dessert Moment R4", 100.0], ["Eminent Repute R9", 98.6], ["Farsight R9", 98.4], ["Eminent Repute R4", 98.1]],
      gear: [[["Rift Trekker Heavy Armor", "Eternal Xiranite Gloves T1", "Eternal Xiranite Heavy Slab", "Eternal Xiranite Heavy Slab"], "When your team has no other Xiranite user"], [["LYNX Heavy Armor", "LYNX Gauntlets T1", "LYNX Connector", "LYNX Connector"], "Alternative for healing, damage reduction and Ultimate Gain Efficiency"]],
      mates: { best: ["Typhoeus", "Yvonne", "Arcane", "Fluorite"], good: ["Rossi"] },
      teams: [["Typhoeus", "Arcane", "Xaihi", "Purrchena"], ["Typhoeus", "Perlica", "Liino", "Purrchena"], ["Yvonne", "Gilberta", "Arcane", "Purrchena"]],
      notes: ["A jack of all trades who can fill any slot when you're missing a specific limited operator."], src: [["datafield.cc: Purrchena", DF + "purrchena"]] },
    "Si": { tal: ["Combo", "Skill", "Basic", "Ultimate"],
      w: [["Jade Vessel R9", 114.2], ["Jade Vessel R4", 100.0], ["Khravengger R9", 96.0], ["Khravengger R4", 91.1]],
      gear: [[["Type 50 Yinglung Soft Armor", "Type 50 Yinglung Gauntlets", "Type 50 Yinglung Beacon", "Redeemer Seal"], "Standard damage build, reaching her Ultimate with just 2 Combos"], [["Type 50 Yinglung Soft Armor", "Type 50 Yinglung Gauntlets", "Type 50 Yinglung Beacon", "LYNX Slab"], "Best when you cast at least 3 Combos or have no energy needs"]],
      mates: { best: ["Arcane", "Tangtang", "Yvonne", "Last Rite"], good: ["Xaihi", "Laevatain", "Rossi", "Camille"] },
      teams: [["Arcane", "Last Rite", "Si", "Tangtang"], ["Arcane", "Last Rite", "Si", "Xaihi"], ["Si", "Arcane", "Tangtang", "Xaihi"]],
      notes: ["She has a Type 50 / Xiranite setup for every Ultimate Gain Efficiency target; only the main ones are shown."], src: [["datafield.cc: Si", DF + "si"]] },
    "Snowshine": { tal: ["Ultimate", "Basic", "Skill", "Combo"],
      w: [["Khravengger R9", 101.3], ["Khravengger R4", 100.0], ["Exemplar R9", 99.3], ["Exemplar R4", 98.7], ["Sundered Prince R9", 97.7]],
      gear: [[["Eternal Xiranite Light Armor", "Eternal Xiranite Wraps", "Eternal Xiranite Bracing Slab", "Eternal Xiranite Bracing Slab"], "The usual choice"], [["Æthertech Plating", "Tide Surge Gauntlets", "Hanging River O2 Tube", "Hanging River O2 Tube"], "Damage version of her"]],
      mates: { best: ["Arcane", "Yvonne", "Last Rite", "Tangtang"], good: ["Estella", "Alesh"] },
      teams: [["Arcane", "Snowshine", "Perlica", "Xaihi"]],
      notes: [], src: [["datafield.cc: Snowshine", DF + "snowshine"]] },
    "Tangtang": { tal: ["Skill", "Ultimate", "Basic", "Combo"],
      w: [["Brigand's Calling R9", 109.8], ["Brigand's Calling R4", 100.0], ["Home Longing R9", 90.3], ["Wedge R9", 89.0]],
      gear: [[["Bonekrusha Heavy Armor T2", "Bonekrusha Wristband T1", "Bonekrusha Mask T2", "LYNX Slab"], "Standard damage build, playing around stagger windows"], [["Bonekrusha Heavy Armor T2", "Eternal Xiranite Gloves", "Eternal Xiranite Power Core", "Eternal Xiranite Power Core"], "Ultimate every 2 Combos without her Skill; pairs well with Last Rite"]],
      mates: { best: ["Yvonne", "Last Rite", "Xaihi"], good: ["Gilberta", "Fluorite", "Ardelia"] },
      teams: [["Tangtang", "Xaihi", "Camille", "Gilberta"], ["Arcane", "Tangtang", "Gilberta", "Xaihi"], ["Arcane", "Yvonne", "Xaihi", "Tangtang"]],
      notes: ["Potentials are calculated for her damage version."], src: [["datafield.cc: Tangtang", DF + "tangtang"]] },
    "Typhoeus": { tal: ["Skill", "Basic", "Combo", "Ultimate"],
      w: [["Umbra of Frigid Eventide R9", 126.5], ["Umbra of Frigid Eventide R4", 100.0], ["Suffering's End R9", 89.0], ["Suffering's End R4", 81.1]],
      gear: [[["Deep Rampart Armor", "Deep Rampart Gauntlets", "Deep Rampart Comms", "LYNX Slab"], "Standard build for 2+ targets when no energy is needed; fine in most teams"], [["LYNX Cuirass T1", "Deep Rampart Gauntlets", "Deep Rampart Comms", "Deep Rampart Comms"], "Teams that need under 16% Ultimate Gain Efficiency to reach her Ultimate (single target)"]],
      mates: { best: ["Arcane", "Gilberta", "Fluorite", "Purrchena"], good: ["Liino", "Xaihi", "Perlica"] },
      teams: [["Typhoeus", "Ardelia", "Liino", "Arcane"], ["Typhoeus", "Perlica", "Liino", "Arcane"], ["Typhoeus", "Fluorite", "Xaihi", "Arcane"]],
      notes: ["She is very strong against 2 or more enemies."], src: [["datafield.cc: Typhoeus", DF + "typhoeus"]] },
    "Wulfgard": { tal: ["Basic", "Skill", "Combo", "Ultimate"],
      w: [["Clannibal R9", 105.1], ["Clannibal R4", 100.0], ["Wedge R9", 95.7], ["Wedge R4", 94.6], ["Opus: The Living R9", 94.0]],
      gear: [[["Type 50 Yinglung Heavy Armor T1", "LYNX Gloves", "Æthertech Watch", "Eternal Xiranite Power Core"], "Needs P5; uses his Ultimate to reset his Combo cooldown (Laevatain teams)"], [["Hot Work Exoskeleton", "Bonekrusha Wristband", "Hot Work Power Bank", "Hot Work Power Bank"], "Classic damage build; switch to the one above at P5 in Laevatain teams"]],
      mates: { best: ["Gilberta", "Ardelia", "Perlica", "Akekuri"], good: ["Laevatain"] },
      teams: [["Laevatain", "Wulfgard", "Camille", "Ardelia"]],
      notes: [], src: [["datafield.cc: Wulfgard", DF + "wulfgard"]] },
    "Xaihi": { tal: ["Ultimate", "Skill", "Basic", "Combo"],
      w: [["Chivalric Virtues R9", 108.0], ["Detonation Unit R9", 105.4], ["Chivalric Virtues R4", 101.5], ["Detonation Unit R4", 100.0], ["Dreams of the Starry Beach R9", 98.9]],
      gear: [[["Eternal Xiranite Light Armor T1", "Eternal Xiranite Gloves T1", "Eternal Xiranite Bracing Slab", "Frontiers Extra 02 Tube T1"], "When no one else in the team wears Xiranite"], [["Redeemer Armor", "AIC Fieldwork Wraps", "Frontiers Extra 02 Tube T1", "Frontiers Extra 02 Tube T1"], "Best Will setup when the team already has Xiranite"]],
      mates: { best: ["Yvonne", "Last Rite", "Tangtang"], good: [] },
      teams: [["Tangtang", "Xaihi", "Camille", "Gilberta"], ["Arcane", "Tangtang", "Gilberta", "Xaihi"], ["Arcane", "Yvonne", "Xaihi", "Tangtang"]],
      notes: [], src: [["datafield.cc: Xaihi", DF + "xaihi"]] },
    "Zhuang Fangyi": { tal: ["Skill", "Combo", "Ultimate", "Basic"],
      w: [["Lone Barge R9", 117.4], ["Lone Barge R4", 100.0], ["Flickers in the Mist R9", 85.3], ["Oblivion R9", 79.4], ["Flickers in the Mist R4", 77.9]],
      gear: [[["Eternal Xiranite Light Armor", "Xiranflow Gloves", "Xiranflow Baton", "Xiranflow Baton"], "When she can't use her Skill 4 times (for example with Antal or Ardelia)"], [["Xiranflow Light Armor", "Xiranflow Gloves", "Xiranflow Baton", "LYNX Slab"], "When going for 4 Skills and 3 Combos"]],
      mates: { best: ["Perlica", "Arclight", "Liino", "Gilberta"], good: ["Arcane", "Ardelia", "Avywenna", "Akekuri"] },
      teams: [["Zhuang Fangyi", "Perlica", "Liino", "Arclight"], ["Zhuang Fangyi", "Perlica", "Liino", "Arcane"]],
      notes: [], src: [["datafield.cc: Zhuang Fangyi", DF + "zhuang-fangyi"]] }
  };

  /* ---------- original icons ---------- */
  const CLS = {
    Guard: '<path d="M5 19 17 7M14.5 4.5H19.5V9.5M7 14l3 3M4 20l2-2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/>',
    Striker: '<path d="M13.5 2.5 5.5 13.5h5.5l-1.5 8 9-11.5h-5.5z" fill="currentColor"/>',
    Vanguard: '<path d="M6.5 21V3.5M6.5 4.5h11l-3 4 3 4h-11" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    Defender: '<path d="M12 3 19 6v6c0 4.2-3 7.2-7 9-4-1.8-7-4.8-7-9V6z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v10" stroke="currentColor" stroke-width="2"/>',
    Caster: '<path d="M12 2.5 15 12l-3 9.5L9 12z" fill="currentColor"/><path d="M3.5 12h17" stroke="currentColor" stroke-width="2"/>',
    Supporter: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.5v9M7.5 12h9" stroke="currentColor" stroke-width="2.4"/>'
  };
  const clsIcon = c => CLS[c] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${CLS[c]}</svg>` : "";
  const RAR = { 6: "#ff7d29", 5: "#ffc928", 4: "#a983ff" };
  const SLOTS = ["Armor", "Gloves", "Kit 1", "Kit 2"];

  /* ---------- portraits ---------- */
  const slug = s => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const opOf = n => OPS.find(o => o.n === n);
  const initials = n => n.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const elColor = n => { const o = opOf(n); return color(o && o.e ? EL[o.e] : "", "#5d6066"); };
  const por = (n, cls) => `<span class="pf-por ${cls}" data-por="art/portraits/${slug(n)}" style="--pc:${elColor(n)}"><b>${esc(initials(n))}</b></span>`;
  const tried = new Map();
  function fillPortraits(scope) {
    scope.querySelectorAll("[data-por]").forEach(el => {
      const path = el.dataset.por;
      if (!tried.has(path)) tried.set(path, window.TT.findArt(path));
      tried.get(path).then(u => { if (u && el.isConnected) { el.style.backgroundImage = `url("${new URL(u, document.baseURI).href}")`; el.classList.add("has-img"); } });
    });
  }

  /* ---------- state ---------- */
  const ELEMENTS = ["Physical", "Heat", "Cryo", "Electric", "Nature"];
  const CLASSES = ["Guard", "Striker", "Vanguard", "Defender", "Caster", "Supporter"];
  const f = { q: "", el: "", cls: "", r: "", guide: false };
  let sel = "Kay";

  // Sort like the game: rarity, newest version, name.
  const sorted = OPS.slice().sort((a, b) => (b.r - a.r) || ((parseFloat(b.v) || 0) - (parseFloat(a.v) || 0)) || a.n.localeCompare(b.n));

  host.innerHTML = `<div class="os">
  <div class="os__bar">
    <button type="button" class="os__back" id="osBack" hidden><svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true"><path d="M9 1 3 7l6 6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>Back to teams</button>
    <p class="os__kick">// OPERATORS <small>${OPS.length}</small></p>
    <input id="ttQ" class="os__q" type="search" placeholder="Search operators" aria-label="Search operators">
    <div class="os__chips" role="group" aria-label="Element">${ELEMENTS.map(e => `<button class="os__chip" data-f-el="${e}" aria-pressed="false" style="--pc:${EL[e]}"><i></i>${e}</button>`).join("")}</div>
    <select id="ttC" class="os__sel" aria-label="Class"><option value="">All classes</option>${CLASSES.map(c => `<option>${c}</option>`).join("")}</select>
    <select id="ttR" class="os__sel" aria-label="Rarity"><option value="">All rarities</option><option value="6">6★</option><option value="5">5★</option><option value="4">4★</option></select>
  </div>
  <div class="os__body">
    <div class="os__roster" id="osRoster" role="listbox" aria-label="Operators"></div>
    <aside class="os__build" id="osBuild" aria-live="polite"></aside>
  </div>
</div>`;
  const $ = s => host.querySelector(s);
  const roster = $("#osRoster"), build = $("#osBuild");

  function match(o) {
    return o.n.toLowerCase().includes(f.q) && (!f.el || o.e === f.el) && (!f.cls || o.c === f.cls) && (!f.r || String(o.r) === f.r) && (!f.guide || BUILDS[o.n]);
  }

  function drawRoster() {
    const list = sorted.filter(match);
    roster.innerHTML = list.length ? list.map(o => `<button class="os__card${o.n === sel ? " on" : ""}" role="option" aria-selected="${o.n === sel}" data-op="${esc(o.n)}" style="--rc:${RAR[o.r] || "#6b6e74"};--pc:${color(o.e ? EL[o.e] : "", "#5d6066")}">
  ${por(o.n, "os__por")}
  ${o.c ? `<span class="os__cls" title="${esc(o.c)}">${clsIcon(o.c)}</span>` : ""}
  ${o.e ? `<span class="os__el" title="${esc(o.e)}"><i></i></span>` : ""}
  <span class="os__strip"></span>
  <span class="os__nm">${esc(o.n)}</span>
</button>`).join("") : '<p class="os__empty">No operators match those filters.</p>';
    fillPortraits(roster);
  }

  function teamSlot(n) {
    const o = opOf(n);
    const inner = `${por(n, "os__tpor")}<span>${esc(n)}</span>`;
    return o ? `<button class="os__tslot" data-op="${esc(n)}" title="Open ${esc(n)}">${inner}</button>` : `<span class="os__tslot os__tslot--x" title="${esc(n)} isn't in the database yet">${inner}</span>`;
  }

  function drawBuild() {
    const o = opOf(sel);
    if (!o) { build.innerHTML = ""; return; }
    const b = BUILDS[o.n];
    const head = `<header class="os__head" style="--pc:${color(o.e ? EL[o.e] : "", "#5d6066")};--rc:${RAR[o.r] || "#6b6e74"}">
  ${por(o.n, "os__hpor")}
  <div>
    <p class="os__stars">${o.r ? "★".repeat(o.r) : "Rarity TBA"}</p>
    <h2 class="os__name">${esc(o.n)}</h2>
    <p class="os__tags">${o.e ? `<span class="os__tag os__tag--el"><i></i>${esc(o.e)}</span>` : ""}${o.c ? `<span class="os__tag">${clsIcon(o.c)}${esc(o.c)}</span>` : ""}${b && b.wt ? `<span class="os__tag">${esc(b.wt)}</span>` : ""}${o.v ? `<span class="os__tag os__tag--v">v${esc(o.v)}</span>` : ""}</p>
  </div>
</header>`;
    if (!b) {
      build.innerHTML = `${head}<div class="os__soon"><p class="os__h">// BUILD GUIDE</p><p>datafield.cc hasn't published calculations for ${esc(o.n)} yet. This page will be updated when they do.</p></div>`;
      fillPortraits(build);
      return;
    }
    // Highlights only: the top few weapons (refinements merged), the top gear set, best teammates.
    // Everything else (scores, other sets, teams, potentials, notes) is on datafield.cc, linked below.
    const topW = [...new Set(b.w.map(([n]) => String(n).replace(/\s+R\d+$/, "")))].slice(0, 3);
    build.innerHTML = `${head}
${b.role ? `<p class="os__role">${esc(b.role)}</p>` : ""}
${topW.length ? `<section class="os__sec"><p class="os__h">// TOP WEAPONS</p>
  <ol class="os__wl os__wl--lite">${topW.map((n, i) => `<li class="os__w${i === 0 ? " os__w--best" : ""}"><span class="os__wt">${i + 1}</span><span class="os__wimg" data-por="art/weapons/${slug(n)}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 20 15 9m2-2 3-3m-5 0 5 5M7 14l3 3M3 21l2-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span><b>${esc(n)}</b></li>`).join("")}</ol>
</section>` : ""}
${b.gear.length ? `<section class="os__sec"><p class="os__h">// RECOMMENDED GEAR <small>top set</small></p>
  <div class="os__gear"><div class="os__slots">${b.gear[0][0].map((p, j) => `<div class="os__slot"><small>${SLOTS[j]}</small><span>${esc(p)}</span></div>`).join("")}</div></div>
</section>` : ""}
${b.tal.length ? `<section class="os__sec os__pri"><p class="os__h">// SKILL PRIORITY <small>after Lv 9</small></p>
  <ol class="os__tal">${b.tal.map(t => `<li>${esc(t)}</li>`).join("")}</ol>
</section>` : ""}
${b.mates.best.length ? `<section class="os__sec"><p class="os__h">// BEST TEAMMATES</p>
  <div class="os__tslots os__tslots--m">${b.mates.best.slice(0, 3).map(teamSlot).join("")}</div>
</section>` : ""}
${b.teams.length ? `<section class="os__sec"><p class="os__h">// SAMPLE TEAM</p>
  <div class="os__team"><div class="os__tslots">${b.teams[0].map(teamSlot).join("")}</div></div>
</section>` : ""}
<a class="os__more" href="${esc(url(b.src[0][1]))}" target="_blank" ${EXT}>
  <span><b>Full build on datafield.cc</b><small>Damage scores for every weapon, all ${b.gear.length > 1 ? b.gear.length + " gear sets" : "gear options"}, more teams, potentials and notes</small></span><i>›</i></a>
<footer class="os__src">
  <p>Highlights from datafield.cc, a community project (not official) that calculates these from simulations. See their page for the full numbers and reasoning. Checked ${CHECKED} (patch ${PATCH}).</p>
  <ul>${b.src.map(([t, u]) => `<li><a href="${esc(url(u))}" target="_blank" ${EXT}>${esc(t)}</a></li>`).join("")}</ul>
</footer>`;
    fillPortraits(build);
  }

  function pick(n, scroll) {
    if (!opOf(n)) return;
    sel = n;
    roster.querySelectorAll(".os__card").forEach(c => { const on = c.dataset.op === n; c.classList.toggle("on", on); c.setAttribute("aria-selected", on); });
    drawBuild();
    build.scrollTop = 0;
    if (scroll) { const c = [...roster.querySelectorAll(".os__card")].find(c => c.dataset.op === n); if (c) c.scrollIntoView({ block: "nearest" }); }
  }

  host.addEventListener("click", e => {
    const card = e.target.closest("[data-op]");
    if (card) { pick(card.dataset.op, !roster.contains(card)); return; }
    const chip = e.target.closest("[data-f-el]");
    if (chip) { f.el = f.el === chip.dataset.fEl ? "" : chip.dataset.fEl; host.querySelectorAll("[data-f-el]").forEach(c => c.setAttribute("aria-pressed", c.dataset.fEl === f.el)); drawRoster(); return; }
    const g = e.target.closest("[data-f-guide]");
    if (g) { f.guide = !f.guide; g.setAttribute("aria-pressed", f.guide); drawRoster(); }
  });
  $("#ttQ").addEventListener("input", e => { f.q = e.target.value.toLowerCase().trim(); drawRoster(); const hit = sorted.find(match); if (f.q && hit) pick(hit.n); });
  $("#ttC").addEventListener("input", e => { f.cls = e.target.value; drawRoster(); });
  $("#ttR").addEventListener("input", e => { f.r = e.target.value; drawRoster(); });

  // Arrow keys move through the roster like a game grid.
  roster.addEventListener("keydown", e => {
    const cards = [...roster.querySelectorAll(".os__card")], i = cards.indexOf(document.activeElement);
    if (i < 0) return;
    const cols = Math.max(1, Math.round(roster.clientWidth / cards[0].offsetWidth));
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = cards[Math.min(cards.length - 1, Math.max(0, i + step))];
    next.focus(); pick(next.dataset.op);
  });

  drawRoster(); drawBuild();
  // Opened from the Teams screen: show a way back to the same team. Hidden again once you leave this page.
  const back = $("#osBack");
  back.addEventListener("click", () => { location.hash = "teams"; });
  addEventListener("hashchange", () => { if (location.hash !== "#operators") back.hidden = true; });
  window.TT.pickOp = (n, opts) => {
    f.q = ""; $("#ttQ").value = ""; drawRoster(); pick(n, true);
    back.hidden = !(opts && opts.from === "teams");
    // Coming from another page this view is still hidden, and hidden panels ignore scrollTop.
    // Reset again once it's on screen so the new build starts at the top.
    const top = () => { build.scrollTop = 0; const c = roster.querySelector(".os__card.on"); if (c) c.scrollIntoView({ block: "nearest" }); };
    addEventListener("hashchange", () => requestAnimationFrame(top), { once: true });
    requestAnimationFrame(() => requestAnimationFrame(top));
  };
  window.TT.builds = BUILDS;
})();

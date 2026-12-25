#!/usr/bin/env python3
"""NIGHTSHIFT: FACILITY ZERO — master asset register builder (Production V1 list, 24 Dec 2026).

Generates docs/nightshift/asset-register.json and docs/nightshift/master-asset-list.md from the
pasted Master Asset List (Production V1). Rows keep the list's own IDs where it gives one
(CHAR-B001, MAP-A001, MAP-D001, ESC-001, OBJ-001). Rows without an ID get a stable register ID
(prefix + number) so they can be tracked. Nothing here invents scope: qty is the count the list
states ("Unique models needed", "Unique assets").
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
DATE = "2026-12-24"


def fixed(items):
    out = []
    for it in items:
        parts = it.split("|")
        out.append({"id": parts[0], "name": parts[1], "qty": 1, "note": parts[2] if len(parts) > 2 else ""})
    return out


def seq(prefix, names, start=1):
    out = []
    for i, n in enumerate(names):
        if isinstance(n, tuple):
            out.append({"id": f"{prefix}{start + i:03d}", "name": n[0], "qty": n[1], "note": n[2] if len(n) > 2 else ""})
        else:
            out.append({"id": f"{prefix}{start + i:03d}", "name": n, "qty": 1, "note": ""})
    return out


BEAST = [
    "CHAR-B001|Beast full body|Main rigged character",
    "CHAR-B002|Beast head|Detailed face and jaw",
    "CHAR-B003|Beast upper torso|Main body geometry",
    "CHAR-B004|Beast lower body|Legs and feet",
    "CHAR-B005|Beast left arm|Main rig",
    "CHAR-B006|Beast right arm|Main rig",
    "CHAR-B007|Beast hands|Claws and fingers",
    "CHAR-B008|Beast feet|Footstep and contact geometry",
    "CHAR-B009|Beast back attachment|Unique silhouette feature",
    "CHAR-B010|Beast shoulder attachment|Optional cosmetic",
    "CHAR-B011|Beast alternate head|Future cosmetic",
    "CHAR-B012|Beast alternate body skin|Future cosmetic",
    "CHAR-B013|Beast capture appendage|Capture interaction",
    "CHAR-B014|Beast attack hitbox rig|Server-aligned hit detection",
    "CHAR-B015|Beast interaction rig|Objective and door interaction",
    "CHAR-B016|Beast shadow/cast silhouette|Presentation",
    "CHAR-B017|Beast lobby pose|Showcase animation",
    "CHAR-B018|Beast portrait|UI icon",
    "CHAR-B019|Beast selection icon|Role selection",
    "CHAR-B020|Beast ability icons|3 launch abilities",
]
SURVIVOR = [
    "CHAR-S001|Survivor base body", "CHAR-S002|Survivor head", "CHAR-S003|Survivor hair base",
    "CHAR-S004|Survivor face set", "CHAR-S005|Survivor torso clothing", "CHAR-S006|Survivor pants",
    "CHAR-S007|Survivor shoes", "CHAR-S008|Survivor backpack", "CHAR-S009|Survivor wrist accessories",
    "CHAR-S010|Survivor belt", "CHAR-S011|Survivor flashlight attachment", "CHAR-S012|Survivor tool attachment",
    "CHAR-S013|Survivor downed body rig", "CHAR-S014|Survivor revive interaction rig",
    "CHAR-S015|Survivor escape animation rig", "CHAR-S016|Survivor lobby showcase",
    "CHAR-S017|Survivor portrait", "CHAR-S018|Survivor selection icon",
]
ARCH = [
    "MAP-A001|Standard corridor wall|Unique models needed: 8", "MAP-A002|Damaged corridor wall|4",
    "MAP-A003|Reinforced corridor wall|4", "MAP-A004|Corner wall|4", "MAP-A005|Interior partition|6",
    "MAP-A006|Large room wall|4", "MAP-A007|Facility exterior wall|6", "MAP-A008|Floor panel|8",
    "MAP-A009|Damaged floor panel|4", "MAP-A010|Metal grated floor|3", "MAP-A011|Concrete floor|3",
    "MAP-A012|Ceiling panel|6", "MAP-A013|Exposed ceiling|4", "MAP-A014|Ceiling support|4",
    "MAP-A015|Structural beam|6", "MAP-A016|Concrete pillar|4", "MAP-A017|Steel pillar|3",
    "MAP-A018|Wall corner trim|4", "MAP-A019|Floor trim|4", "MAP-A020|Ceiling trim|4",
    "MAP-A021|Staircase|3", "MAP-A022|Stair landing|2", "MAP-A023|Ramp|3", "MAP-A024|Catwalk|4",
    "MAP-A025|Catwalk railing|6", "MAP-A026|Maintenance platform|3", "MAP-A027|Loading bay structure|2",
    "MAP-A028|Ventilation shaft entrance|4", "MAP-A029|Wall recess|3", "MAP-A030|Structural breach|4",
]
DOORS = [
    "MAP-D001|Standard steel door", "MAP-D002|Reinforced security door", "MAP-D003|Sliding laboratory door",
    "MAP-D004|Emergency blast door", "MAP-D005|Maintenance hatch", "MAP-D006|Ventilation access hatch",
    "MAP-D007|Double industrial door", "MAP-D008|Locked door panel", "MAP-D009|Broken door", "MAP-D010|Door frame",
    "MAP-D011|Door hinge", "MAP-D012|Door handle", "MAP-D013|Door lock mechanism", "MAP-D014|Door control panel",
    "MAP-D015|Window frame", "MAP-D016|Reinforced observation window", "MAP-D017|Broken glass window",
    "MAP-D018|Emergency exit door", "MAP-D019|Security gate", "MAP-D020|Rolling industrial shutter",
    "MAP-D021|Survivor vault obstacle", "MAP-D022|Beast vault obstacle", "MAP-D023|Climbable railing",
    "MAP-D024|Escape route barricade", "MAP-D025|Door destruction/breach attachment",
]
ROOMS = [
    "MAP-R001|Research Lab|Tables, test equipment, glass partitions, specimen cabinets",
    "MAP-R002|Power Station|Generators, control panels, power conduits, transformers",
    "MAP-R003|Maintenance Sector|Tool benches, repair equipment, spare parts, pipework",
    "MAP-R004|Security Control|Monitor wall, console desk, camera equipment, alarm panels",
    "MAP-R005|Storage Sector|Crates, shelves, containers, lockers, pallets",
    "MAP-R006|Evacuation Zone|Escape terminal, emergency lights, exit doors, staging area",
]
PROPS = [
    ("Tables", 6), ("Workbenches", 4), ("Desks", 4), ("Chairs", 4), ("Stools", 3), ("Lockers", 6),
    ("Cabinets", 6), ("Shelves", 5), ("Storage crates", 8), ("Metal boxes", 5), ("Plastic containers", 4),
    ("Pallets", 4), ("Carts", 3), ("Trolleys", 3), ("Trash bins", 4), ("Waste containers", 3),
    ("Medical cabinets", 3), ("File cabinets", 3), ("Tool cabinets", 3), ("Server racks", 4),
    ("Computer towers", 3), ("Computer monitors", 6), ("Keyboards", 3), ("Control consoles", 5),
    ("Laboratory microscopes", 2), ("Laboratory equipment", 8), ("Specimen containers", 6), ("Glass tubes", 4),
    ("Chemical storage bottles", 8), ("Gas cylinders", 4), ("Warning barriers", 4), ("Portable work lights", 4),
    ("Floor cleaning equipment", 3), ("Wall clocks", 3), ("Security cameras", 6), ("Intercom speakers", 4),
    ("Fire extinguishers", 4), ("Emergency cabinets", 3), ("Wall-mounted phones", 2), ("Bulletin boards", 3),
    ("Notice holders", 4), ("Facility signage models", 12),
]
OBJ_TYPES = [
    "OBJ-001|Power Restoration|Generator, fuse panel, power cables, fuse",
    "OBJ-002|Terminal Reboot|Terminal, monitor, keyboard, access card",
    "OBJ-003|Pressure Stabilization|Valve assembly, pressure gauge, pipes",
    "OBJ-004|Security Override|Security console, control panel, keypad",
    "OBJ-005|Emergency Evacuation|Escape terminal, control switch, door mechanism",
]
OBJ_PARTS = [
    "Generator main body", "Generator control module", "Generator fuel tank", "Generator engine housing",
    "Generator exhaust", "Generator cable attachments", "Generator indicator lamps", "Generator repair access panel",
    "Generator repair tools", "Fuse box enclosure", "Fuse box door", "Fuse holder", "Fuse variants",
    "Electrical breaker", "Power distribution cabinet", "Cable connector", "Cable bundle", "Cable conduit",
    "Terminal housing", "Terminal monitor", "Terminal keyboard", "Terminal power module", "Terminal data drive",
    "Terminal access card reader", "Pressure valve wheel", "Valve housing", "Pressure gauge", "Pipe connector",
    "Pipe segment", "Pipe elbow", "Pipe junction", "Pressure release handle", "Security override console",
    "Security keypad", "Security card reader", "Security access card", "Security circuit board",
    "Emergency evacuation panel", "Emergency control switch", "Escape gate mechanism", "Escape control terminal",
    "Escape door motor", "Objective interaction screen assets", "Objective completion effect assets",
]
TOOLS = [
    "TOOL-S001|Flashlight|Visibility and exploration", "TOOL-S002|Flashlight battery|Optional pickup",
    "TOOL-S003|Repair wrench|Objective interaction", "TOOL-S004|Portable fuse|Objective interaction",
    "TOOL-S005|Keycard|Locked access", "TOOL-S006|Medical kit|Recovery interaction",
    "TOOL-S007|Noise maker|Distraction", "TOOL-S008|Portable radio|Team communication mechanic",
    "TOOL-S009|Tool bag|Cosmetic or carry animation", "TOOL-S010|Emergency beacon|Event/escape interaction",
]
BEAST_PROPS = [
    "Capture station", "Capture restraints", "Capture animation attachment", "Ability activation effect",
    "Pulse Scan visual", "Lockdown visual", "Echo visual", "Ability targeting decal", "Ability impact effect",
    "Ability cooldown icon", "Beast tracking marker", "Beast detection indicator", "Disturbance investigation indicator",
]
ESCAPE = [
    "ESC-001|Escape door", "ESC-002|Escape door frame", "ESC-003|Escape control terminal", "ESC-004|Escape keypad",
    "ESC-005|Escape status indicator", "ESC-006|Escape countdown screen", "ESC-007|Emergency warning lamp",
    "ESC-008|Evacuation sign", "ESC-009|Escape route barrier", "ESC-010|Escape tunnel", "ESC-011|Escape staircase",
    "ESC-012|Escape elevator", "ESC-013|Elevator doors", "ESC-014|Elevator control panel", "ESC-015|Elevator interior",
    "ESC-016|Emergency transport bay", "ESC-017|Escape vehicle exterior", "ESC-018|Escape vehicle interior",
    "ESC-019|Escape destination door", "ESC-020|Escape success scene props",
]
EVENTS = [
    ("Power Failure", 1, "Circuit breaker, blackout lighting setup, emergency lamps"),
    ("Emergency Lockdown", 1, "Lockdown control panel, security shutters, warning signs"),
    ("Ventilation Failure", 1, "Vent fan, vent cover, smoke emitter setup"),
    ("Security Breach", 1, "Breach door, broken panel, damaged cables"),
    ("Evacuation Warning", 1, "Alarm speaker, evacuation lights, alert screen, emergency signage"),
]
EVENT_PROPS = [
    "Electrical sparks", "Power surge effect", "Broken electrical panel", "Smoke vent", "Steam pipe",
    "Emergency red light", "Flashing warning light", "Hazard indicator", "Warning screen", "Facility PA speaker",
    "Alarm control module", "Falling debris pieces", "Loose cable bundle", "Flickering light fixture",
    "Emergency door override", "Ventilation fan assembly", "Ventilation control panel", "Broken wall attachment",
    "Damaged ceiling attachment", "Event-specific interaction indicator",
]
LIGHTS = [
    "Ceiling fluorescent fixture", "Broken fluorescent fixture", "Emergency red fixture", "Emergency green fixture",
    "Wall-mounted light", "Industrial spotlight", "Security spotlight", "Floor warning light", "Pipe-mounted light",
    "Laboratory task light", "Portable work light", "Exit sign light", "Elevator light", "Control room monitor light",
]
VFX = [
    "Light flicker effect", "Light failure effect", "Electrical spark effect", "Electrical arc effect", "Steam burst",
    "Ventilation smoke", "Dust particles", "Ambient haze", "Emergency alarm flash", "Power surge flash",
    "Door opening effect", "Door closing effect", "Beast ability activation effect", "Beast tracking effect",
    "Capture effect", "Survivor downed effect", "Revive effect", "Escape activation effect", "Escape completion effect",
    "Facility event transition effect", "Objective completion effect", "Objective failure effect",
]
HOSPITAL_ARCH = [
    "Hospital corridor wall kit", "Hospital floor tile kit", "Hospital ceiling tile kit", "Hospital door kit",
    "Patient room door", "Isolation room door", "Operating room door", "Hospital stairwell", "Hospital elevator",
    "Hospital nurse station", "Medical wing entrance", "Hospital basement entrance", "Hospital exterior entrance",
    "Emergency room entrance", "Hospital loading bay",
]
HOSPITAL_PROPS = [
    "Hospital bed", "Hospital gurney", "Patient wheelchair", "IV stand", "IV bag", "Medical monitor", "ECG monitor",
    "Oxygen tank", "Oxygen mask", "Medical cabinet", "Medicine trolley", "Surgical table", "Surgical lamp",
    "Medical instrument tray", "Surgical tool set", "Blood storage refrigerator", "Medical specimen container",
    "Hospital desk", "Hospital computer", "Hospital waiting chairs", "Hospital privacy screen", "Patient curtain",
    "Patient locker", "Hospital laundry cart", "Hospital waste bin", "Hospital biohazard container",
    "Medical emergency panel", "Hospital intercom", "Nurse station console", "Hospital call button",
    "Hospital alarm panel",
]
HOSPITAL_OBJ = [
    "Medical power restoration unit", "Oxygen system control", "Emergency patient transfer terminal",
    "Hospital security override", "Hospital evacuation control",
]
PLANT_ARCH = [
    "Factory wall kit", "Factory floor kit", "Factory ceiling kit", "Factory loading bay", "Factory office",
    "Factory catwalk", "Factory maintenance walkway", "Factory stairwell", "Factory security gate",
    "Factory conveyor corridor", "Factory storage sector", "Factory machine room", "Factory control room",
    "Factory exterior entrance",
]
PLANT_PROPS = [
    "Conveyor belt", "Conveyor motor", "Conveyor control panel", "Industrial press", "Processing machine",
    "Hydraulic piston", "Industrial crusher", "Industrial hopper", "Industrial sorting machine", "Industrial cutting machine",
    "Industrial pump", "Industrial tank", "Industrial mixer", "Industrial pipe assembly", "Industrial exhaust fan",
    "Industrial ventilation duct", "Industrial chain", "Industrial pulley", "Industrial gear assembly",
    "Industrial warning sign", "Factory safety barrier", "Factory workbench", "Factory tool rack",
    "Factory storage drum", "Factory shipping crate", "Factory forklift", "Factory pallet jack", "Factory cargo trolley",
    "Factory loading container", "Factory overhead crane", "Factory control console",
]
PLANT_OBJ = [
    "Processing system control", "Conveyor system restart", "Hydraulic pressure restoration",
    "Factory security override", "Emergency plant evacuation",
]
LOBBY_3D = [
    "Lobby floor", "Lobby wall kit", "Lobby ceiling kit", "Lobby entrance door", "Lobby exit door", "Lobby desk",
    "Lobby terminal", "Lobby waiting chairs", "Lobby character showcase platform", "Beast showcase containment chamber",
    "Survivor showcase platform", "Character selection stand", "Cosmetic preview stand", "Matchmaking console",
    "Party formation display", "Map voting console", "Lobby screen", "Lobby countdown display", "Lobby status board",
    "Lobby lighting rig", "Lobby decorative props", "Lobby background scenery", "Lobby logo display", "Lobby wall signage",
]
LOBBY_MENU = [
    "Nightshift logo", "Facility Zero subtitle logo", "Main menu background", "Main menu character render",
    "Beast key art", "Survivor key art", "Play button icon", "Customize button icon", "Store button icon",
    "Settings button icon", "Credits button icon", "Party button icon", "Update announcement graphic",
    "Loading screen background", "Loading screen tips", "Game version badge", "Menu transition effect",
]
LOBBY_SOCIAL = [
    "Player card", "Party leader indicator", "Party member indicator", "Invite icon", "Friend status icon",
    "Matchmaking indicator", "Match found graphic", "Ready indicator", "Not ready indicator", "Team role icon",
    "Beast role icon", "Survivor role icon", "Map vote icon", "Player level badge", "Player profile portrait",
    "Spectator indicator", "Voice/chat status indicator",
]
HUD = [
    "Health indicator", "Stamina indicator", "Sprint indicator", "Downed-state indicator", "Revive progress indicator",
    "Objective progress indicator", "Objective tracker", "Escape progress indicator", "Match timer", "Survivor count",
    "Beast status", "Disturbance meter", "Disturbance threshold indicator", "Disturbance warning icon",
    "Noise source indicator", "Directional Beast clue indicator", "Interaction prompt", "Hold interaction progress",
    "Escape countdown", "Facility event alert", "Item slot frame", "Item icon frame", "Ability icon frame",
    "Ability cooldown indicator", "Spectator interface", "Teammate status panel", "Teammate downed indicator",
    "Teammate rescue indicator", "Match status notification",
]
ICONS = [
    "Flashlight", "Fuse", "Wrench", "Keycard", "Medical kit", "Noise maker", "Radio", "Objective", "Generator",
    "Terminal", "Valve", "Security override", "Escape", "Beast", "Survivor", "Capture", "Downed", "Revive", "Sprint",
    "Stamina", "Disturbance", "Noise", "Warning", "Lockdown", "Blackout", "Power failure", "Security breach",
    "Ventilation failure", "Evacuation", "Victory", "Defeat", "XP", "Credits", "Level", "Cosmetic", "Equipped",
    "Locked", "Unlocked", "Store", "Inventory", "Settings", "Back", "Close", "Confirm", "Cancel", "Next", "Previous",
    "Vote", "Party", "Invite", "Ready", "Loading",
]
MENUS = [
    "Main menu", "Matchmaking menu", "Lobby panel", "Party panel", "Character selection panel", "Beast selection panel",
    "Survivor customization panel", "Beast customization panel", "Cosmetic inventory", "Store panel",
    "XP progression panel", "Player profile panel", "Daily challenges panel", "Weekly challenges panel",
    "Match results panel", "Statistics panel", "Settings panel", "Audio settings panel", "Graphics settings panel",
    "Controls settings panel", "Accessibility settings panel", "Tutorial panel", "Objective explanation panel",
    "Spectator panel", "Report player panel", "Server error panel", "Reconnection panel", "Match cancellation panel",
    "Loading screen panel", "Update announcement panel",
]
UI_KIT = [
    "Primary font", "Secondary font", "Numeric font", "Title text style", "Body text style", "Button text style",
    "Warning text style", "Small label text style", "Header divider", "Panel border", "Panel corner detail",
    "Button frame", "Button hover state", "Button pressed state", "Button disabled state", "Scrollbar", "Tooltip frame",
    "Notification frame", "Popup frame", "Modal overlay", "Progress bar", "Progress bar fill", "Slider", "Toggle",
    "Checkbox", "Radio button", "Dropdown", "Tab indicator", "Selection outline", "Focus outline", "Loading spinner",
    "Cursor/interaction indicator", "Toast notification", "Confirmation popup",
]
COS_SURV = [("Hairstyles", 8), ("Head accessories", 8), ("Face designs", 8), ("Tops", 8), ("Pants", 8),
            ("Shoe designs", 8), ("Backpacks", 8), ("Wrist accessories", 8), ("Belt accessories", 8),
            ("Flashlight skins", 8), ("Tool skins", 8), ("Emotes", 8), ("Victory poses", 8)]
COS_BEAST = [("Alternate heads", 4), ("Alternate body skins", 4), ("Claw variants", 4), ("Back attachments", 4),
             ("Shoulder attachments", 4), ("Capture effects", 4), ("Ability effects", 4), ("Chase effects", 4),
             ("Victory animations", 4), ("Lobby showcase poses", 4)]
PROG = [
    "XP icon", "Credits icon", "Level badge", "Level-up animation", "XP gain animation", "Challenge completion animation",
    "Reward popup", "Cosmetic unlock animation", "Store purchase confirmation", "New item notification",
    "Inventory category icons", "Equipped item marker", "Locked item marker", "Item rarity frame", "Item preview background",
    "Daily reward panel", "Weekly reward panel", "Challenge card", "Challenge progress bar", "Achievement badge",
    "Achievement unlock notification",
]
AMB = [
    "Main facility ambience loop", "Research lab ambience", "Power station ambience", "Maintenance ambience",
    "Security room ambience", "Storage ambience", "Evacuation zone ambience", "Ventilation ambience", "Electrical hum",
    "Fluorescent buzz", "Distant machinery", "Metal structure creaking", "Pipe vibration", "Water dripping",
    "Distant impact", "Facility rumble", "Wind through damaged structure", "Ambient creature sound",
    "Distant alarm ambience",
]
SUR_SFX = [
    "Walk footsteps", "Sprint footsteps", "Crouch footsteps", "Metal floor footsteps", "Concrete floor footsteps",
    "Grated floor footsteps", "Water footsteps", "Landing", "Jump", "Vault", "Door open", "Door close", "Door slam",
    "Locker open", "Locker close", "Objective interaction", "Generator repair", "Terminal interaction", "Valve turning",
    "Fuse insertion", "Security override", "Escape terminal activation", "Flashlight activation", "Item pickup",
    "Item drop", "Item use", "Stamina exhausted", "Injured breathing", "Downed breathing", "Revive start",
    "Revive completion", "Escape success", "Fear reaction", "Stun reaction", "Capture reaction", "Victory reaction",
    "Defeat reaction",
]
BEAST_SFX = [
    "Beast idle breathing", "Beast walk footsteps", "Beast sprint footsteps", "Beast turn", "Beast attack windup",
    "Beast attack swing", "Beast attack hit", "Beast attack miss", "Beast roar", "Beast growl", "Beast detection sound",
    "Beast tracking sound", "Beast ability activation", "Beast ability cooldown", "Beast stun reaction",
    "Beast capture sound", "Beast victory sound", "Beast defeat sound", "Beast chase loop", "Beast nearby warning",
    "Beast distant warning",
]
EVT_SFX = [
    "Power failure", "Power restored", "Emergency alarm", "Lockdown announcement", "Security breach alarm",
    "Ventilation failure", "Pressure warning", "Electrical surge", "Electrical sparks", "Machine startup",
    "Machine shutdown", "Escape sequence start", "Escape countdown", "Escape door opening", "Escape door closing",
    "Escape successful", "Escape failed", "Objective complete", "Objective failure", "Facility event start",
    "Facility event end",
]
UI_SFX = [
    "Main menu music", "Lobby music", "Match intro music", "Survivor tension music", "Beast chase music",
    "Final escape music", "Victory music", "Defeat music", "Level-up music", "Reward music", "Button click",
    "Button hover", "Menu transition", "Panel open", "Panel close", "Purchase confirmation", "Cosmetic unlock",
    "Challenge completion", "Match found", "Player ready", "Warning notification", "Objective notification",
    "Escape notification",
]
TECH_CHAR = [
    "Beast rig", "Survivor rig", "Character hitbox setup", "Character collision configuration",
    "Character attachment points", "Character animation controller", "Character state configuration",
    "Beast attack hitboxes", "Survivor downed-state configuration", "Revive interaction configuration",
    "Character customization configuration",
]
TECH_MAP = [
    "Modular map placement library", "Collision geometry", "Navigation and traversal markers", "Objective spawn markers",
    "Escape spawn markers", "Beast spawn markers", "Survivor spawn markers", "Event trigger markers",
    "Sound emitter placements", "Lighting configuration", "Map bounds", "Out-of-bounds recovery system",
    "Map validation configuration", "Randomized objective placement", "Randomized event placement",
    "Map variation configuration", "Server-side map generation or selection",
]
TECH_GAME = [
    "Interaction system", "Objective system", "Escape system", "Beast ability system", "Disturbance system",
    "Detection system", "Capture system", "Downed-state system", "Revive system", "Match state system",
    "Matchmaking system", "Party system", "Spectator system", "Progression system", "Challenge system",
    "Cosmetic inventory system", "Store system", "Reward system", "Statistics system", "Analytics events", "Save data",
    "Server validation", "Anti-exploit checks", "Mobile controls", "Accessibility configuration",
]
META = [
    "Asset ID", "Asset name", "Asset category", "Asset owner", "Blender source file", "Roblox export file",
    "Scale reference", "Pivot location", "Material assignments", "Texture assignments", "Collision configuration",
    "LOD configuration if applicable", "Performance budget", "Animation compatibility", "Map compatibility",
    "Asset version", "Quality-control status", "Reuse permissions within Nightshift",
]
BL_REQ = [
    "Original geometry; no generic toolbox asset dependency", "Correct Roblox character and environment scale",
    "Clean topology and appropriate polygon density", "Consistent pivots and origins",
    "Separate meshes for independently animated or interactive parts", "Proper UV mapping for textured assets",
    "Materials named consistently", "Texture atlases where practical",
    "Collision geometry separated from visual geometry", "Modular architecture with proper snap dimensions",
    "LODs for large or complex assets where needed", "No unnecessary hidden geometry", "No excessive material slots",
    "Roblox-ready FBX or glTF exports where supported", "Source .blend files retained",
    "Asset previews and thumbnails generated", "Every interactive asset tested inside Roblox Studio",
]
ITERATIONS = [
    ("Complete GDD, gameplay rules, asset specifications, and production architecture", 1, "Iteration 1"),
    ("Original Blender asset library, Beast, Survivors, Sector 09 environment, objectives, props, and first playable map", 1, "Iteration 2"),
    ("Gameplay systems, interactions, abilities, objectives, escape, and character animation integration", 1, "Iteration 3"),
    ("UI, audio, VFX, cosmetics, map events, atmosphere, and presentation polish", 1, "Iteration 4"),
    ("QA, optimization, balancing, retention improvements, monetization integration, and release", 1, "Iteration 5"),
]

SECTIONS = [
    ("characters", "1. Character and creature assets", [
        ("Beast — primary launch character", "CHAR-B", fixed(BEAST)),
        ("Survivor characters", "CHAR-S", fixed(SURVIVOR)),
        ("Beast animation assets (21)", "ANIM-B", seq("ANIM-B", [
            "Idle", "Walk", "Sprint", "Sprint start", "Sprint stop", "Turn in place", "Attack windup", "Attack",
            "Attack recovery", "Missed attack", "Hit reaction", "Stun", "Door interaction", "Vault", "Capture",
            "Victory", "Defeat", "Lobby idle", "Ability activation", "Ability cooldown reaction",
            "Footstep contact animations"])),
        ("Survivor animation library (24 + Beast set above)", "ANIM-S", seq("ANIM-S", [
            "Survivor idle", "Survivor walk", "Survivor sprint", "Survivor crouch", "Survivor crouch-walk",
            "Survivor jump", "Survivor land", "Survivor vault", "Survivor stumble", "Survivor fear reaction",
            "Survivor flashlight aim", "Survivor tool use", "Survivor objective repair", "Survivor carry object",
            "Survivor injured movement", "Survivor downed crawl", "Survivor downed idle", "Survivor revive teammate",
            "Survivor revived", "Survivor captured", "Survivor escape", "Survivor victory", "Survivor defeat",
            "Survivor emote set"])),
        ("Starter cosmetic set (modular, not separate rigs)", "COSM-S", seq("COSM-S", [
            ("Original head/hair combinations", 4), ("Original clothing sets", 4), ("Shoe variants", 4),
            ("Backpack variants", 4), ("Accessory sets", 4), ("Face/expression variants", 8),
            ("Colorway variations per compatible cosmetic set", 4)])),
    ]),
    ("sector09", "2. Sector 09 — complete launch map model list", [
        ("Facility architecture", "MAP-A", fixed(ARCH)),
        ("Doors and traversal structures", "MAP-D", fixed(DOORS)),
        ("Sector 09 rooms (room kits)", "MAP-R", fixed(ROOMS)),
        ("Facility props (42 categories, 185 unique assets)", "PROP", seq("PROP", PROPS)),
        ("Five launch objective types", "OBJ", fixed(OBJ_TYPES)),
        ("Objective-specific components", "OBJ-C", seq("OBJ-C", OBJ_PARTS)),
        ("Survivor gameplay tools", "TOOL-S", fixed(TOOLS)),
        ("Beast gameplay props", "PROP-B", seq("PROP-B", BEAST_PROPS)),
    ]),
    ("escape", "3. Escape system assets", [
        ("Escape system models", "ESC", fixed(ESCAPE)),
    ]),
    ("events", "4. Facility event assets", [
        ("Five launch events", "EVT", seq("EVT", EVENTS)),
        ("Environmental event props", "EVP", seq("EVP", EVENT_PROPS)),
    ]),
    ("atmosphere", "5. Lighting and atmosphere assets", [
        ("Physical light fixtures", "LGT", seq("LGT", LIGHTS)),
        ("Environmental VFX", "VFX", seq("VFX", VFX)),
    ]),
    ("future", "6. Future map asset kits", [
        ("Blackwater Hospital — architecture", "HOS-A", seq("HOS-A", HOSPITAL_ARCH)),
        ("Blackwater Hospital — room props", "HOS-P", seq("HOS-P", HOSPITAL_PROPS)),
        ("Blackwater Hospital — objective assets", "HOS-O", seq("HOS-O", HOSPITAL_OBJ)),
        ("The Processing Plant — architecture", "PLA-A", seq("PLA-A", PLANT_ARCH)),
        ("The Processing Plant — industrial props", "PLA-P", seq("PLA-P", PLANT_PROPS)),
        ("The Processing Plant — objective assets", "PLA-O", seq("PLA-O", PLANT_OBJ)),
    ]),
    ("lobby", "7. Lobby, main menu, and social assets", [
        ("Lobby 3D assets", "LOB-3D", seq("LOB-3D", LOBBY_3D)),
        ("Main menu graphics", "LOB-MENU", seq("LOB-MENU", LOBBY_MENU)),
        ("Social and matchmaking assets", "LOB-SOC", seq("LOB-SOC", LOBBY_SOCIAL)),
    ]),
    ("ui", "8. UI and HUD asset library", [
        ("Main HUD", "UI-HUD", seq("UI-HUD", HUD)),
        ("UI icons", "UI-ICO", seq("UI-ICO", ICONS)),
        ("Menus and panels", "UI-MENU", seq("UI-MENU", MENUS)),
        ("UI typography and layout assets", "UI-KIT", seq("UI-KIT", UI_KIT)),
    ]),
    ("progression", "9. Progression and cosmetic assets", [
        ("Survivor cosmetic library (items per category)", "COS-S", seq("COS-S", COS_SURV)),
        ("Beast cosmetic library (items per category)", "COS-B", seq("COS-B", COS_BEAST)),
        ("Progression graphics", "PROG", seq("PROG", PROG)),
    ]),
    ("audio", "10. Audio asset library", [
        ("Facility ambience", "AUD-AMB", seq("AUD-AMB", AMB)),
        ("Survivor sound library", "AUD-SUR", seq("AUD-SUR", SUR_SFX)),
        ("Beast sound library", "AUD-BST", seq("AUD-BST", BEAST_SFX)),
        ("Facility events", "AUD-EVT", seq("AUD-EVT", EVT_SFX)),
        ("UI and music", "AUD-UI", seq("AUD-UI", UI_SFX)),
    ]),
    ("tech", "11. Technical assets and Roblox implementation", [
        ("Character systems", "TECH-CHAR", seq("TECH-CHAR", TECH_CHAR)),
        ("Map systems", "TECH-MAP", seq("TECH-MAP", TECH_MAP)),
        ("Gameplay systems", "TECH-GAME", seq("TECH-GAME", TECH_GAME)),
        ("Asset metadata fields (every asset)", "META", seq("META", META)),
    ]),
    ("blender", "12. Blender production and export requirements (every model)", [
        ("Required for every model", "BL-REQ", seq("BL-REQ", BL_REQ)),
    ]),
    ("plan", "13. Five-iteration asset production plan", [
        ("Iterations", "ITER", seq("ITER", ITERATIONS)),
    ]),
]

# Links to NS_ models that already exist in C:/Users/zelly/New folder/blender/exports (kits 1 + 2).
# A linked master row is NOT complete unless its qty is fully covered; status stays not_started and
# the link is shown as "kit asset exists".
EXISTING = {
    "MAP-A001": ["NS_Wall_16x12_Solid", "NS_Wall_16x12_Door8", "NS_Wall_16x12_Window4", "NS_Corridor_Wall_16x12_Ribbed"],
    "MAP-A004": ["NS_Wall_Corner_In", "NS_Wall_Corner_Out"],
    "MAP-A008": ["NS_Floor_Tile_16x16"],
    "MAP-A012": ["NS_Ceiling_Tile_16x16"],
    "MAP-A013": ["NS_Corridor_Ceiling_Ribbed"],
    "MAP-A016": ["NS_Pillar_2x2x12"],
    "MAP-A028": ["NS_Vent_Grille_4x2", "NS_CrawlTunnel_8x5.5_Straight", "NS_CrawlTunnel_8x5.5_Mouth"],
    "MAP-D001": ["NS_Door_8x10"], "MAP-D007": ["NS_Door_Double_16x10"], "MAP-D020": ["NS_Shutter_8x10"],
    "PROP-004": ["NS_Bench_Waiting"], "PROP-006": ["NS_Locker_Empty", "NS_Locker_Hide"],
    "PROP-003": ["NS_Desk_Console_Small"], "PROP-008": ["NS_Shelf_Storage"], "PROP-009": ["NS_Crate_Single", "NS_Crate_Stack_A"],
    "PROP-015": ["NS_Barrel_Hazard"], "PROP-016": ["NS_Med_Cabinet"], "PROP-019": ["NS_Server_Rack"],
    "OBJ-001": ["NS_PowerRelay_Box"], "OBJ-002": ["NS_Terminal_Restoration"], "OBJ-003": ["NS_PressureControlStation"],
    "OBJ-004": ["NS_SecurityAccess_Reader"], "OBJ-005": ["NS_EvacConsole_Final"],
    "TOOL-S007": ["NS_SoundTrap_Device"], "PROP-B005": ["NS_EchoPulse_Ring"], "PROP-B007": ["NS_FalseSilence_Aura"],
    "ESC-007": ["NS_EvacBeacon"], "ESC-012": ["NS_ExtractionLiftPad"], "LGT-001": ["NS_FlickerLight_Ceiling"],
    "LGT-003": ["NS_EmergencyLight_Wall"], "OBJ-C-029": ["NS_PipeRun_Ceiling_16"],
    "CHAR-B001": ["NS_Hunter_Warden_Blockout"],
}

# Kit 3 (built 24 Dec 2026 by blender/scripts/build_kit3.py) -> master rows.
KIT3 = {
    "G09": ("NS_MedStim_Cabinet", "PROP-016"), "P04": ("NS_Cart_Crashed", "PROP-013"),
    "P06": ("NS_Chair_Office", "PROP-004"), "P07": ("NS_Medical_Bed", None),
    "P10": ("NS_Generator_Main", "OBJ-C-001"), "P11": ("NS_Broken_Tank_ZeroCore", None),
    "P13": ("NS_PipeValve_Stand", "OBJ-C-025"), "P16": ("NS_Sign_Wing_* (9 meshes)", "PROP-042"),
    "P19": ("NS_VentFan_Big", "EVP-016"), "P21": ("NS_LooseProp_Can", None),
    "P22": ("NS_LooseProp_Toolbox", None), "V01": ("NS_PressureEvent_Puff", "VFX-006"),
}


def build():
    sections = []
    total = 0
    total_units = 0
    for skey, stitle, cats in SECTIONS:
        rows = []
        for ctitle, prefix, rws in cats:
            for r in rws:
                rows.append({
                    "id": r["id"], "name": r["name"], "category": ctitle, "section": skey,
                    "qty": r["qty"], "note": r["note"], "status": "not_started",
                    "existing_kit_assets": EXISTING.get(r["id"], []),
                })
                total += 1
                total_units += r["qty"]
        sections.append({"key": skey, "title": stitle, "rows": rows})
    reg = {
        "meta": {
            "name": "NIGHTSHIFT: FACILITY ZERO — master asset register",
            "list_version": "Production V1",
            "built_utc": DATE,
            "scope": "Launch: Sector 09 + Beast + Survivors + objectives + escape + UI/audio/progression; future kits: Blackwater Hospital, The Processing Plant.",
            "counts": {"rows": total, "units": total_units},
            "status_values": ["not_started", "in_progress", "review", "built", "cut"],
            "scale_rule": "1 Roblox stud = 0.28 m; geometry authored in studs; GLB import scale x3.5714 in Studio (verified for the 7 proof assets).",
            "id_rule": "List IDs kept where given (CHAR-, MAP-, ESC-, OBJ-, TOOL-, ANIM-, COSM-, PROP-, EVT-, EVP-, LGT-, VFX-, HOS-, PLA-, LOB-, UI-, PROG-, AUD-, TECH-, META-, BL-REQ-, ITER-). Rows without an ID get prefix + number. Qty = the count the list states.",
            "existing_project": "C:/Users/zelly/New folder (blender kit 1: 7 assets, kit 2: 34 assets, kit 3: 20 exports; roblox/ place 'Untitled Experience', private).",
            "related_docs": ["docs/04_BLENDER_ASSET_PRODUCTION.md (58-asset Blender list)", "trackers/asset_inventory.csv", "trackers/production_backlog.csv"],
        },
        "sections": sections,
        "links": {"existing": EXISTING, "kit3": {k: {"asset": v[0], "master_row": v[1]} for k, v in KIT3.items()}},
    }
    return reg


def md(reg):
    L = ["# NIGHTSHIFT: FACILITY ZERO — Master Asset List (Production V1)", "",
         f"Register built {reg['meta']['built_utc']}. Rows: {reg['meta']['counts']['rows']}. Units (rows x qty): {reg['meta']['counts']['units']}. "
         "Status is tracked in `asset-register.json` (edit with `track.py`).", ""]
    for s in reg["sections"]:
        L += [f"## {s['title']}", "", "| ID | Asset | Qty | Note | Kit asset exists |", "| --- | --- | --- | --- | --- |"]
        for r in s["rows"]:
            L.append(f"| {r['id']} | {r['name']} | {r['qty']} | {r['note']} | {', '.join(r['existing_kit_assets'])} |")
        L.append("")
    return "\n".join(L)


if __name__ == "__main__":
    reg = build()
    with open(os.path.join(HERE, "asset-register.json"), "w", encoding="utf-8") as f:
        json.dump(reg, f, indent=1)
    with open(os.path.join(HERE, "master-asset-list.md"), "w", encoding="utf-8") as f:
        f.write(md(reg))
    print("rows", reg["meta"]["counts"]["rows"], "units", reg["meta"]["counts"]["units"])
    for s in reg["sections"]:
        print(f"  {s['key']:12s} rows {len(s['rows']):3d}")

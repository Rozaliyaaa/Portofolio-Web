/* ==========================================================================
   PROJECT DATA
   --------------------------------------------------------------------------
   One source of truth for the five case studies. The Selected Projects page
   keeps static cards so it still works without JavaScript; the detail
   renderer reads this file.

   Editing notes:
   - `roleSummary` describes the supplied project role. Add specific personal
     work to `contributions` as { title, body } when it is confirmed.
   - `gallery` is for official team artwork and screenshots. Use `assets`
     for original production work such as 3D, UI/UX, or technical art.
   - `facts` values come from the public itch.io page unless noted.
   - `assets` and `breakdowns` are optional. See README.md for their fields
     and where to add confirmed original GLB files and preview images.
   ========================================================================== */

function portfolioModel(project, file, name, description, revision) {
  var base = "assets/projects/" + project + "/";
  return {
    id: file,
    name: name,
    revision: revision,
    description: description,
    preview: base + "contributions/" + file + ".webp",
    model: base + "models/" + file + ".glb",
    width: 720,
    height: 480
  };
}

window.PORTFOLIO_PROJECTS = [
  {
    id: "we-got-this-bro",
    number: "01",
    title: "We Got This Bro!",
    role: "3D Artist",
    url: "https://corneliuz.itch.io/we-got-this-bro",
    hero: {
      src: "assets/images/games/we-got-this-bro/hero.webp",
      original: "assets/images/games/we-got-this-bro/hero.png?v=ac445cca6c",
      alt: "We Got This Bro! logo on orange between an upside-down builder and an armored character.",
      width: 772,
      height: 500,
      caption: "Official cover artwork."
    },
    overview:
      "We Got This Bro! is a chaotic tactical co-op game where survival relies on split-second teamwork. One player becomes The Archer, holding off endless waves of enemies, while the other plays The Builder, rapidly constructing a path to an out-of-reach exit. Shoot fast, build faster, and escape together before you’re overrun.",
    facts: [
      { label: "Status", value: "Vertical Slice" },
      { label: "Format", value: "Local co-op" },
      { label: "Author on itch.io", value: "Corneliuz" }
    ],
    roleSummary: "I modeled the 3D props and structures for the game, from the wooden wheelbarrow and bear trap to the huts and wooden fences.",
    contributions: [],
    assets: [
      portfolioModel("we-got-this-bro", "HouseMedivalType", "Medieval house", "The blue tiled roof stretches over a long, pale facade. Dark timber posts divide the walls into bays, with small windows and a single wooden door set between them."),
      portfolioModel("we-got-this-bro", "Woodenwheelbarrow", "Wooden wheelbarrow", "The box sits low over a single front wheel, and two long handles extend behind it. From the side, you can see the short legs that support the load when the wheelbarrow is set down."),
      portfolioModel("we-got-this-bro", "Hut", "Hut", "This compact cabin is built from stacked logs with their ends exposed at the corners. The steep roof projects beyond the front wall, sheltering the small entrance underneath."),
      portfolioModel("we-got-this-bro", "BearTrap", "Bear trap", "Two toothed jaws form an open ring around the center plate. Seen from above, the narrow bar that holds the plate makes the trap’s mechanism easy to pick out."),
      portfolioModel("we-got-this-bro", "WoodenFenceAll", "Wooden fences", "The set pairs two short fence sections. Both have rough timber posts and horizontal rails, but the diagonal brace gives one section a more patched-together appearance."),
      portfolioModel("we-got-this-bro", "BoxAndBarrel", "Crate and barrel", "A diagonal plank braces the face of the square crate. Two barrels stand upright beside it, while a third rests on a low wooden rack with its open end facing out."),
      portfolioModel("we-got-this-bro", "DirrectionWodenPost", "Wooden signpost", "These two signposts use different shapes to mark a route. One carries a broad rectangular board, while the other ends in a narrow arrow that reads clearly from a distance."),
      portfolioModel("we-got-this-bro", "Haystack", "Haystack", "This hay bale has a compact rectangular shape with rounded corners. Two dark binding straps wrap around the pale block and continue down its sides."),
      portfolioModel("we-got-this-bro", "ArcheryPlank", "Archery plank", "Blue, red, and yellow rings mark the face of the archery target. Rotating the model reveals the angled wooden legs that hold the circular board upright."),
      portfolioModel("we-got-this-bro", "DangerousLog", "Log trap", "Short metal spikes protrude from several sides of the timber. Their pale tips stand out against the dark bark, so the hazard is recognizable even when the log is viewed end-on."),
      portfolioModel("we-got-this-bro", "Log", "Log", "The log has a slightly bent profile and an uneven cut end. Broad, flat faces catch the light differently around its length and give the bark its low-poly shape."),
      portfolioModel("we-got-this-bro", "Stairs", "Stairs", "Two long wooden rails carry a row of evenly spaced rungs. The gaps between the rungs and their overhanging ends give this climbing piece the open profile of a ladder."),
      portfolioModel("we-got-this-bro", "WoodenNoose", "Wooden gallows", "A short stairway leads up to a raised timber platform. At the back, a braced upright supports the overhead beam, leaving the center of the platform open.")
    ],
    gallery: []
  },
  {
    id: "tide-haul",
    number: "02",
    title: "Tide Haul",
    award: "3rd Place · ICONLAB 2026 by HIMA Ilkom UNNES",
    role: "3D Artist & Technical Artist",
    url: "https://nixonnn.itch.io/tide-haul",
    hero: {
      src: "assets/images/games/tide-haul/portfolio-cover.webp",
      original: "assets/images/games/tide-haul/portfolio-cover.png",
      alt: "Tide Haul title beside a suspension bridge and a boat at night.",
      width: 1482,
      height: 828,
      caption: "Official cover artwork."
    },
    overview:
      "Set sail across misty waters in this atmospheric low-poly maritime cleanup adventure where you captain a small salvage vessel across a four-day expedition. Haul in floating debris through timing-based minigames, manage your hunger and stamina before nightfall leaves you stranded, and dock at the harbor to sell recyclables, restock supplies, and restore the forgotten bay day by day.",
    facts: [
      { label: "Status", value: "Vertical Slice" },
      { label: "Platform", value: "Windows" },
      { label: "Genre", value: "Survival, adventure" },
      { label: "Tags", value: "3D, fishing" }
    ],
    roleSummary: "I built the water simulation and set up the lighting for the bay. I also created its fog and cloud systems and integrated the 3D assets into the scene in Unity.",
    contributions: [],
    assets: [
      portfolioModel("tide-haul", "FishermanBoat", "Fishing boat", "An enclosed cabin rises above the hull, with an open working area at the bow. From the side, the tire fenders and upper-deck railings show how the boat is fitted out for the harbor."),
      portfolioModel("tide-haul", "WoodenBoat", "Wooden boat", "Low sides leave the inside of this rowing boat exposed. The crosswise benches divide the hull into sections, and the oars sit along its length."),
      portfolioModel("tide-haul", "AllLampion", "Lanterns", "Three lanterns hang at staggered heights beside a tall post. Their dark frames surround warm yellow panes, making each light easy to distinguish against a dark harbor scene."),
      portfolioModel("tide-haul", "BoxFish", "Fish crate", "This fish crate has an open top and spaced wooden slats around the sides. The corner posts and solid base are visible through the gaps when you turn it.")
    ],
    gallery: [
      {
        src: "assets/images/games/tide-haul/hero.jpg",
        alt: "Tide Haul night scene: a small boat with a lit cabin beside a wooden pier at dusk.",
        width: 1482,
        height: 827,
        caption: "The boat and pier from the official itch.io page."
      },
      {
        src: "assets/images/games/tide-haul/gallery-01.jpg",
        alt: "Tide Haul gameplay: a salvage boat with a lit cabin under a suspension bridge at dusk.",
        width: 1400,
        height: 787,
        caption: "The salvage boat under the bridge at dusk.",
        credit: "Official game image"
      },
      {
        src: "assets/images/games/tide-haul/gallery-02.jpg",
        alt: "Tide Haul gameplay: a red-lit bridge walkway at night with a boat below and a container ship on the water.",
        width: 1400,
        height: 779,
        caption: "The red-lit bridge walkway at night.",
        credit: "Official game image"
      },
      {
        src: "assets/images/games/tide-haul/gallery-03.jpg",
        alt: "Tide Haul gameplay: a streetlight on a dark walkway with red bridge cables and distant lights.",
        width: 909,
        height: 507,
        caption: "A streetlight on the bridge walkway.",
        credit: "Official game image"
      }
    ]
  },
  {
    id: "ngotok-3d",
    number: "03",
    title: "Ngotok 3D",
    role: "3D Artist & Technical Artist",
    url: "https://nixonnn.itch.io/ngotok3d",
    hero: {
      src: "assets/images/games/ngotok-3d/itch-cover.webp",
      original: "assets/images/games/ngotok-3d/itch-cover.png",
      alt: "Ngotok 3D title screen with an otok-otok boat, a collage of boats, and Play and Exit options.",
      width: 1920,
      height: 1080,
      caption: "Official cover artwork."
    },
    overview:
      "Ngotok 3D is a chaotic third-person arcade battle royale where you pilot a classic otok-otok tin boat to outlast rival ships in a frantic bathtub arena. Grab wild power-ups from mystery boxes, manage your dwindling oil and flame before you sink, and survive environmental hazards to claim the title of King of the Tub!",
    facts: [
      { label: "Status", value: "Published" },
      { label: "Platform", value: "HTML5" },
      { label: "Genre", value: "Strategy" },
      { label: "Engine", value: "Unity" },
      { label: "Jam", value: "GAMESEED 2026" }
    ],
    roleSummary: "I built the water simulation in Unity Shader Graph, set up the lights on the boats, and created the visual effects for the torpedoes they fire.",
    contributions: [],
    assets: [
      portfolioModel("ngotok-3d", "NgotokBoat", "Otok-otok boat", "A compact red cabin sits above the dark hull of this otok-otok boat. An Indonesian flag at the stern gives the model a distinctive rear view on the water."),
      portfolioModel("ngotok-3d", "MysteryBoatNgotok", "Mystery boat", "The mystery boat is represented by a yellow box. Dark hooked markings on the sides make it easy to pick out beside the red cabin boat on the selection screen.")
    ],
    gallery: [
      {
        src: "assets/images/games/ngotok-3d/gallery-01.jpg",
        alt: "Ngotok 3D ship selection screen with the prompt 'Press A or D to choose your ship' above several low-poly boats.",
        width: 1400,
        height: 783,
        caption: "Ship selection, showing the otok-otok models.",
        credit: "Official game image"
      },
      {
        src: "assets/images/games/ngotok-3d/gallery-02.jpg",
        alt: "Ngotok 3D gameplay: a burning ship with a smoke trail on teal water.",
        width: 1400,
        height: 783,
        caption: "A burning ship after a hit.",
        credit: "Official game image"
      },
      {
        src: "assets/images/games/ngotok-3d/gallery-03.jpg",
        alt: "Ngotok 3D gameplay: a burning ship and blue smoke during a match.",
        width: 1400,
        height: 781,
        caption: "A burning ship and blue smoke during a match.",
        credit: "Official game image"
      },
      {
        src: "assets/images/games/ngotok-3d/gallery-04.jpg",
        alt: "Ngotok 3D gameplay: the 'Enemy ship destroyed' message above a burning ship.",
        width: 1400,
        height: 779,
        caption: "The 'Enemy ship destroyed' message after a hit.",
        credit: "Official game image"
      }
    ]
  },
  {
    id: "track-bound",
    assetFolder: "trail-bound",
    number: "04",
    title: "Trackbound",
    award: "Top 40 Finalist · GIMERSIA INSPIRE 2026 by EKRAF",
    role: "UI/UX Designer & Technical Artist",
    url: "https://nixonnn.itch.io/trackbound",
    hero: {
      src: "assets/images/games/trail-bound/portfolio-cover.webp",
      original: "assets/images/games/trail-bound/portfolio-cover.png",
      alt: "Trackbound title on cream paper with toy railway tracks and a ticket.",
      width: 1920,
      height: 1080,
      caption: "Official cover artwork."
    },
    overview:
      "Trackbound is a 3D train track-building puzzle game set inside a warm, nostalgic childhood bedroom diorama, where players arrange a limited number of straight and curved tracks to connect the starting point to the Central Station before time runs out and the kid returns to their room. Along the way home, players must design an efficient route to stop at the Wood Storage and Citizen Station to pick up cargo and passengers, while collecting stars along the tracks to achieve a perfect score.",
    facts: [
      { label: "Status", value: "Vertical Slice" },
      { label: "Genre", value: "Puzzle" },
      { label: "Jam", value: "Gimersia Inspire 2026" }
    ],
    roleSummary: "I designed the game’s UI and UX, including the level selection, pause, and settings screens. I helped implement the interface in the engine, arranged assets in the toy-room scene with the team, and contributed to the design of the game’s itch.io page.",
    contributions: [],
    work: [
      {
        src: "assets/projects/trail-bound/contributions/UI/CreatingUIMainMenu.webp",
        original: "assets/projects/trail-bound/contributions/UI/CreatingUIMainMenu.png",
        alt: "Trackbound main menu interface design.",
        caption: "Main Menu UI",
        width: 1918,
        height: 956
      },
      {
        src: "assets/projects/trail-bound/contributions/UI/UILevelSelection.webp",
        original: "assets/projects/trail-bound/contributions/UI/UILevelSelection.png",
        alt: "Trackbound level selection interface design.",
        caption: "Level Selection UI",
        width: 1918,
        height: 955
      },
      {
        src: "assets/projects/trail-bound/contributions/UI/UIPause.webp",
        original: "assets/projects/trail-bound/contributions/UI/UIPause.png",
        alt: "Trackbound pause menu interface design.",
        caption: "Pause Menu UI",
        width: 1919,
        height: 960
      },
      {
        src: "assets/projects/trail-bound/contributions/UI/UISetting.webp",
        original: "assets/projects/trail-bound/contributions/UI/UISetting.png",
        alt: "Trackbound settings interface design.",
        caption: "Settings UI",
        width: 1903,
        height: 951
      },
      {
        src: "assets/projects/trail-bound/contributions/UI/UIMissionComplt.webp",
        original: "assets/projects/trail-bound/contributions/UI/UIMissionComplt.png",
        alt: "Trackbound mission complete interface design.",
        caption: "Mission Complete UI",
        width: 1900,
        height: 955
      }
    ],
    gallery: [
      {
        src: "assets/images/games/trail-bound/gallery-01.jpg",
        alt: "Trackbound main menu with Continue, New Game, Setting, and Quit options over a toy-room background.",
        width: 1400,
        height: 783,
        caption: "The main menu.",
        credit: "Official game image"
      },
      {
        src: "assets/images/games/trail-bound/gallery-02.jpg",
        alt: "Trackbound gameplay: the bedroom floor covered with toy blocks, station signs, and track pieces.",
        width: 1400,
        height: 782,
        caption: "The bedroom floor covered with toy blocks and track pieces.",
        credit: "Official game image"
      },
      {
        src: "assets/images/games/trail-bound/gallery-03.jpg",
        alt: "Trackbound gameplay: station signs, a large letter A block, and toy blocks in the bedroom diorama.",
        width: 1400,
        height: 781,
        caption: "Station signs and toy blocks in the diorama.",
        credit: "Official game image"
      },
      {
        src: "assets/images/games/trail-bound/hero.jpg",
        alt: "Trackbound gameplay: the bedroom diorama with station signs, toy blocks, and track pieces.",
        width: 1600,
        height: 895,
        caption: "The bedroom diorama from the official itch.io page."
      }
    ]
  },
  {
    id: "personal-project",
    number: "05",
    title: "Personal Project",
    role: "Personal Work",
    overview: "A space for my independent work.",
    facts: [{ label: "Type", value: "Personal project" }],
    roleSummary: "Assets and process notes will appear here as I add them.",
    contributions: [],
    assets: [
      portfolioModel("personal-project", "MagicSwordMarvelRivals", "Magik Sword · Marvel Rivals", "I modeled Magik's sword from Marvel Rivals as a fan piece. The broad gold blade narrows to an angled point, with a small red detail where the blade meets the dark hilt."),
      portfolioModel("personal-project", "Spike", "Spike Trap", "Five metal spikes form a floor trap. Each cone sits on its own low, circular base, so the row reads as a single hazard from above and as five separate points from the side."),
      portfolioModel("personal-project", "RepoChart", "R.E.P.O. Character Showcase", "My character study from R.E.P.O. features a blue figure looking up from a round display base. I grouped the smaller red and yellow figures at its feet to frame the pose.", "d08c1cfe78f2"),
      portfolioModel("personal-project", "ProjectWizzard", "Wizard Potion Room", "This cutaway scene catches a wizard in the middle of brewing a potion. Shelves of supplies line the back wall, and the open front gives a clear view of the wizard at work."),
      portfolioModel("personal-project", "LaboratoriumDoor", "Space Laboratory Door", "I designed this entrance for a modern laboratory in space. Two gray panels meet along a stepped seam, recessed inside a thick frame with angled upper corners."),
      portfolioModel("personal-project", "MineralStorneLowpoly", "Mineral Stone", "A blue mineral vein runs across the charcoal surface of this low-poly rock. It changes direction where two facets meet, so turning the stone reveals another stretch of the seam."),
      portfolioModel("personal-project", "PcSetupInSpace", "Space Workstation", "I built this computer station for a space setting. A large upright screen sits above an angled control desk, with a smaller display off to one side and an open platform for the operator."),
      { ...portfolioModel("personal-project", "FactoryArena-Web", "Factory Stage", "This stage is laid out around an open factory floor. A narrow walkway follows the outer walls, and pipework hangs beneath it where it can be seen from the sides and below."), loadOnDemand: true }
    ],
    gallery: []
  }
];

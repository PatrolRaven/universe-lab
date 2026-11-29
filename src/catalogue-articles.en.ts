type EnglishArticle = {
  overview: string
  surface?: string
  atmosphere?: string
  interior?: string
  moons?: string
  fact?: string
  history?: readonly string[]
}

export const englishArticles: Readonly<Record<string, EnglishArticle>> = {
  'sun': {
    overview: "The Sun is the closest star to Earth and holds about 99.8% of the Solar System’s mass. Its radiation warms the planets. A stream of charged particles called the solar wind extends well beyond Neptune’s orbit.",
    surface: "The photosphere is the visible, luminous layer of the Sun. Hot plasma, a gas of charged particles, rises in bright cells called granules. Strong magnetic fields in sunspots impede this flow, making the spots cooler and darker.",
    atmosphere: "Above the photosphere lies the chromosphere. Temperature rises sharply across a thin transition region. In parts of the outer atmosphere, the corona, it reaches several million degrees.",
    interior: "Hydrogen nuclei fuse to form helium in the core, mainly through the proton–proton chain. Radiation carries energy through the deep interior. Closer to the surface, hot matter rises and cooler matter sinks, transporting energy by convection.",
    fact: "Solar plasma rotates faster at the equator than at the poles. This difference helps the magnetic field change over time.",
    history: [
      "NASA and ESA launched SOHO to study the solar interior, corona and solar wind.",
      "NASA launched Parker Solar Probe to make measurements close to the Sun.",
      "NASA reported that Parker Solar Probe had taken its first measurements inside the corona. The spacecraft crossed the Alfvén boundary, beyond which the solar wind carries magnetic disturbances away faster than they can travel back to the Sun.",
    ],
  },
  'mercury': {
    overview: "Mercury is the closest planet to the Sun. Its surface records ancient impacts, and long scarps show how the planet contracted as it cooled.",
    surface: "The Caloris impact basin is about 1,550 km across. Smooth volcanic plains cover parts of the planet. Water ice lies at the bottoms of some permanently shadowed polar craters.",
    atmosphere: "Mercury has an exosphere so thin that its atoms rarely collide. It contains sodium, oxygen, hydrogen, helium and potassium. Tiny dust particles and charged particles from the Sun dislodge atoms from the surface and replenish the exosphere.",
    interior: "Mercury’s metallic core extends to about 85% of the planet’s radius. Measurements suggest that part of it is liquid. The rocky mantle and crust form a relatively thin outer shell.",
    moons: "Mercury has no natural satellites.",
    fact: "Mercury rotates three times during two orbits around the Sun. About two Mercurian years pass between consecutive sunrises at the same location.",
    history: [
      "Mariner 10 flew past Mercury three times, took the first detailed images and discovered its magnetic field.",
      "MESSENGER became the first spacecraft to orbit Mercury and found evidence of polar water ice.",
      "The joint European–Japanese BepiColombo mission entered orbit around Mercury.",
    ],
  },
  'venus': {
    overview: "Venus is close to Earth in size. Its dense atmosphere traps heat, and clouds hide the surface from visible-light telescopes. Radar waves penetrate the clouds and reflect off broad volcanic plains.",
    surface: "Radar has revealed lava plains, large volcanoes and regions of intensely deformed crust. The globe shows the upper clouds. Radar observations reveal the terrain beneath them.",
    atmosphere: "Carbon dioxide dominates the atmosphere, and the clouds contain droplets of sulphuric acid. Surface pressure is about 92 bar. Carbon dioxide absorbs thermal radiation from the surface, slowing its escape to space. This greenhouse effect keeps the surface hotter than the melting point of lead.",
    interior: "Models suggest an iron core, rocky mantle and crust. Volcanic features show that molten material has reached the surface from the interior.",
    moons: "Venus has no natural satellites.",
    fact: "Venus spins in the opposite direction to its orbital motion. Seen from the surface, the Sun would rise in the west if the clouds allowed a view.",
    history: [
      "Mariner 2 flew past Venus and measured its thermal radiation.",
      "Venera 7 became the first spacecraft to transmit data after landing on another planet.",
      "Magellan mapped nearly the entire surface by radar from orbit.",
    ],
  },
  'earth': {
    overview: "Earth is the third planet from the Sun. Liquid water, active geology and an atmosphere shape its life-bearing surface.",
    surface: "The ocean covers about 71% of Earth. The crust and uppermost mantle are divided into large, moving tectonic plates. Their motion builds mountains and ocean basins and causes earthquakes.",
    atmosphere: "Dry air near the surface is about 78% nitrogen and 21% oxygen. Argon and other gases make up most of the rest. Standard sea-level pressure is 1,013.25 hPa. Actual pressure varies with altitude and weather.",
    interior: "Beneath the crust, rock in the hot, mostly solid mantle flows slowly over millions of years. Deeper down, the liquid outer core surrounds the solid inner core. Motion of electrically conducting metal in the outer core generates most of Earth’s magnetic field.",
    moons: "Earth has one natural satellite, the Moon. The combined pull of the Moon and Sun drives the tides, with the Moon producing the stronger ocean tides.",
    fact: "Auroras form when fast electrons collide with particles in the upper atmosphere. Oxygen can glow green or red, and nitrogen blue or pink.",
    history: [
      "Earth formed as gravity drew together material from the young Solar System.",
      "Apollo 8 astronaut Bill Anders photographed Earthrise from lunar orbit.",
      "Landsat 1 began a long-running series of observations of changes on land.",
      "NASA launched Terra. Its MODIS instrument supplied observations for the Blue Marble: Next Generation map.",
    ],
  },
  'mars': {
    overview: "Mars is the fourth planet from the Sun. Iron-rich minerals give it a red hue. Ancient channels and minerals record a wetter past.",
    surface: "Mars is home to Olympus Mons, the largest known volcano in the Solar System, and the Valles Marineris canyon system. Robotic missions study rocks, craters, dust and evidence of ancient water. Liquid water is unstable on the exposed surface today.",
    atmosphere: "The thin atmosphere is about 95% carbon dioxide, with nitrogen and argon making up most of the remainder. Surface temperatures average about −59 °C but vary greatly with location, season and time of day. Dust storms sometimes engulf the planet.",
    interior: "Mars has a solid crust, rocky mantle and iron-rich core. InSight recorded ground motion from marsquakes. Seismic waves helped scientists estimate layer thicknesses and establish that at least part of the core is liquid.",
    moons: "Phobos and Deimos are small, irregular moons. Phobos orbits closer to Mars and completes an orbit in less than one Martian day.",
    fact: "The sky near the setting Sun can appear blue. Fine dust scatters sunlight in a way that keeps blue light closer to the Sun’s direction than other colours.",
    history: [
      "Mariner 4 returned the first close-up images of Mars during a flyby.",
      "The Viking landers became the first spacecraft to conduct sustained investigations on the surface.",
      "Mars Pathfinder delivered the Sojourner rover and demonstrated mobile surface exploration.",
      "Perseverance began exploring Jezero crater, and Ingenuity made the first controlled flights on another planet.",
    ],
  },
  'jupiter': {
    overview: "Jupiter is the most massive planet in the Solar System. Rapid rotation and winds organise its upper clouds into bands. Long-lived vortices are visible even through small telescopes.",
    surface: "The globe shows light zones, dark belts and the Great Red Spot. Jet streams blow in opposite directions between bands. Jupiter has no solid surface to land on.",
    atmosphere: "Hydrogen and helium are the principal gases. The upper clouds contain ammonia ice. Deeper clouds may contain other compounds, including water. Cloud features at different latitudes move at different speeds.",
    interior: "As pressure increases, hydrogen becomes a dense liquid and, deeper down, conducts electricity. Juno data suggest that an area enriched in heavy elements occupies much of the interior and may grade gradually into the surrounding layers.",
    moons: "Jupiter’s four largest moons are Io, Europa, Ganymede and Callisto. Io has active volcanoes. Evidence from Europa points to an ocean beneath its icy crust.",
    fact: "The Great Red Spot is an anticyclone, a vortex around an area of high pressure. Juno’s microwave measurements show that it extends hundreds of kilometres below the visible clouds.",
    history: [
      "Galileo Galilei saw four large moons and tracked their motion around Jupiter.",
      "Voyager 1 discovered Jupiter’s faint ring, and images revealed active volcanoes on Io.",
      "Galileo entered orbit, and its descent probe transmitted measurements from the atmosphere.",
      "Juno entered a polar orbit to measure the magnetic field, gravity and deep atmosphere.",
    ],
  },
  'saturn': {
    overview: "Saturn is a gas giant with the most conspicuous rings in the Solar System. Its average density is lower than water’s. Rapid rotation visibly flattens the planet at the poles.",
    surface: "The globe shows clouds above deep layers of gas and liquid. The rings contain mainly water-ice particles, each following its own orbit. The Cassini Division separates the bright A and B rings.",
    atmosphere: "Hydrogen and helium dominate the atmosphere. Winds shape cloud bands and storms. A persistent hexagonal jet stream surrounds the north pole.",
    interior: "Models place layers of hydrogen around a central region enriched in heavy elements. Hydrogen is molecular in the outer layers. Deeper down it conducts electricity under high pressure and is called metallic hydrogen. Oscillations inside Saturn excite waves in the rings, revealing features of the interior.",
    moons: "Titan, the largest moon, has a dense nitrogen atmosphere. Jets of water vapour and ice particles erupt from fractures near Enceladus’s south pole. Other large moons include Mimas, Tethys, Dione, Rhea and Iapetus.",
    fact: "Saturn’s magnetic and rotation axes are nearly aligned. Researchers used waves in the rings recorded by Cassini to estimate how fast the interior rotates.",
    history: [
      "Christiaan Huygens discovered Titan and explained Saturn’s appearance by proposing a ring.",
      "Pioneer 11 made the first Saturn flyby and discovered the narrow F ring.",
      "Cassini observed the rings and moons from orbit. The Huygens probe landed on Titan in 2005.",
    ],
  },
  'uranus': {
    overview: "Uranus is an ice giant whose rotation axis lies nearly in its orbital plane. Each pole alternates between decades of daylight and darkness.",
    surface: "The illustrative globe shows the muted tones of the upper atmosphere. Modern observations reveal clouds and polar haze. Narrow rings surround the planet, many of them very dark.",
    atmosphere: "The atmosphere is mainly hydrogen and helium with some methane. Methane absorbs red light, giving Uranus a blue-green hue. Temperature varies with depth and location.",
    interior: "Models place a hot, dense mixture of water, ammonia and methane beneath the outer gas envelope and above a small rocky core. These compounds are called ices because of their properties at low temperatures. They take other physical forms inside the planet.",
    moons: "The five largest moons are Miranda, Ariel, Umbriel, Titania and Oberon. Their surfaces differ in brightness and in the amount of visible geological activity.",
    fact: "The rings were discovered when a star dimmed several times before and after Uranus passed in front of it.",
    history: [
      "William Herschel discovered Uranus through a telescope.",
      "As Uranus passed in front of a distant star, several brief dips in starlight on either side of the planet revealed the rings.",
      "Voyager 2 photographed the planet and its moons during the first flyby.",
      "A long series of Hubble observations of auroras yielded a more precise rotation period.",
    ],
  },
  'neptune': {
    overview: "Neptune is the most distant of the eight planets. Although it receives little sunlight, bright clouds, dark vortices and extremely fast winds are common in its atmosphere.",
    surface: "Bright methane-ice clouds and dark vortices trace different atmospheric levels. The illustrative map shows the cloud layers. Neptune also has faint rings with brighter arcs.",
    atmosphere: "Hydrogen and helium dominate the atmosphere, and methane affects its visible colour. Cloud observations reveal winds exceeding 1,900 km/h in places.",
    interior: "Models place a dense, high-pressure mixture of water, methane and ammonia below the atmosphere. A compact core containing heavier material is thought to lie deeper down. Internal heat helps power the atmosphere.",
    moons: "Triton, the largest moon, follows a retrograde orbit. Nereid has a very elongated orbit. Proteus is one of the largest moons after Triton.",
    fact: "Deviations in Uranus’s orbit helped astronomers predict Neptune’s position. In 1846 it was seen through a telescope close to the position calculated by Urbain Le Verrier.",
    history: [
      "Johann Galle and Heinrich d’Arrest discovered Neptune at the Berlin Observatory.",
      "Voyager 2 flew past Neptune, imaged the Great Dark Spot and examined Triton in detail.",
      "Hubble showed that the vortex observed by Voyager 2 had disappeared and a new one had formed in the other hemisphere.",
    ],
  },
  'moon': {
    overview: "The Moon is Earth’s only natural satellite. Impact craters cover its bright highlands. The dark maria are lowlands where ancient flows of basaltic lava solidified.",
    fact: "The Moon spins once in the time it takes to orbit Earth. This synchronous rotation keeps much the same hemisphere facing us. About 29.5 days pass between new moons because Earth also moves around the Sun.",
    history: [
      "The Apollo 11 crew made the first human landing on the Moon and returned samples to Earth.",
    ],
  },
  'io': {
    overview: "Io has hundreds of volcanoes, lava flows and deposits of sulphur compounds. Neighbouring moons keep its orbit slightly eccentric. As its distance from Jupiter changes, the difference in gravity between Io’s near and far sides varies. Repeated flexing converts energy to heat, a process called tidal heating.",
    fact: "The orbital periods of Io, Europa and Ganymede are close to a 1:2:4 ratio. Their regularly repeated encounters help maintain Io’s slight orbital eccentricity.",
    history: [
      "Researchers identified active volcanic plumes in Voyager 1 images.",
    ],
  },
  'europa': {
    overview: "Long dark lines cross Europa’s icy surface. Its geology and magnetic measurements are consistent with a salty ocean beneath the ice shell.",
    fact: "NASA launched Europa Clipper to investigate how suitable Europa’s environment could be for life. A series of flybys aims to study the ice, ocean and surface composition.",
    history: [
      "Galileo explored Jupiter’s system. Disturbances it measured in the magnetic field provided important evidence for a subsurface ocean.",
    ],
  },
  'ganymede': {
    overview: "Ganymede is the largest moon in the Solar System. Ancient, dark cratered terrain lies alongside brighter regions crossed by grooves.",
    fact: "Ganymede is the only known moon with its own magnetic field. The motion of its auroras has also given researchers a way to test for a subsurface ocean.",
    history: [
      "Galileo measurements revealed Ganymede’s own magnetic field.",
    ],
  },
  'callisto': {
    overview: "Callisto is the outermost of Jupiter’s four large moons discovered by Galileo. Its ancient surface preserves many impact craters and large multiring structures.",
    fact: "Concentric rings around the Valhalla impact basin extend for thousands of kilometres, far beyond the bright central region.",
    history: [
      "Galileo Galilei observed Callisto along with the other large moons of Jupiter.",
    ],
  },
  'mimas': {
    overview: "Mimas is a small, icy, heavily cratered moon of Saturn. Its most conspicuous feature is Herschel crater, about 130 km across.",
    fact: "Particles at the inner edge of the Cassini Division in Saturn’s rings orbit roughly twice for each orbit of Mimas. Its gravity acts on them at a similar point on every second orbit, an example of orbital resonance.",
    history: [
      "William Herschel discovered Mimas with a telescope.",
    ],
  },
  'enceladus': {
    overview: "Jets of vapour and ice particles erupt from fractures near Enceladus’s south pole. Measurements of the moon’s motion and analysis of the ejected material indicate a global ocean beneath the ice.",
    fact: "Some ejected ice grains replenish Saturn’s tenuous E ring. Cassini sampled material from the jets by flying through them.",
    history: [
      "Cassini discovered the jets and measured elevated temperatures along the southern fractures.",
    ],
  },
  'tethys': {
    overview: "The low density of Tethys indicates that it consists mainly of water ice. Prominent features include Odysseus crater and Ithaca Chasma, a long valley crossing much of the moon.",
    fact: "Telesto and Calypso share Tethys’s orbit, one ahead and one behind. They stay near Lagrange points, where the gravity of Saturn and Tethys allows them to retain their positions relative to Tethys.",
    history: [
      "Giovanni Domenico Cassini discovered Tethys and Dione.",
    ],
  },
  'dione': {
    overview: "Dione contains ice and denser rocky material. Bright exposures of ice trace cliffs and faults across older cratered terrain on one hemisphere.",
    fact: "In early images, bright streaks resembled deposits. Higher-resolution Cassini images revealed that most are steep ice cliffs.",
    history: [
      "Close Cassini flybys resolved Dione’s bright faults.",
    ],
  },
  'rhea': {
    overview: "Rhea is Saturn’s second-largest moon. Its icy surface records many impacts, although the distribution of large craters varies considerably by region.",
    fact: "Cassini detected an exosphere so thin that its particles rarely collide. It contains oxygen and carbon dioxide. Charged particles striking water ice may supply some of the oxygen.",
    history: [
      "Giovanni Domenico Cassini discovered Rhea.",
    ],
  },
  'titan': {
    overview: "Titan is Saturn’s largest moon. Its dense atmosphere is mostly nitrogen. Liquid methane and ethane form rivers, lakes and seas.",
    fact: "Methane forms clouds, falls as rain and drains into lowlands. In Titan’s cycle it plays a role similar to water on Earth.",
    history: [
      "ESA’s Huygens probe descended through Titan’s atmosphere and transmitted images and measurements from the surface.",
    ],
  },
  'iapetus': {
    overview: "The leading hemisphere of Iapetus is much darker than the trailing hemisphere. Dark material absorbs sunlight and heats the ice, turning it directly into vapour. This sublimation increases the contrast between hemispheres.",
    fact: "A long mountain ridge follows part of the equator. Its origin remains uncertain.",
    history: [
      "Giovanni Domenico Cassini detected Iapetus on one side of Saturn. One hemisphere was too dim for him to see the moon easily on the other side.",
    ],
  },
  'pluto': {
    overview: "Pluto is an icy world with mountains, glaciers and a thin atmosphere. It belongs to the Kuiper belt, a region of icy bodies beyond Neptune. Part of its elongated orbit lies closer to the Sun than Neptune’s orbit.",
    surface: "Sputnik Planitia lies in the bright Tombaugh Regio and is filled mainly with nitrogen ice. Nearby mountains consist mostly of water ice, which behaves like solid rock at these temperatures.",
    atmosphere: "Nitrogen dominates the thin atmosphere, which also contains methane, carbon monoxide and layers of haze. Pressure depends on how much nitrogen ice changes directly from solid to gas, a process called sublimation.",
    moons: "Charon, Styx, Nix, Kerberos and Hydra.",
    fact: "Neptune makes about three orbits for every two of Pluto. This orbital resonance maintains a configuration that prevents close encounters.",
    history: [
      "Clyde Tombaugh discovered Pluto in photographs of the sky.",
      "New Horizons made the first close flyby of Pluto and Charon.",
    ],
  },
  'charon': {
    overview: "Charon is Pluto’s largest moon. Its water-ice-rich surface has long canyons and a dark reddish patch in the north polar region.",
    fact: "Pluto and Charon each spin once while orbiting their common centre of mass. This is mutual synchronous rotation. Charon always faces Pluto with the same side and stays visible above the same hemisphere of Pluto.",
    history: [
      "New Horizons obtained detailed images of Charon as it flew through the Pluto system.",
    ],
  },
  'ceres': {
    overview: "Ceres orbits between Mars and Jupiter and is the largest object in the main asteroid belt. Orbital observations show that water played a part in its geological history.",
    surface: "White deposits rich in sodium carbonate stand out in Occator crater. Brine may have risen through fractures and left salts behind as the water evaporated.",
    interior: "Gravity and topography indicate a varied interior. A brine reservoir may lie deep beneath Occator. Its properties are inferred from indirect measurements.",
    moons: "No moons have been detected.",
    fact: "Ahuna Mons is a steep dome. Its formation has been linked to the rise of a mixture of salts, ice and rock.",
    history: [
      "Giuseppe Piazzi discovered Ceres against the background stars.",
      "Dawn entered orbit around Ceres and began detailed mapping.",
    ],
  },
  'haumea': {
    overview: "Haumea rotates rapidly and has a distinctly elongated shape. During a stellar occultation, the background star dimmed briefly before and after the body itself blocked the star. Those additional dips revealed a ring.",
    surface: "Water ice absorbs light at specific wavelengths. The absorption features appear in the spectrum of reflected light. Periodic changes in brightness helped estimate the spin rate before a stellar occultation directly measured the outline.",
    moons: "Hiʻiaka and Namaka.",
    fact: "A ring particle takes nearly three of Haumea’s rotations to complete one orbit.",
    history: [
      "Several observatories tracked a background star as Haumea and its ring passed in front of it.",
    ],
  },
  'makemake': {
    overview: "Makemake is one of the brightest objects in the Kuiper belt, the region of icy bodies beyond Neptune. Absorbed wavelengths reveal the composition of its bright surface. The duration of stellar occultations reveals its size.",
    surface: "Methane ice has been detected on the surface. Comparing infrared spectra with laboratory measurements helps identify materials even at this distance.",
    atmosphere: "When Makemake passed in front of a distant star in 2011, observations revealed no global atmosphere comparable to Pluto’s. They constrain the possible pressure at the time of the occultation.",
    moons: "S/2015 (136472) 1, informally called MK2.",
    fact: "Images from the Hubble Space Telescope resolved the moon beside the much brighter Makemake.",
    history: [
      "Astronomers discovered Makemake in images from a survey of the outer Solar System.",
      "Astronomers announced the discovery of a moon in Hubble images taken in 2015.",
    ],
  },
  'eris': {
    overview: "Eris follows a highly elongated, inclined orbit beyond Neptune. Its discovery helped prompt a revision of the definition of a Solar System planet.",
    surface: "Eris reflects a large fraction of incoming light. Absorption at particular wavelengths indicates methane ice. Volatile material settling on the surface may help keep it highly reflective.",
    moons: "Dysnomia.",
    fact: "Eris is slightly smaller than Pluto in radius but more massive. Observations of Dysnomia’s orbit help estimate its mass.",
    history: [
      "Astronomers announced the discovery of Eris in images taken in 2003.",
      "The duration of a stellar occultation provided a more precise radius for Eris.",
    ],
  },
  'phobos': {
    overview: "Phobos is the larger and closer of Mars’s two moons. Stickney crater covers much of one hemisphere. Chains of pits and grooves cross the surface.",
    fact: "Phobos raises a small tidal bulge on Mars. The bulge pulls back on the moon, slowing it and gradually bringing it closer to the planet. In the distant future, Phobos may break apart into a ring or strike Mars.",
    history: [
      "Asaph Hall discovered Phobos at the United States Naval Observatory.",
    ],
  },
  'deimos': {
    overview: "Deimos is smaller than Phobos and orbits farther from Mars. Loose material partly fills many craters, giving the surface a smoother appearance.",
    fact: "Exposed areas of Deimos reflect little light. Its low reflectivity and irregular shape resemble those of some asteroids, but the origins of both Martian moons are still under investigation.",
    history: [
      "Asaph Hall discovered Deimos shortly before he discovered Phobos.",
    ],
  },
  'miranda': {
    overview: "Miranda is the smallest of Uranus’s five major moons. Cratered regions alternate with coronae, broad areas of arcing ridges and grooves.",
    fact: "Surface features record geological changes after the old craters formed. One possible energy source is past tidal heating: variations in Uranus’s gravitational pull could have flexed Miranda repeatedly and warmed its interior.",
    history: [
      "Voyager 2 obtained close images that resolved Miranda’s large coronae and scarps.",
    ],
  },
  'ariel': {
    overview: "Images of Ariel show valleys and faults cutting across older cratered terrain. Some valleys have relatively smooth floors.",
    fact: "The regions studied on Ariel have fewer large craters than parts of other Uranian moons. This is one indication that parts of its surface were renewed relatively late.",
    history: [
      "William Lassell discovered Ariel and Umbriel.",
    ],
  },
  'umbriel': {
    overview: "Umbriel is the darkest of Uranus’s five major moons. Ancient impact craters dominate its surface, with less evidence of later resurfacing than on Ariel.",
    fact: "A bright ring in Wunda crater stands out against the dark surface. Flyby images leave the composition and origin of this material open.",
    history: [
      "William Lassell discovered Umbriel using a ground-based telescope.",
    ],
  },
  'titania': {
    overview: "Titania is Uranus’s largest moon. Large valleys and cliffs cross cratered plains on its icy surface.",
    fact: "Long, steep-sided troughs indicate past stretching of the outer shell. Images show where faults cut across older features.",
    history: [
      "William Herschel discovered Titania and Oberon.",
    ],
  },
  'oberon': {
    overview: "Oberon is the outermost of Uranus’s five major moons. Its icy surface is heavily cratered. Some craters have dark floors that contrast with bright ejecta.",
    fact: "Scientists use the preservation of large impact features to infer surface age. Oberon retains more ancient landforms than the geologically renewed regions on Ariel.",
    history: [
      "Voyager 2 photographed part of Oberon’s surface during its Uranus flyby.",
    ],
  },
  'triton': {
    overview: "Triton is Neptune’s largest moon. It orbits in the opposite direction to the planet’s rotation, supporting the idea that Neptune captured Triton after it formed.",
    fact: "Triton has a thin nitrogen atmosphere. Voyager 2 saw dark plumes above its sunlit nitrogen-ice cap.",
    history: [
      "Voyager 2 detected active plumes and photographed regions of Triton’s icy surface.",
    ],
  },
  'nereid': {
    overview: "Nereid follows one of the most elongated satellite orbits in the Solar System. Its surface is much less explored than Triton’s.",
    fact: "The orbital eccentricity is about 0.75, compared with zero for a circle. Possible explanations include the capture of Nereid or a major change to its orbit during Triton’s capture.",
    history: [
      "Gerard Kuiper discovered Nereid with a ground-based telescope.",
    ],
  },
  'alpha-centauri': {
    overview: "Alpha Centauri A and B form a close pair. Proxima is much farther from the pair and has its own planetary system. The marker indicates the AB pair.",
  },
  'sirius': {
    overview: "Two stars orbit a common centre of mass whose position depends on their masses. Bright Sirius A still fuses hydrogen into helium in its core. Sirius B is a white dwarf, the hot, dense remnant of a star that shed its outer layers.",
  },
  'vega': {
    overview: "Vega is a bright star in Lyra. Properties of its light identify it as an A-type star. Rapid rotation flattens Vega at the poles, and its equator is cooler than its poles.",
  },
  'wolf-359': {
    overview: "One of the nearest stars to the Sun, Wolf 359 is a red dwarf: a small star cooler and dimmer than the Sun. Even at this distance, it takes a telescope to see it.",
  },
  'barnard': {
    overview: "Barnard’s Star is a small, cool red dwarf. Its large proper motion makes it shift noticeably against the distant background stars in photographs taken years apart.",
  },
  'orion-nebula': {
    overview: "One of the nearest regions of active star formation, the Orion Nebula contains four bright young stars forming the Trapezium. Their ultraviolet light, invisible to our eyes, knocks electrons out of hydrogen atoms, ionising the gas. The gas emits light as electrons recombine with nuclei. The marker indicates the approximate centre of the region.",
  },
  'crab-nebula': {
    overview: "This cloud of material was expelled when a star exploded. Light from the explosion reached Earth in 1054. A pulsar, the rapidly spinning dense remnant of the stellar core, supplies energy to the nebula.",
  },
  'pleiades': {
    overview: "The Pleiades are a young open cluster in Taurus. The stars formed from a common gas cloud and remain loosely bound by gravity. The marker indicates the approximate centre of the group.",
  },
  'm13': {
    overview: "A dense, nearly spherical group of old stars bound by gravity. It lies in the Milky Way’s stellar halo, an extensive, sparsely populated region surrounding the Galactic disc.",
  },
  'sagittarius-a': {
    overview: "Sagittarius A* is the supermassive black hole at the centre of the Milky Way. Radio waves from nearby matter reveal its position. The motion of nearby stars helps measure its mass and distance.",
  },
  'cygnus-x1': {
    overview: "A black hole and a massive star orbit a common centre of mass. The black hole captures some gas from the star’s wind. As the gas spirals inward it heats up and emits X-rays, invisible radiation with shorter wavelengths than visible light.",
  },
  'sirius-a': {
    overview: "The bright component of the Sirius binary is a main-sequence star. Hydrogen fuses into helium in its core.",
  },
  'sirius-b': {
    overview: "Sirius B is the white dwarf in the Sirius binary: the hot, dense remnant of a star that shed its outer layers.",
  },
  '51-pegasi': {
    overview: "In 1995, Michel Mayor and Didier Queloz detected a planet around this star through periodic changes in radial velocity. The model illustrates the method using orbital parameters and the minimum mass from Rosenthal et al. (2021).",
  },
  'trappist-1': {
    overview: "Seven small planets form a compact system. When a planet crosses the stellar disc, the star briefly dims. These transits reveal planetary sizes and allow astronomers to study atmospheres.",
  },
  'proxima-centauri': {
    overview: "Proxima Centauri is the closest star to the Sun. The model shows planets b and d, detected through radial-velocity changes as their gravity moves the star alternately towards and away from us.",
  },
  'kepler-11': {
    overview: "The model shows the five inner planets, b–f. Their masses were estimated from transit timing. Their mutual gravity makes them pass in front of the star slightly earlier or later than expected.",
  },
  'hd-219134': {
    overview: "The model shows the four inner planets b, c, f and d. Planets b and c transit the star, so the drop in starlight reveals their sizes. Stellar motion provides lower mass limits for planets f and d; their true masses depend on orbital inclination.",
  },
  'atlas': {
    overview: "The more massive star in the pair. Watch the stars orbit their shared centre of mass, which lies closer to the more massive star.",
  },
  'atlas-b': {
    overview: "The less massive component of the pair. The centre of mass lies closer to its companion, so this star follows a wider orbit.",
  },
  'vesper': {
    overview: "A planet on an outer orbit around both stars. Its initial velocity is specified relative to the pair’s centre of mass.",
  },
  'kepler': {
    overview: "The central star in the sandbox. Its gravity dominates the motion of the planets, whose gravity also acts on the star.",
  },
  'dune': {
    overview: "A ringed gas giant with a moon named Ember. The trails show both bodies moving in the same coordinate system.",
  },
  'ember': {
    overview: "Dune’s moon. Compare its motion around the planet with the motion of the pair around the star.",
  },
  'pelagos': {
    overview: "A model ocean planet. Rotate the camera towards the plane of the system to see its orbital tilt more clearly.",
  },
  'nomad': {
    overview: "A small body on a highly inclined orbit. Rotate the camera to compare its orbital plane with Dune’s.",
  },
}

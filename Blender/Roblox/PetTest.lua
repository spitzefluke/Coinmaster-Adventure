-- Coinmaster Adventure · Pet-Test in Studio (Befehlsleiste, nach PetImport.lua)
-- Automatisch erzeugt von Blender/Scripts/make_roblox_import.py für 99 Pets.
--
-- Prüft jedes Pet in ReplicatedStorage > Pets und baut einen Schaukasten vor der Kamera
-- (Workspace > PetTestShowcase, Zeile = Ei, Spalte = Seltenheit, Namen darüber). Der Schaukasten ist ausgewählt:
-- F drückt die Kamera hin. Löschen: einfach PetTestShowcase entfernen.
-- Geprüft: vorhanden, PrimaryPart = Root (verankert, unsichtbar, Unterseite auf y = 0), Höhe wie in Blender,
-- MeshParts mit Textur, Motor6D, Teile ohne Kollision, und ob PetBuilder (neue Version) die Modelle findet.

local DATA = {
	{ Id = "normal-hund", Name = "Hund", File = "Hund", Folder = "NormalEgg", Rarity = "common", Size = Vector3.new(2.15, 3.156, 4.054), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.837, -0.673), Tail = Vector3.new(-0.0, 0.192, 1.61) } },
	{ Id = "normal-hase", Name = "Hase", File = "Hase", Folder = "NormalEgg", Rarity = "uncommon", Size = Vector3.new(1.459, 3.336, 2.92), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.055, -0.559), Tail = Vector3.new(-0.0, -0.463, 1.115) } },
	{ Id = "normal-fuchs", Name = "Fuchs", File = "Fuchs", Folder = "NormalEgg", Rarity = "rare", Size = Vector3.new(1.587, 3.503, 5.007), Outline = false, Float = false, Joints = { Head = Vector3.new(0.047, 0.553, -1.062), Tail = Vector3.new(0.047, -0.004, 1.359) } },
	{ Id = "normal-panda", Name = "Panda", File = "Panda", Folder = "NormalEgg", Rarity = "epic", Size = Vector3.new(2.147, 4.174, 4.157), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.384, -0.656), Tail = Vector3.new(-0.0, -0.415, 1.657) } },
	{ Id = "normal-einhorn", Name = "Einhorn", File = "Einhorn", Folder = "NormalEgg", Rarity = "legendary", Size = Vector3.new(1.65, 3.924, 4.771), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.507, -1.297), Tail = Vector3.new(-0.0, -0.049, 1.241) } },
	{ Id = "normal-goldener-drache", Name = "Goldener Drache", File = "Goldener Drache", Folder = "NormalEgg", Rarity = "mythic", Size = Vector3.new(5.054, 4.213, 6.298), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.918, -1.128), Tail = Vector3.new(-0.0, -0.337, 1.433), WingL = Vector3.new(-0.472, -0.157, 0.421), WingR = Vector3.new(0.472, -0.157, 0.421) } },
	{ Id = "normal-regenbogen-phoenix", Name = "Regenbogen-Phönix", File = "Regenbogen-Phönix", Folder = "NormalEgg", Rarity = "divine", Size = Vector3.new(8.676, 5.821, 5.303), Outline = false, Float = true, Joints = { Head = Vector3.new(-0.0, 0.747, -1.061), Tail = Vector3.new(-0.0, -0.985, 0.434), WingL = Vector3.new(-0.765, -0.142, -0.601), WingR = Vector3.new(0.765, -0.142, -0.601) } },
	{ Id = "normal-ewiger-weltendrache", Name = "Ewiger Weltendrache", File = "Ewiger Weltendrache", Folder = "NormalEgg", Rarity = "celestial", Size = Vector3.new(7.37, 6.096, 7.646), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.909, -2.078), Tail = Vector3.new(-0.0, -0.76, 1.678), WingL = Vector3.new(-0.731, -0.479, 0.141), WingR = Vector3.new(0.731, -0.479, 0.141) } },
	{ Id = "normal-der-urhund", Name = "Der Urhund", File = "Der Urhund", Folder = "NormalEgg", Rarity = "secret", Size = Vector3.new(3.983, 4.969, 5.126), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.7, -0.824), Tail = Vector3.new(-0.0, -0.131, 2.036) } },
	{ Id = "wald-igel", Name = "Igel", File = "Igel", Folder = "WaldEgg", Rarity = "common", Size = Vector3.new(1.764, 2.358, 2.743), Outline = false, Float = false, Joints = { Head = Vector3.new(0.03, 0.376, -0.267) } },
	{ Id = "wald-reh", Name = "Reh", File = "Reh", Folder = "WaldEgg", Rarity = "uncommon", Size = Vector3.new(1.496, 3.847, 3.806), Outline = false, Float = false, Joints = { Head = Vector3.new(0.039, 0.694, -0.801), Tail = Vector3.new(0.039, 0.154, 1.498) } },
	{ Id = "wald-wolf", Name = "Wolf", File = "Wolf", Folder = "WaldEgg", Rarity = "rare", Size = Vector3.new(1.965, 3.75, 5.272), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.143, 0.653, -1.009), Tail = Vector3.new(-0.143, 0.008, 1.491) } },
	{ Id = "wald-eule", Name = "Eule", File = "Eule", Folder = "WaldEgg", Rarity = "epic", Size = Vector3.new(4.54, 3.633, 2.528), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.547, 0.126), WingL = Vector3.new(-0.675, -0.132, 0.301), WingR = Vector3.new(0.675, -0.132, 0.301) } },
	{ Id = "wald-baer", Name = "Bär", File = "Bär", Folder = "WaldEgg", Rarity = "legendary", Size = Vector3.new(3.7, 4.635, 5.135), Outline = false, Float = false, Joints = { Head = Vector3.new(0.625, 0.756, -0.835), Tail = Vector3.new(0.625, -0.188, 2.041) } },
	{ Id = "wald-waldgeist", Name = "Waldgeist", File = "Waldgeist", Folder = "WaldEgg", Rarity = "mythic", Size = Vector3.new(3.013, 2.865, 3.165), Outline = false, Float = false, Joints = { Tail = Vector3.new(-0.0, -0.544, 0.0) } },
	{ Id = "wald-uralter-baumwaechter", Name = "Uralter Baumwächter", File = "Uralter Baumwächter", Folder = "WaldEgg", Rarity = "divine", Size = Vector3.new(4.022, 6.93, 2.502), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-1.498, -0.435, -0.117), ArmR = Vector3.new(1.498, -0.435, -0.117), Head = Vector3.new(-0.0, 0.752, -0.158) } },
	{ Id = "wald-naturgott-sylvanus", Name = "Naturgott Sylvanus", File = "Naturgott Sylvanus", Folder = "WaldEgg", Rarity = "celestial", Size = Vector3.new(5.83, 5.921, 2.995), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-0.936, -0.062, -0.076), ArmR = Vector3.new(0.936, -0.062, -0.076), Head = Vector3.new(-0.0, 0.921, -0.109), WingL = Vector3.new(-0.363, -0.255, 0.464), WingR = Vector3.new(0.363, -0.255, 0.464) } },
	{ Id = "wald-das-herz-des-waldes", Name = "Das Herz des Waldes", File = "Das Herz des Waldes", Folder = "WaldEgg", Rarity = "secret", Size = Vector3.new(3.489, 4.05, 3.799), Outline = false, Float = false, Joints = {  } },
	{ Id = "eis-pinguin", Name = "Pinguin", File = "Pinguin", Folder = "EisEgg", Rarity = "common", Size = Vector3.new(3.69, 3.215, 2.495), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.731, 0.11), WingL = Vector3.new(-0.675, 0.077, 0.285), WingR = Vector3.new(0.675, 0.077, 0.285) } },
	{ Id = "eis-robbe", Name = "Robbe", File = "Robbe", Folder = "EisEgg", Rarity = "uncommon", Size = Vector3.new(2.733, 2.61, 4.587), Outline = false, Float = false, Joints = { Tail = Vector3.new(-0.0, -0.131, 1.374) } },
	{ Id = "eis-eisbaer", Name = "Eisbär", File = "Eisbär", Folder = "EisEgg", Rarity = "rare", Size = Vector3.new(3.065, 4.493, 4.723), Outline = false, Float = false, Joints = { Head = Vector3.new(0.365, 0.521, -0.762), Tail = Vector3.new(0.365, -0.323, 1.877) } },
	{ Id = "eis-frostwolf", Name = "Frostwolf", File = "Frostwolf", Folder = "EisEgg", Rarity = "epic", Size = Vector3.new(1.771, 3.65, 6.122), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.562, -0.737), Tail = Vector3.new(-0.0, 0.005, 1.916) } },
	{ Id = "eis-eisdrache", Name = "Eisdrache", File = "Eisdrache", Folder = "EisEgg", Rarity = "legendary", Size = Vector3.new(5.164, 3.953, 6.047), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.862, -1.859), Tail = Vector3.new(-0.0, -0.312, 1.308), WingL = Vector3.new(-0.382, -0.177, -0.012), WingR = Vector3.new(0.382, -0.177, -0.012) } },
	{ Id = "eis-kristall-yeti", Name = "Kristall-Yeti", File = "Kristall-Yeti", Folder = "EisEgg", Rarity = "mythic", Size = Vector3.new(4.081, 5.099, 2.911), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-1.209, 0.526, 0.424), ArmR = Vector3.new(1.566, 0.526, 0.424), Head = Vector3.new(0.178, 1.625, 0.386) } },
	{ Id = "eis-blizzard-titan", Name = "Blizzard-Titan", File = "Blizzard-Titan", Folder = "EisEgg", Rarity = "divine", Size = Vector3.new(4.639, 7.113, 3.103), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-1.465, 0.011, 0.524), ArmR = Vector3.new(1.754, 0.011, 0.524), Head = Vector3.new(0.144, 1.286, 0.479) } },
	{ Id = "eis-polarlicht-phoenix", Name = "Polarlicht-Phönix", File = "Polarlicht-Phönix", Folder = "EisEgg", Rarity = "celestial", Size = Vector3.new(9.187, 5.821, 5.303), Outline = false, Float = true, Joints = { Head = Vector3.new(-0.0, 0.747, -1.061), Tail = Vector3.new(-0.0, -0.985, 0.434), WingL = Vector3.new(-0.765, -0.142, -0.601), WingR = Vector3.new(0.765, -0.142, -0.601) } },
	{ Id = "eis-der-ewige-winter", Name = "Der Ewige Winter", File = "Der Ewige Winter", Folder = "EisEgg", Rarity = "secret", Size = Vector3.new(3.828, 6.626, 1.916), Outline = false, Float = true, Joints = { ArmL = Vector3.new(-1.189, 0.529, 0.051), ArmR = Vector3.new(1.19, 0.529, 0.051), Head = Vector3.new(0.0, 1.594, 0.015), Tail = Vector3.new(0.0, -0.973, 0.051) } },
	{ Id = "engel-engelchen", Name = "Engelchen", File = "Engelchen", Folder = "EngelEgg", Rarity = "common", Size = Vector3.new(4.008, 3.516, 1.844), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-0.732, -0.204, -0.127), ArmR = Vector3.new(0.732, -0.204, -0.127), Head = Vector3.new(-0.0, 0.585, -0.155), WingL = Vector3.new(-0.302, -0.332, 0.233), WingR = Vector3.new(0.302, -0.332, 0.233) } },
	{ Id = "engel-himmelstaube", Name = "Himmelstaube", File = "Himmelstaube", Folder = "EngelEgg", Rarity = "uncommon", Size = Vector3.new(5.529, 3.132, 3.976), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.732, -0.663), Tail = Vector3.new(-0.0, -0.711, 0.583), WingL = Vector3.new(-0.637, -0.009, -0.279), WingR = Vector3.new(0.637, -0.009, -0.279) } },
	{ Id = "engel-lichtkatze", Name = "Lichtkatze", File = "Lichtkatze", Folder = "EngelEgg", Rarity = "rare", Size = Vector3.new(1.812, 3.17, 4.565), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.437, -1.455), Tail = Vector3.new(-0.0, -0.049, 0.824) } },
	{ Id = "engel-seraph", Name = "Seraph", File = "Seraph", Folder = "EngelEgg", Rarity = "epic", Size = Vector3.new(5.431, 3.932, 3.202), Outline = false, Float = false, Joints = { WingL = Vector3.new(-0.558, 0.038, 0.615), WingL2 = Vector3.new(-0.558, 0.188, 0.735), WingL3 = Vector3.new(-0.558, 0.338, 0.855), WingR = Vector3.new(0.558, 0.038, 0.615), WingR2 = Vector3.new(0.558, 0.188, 0.735), WingR3 = Vector3.new(0.558, 0.338, 0.855) } },
	{ Id = "engel-erzengel", Name = "Erzengel", File = "Erzengel", Folder = "EngelEgg", Rarity = "legendary", Size = Vector3.new(6.286, 4.321, 3.467), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-0.915, 0.045, 0.164), ArmR = Vector3.new(0.915, 0.045, 0.164), Head = Vector3.new(-0.0, 0.864, 0.136), WingL = Vector3.new(-0.378, -0.116, 0.614), WingR = Vector3.new(0.378, -0.116, 0.614) } },
	{ Id = "engel-goettlicher-phoenix", Name = "Göttlicher Phönix", File = "Göttlicher Phönix", Folder = "EngelEgg", Rarity = "mythic", Size = Vector3.new(8.421, 5.336, 4.861), Outline = false, Float = true, Joints = { Head = Vector3.new(-0.0, 0.685, -0.973), Tail = Vector3.new(-0.0, -0.903, 0.398), WingL = Vector3.new(-0.701, -0.13, -0.551), WingR = Vector3.new(0.701, -0.13, -0.551) } },
	{ Id = "engel-thron-waechter", Name = "Thron-Wächter", File = "Thron-Wächter", Folder = "EngelEgg", Rarity = "divine", Size = Vector3.new(6.731, 6.03, 3.026), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-1.443, 0.183, -0.308), ArmR = Vector3.new(1.443, 0.183, -0.308), Head = Vector3.new(-0.0, 1.326, -0.348), WingL = Vector3.new(-0.601, -0.09, 0.394), WingR = Vector3.new(0.601, -0.09, 0.394) } },
	{ Id = "engel-himmelsrichter", Name = "Himmelsrichter", File = "Himmelsrichter", Folder = "EngelEgg", Rarity = "celestial", Size = Vector3.new(6.012, 5.152, 2.824), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-1.098, 0.07, -0.161), ArmR = Vector3.new(1.098, 0.07, -0.161), Head = Vector3.new(-0.0, 1.053, -0.195), WingL = Vector3.new(-0.454, -0.123, 0.379), WingR = Vector3.new(0.454, -0.123, 0.379) } },
	{ Id = "engel-der-erste-engel", Name = "Der Erste Engel", File = "Der Erste Engel", Folder = "EngelEgg", Rarity = "secret", Size = Vector3.new(9.624, 5.332, 5.054), Outline = false, Float = false, Joints = { WingL = Vector3.new(-0.67, -0.261, 0.76), WingL2 = Vector3.new(-0.67, -0.081, 0.904), WingR = Vector3.new(0.67, -0.261, 0.76), WingR2 = Vector3.new(0.67, -0.081, 0.904) } },
	{ Id = "galaxie-mond-hase", Name = "Mond-Hase", File = "Mond-Hase", Folder = "GalaxieEgg", Rarity = "common", Size = Vector3.new(1.958, 3.439, 2.841), Outline = false, Float = false, Joints = { Head = Vector3.new(0.281, 0.024, -0.594), Tail = Vector3.new(0.281, -0.479, 1.076) } },
	{ Id = "galaxie-alien-blob", Name = "Alien-Blob", File = "Alien-Blob", Folder = "GalaxieEgg", Rarity = "uncommon", Size = Vector3.new(2.684, 3.405, 2.411), Outline = false, Float = false, Joints = {  } },
	{ Id = "galaxie-astro-hund", Name = "Astro-Hund", File = "Astro-Hund", Folder = "GalaxieEgg", Rarity = "rare", Size = Vector3.new(2.635, 3.733, 4.002), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.549, -0.703), Tail = Vector3.new(-0.0, -0.096, 1.579) } },
	{ Id = "galaxie-nebel-fuchs", Name = "Nebel-Fuchs", File = "Nebel-Fuchs", Folder = "GalaxieEgg", Rarity = "epic", Size = Vector3.new(1.493, 3.567, 5.212), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.521, -1.151), Tail = Vector3.new(-0.0, -0.036, 1.27) } },
	{ Id = "galaxie-schwarzes-loch-drache", Name = "Schwarzes-Loch-Drache", File = "Schwarzes-Loch-Drache", Folder = "GalaxieEgg", Rarity = "legendary", Size = Vector3.new(5.054, 4.213, 5.947), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.918, -1.303), Tail = Vector3.new(-0.0, -0.337, 1.258), WingL = Vector3.new(-0.472, -0.157, 0.245), WingR = Vector3.new(0.472, -0.157, 0.245) } },
	{ Id = "galaxie-kosmischer-wal", Name = "Kosmischer Wal", File = "Kosmischer Wal", Folder = "GalaxieEgg", Rarity = "mythic", Size = Vector3.new(3.69, 5.629, 7.297), Outline = false, Float = false, Joints = { Tail = Vector3.new(-0.0, -0.218, 2.407) } },
	{ Id = "galaxie-supernova-titan", Name = "Supernova-Titan", File = "Supernova-Titan", Folder = "GalaxieEgg", Rarity = "divine", Size = Vector3.new(4.171, 6.782, 2.168), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-1.554, 0.053, 0.092), ArmR = Vector3.new(1.554, 0.053, 0.092), Head = Vector3.new(-0.0, 1.284, 0.049) } },
	{ Id = "galaxie-sternenschmied", Name = "Sternenschmied", File = "Sternenschmied", Folder = "GalaxieEgg", Rarity = "celestial", Size = Vector3.new(4.252, 5.099, 2.894), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-1.624, 0.526, 0.561), ArmR = Vector3.new(1.151, 0.526, 0.561), Head = Vector3.new(-0.237, 1.625, 0.523) } },
	{ Id = "galaxie-urknall-entitaet", Name = "Urknall-Entität", File = "Urknall-Entität", Folder = "GalaxieEgg", Rarity = "secret", Size = Vector3.new(5.808, 5.284, 4.157), Outline = false, Float = false, Joints = {  } },
	{ Id = "candy-gummibaer", Name = "Gummibär", File = "Gummibär", Folder = "CandyEgg", Rarity = "common", Size = Vector3.new(2.533, 3.781, 1.526), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-0.943, 0.017, 0.071), ArmR = Vector3.new(0.943, 0.017, 0.071), Head = Vector3.new(-0.0, 0.857, 0.041) } },
	{ Id = "candy-keks-hund", Name = "Keks-Hund", File = "Keks-Hund", Folder = "CandyEgg", Rarity = "uncommon", Size = Vector3.new(2.53, 3.081, 4.132), Outline = false, Float = false, Joints = { Head = Vector3.new(0.19, 0.8, -0.638), Tail = Vector3.new(0.19, 0.154, 1.644) } },
	{ Id = "candy-donut-hamster", Name = "Donut-Hamster", File = "Donut-Hamster", Folder = "CandyEgg", Rarity = "rare", Size = Vector3.new(2.235, 3.022, 2.306), Outline = false, Float = false, Joints = { Head = Vector3.new(0.034, 0.332, -0.18) } },
	{ Id = "candy-cupcake-einhorn", Name = "Cupcake-Einhorn", File = "Cupcake-Einhorn", Folder = "CandyEgg", Rarity = "epic", Size = Vector3.new(1.68, 3.952, 4.598), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.439, -1.128), Tail = Vector3.new(-0.0, -0.206, 1.155) } },
	{ Id = "candy-karamell-drache", Name = "Karamell-Drache", File = "Karamell-Drache", Folder = "CandyEgg", Rarity = "legendary", Size = Vector3.new(5.054, 4.213, 5.498), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.918, -1.528), Tail = Vector3.new(-0.0, -0.337, 1.033), WingL = Vector3.new(-0.472, -0.157, 0.02), WingR = Vector3.new(0.472, -0.157, 0.02) } },
	{ Id = "candy-eiscreme-phoenix", Name = "Eiscreme-Phönix", File = "Eiscreme-Phönix", Folder = "CandyEgg", Rarity = "mythic", Size = Vector3.new(7.592, 5.094, 4.64), Outline = false, Float = true, Joints = { Head = Vector3.new(-0.0, 0.654, -0.928), Tail = Vector3.new(-0.0, -0.862, 0.38), WingL = Vector3.new(-0.669, -0.124, -0.526), WingR = Vector3.new(0.669, -0.124, -0.526) } },
	{ Id = "candy-zuckerkoenig", Name = "Zuckerkönig", File = "Zuckerkönig", Folder = "CandyEgg", Rarity = "divine", Size = Vector3.new(3.576, 5.563, 1.89), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-1.332, 0.171, 0.094), ArmR = Vector3.new(1.332, 0.171, 0.094), Head = Vector3.new(-0.0, 1.226, 0.057) } },
	{ Id = "candy-regenbogen-zuckerengel", Name = "Regenbogen-Zuckerengel", File = "Regenbogen-Zuckerengel", Folder = "CandyEgg", Rarity = "celestial", Size = Vector3.new(6.012, 5.185, 2.536), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-1.098, 0.054, -0.305), ArmR = Vector3.new(1.098, 0.054, -0.305), Head = Vector3.new(-0.0, 1.037, -0.339), WingL = Vector3.new(-0.454, -0.139, 0.235), WingR = Vector3.new(0.454, -0.139, 0.235) } },
	{ Id = "candy-der-goldene-lollipop", Name = "Der Goldene Lollipop", File = "Der Goldene Lollipop", Folder = "CandyEgg", Rarity = "secret", Size = Vector3.new(3.986, 3.924, 1.296), Outline = false, Float = false, Joints = {  } },
	{ Id = "admin-mod-katze", Name = "Mod-Katze", File = "Mod-Katze", Folder = "AdminEgg", Rarity = "common", Size = Vector3.new(1.515, 3.174, 4.493), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.451, -1.39), Tail = Vector3.new(-0.0, -0.051, 0.788) } },
	{ Id = "admin-debug-kaefer", Name = "Debug-Käfer", File = "Debug-Käfer", Folder = "AdminEgg", Rarity = "uncommon", Size = Vector3.new(2.253, 2.323, 3.352), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, -0.176, -1.012) } },
	{ Id = "admin-script-fuchs", Name = "Script-Fuchs", File = "Script-Fuchs", Folder = "AdminEgg", Rarity = "rare", Size = Vector3.new(2.67, 3.527, 5.02), Outline = false, Float = false, Joints = { Head = Vector3.new(0.225, 0.501, -1.055), Tail = Vector3.new(0.225, -0.056, 1.365) } },
	{ Id = "admin-glitch-wolf", Name = "Glitch-Wolf", File = "Glitch-Wolf", Folder = "AdminEgg", Rarity = "epic", Size = Vector3.new(2.925, 3.835, 4.984), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.038, 0.573, -0.935), Tail = Vector3.new(-0.038, -0.073, 1.348) } },
	{ Id = "admin-admin-dominus", Name = "Admin-Dominus", File = "Admin-Dominus", Folder = "AdminEgg", Rarity = "legendary", Size = Vector3.new(2.557, 4.252, 1.566), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-0.873, 0.079, 0.045), ArmR = Vector3.new(0.957, 0.079, 0.045), Head = Vector3.new(0.042, 0.898, 0.017) } },
	{ Id = "admin-owner-krone", Name = "Owner-Krone", File = "Owner-Krone", Folder = "AdminEgg", Rarity = "mythic", Size = Vector3.new(2.46, 2.242, 2.46), Outline = false, Float = true, Joints = {  } },
	{ Id = "admin-server-zerstoerer", Name = "Server-Zerstörer", File = "Server-Zerstörer", Folder = "AdminEgg", Rarity = "divine", Size = Vector3.new(6.863, 5.757, 7.387), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 1.237, -1.879), Tail = Vector3.new(-0.0, -0.5, 1.463), WingL = Vector3.new(-0.761, -0.207, 0.146), WingR = Vector3.new(0.761, -0.207, 0.146) } },
	{ Id = "admin-der-code-gott", Name = "Der Code-Gott", File = "Der Code-Gott", Folder = "AdminEgg", Rarity = "celestial", Size = Vector3.new(4.735, 6.488, 3.541), Outline = false, Float = true, Joints = { ArmL = Vector3.new(-1.144, 0.45, -0.0), ArmR = Vector3.new(1.144, 0.45, -0.0), Head = Vector3.new(-0.0, 1.474, -0.035), Tail = Vector3.new(-0.0, -0.994, -0.0) } },
	{ Id = "admin-error-404-pet-nicht-gefunden", Name = "Error 404: Pet nicht gefunden", File = "Error 404 Pet nicht gefunden", Folder = "AdminEgg", Rarity = "secret", Size = Vector3.new(3.835, 3.906, 2.535), Outline = false, Float = true, Joints = {  } },
	{ Id = "release-partyhut-hund", Name = "Partyhut-Hund", File = "Partyhut-Hund", Folder = "ReleaseEgg", Rarity = "common", Size = Vector3.new(2.215, 4.162, 4.909), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.032, 0.297, -0.249), Tail = Vector3.new(-0.032, -0.349, 2.033) } },
	{ Id = "release-geschenkbox-pet", Name = "Geschenkbox-Pet", File = "Geschenkbox-Pet", Folder = "ReleaseEgg", Rarity = "uncommon", Size = Vector3.new(1.86, 2.46, 1.89), Outline = false, Float = false, Joints = {  } },
	{ Id = "release-feuerwerk-hase", Name = "Feuerwerk-Hase", File = "Feuerwerk-Hase", Folder = "ReleaseEgg", Rarity = "rare", Size = Vector3.new(1.437, 3.363, 3.368), Outline = false, Float = false, Joints = { Head = Vector3.new(0.02, 0.096, -0.726), Tail = Vector3.new(0.02, -0.407, 1.34) } },
	{ Id = "release-neon-drache", Name = "Neon-Drache", File = "Neon-Drache", Folder = "ReleaseEgg", Rarity = "epic", Size = Vector3.new(6.262, 4.213, 5.498), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.918, -1.528), Tail = Vector3.new(-0.0, -0.337, 1.033), WingL = Vector3.new(-0.472, -0.157, 0.02), WingR = Vector3.new(0.472, -0.157, 0.02) } },
	{ Id = "release-goldenes-ticket", Name = "Goldenes Ticket", File = "Goldenes Ticket", Folder = "ReleaseEgg", Rarity = "legendary", Size = Vector3.new(3.105, 2.58, 0.81), Outline = false, Float = false, Joints = {  } },
	{ Id = "release-founder-phoenix", Name = "Founder-Phönix", File = "Founder-Phönix", Folder = "ReleaseEgg", Rarity = "mythic", Size = Vector3.new(7.655, 4.851, 4.419), Outline = false, Float = true, Joints = { Head = Vector3.new(-0.0, 0.623, -0.884), Tail = Vector3.new(-0.0, -0.821, 0.362), WingL = Vector3.new(-0.637, -0.119, -0.501), WingR = Vector3.new(0.637, -0.119, -0.501) } },
	{ Id = "release-release-titan", Name = "Release-Titan", File = "Release-Titan", Folder = "ReleaseEgg", Rarity = "divine", Size = Vector3.new(4.423, 6.722, 3.483), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-1.558, 0.206, 0.371), ArmR = Vector3.new(1.661, 0.206, 0.371), Head = Vector3.new(0.051, 1.481, 0.327) } },
	{ Id = "release-der-erste-tag", Name = "Der Erste Tag", File = "Der Erste Tag", Folder = "ReleaseEgg", Rarity = "celestial", Size = Vector3.new(4.049, 3.636, 1.41), Outline = false, Float = false, Joints = {  } },
	{ Id = "release-das-allererste-pet", Name = "Das Allererste Pet", File = "Das Allererste Pet", Folder = "ReleaseEgg", Rarity = "secret", Size = Vector3.new(4.452, 2.943, 4.484), Outline = false, Float = false, Joints = {  } },
	{ Id = "atlantis-seepferdchen", Name = "Seepferdchen", File = "Seepferdchen", Folder = "AtlantisEgg", Rarity = "common", Size = Vector3.new(1.81, 4.12, 1.913), Outline = false, Float = true, Joints = { Head = Vector3.new(0.106, 1.091, -0.019) } },
	{ Id = "atlantis-qualle", Name = "Qualle", File = "Qualle", Folder = "AtlantisEgg", Rarity = "uncommon", Size = Vector3.new(2.76, 2.67, 2.632), Outline = false, Float = false, Joints = { Tentacle1 = Vector3.new(-0.576, -0.21, 0.0), Tentacle2 = Vector3.new(-0.288, -0.21, -0.499), Tentacle3 = Vector3.new(0.288, -0.21, -0.499), Tentacle4 = Vector3.new(0.576, -0.21, 0.0), Tentacle5 = Vector3.new(0.288, -0.21, 0.499), Tentacle6 = Vector3.new(-0.288, -0.21, 0.499) } },
	{ Id = "atlantis-delfin", Name = "Delfin", File = "Delfin", Folder = "AtlantisEgg", Rarity = "rare", Size = Vector3.new(2.85, 2.992, 5.403), Outline = false, Float = false, Joints = { Tail = Vector3.new(-0.0, 0.056, 1.782) } },
	{ Id = "atlantis-meerjungfrau-katze", Name = "Meerjungfrau-Katze", File = "Meerjungfrau-Katze", Folder = "AtlantisEgg", Rarity = "epic", Size = Vector3.new(2.208, 3.055, 4.266), Outline = false, Float = false, Joints = { Tail = Vector3.new(-0.0, 0.19, 1.213) } },
	{ Id = "atlantis-poseidon-hai", Name = "Poseidon-Hai", File = "Poseidon-Hai", Folder = "AtlantisEgg", Rarity = "legendary", Size = Vector3.new(2.57, 3.712, 4.369), Outline = false, Float = false, Joints = { Tail = Vector3.new(0.181, -0.139, 1.265) } },
	{ Id = "atlantis-atlantis-kraken", Name = "Atlantis-Kraken", File = "Atlantis-Kraken", Folder = "AtlantisEgg", Rarity = "mythic", Size = Vector3.new(4.16, 3.484, 3.536), Outline = false, Float = false, Joints = { Tentacle1 = Vector3.new(-1.072, -0.384, 0.129), Tentacle2 = Vector3.new(-0.842, -0.384, -0.427), Tentacle3 = Vector3.new(-0.286, -0.384, -0.657), Tentacle4 = Vector3.new(0.27, -0.384, -0.427), Tentacle5 = Vector3.new(0.501, -0.384, 0.129), Tentacle6 = Vector3.new(0.27, -0.384, 0.686), Tentacle7 = Vector3.new(-0.286, -0.384, 0.916), Tentacle8 = Vector3.new(-0.842, -0.384, 0.686) } },
	{ Id = "atlantis-leviathan", Name = "Leviathan", File = "Leviathan", Folder = "AtlantisEgg", Rarity = "divine", Size = Vector3.new(5.46, 4.696, 6.349), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.952, -1.675) } },
	{ Id = "atlantis-tiefsee-gott-nereus", Name = "Tiefsee-Gott Nereus", File = "Tiefsee-Gott Nereus", Folder = "AtlantisEgg", Rarity = "celestial", Size = Vector3.new(3.936, 6.262, 2.498), Outline = false, Float = true, Joints = { ArmL = Vector3.new(-1.566, 0.563, -0.021), ArmR = Vector3.new(0.722, 0.563, -0.021), Head = Vector3.new(-0.422, 1.587, -0.056), Tail = Vector3.new(-0.422, -2.006, -0.115) } },
	{ Id = "atlantis-das-herz-von-atlantis", Name = "Das Herz von Atlantis", File = "Das Herz von Atlantis", Folder = "AtlantisEgg", Rarity = "secret", Size = Vector3.new(3.96, 3.2, 3.799), Outline = false, Float = false, Joints = {  } },
	{ Id = "lava-feuerkaefer", Name = "Feuerkäfer", File = "Feuerkäfer", Folder = "LavaEgg", Rarity = "common", Size = Vector3.new(2.473, 2.323, 3.318), Outline = false, Float = false, Joints = { Head = Vector3.new(0.11, -0.176, -1.03) } },
	{ Id = "lava-glut-hund", Name = "Glut-Hund", File = "Glut-Hund", Folder = "LavaEgg", Rarity = "uncommon", Size = Vector3.new(1.68, 3.76, 4.591), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.535, -0.904), Tail = Vector3.new(-0.0, -0.11, 1.378) } },
	{ Id = "lava-lava-fuchs", Name = "Lava-Fuchs", File = "Lava-Fuchs", Folder = "LavaEgg", Rarity = "rare", Size = Vector3.new(1.493, 3.567, 5.984), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.521, -1.491), Tail = Vector3.new(-0.0, -0.036, 0.929) } },
	{ Id = "lava-inferno-wolf", Name = "Inferno-Wolf", File = "Inferno-Wolf", Folder = "LavaEgg", Rarity = "epic", Size = Vector3.new(2.11, 3.835, 4.865), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.573, -0.875), Tail = Vector3.new(-0.0, -0.073, 1.515) } },
	{ Id = "lava-magma-drache", Name = "Magma-Drache", File = "Magma-Drache", Folder = "LavaEgg", Rarity = "legendary", Size = Vector3.new(5.279, 4.429, 5.599), Outline = false, Float = false, Joints = { Head = Vector3.new(-0.0, 0.951, -1.486), Tail = Vector3.new(-0.0, -0.384, 1.084), WingL = Vector3.new(-0.585, -0.159, 0.071), WingR = Vector3.new(0.585, -0.159, 0.071) } },
	{ Id = "lava-vulkan-phoenix", Name = "Vulkan-Phönix", File = "Vulkan-Phönix", Folder = "LavaEgg", Rarity = "mythic", Size = Vector3.new(8.038, 5.094, 4.64), Outline = false, Float = true, Joints = { Head = Vector3.new(-0.0, 0.654, -0.928), Tail = Vector3.new(-0.0, -0.862, 0.38), WingL = Vector3.new(-0.669, -0.124, -0.526), WingR = Vector3.new(0.669, -0.124, -0.526) } },
	{ Id = "lava-ifrit-der-verbrenner", Name = "Ifrit der Verbrenner", File = "Ifrit der Verbrenner", Folder = "LavaEgg", Rarity = "divine", Size = Vector3.new(4.05, 6.252, 2.596), Outline = false, Float = true, Joints = { ArmL = Vector3.new(-1.144, 0.568, 0.31), ArmR = Vector3.new(1.144, 0.568, 0.31), Head = Vector3.new(-0.0, 1.592, 0.275), Tail = Vector3.new(-0.0, -0.876, 0.31) } },
	{ Id = "lava-weltenbrand-titan", Name = "Weltenbrand-Titan", File = "Weltenbrand-Titan", Folder = "LavaEgg", Rarity = "celestial", Size = Vector3.new(4.362, 6.943, 3.52), Outline = false, Float = false, Joints = { ArmL = Vector3.new(-1.588, 0.095, 0.732), ArmR = Vector3.new(1.631, 0.095, 0.732), Head = Vector3.new(0.021, 1.37, 0.688) } },
	{ Id = "lava-der-erdkern", Name = "Der Erdkern", File = "Der Erdkern", Folder = "LavaEgg", Rarity = "secret", Size = Vector3.new(5.053, 3.987, 4.881), Outline = false, Float = false, Joints = {  } },
	{ Id = "cartoon-kritzel-hund", Name = "Kritzel-Hund", File = "Kritzel-Hund", Folder = "CartoonEgg", Rarity = "common", Size = Vector3.new(2.659, 3.28, 4.058), Outline = true, Float = false, Joints = { Head = Vector3.new(0.054, 0.775, -0.675), Tail = Vector3.new(0.054, 0.13, 1.608) } },
	{ Id = "cartoon-pixel-hase", Name = "Pixel-Hase", File = "Pixel-Hase", Folder = "CartoonEgg", Rarity = "uncommon", Size = Vector3.new(2.368, 3.956, 3.807), Outline = true, Float = false, Joints = { Head = Vector3.new(0.362, 0.113, -0.932), Tail = Vector3.new(0.362, -0.478, 1.498) } },
	{ Id = "cartoon-toon-fuchs", Name = "Toon-Fuchs", File = "Toon-Fuchs", Folder = "CartoonEgg", Rarity = "rare", Size = Vector3.new(2.391, 4.332, 5.02), Outline = true, Float = false, Joints = { Head = Vector3.new(-0.134, 0.098, -1.055), Tail = Vector3.new(-0.134, -0.459, 1.365) } },
	{ Id = "cartoon-skizzen-einhorn", Name = "Skizzen-Einhorn", File = "Skizzen-Einhorn", Folder = "CartoonEgg", Rarity = "epic", Size = Vector3.new(3.001, 4.102, 4.598), Outline = true, Float = false, Joints = { Head = Vector3.new(0.057, 0.514, -1.128), Tail = Vector3.new(0.057, -0.131, 1.155) } },
	{ Id = "cartoon-neon-toon-drache", Name = "Neon-Toon-Drache", File = "Neon-Toon-Drache", Folder = "CartoonEgg", Rarity = "legendary", Size = Vector3.new(5.054, 4.221, 7.2), Outline = true, Float = false, Joints = { Head = Vector3.new(-0.0, 0.914, -0.676), Tail = Vector3.new(-0.0, -0.34, 1.884), WingL = Vector3.new(-0.472, -0.16, 0.872), WingR = Vector3.new(0.472, -0.16, 0.872) } },
	{ Id = "cartoon-cartoon-dimensionswaechter", Name = "Cartoon-Dimensionswächter", File = "Cartoon-Dimensionswächter", Folder = "CartoonEgg", Rarity = "mythic", Size = Vector3.new(3.399, 5.545, 2.541), Outline = true, Float = false, Joints = { ArmL = Vector3.new(-1.007, -0.347, -0.099), ArmR = Vector3.new(1.007, -0.347, -0.099), Head = Vector3.new(-0.0, 0.554, -0.13) } },
	{ Id = "cartoon-radiergummi-gott", Name = "Radiergummi-Gott", File = "Radiergummi-Gott", Folder = "CartoonEgg", Rarity = "divine", Size = Vector3.new(4.185, 2.858, 3.492), Outline = true, Float = false, Joints = {  } },
	{ Id = "cartoon-der-zeichner", Name = "Der Zeichner", File = "Der Zeichner", Folder = "CartoonEgg", Rarity = "celestial", Size = Vector3.new(4.211, 4.853, 2.294), Outline = true, Float = false, Joints = { ArmL = Vector3.new(-0.727, 0.22, 0.028), ArmR = Vector3.new(1.469, 0.22, 0.028), Head = Vector3.new(0.371, 1.203, -0.006) } },
	{ Id = "cartoon-das-leere-blatt", Name = "Das Leere Blatt", File = "Das Leere Blatt", Folder = "CartoonEgg", Rarity = "secret", Size = Vector3.new(4.201, 3.708, 0.706), Outline = true, Float = false, Joints = {  } },
}

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Selection = game:GetService("Selection")
local RAR = { common = 0, uncommon = 1, rare = 2, epic = 3, legendary = 4, mythic = 5, divine = 6, celestial = 7, secret = 8 }
local GAP = 11

local pets = ReplicatedStorage:FindFirstChild("Pets")
local good, problems, missing = 0, {}, {}
local function problem(e, msg)
	table.insert(problems, e.Name .. ": " .. msg)
end

local old = workspace:FindFirstChild("PetTestShowcase")
if old then
	old:Destroy()
end
local show = Instance.new("Model")
show.Name = "PetTestShowcase"

-- Schaukasten vor der Kamera, auf dem Boden, Pets schauen zur Kamera
local cam = workspace.CurrentCamera
local look = Vector3.new(cam.CFrame.LookVector.X, 0, cam.CFrame.LookVector.Z)
look = look.Magnitude > 0.01 and look.Unit or Vector3.new(0, 0, -1)
local base = cam.CFrame.Position + look * 60
local hit = workspace:Raycast(base + Vector3.new(0, 200, 0), Vector3.new(0, -600, 0))
base = Vector3.new(base.X, hit and hit.Position.Y or cam.CFrame.Position.Y - 10, base.Z)
local frame = CFrame.lookAt(base, base - look)

local rows = {}
for _, e in ipairs(DATA) do
	if not rows[e.Folder] then
		local n = 0
		for _ in pairs(rows) do
			n = n + 1
		end
		rows[e.Folder] = n
	end
	local folder = pets and pets:FindFirstChild(e.Folder)
	local m = folder and folder:FindFirstChild(e.Name)
	if not m then
		table.insert(missing, e.Name)
	else
		local bad = false
		local root = m.PrimaryPart
		if not root or root.Name ~= "Root" then
			problem(e, "PrimaryPart ist nicht Root")
			bad = true
		else
			if not root.Anchored then problem(e, "Root ist nicht verankert"); bad = true end
			if root.Transparency < 1 then problem(e, "Root ist sichtbar"); bad = true end
			if math.abs(root.Size.Y - e.Size.Y) > 0.05 then
				problem(e, string.format("Höhe %.2f statt %.2f Studs", root.Size.Y, e.Size.Y)); bad = true
			end
			local bottom = root.Position.Y - root.Size.Y / 2
			if math.abs(bottom) > 0.05 then
				problem(e, string.format("Unterseite von Root bei y = %.2f statt 0", bottom)); bad = true
			end
		end
		local motors, meshes, untextured, solid = 0, 0, 0, 0
		for _, d in ipairs(m:GetDescendants()) do
			if d:IsA("Motor6D") then
				motors = motors + 1
			elseif d:IsA("BasePart") and d ~= root then
				meshes = meshes + 1
				if d.CanCollide then problem(e, d.Name .. " hat Kollision"); bad = true end
				if string.find(d.Name, "_Solid") or string.find(d.Name, "_Metal") then
					solid = solid + 1
					local tex = (d:IsA("MeshPart") and d.TextureID ~= "") or d:FindFirstChildOfClass("SurfaceAppearance") ~= nil
					if not tex then untextured = untextured + 1 end
				end
			end
		end
		if meshes == 0 then problem(e, "keine MeshParts"); bad = true end
		if solid == 0 then problem(e, "kein *_Solid-Teil (Namen beim Import verändert?)"); bad = true end
		if untextured > 0 then problem(e, untextured .. " Teil(e) ohne Palettentextur"); bad = true end
		if motors == 0 then problem(e, "keine Motor6D"); bad = true end
		if not bad then good = good + 1 end
		local c = m:Clone()
		local col, row = RAR[e.Rarity] or 0, rows[e.Folder]
		c:PivotTo(frame * CFrame.new(-(col - 4) * GAP, e.Size.Y / 2, row * GAP))
		local bb = Instance.new("BillboardGui")
		bb.Size, bb.StudsOffset, bb.AlwaysOnTop, bb.LightInfluence = UDim2.new(0, 160, 0, 36), Vector3.new(0, e.Size.Y / 2 + 1, 0), true, 0
		local t = Instance.new("TextLabel")
		t.Size, t.BackgroundTransparency, t.TextScaled = UDim2.new(1, 0, 1, 0), 1, true
		t.Text, t.TextColor3, t.TextStrokeTransparency, t.Font = e.Name .. (bad and " ⚠" or ""), Color3.new(1, 1, 1), 0.3, Enum.Font.GothamBold
		t.Parent = bb
		bb.Adornee = c.PrimaryPart
		bb.Parent = c
		c.Parent = show
	end
end
show.Parent = workspace
Selection:Set({ show })

-- PetBuilder: neue Version (mit Has) und findet sie die Modelle?
local ca = ReplicatedStorage:FindFirstChild("CoinmasterAdventure")
local pbModule = ca and ca:FindFirstChild("PetBuilder")
local builderNote
if not pbModule then
	builderNote = "ReplicatedStorage > CoinmasterAdventure > PetBuilder fehlt: Installer von der Roblox-Seite übertragen"
else
	local ok, PB = pcall(require, pbModule)
	if not ok then
		builderNote = "PetBuilder lädt nicht: " .. tostring(PB)
	elseif not PB.Has then
		builderNote = "alte PetBuilder-Version (sucht nur in „Haustiere“): Installer von der Roblox-Seite neu übertragen"
	else
		local found = 0
		for _, e in ipairs(DATA) do
			if PB.Has(e.Id) then found = found + 1 end
		end
		builderNote = string.format("PetBuilder findet %d von %d Pets", found, #DATA)
	end
end

print(string.format("Pet-Test: %d von %d Pets in Ordnung, %d fehlen, %d Probleme. %s.", good, #DATA, #missing, #problems, builderNote))
if #missing > 0 then
	print("Fehlen in ReplicatedStorage > Pets: " .. table.concat(missing, ", "))
end
for _, p in ipairs(problems) do
	warn("Pet-Test · " .. p)
end

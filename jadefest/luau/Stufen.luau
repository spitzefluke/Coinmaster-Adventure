-- Licht der Festwelt: goldener Abend, der mit jedem fertigen Stand weiter in die Mondnacht rutscht.
-- Stufe 0 bis 5 = fertige Questgeber, 6 = der Tempel ist offen. Alle Werte lassen sich hier frei ändern.
--   richtung   wohin die Lichtquelle zeigt (Sonne, ab Stufe 4 der Mond); uhr und breite sind der Ersatz dafür
--   laternen   Helligkeit aller Lampen · mondhoehe 0 (hinterm Horizont) bis 1
local function f(hex) return Color3.fromHex(hex) end

return {
	stufen = {
		{ -- 0: goldener Abend
			richtung = Vector3.new(-0.86, 0.36, -0.36), uhr = 16.6, breite = 22, mond = false,
			Lighting = { Brightness = 3, Ambient = f("#6d6076"), OutdoorAmbient = f("#9d90a8"), ColorShift_Top = f("#4a2a08"), ExposureCompensation = 0 },
			Atmosphere = { Density = 0.27, Offset = 0.12, Color = f("#f3b39a"), Decay = f("#a8628a"), Glare = 0.35, Haze = 1.8 },
			Bloom = { Intensity = 0.5, Size = 24, Threshold = 1.5 },
			Farbe = { Brightness = 0, Contrast = 0.08, Saturation = 0.12, TintColor = f("#fff6e8") },
			Strahlen = { Intensity = 0.1, Spread = 0.75 },
			Wolken = { Cover = 0.52, Density = 0.32, Color = f("#ffd9c8") },
			laternen = 0.55, mondhoehe = 0,
		},
		{ -- 1
			richtung = Vector3.new(-0.89, 0.27, -0.36), uhr = 17, breite = 22, mond = false,
			Lighting = { Brightness = 2.9, Ambient = f("#66586f"), OutdoorAmbient = f("#9282a2"), ColorShift_Top = f("#552a0a"), ExposureCompensation = 0.02 },
			Atmosphere = { Density = 0.28, Offset = 0.12, Color = f("#eda08f"), Decay = f("#9a5a90"), Glare = 0.45, Haze = 2 },
			Bloom = { Intensity = 0.55, Size = 24, Threshold = 1.4 },
			Farbe = { Brightness = 0, Contrast = 0.09, Saturation = 0.13, TintColor = f("#fff2e2") },
			Strahlen = { Intensity = 0.13, Spread = 0.8 },
			Wolken = { Cover = 0.54, Density = 0.36, Color = f("#ffc4b0") },
			laternen = 0.75, mondhoehe = 0.18,
		},
		{ -- 2: die Sonne steht tief
			richtung = Vector3.new(-0.91, 0.18, -0.37), uhr = 17.35, breite = 22, mond = false,
			Lighting = { Brightness = 2.7, Ambient = f("#5c4f6c"), OutdoorAmbient = f("#83709a"), ColorShift_Top = f("#5c260e"), ExposureCompensation = 0.05 },
			Atmosphere = { Density = 0.29, Offset = 0.1, Color = f("#cf8094"), Decay = f("#7a4a8a"), Glare = 0.35, Haze = 2.1 },
			Bloom = { Intensity = 0.62, Size = 26, Threshold = 1.3 },
			Farbe = { Brightness = 0, Contrast = 0.1, Saturation = 0.14, TintColor = f("#ffece0") },
			Strahlen = { Intensity = 0.14, Spread = 0.85 },
			Wolken = { Cover = 0.56, Density = 0.4, Color = f("#f0a0a0") },
			laternen = 0.95, mondhoehe = 0.38,
		},
		{ -- 3: Dämmerung
			richtung = Vector3.new(-0.9, 0.12, -0.42), uhr = 17.7, breite = 22, mond = false,
			Lighting = { Brightness = 2.2, Ambient = f("#50486e"), OutdoorAmbient = f("#6e6496"), ColorShift_Top = f("#40182a"), ExposureCompensation = 0.12 },
			Atmosphere = { Density = 0.28, Offset = 0.08, Color = f("#94648f"), Decay = f("#4a3a78"), Glare = 0.1, Haze = 1.9 },
			Bloom = { Intensity = 0.7, Size = 28, Threshold = 1.2 },
			Farbe = { Brightness = 0, Contrast = 0.1, Saturation = 0.12, TintColor = f("#f6e8f4") },
			Strahlen = { Intensity = 0.05, Spread = 0.8 },
			Wolken = { Cover = 0.5, Density = 0.4, Color = f("#9a6a9c") },
			laternen = 1.15, mondhoehe = 0.6,
		},
		{ -- 4: der Mond übernimmt
			richtung = Vector3.new(0.42, 0.62, -0.66), uhr = 20.6, breite = -40, mond = true,
			Lighting = { Brightness = 2.4, Ambient = f("#474a7c"), OutdoorAmbient = f("#5f669e"), ColorShift_Top = f("#0c1230"), ExposureCompensation = 0.2 },
			Atmosphere = { Density = 0.24, Offset = 0.05, Color = f("#54508c"), Decay = f("#2a2a5c"), Glare = 0, Haze = 1.4 },
			Bloom = { Intensity = 0.8, Size = 30, Threshold = 1.1 },
			Farbe = { Brightness = 0, Contrast = 0.09, Saturation = 0.1, TintColor = f("#ecebff") },
			Strahlen = { Intensity = 0, Spread = 0.8 },
			Wolken = { Cover = 0.44, Density = 0.36, Color = f("#4c4a86") },
			laternen = 1.3, mondhoehe = 0.8,
		},
		{ -- 5: klare Nacht
			richtung = Vector3.new(0.36, 0.66, -0.66), uhr = 21, breite = -41, mond = true,
			Lighting = { Brightness = 2.8, Ambient = f("#42487c"), OutdoorAmbient = f("#5866a2"), ColorShift_Top = f("#0a1638"), ExposureCompensation = 0.25 },
			Atmosphere = { Density = 0.22, Offset = 0.05, Color = f("#3a4680"), Decay = f("#1a2450"), Glare = 0, Haze = 1.2 },
			Bloom = { Intensity = 0.85, Size = 32, Threshold = 1.05 },
			Farbe = { Brightness = 0, Contrast = 0.09, Saturation = 0.1, TintColor = f("#e6ecff") },
			Strahlen = { Intensity = 0, Spread = 0.8 },
			Wolken = { Cover = 0.4, Density = 0.34, Color = f("#34407a") },
			laternen = 1.4, mondhoehe = 0.92,
		},
		{ -- 6: Mondnacht mit Jadeschein über dem Tempel
			richtung = Vector3.new(0.3, 0.68, -0.67), uhr = 21.3, breite = -42, mond = true,
			Lighting = { Brightness = 3, Ambient = f("#3e5478"), OutdoorAmbient = f("#5478a0"), ColorShift_Top = f("#082430"), ExposureCompensation = 0.28 },
			Atmosphere = { Density = 0.21, Offset = 0.05, Color = f("#2c5676"), Decay = f("#123448"), Glare = 0, Haze = 1.2 },
			Bloom = { Intensity = 0.9, Size = 34, Threshold = 1 },
			Farbe = { Brightness = 0, Contrast = 0.1, Saturation = 0.12, TintColor = f("#e2f6ff") },
			Strahlen = { Intensity = 0, Spread = 0.8 },
			Wolken = { Cover = 0.4, Density = 0.32, Color = f("#2c5a72") },
			laternen = 1.45, mondhoehe = 1,
		},
	},
	-- Studiolicht für Münzen und Bühnen: hell von vorn, damit Gold und Jade glänzen
	buehne = {
		richtung = Vector3.new(0.38, 0.5, 0.78), uhr = 9.5, breite = 50, mond = false,
		Lighting = { Brightness = 3, Ambient = f("#7c7894"), OutdoorAmbient = f("#a49cb4"), ColorShift_Top = f("#30260e"), ExposureCompensation = 0.05 },
		Atmosphere = { Density = 0, Offset = 0, Color = f("#100818"), Decay = f("#100818"), Glare = 0, Haze = 0 },
		Bloom = { Intensity = 0.8, Size = 28, Threshold = 1.1 },
		Farbe = { Brightness = 0, Contrast = 0.1, Saturation = 0.12, TintColor = f("#ffffff") },
		Strahlen = { Intensity = 0, Spread = 0.5 },
		Wolken = { Cover = 0, Density = 0, Color = f("#100818") },
		laternen = 1, mondhoehe = 1,
	},
	-- Geisterblick: alles kippt ins Violette
	geist = { Atmosphaere = f("#6a3fb0"), Abfall = f("#1a0d3a"), Umgebung = f("#3b2272"), Ton = f("#c9a6ff") },
	-- Fluss, solange man im Fest ist
	Wasser = { WaterColor = f("#1f6a6e"), WaterReflectance = 0.55, WaterTransparency = 0.45, WaterWaveSize = 0.12, WaterWaveSpeed = 9 },
}

-- Partikel-Stöße, Kirschblüten im Wind und Lichtstrahlen. Es braucht keine hochgeladenen Bilder,
-- alle Texturen liegen Roblox bei.
local Paket = game:GetService("ReplicatedStorage"):WaitForChild("Jadefest")
local Modell = require(script.Parent.Modell)
local Bewegung = require(script.Parent.Bewegung)
local Daten = require(Paket:WaitForChild("Effekte"))
local EFFEKTE, TEXTUREN = Daten.EFFEKTE, Daten.TEXTUREN

local F = { dichte = 1 }
local ordner, ursprung
local vorrat = {} -- [art] = Liste freier Strahler

function F.start(o, u)
	ordner, ursprung = o, u
end

-- ── Werte aus der Beschreibung übersetzen ── Zahl, Paar oder Folge
local function bereich(w)
	if type(w) == "table" then return NumberRange.new(w[1], w[2]) end
	return NumberRange.new(w)
end
local function folge(w)
	if type(w) == "number" then return NumberSequence.new(w) end
	local k = {}
	for i, q in ipairs(w) do
		k[i] = NumberSequenceKeypoint.new(q[1], q[2])
	end
	return NumberSequence.new(k)
end
local function farben(w)
	if type(w) == "string" then return ColorSequence.new(Color3.fromHex(w)) end
	local k = {}
	for i, q in ipairs(w) do
		k[i] = ColorSequenceKeypoint.new(q[1], Color3.fromHex(q[2]))
	end
	return ColorSequence.new(k)
end
local function strahler(art)
	local w = EFFEKTE[art]
	if not w then error("Effekt fehlt: " .. tostring(art)) end
	local g = w.flaeche or { 0.5, 0.5, 0.5 }
	local t = Instance.new("Part")
	t.Name = "Funken"
	t.Anchored, t.CanCollide, t.CanQuery, t.CanTouch, t.CastShadow = true, false, false, false, false
	t.Transparency = 1
	t.Size = Vector3.new(math.max(0.05, g[1]), math.max(0.05, g[2]), math.max(0.05, g[3]))
	local e = Instance.new("ParticleEmitter")
	e.Enabled = false
	e.Rate = 0
	e.Texture = TEXTUREN[w.Texture or "schein"]
	e.LightEmission = w.LightEmission or 1
	e.LightInfluence = if (w.LightEmission or 1) > 0.5 then 0 else 1
	e.Lifetime = bereich(w.Lifetime or 1.5)
	e.Speed = bereich(w.Speed or 2)
	e.Rotation = bereich(w.Rotation or { 0, 360 })
	e.RotSpeed = bereich(w.RotSpeed or 0)
	e.SpreadAngle = if w.SpreadAngle then Vector2.new(w.SpreadAngle[1], w.SpreadAngle[2]) else Vector2.zero
	e.Size = folge(w.Size or 1)
	e.Transparency = folge(w.Transparency or 0)
	e.Color = farben(w.Color or "#ffffff")
	e.Drag = w.Drag or 0
	e.Acceleration = if w.Acceleration then Vector3.new(w.Acceleration[1], w.Acceleration[2], w.Acceleration[3]) else Vector3.zero
	e.ZOffset = w.ZOffset or 0
	e.EmissionDirection = Enum.NormalId.Top
	if w.rund then e.Shape = Enum.ParticleEmitterShape.Disc end
	e.Parent = t
	t.Parent = ordner
	return { t = t, e = e, farbe = e.Color, dauer = e.Lifetime.Max, bis = 0 }
end
-- Stoß an einem Ort der Festwelt: n Teilchen, hex überschreibt die Farbe
function F.puff(p, art, n, hex, jetzt)
	local l = vorrat[art]
	if not l then
		l = {}
		vorrat[art] = l
	end
	local frei, alt = nil, nil
	for _, q in ipairs(l) do
		if q.bis <= jetzt then
			frei = q
			break
		end
		if not alt or q.bis < alt.bis then alt = q end
	end
	if not frei then
		if #l < 14 then
			frei = strahler(art)
			table.insert(l, frei)
		else
			frei = alt
		end
	end
	frei.bis = jetzt + frei.dauer
	frei.t.CFrame = ursprung * CFrame.new(p[1], p[2], p[3])
	frei.e.Color = if hex then farben(hex) else frei.farbe
	frei.e:Emit(math.max(1, math.ceil((n or 12) * F.dichte)))
end

-- ── Kirschblüten ── kleine Blätter, die um die Kamera wehen und in einem Würfel im Kreis laufen
local blaetter, R = nil, 34
local hell, dunkel = Color3.fromHex("#ffe3ee"), Color3.fromHex("#ffaccb")
function F.blueten(zahl)
	blaetter = { teil = {}, lage = {}, s = {} }
	for i = 1, zahl do
		local t = Instance.new("Part")
		t.Name = "Bluete"
		t.Anchored, t.CanCollide, t.CanQuery, t.CanTouch, t.CastShadow = true, false, false, false, false
		t.Material = Enum.Material.SmoothPlastic
		local g = 0.2 + math.random() * 0.16
		t.Size = Vector3.new(g, 0.05, g * 1.35)
		t.Color = hell:Lerp(dunkel, math.random())
		t.Parent = ordner
		blaetter.teil[i] = t
		blaetter.lage[i] = CFrame.identity
		blaetter.s[i] = { math.random(), math.random(), math.random(), 0.7 + math.random() * 0.5 }
	end
end
-- Blätter umfärben (zwei Hex-Farben oder nil für Kirschblüten); je Bild nur ein paar, damit es weich wirkt
local zwei, reihum = { hell, dunkel }, nil
function F.blaetter(a, b)
	zwei = if a then { Color3.fromHex(a), Color3.fromHex(b) } else { hell, dunkel }
	reihum = 1
end
function F.bluetenAn(an)
	if not blaetter or blaetter.aus == not an then return end
	blaetter.aus = not an
	for _, t in ipairs(blaetter.teil) do
		t.LocalTransparencyModifier = if an then 0 else 1
	end
end
local sin, cos = math.sin, math.cos
function F.schritt(zeit, kamera)
	if not blaetter or blaetter.aus then return end
	if reihum then
		for _ = 1, 2 do
			local t = blaetter.teil[reihum]
			if not t then
				reihum = nil
				break
			end
			t.Color = zwei[1]:Lerp(zwei[2], math.random())
			reihum += 1
		end
	end
	local w = 2 * R
	local kx, ky, kz = kamera.X, kamera.Y, kamera.Z
	for i, s in ipairs(blaetter.s) do
		local t = zeit * s[4]
		local a, b, c = s[1], s[2], s[3]
		local x = (a * w + t * 2.3 + sin(t * 0.9 + a * 40) * 2.2 - kx + R) % w - R
		local y = (b * w - t * 1.9 - ky + R) % w - R
		local z = (c * w + t * 0.7 + cos(t * 0.7 + c * 40) * 2.2 - kz + R) % w - R
		blaetter.lage[i] = CFrame.new(kx + x, ky + y, kz + z) * CFrame.Angles(t * 2.2 + a * 50, t * 1.6 + b * 50, 0)
	end
	workspace:BulkMoveTo(blaetter.teil, blaetter.lage, Enum.BulkMoveMode.FireCFrameChanged)
end

-- ── Lichtstrahl zwischen zwei Punkten ── heller Kern, weicher Mantel, Licht am Ende
function F.strahl(hex, dicke)
	local d = dicke or 0.3
	local c = Color3.fromHex(hex)
	local s = { teile = {} }
	for i, w in ipairs({ { d, 0 }, { d * 2.8, 0.74 } }) do
		local t = Instance.new("Part")
		t.Name = "Strahl"
		t.Shape = Enum.PartType.Cylinder
		t.Anchored, t.CanCollide, t.CanQuery, t.CanTouch, t.CastShadow = true, false, false, false, false
		t.Material = Enum.Material.Neon
		t.Color = c
		t.Transparency = w[2]
		t.Size = Vector3.new(1, w[1], w[1])
		s.teile[i] = { t = t, d = w[1] }
	end
	local h = Instance.new("Part")
	h.Name = "Strahlende"
	h.Anchored, h.CanCollide, h.CanQuery, h.CanTouch, h.CastShadow = true, false, false, false, false
	h.Transparency = 1
	h.Size = Vector3.new(0.2, 0.2, 0.2)
	local l = Instance.new("PointLight")
	l.Color, l.Range, l.Brightness = c, 9, 0.8
	l.Parent = h
	s.ende = h
	return s
end
function F.strahlSetze(s, a, b)
	if not s or s.weg then return end
	local an = a ~= nil and b ~= nil
	if an then
		local von = ursprung * Vector3.new(a[1], a[2], a[3])
		local bis = ursprung * Vector3.new(b[1], b[2], b[3])
		local l = (bis - von).Magnitude
		an = l > 0.01
		if an then
			-- Zylinder liegen in Roblox entlang der X-Achse
			local c = CFrame.lookAt((von + bis) / 2, bis) * CFrame.Angles(0, math.pi / 2, 0)
			for _, q in ipairs(s.teile) do
				q.t.Size = Vector3.new(l, q.d, q.d)
				q.t.CFrame = c
			end
			s.ende.CFrame = CFrame.new(bis)
		end
	end
	if s.an ~= an then
		s.an = an
		for _, q in ipairs(s.teile) do
			q.t.Parent = if an then ordner else nil
		end
		s.ende.Parent = if an then ordner else nil
	end
end
function F.strahlWeg(s)
	if not s or s.weg then return end
	s.weg = true
	for _, q in ipairs(s.teile) do
		q.t:Destroy()
	end
	s.ende:Destroy()
end
F.cf = Bewegung.cf
F.modell = Modell

return F

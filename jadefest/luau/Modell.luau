-- Bewegliche Dinge aus den Vorlagen (ReplicatedStorage › Jadefest › Vorlagen): Fundstücke, Gegner, Münzen, der Drache.
-- Jedes Teil gehört über das Attribut „G“ zu einer Gruppe. Gruppen drehen, schweben und schwingen nach Bewegung.luau.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Paket = ReplicatedStorage:WaitForChild("Jadefest")
local Bewegung = require(script.Parent.Bewegung)
local bewege = Bewegung.bewege

local M = { dinge = {} }
local Vorlagen = Paket:WaitForChild("Vorlagen")
local Daten = require(Paket:WaitForChild("VorlagenDaten"))
local plaene, ordner = {}, nil
local WEG = 0.002 -- kleiner gilt als unsichtbar

-- Ordner in der Welt, in dem alle Dinge dieser Sitzung liegen
function M.start(o) ordner = o end

-- Gruppen einer Vorlage aufbereiten (Ruhelage, Lage zum Elternteil, Name → Nummer)
function M.plan(gruppen)
	local n = #gruppen
	local p = { n = n, art = {}, w = {}, eltern = {}, rel = {}, inv = {}, namen = {}, lebt = false }
	local ruhe = {}
	for i, g in ipairs(gruppen) do
		local c = CFrame.new(table.unpack(g.cf))
		ruhe[i] = c
		p.inv[i] = c:Inverse()
		p.art[i], p.w[i], p.eltern[i] = g.art, g.w or {}, g.eltern or 0
		p.rel[i] = if p.eltern[i] > 0 then p.inv[p.eltern[i]] * c else c
		if g.name and not p.namen[g.name] then p.namen[g.name] = i end
		if g.art ~= "frei" then p.lebt = true end
	end
	return p
end

-- Bilder, die nicht aus den Vorlagen kommen, liefert der Client: fremd(name) → Modell um den Nullpunkt oder nil.
-- Damit erscheinen Münzen aus dem übrigen Spiel und echte Gegenstände im Laden.
M.fremd = nil

local function grund(name)
	local m = M.fremd and M.fremd(name)
	if m then return m, {} end
	local d, v = Daten[name], Vorlagen:FindFirstChild(name)
	if d and v then return v:Clone(), d.gruppen end
	return nil
end
local SEELE = ":drachenseele"
-- Liefert Modell und Plan. „muenze:licht:drachenseele“ ist die Münze mit dem Jadedrachen darum in einem Modell.
local function baue(name)
	local m, gruppen = grund(name)
	if not m and string.sub(name, -#SEELE) == SEELE then
		m, gruppen = grund(string.sub(name, 1, -#SEELE - 1))
		local drache, seine = grund("drachenseele")
		if m and drache then
			local n = #gruppen
			gruppen = table.clone(gruppen)
			for _, g in ipairs(seine) do
				local k = table.clone(g)
				if k.eltern and k.eltern > 0 then k.eltern += n end
				table.insert(gruppen, k)
			end
			for _, x in ipairs(drache:GetDescendants()) do
				local g = x:GetAttribute("G")
				if g then x:SetAttribute("G", g + n) end
			end
			drache.Parent = m
		end
	end
	if not m then error("Vorlage fehlt: " .. tostring(name)) end
	local p = plaene[name]
	if not p then
		p = M.plan(gruppen)
		plaene[name] = p
	end
	return m, p
end

local function lies(d, wurzel, plan)
	for _, x in ipairs(wurzel:GetDescendants()) do
		if x:IsA("BasePart") then
			local g = x:GetAttribute("G") or 0
			local l = d.liste[g]
			if not l then
				l = { teil = {}, lage = {}, mass = {} }
				d.liste[g] = l
			end
			table.insert(l.teil, x)
			table.insert(l.lage, if g > 0 then plan.inv[g] * x.CFrame else x.CFrame)
			table.insert(l.mass, x.Size)
		elseif x:IsA("PointLight") then
			table.insert(d.lichter, { l = x, weite = x.Range, kraft = x.Brightness, g = x.Parent:GetAttribute("G") or 0, bunt = x:GetAttribute("Fest") ~= true })
		elseif x:IsA("ParticleEmitter") then
			table.insert(d.funken, { e = x, mass = x.Size, tempo = x.Speed, g = x.Parent:GetAttribute("G") or 0 })
		end
	end
end
-- Baut ein Ding aus einer Vorlage; eltern = wohin (nil: Ordner der Sitzung)
function M.neu(name, p, r, skala, eltern)
	local d = { name = name, p = p, r = r, s = skala or 1, an = true, liste = {}, lichter = {}, funken = {}, eigene = {}, aus = {}, phase = math.random() * 10, neu = true, mass = 1, lk = 1 }
	d.modell, d.plan = baue(name)
	d.welt = {}
	d.relS = d.plan.rel
	lies(d, d.modell, d.plan)
	d.basis = if eltern then CFrame.identity else M.ursprung -- Bilder in der Oberfläche liegen um den Nullpunkt
	d.eltern = eltern or ordner
	M.lage(d, p, r[1], r[2], r[3])
	M.schritt(d, 0, true)
	M.sicht(d)
	if not eltern then M.dinge[d] = true end
	return d
end
M.ursprung = CFrame.identity
function M.lage(d, p, rx, ry, rz)
	d.p = p
	d.wurzel = d.basis * Bewegung.cf(p[1], p[2], p[3], rx or 0, ry or 0, rz or 0)
	d.neu = true
end
function M.setzeCF(d, p, c)
	d.p = p
	d.wurzel = d.basis * c
	d.neu = true
end
-- wie setzeCF, aber mit einer Lage in Weltkoordinaten (Gegenstand in der Hand)
function M.setzeWelt(d, c)
	d.wurzel = c
	d.neu = true
end

-- ── Größe ──
local function folge(s, k)
	local l = {}
	for i, q in ipairs(s.Keypoints) do
		l[i] = NumberSequenceKeypoint.new(q.Time, q.Value * k, q.Envelope * k)
	end
	return NumberSequence.new(l)
end
function M.skala(d, s)
	s = math.max(0.0001, s)
	if s == d.s then return end
	d.s = s
	d.neu = true
	M.sicht(d)
end
local function groesse(d)
	local s = d.s
	if math.abs(s - d.mass) < 0.002 * s then return end
	d.mass = s
	for _, l in pairs(d.liste) do
		for i, t in ipairs(l.teil) do
			t.Size = l.mass[i] * s
		end
	end
	for _, q in ipairs(d.lichter) do
		q.l.Range = math.min(60, q.weite * math.clamp(s, 0.4, 3))
	end
	for _, q in ipairs(d.funken) do
		if math.abs((q.s or 1) - s) > 0.08 then
			q.s = s
			q.e.Size = folge(q.mass, s)
			q.e.Speed = NumberRange.new(q.tempo.Min * s, q.tempo.Max * s)
		end
	end
	local rel = d.plan.rel
	if s == 1 then
		d.relS = rel
	else
		local r = table.create(d.plan.n)
		for i = 1, d.plan.n do
			r[i] = rel[i].Rotation + rel[i].Position * s
		end
		d.relS = r
	end
end

-- ── Sichtbarkeit ──
function M.sicht(d)
	local an = d.an and d.s > WEG
	if d.da ~= an then
		d.da = an
		d.modell.Parent = if an then d.eltern else nil
		d.neu = true
	end
end
local function drin(plan, g, i)
	while g > 0 do
		if g == i then return true end
		g = plan.eltern[g]
	end
	return false
end
-- Teile, Funken und Lichter einer benannten Gruppe zeigen oder verstecken
function M.teile(d, name, an)
	local i = d.plan.namen[name]
	if not i then return end
	for g, l in pairs(d.liste) do
		if drin(d.plan, g, i) then
			for _, t in ipairs(l.teil) do
				t.LocalTransparencyModifier = if an then 0 else 1
			end
		end
	end
	for _, q in ipairs(d.funken) do
		if drin(d.plan, q.g, i) then q.e.Enabled = an end
	end
	for _, q in ipairs(d.lichter) do
		if drin(d.plan, q.g, i) then q.l.Enabled = an end
	end
end
function M.gruppe(d, name, lage)
	local i = d.plan.namen[name]
	if not i then return end
	d.eigene[i] = if lage then Bewegung.cf(table.unpack(lage, 1, 6)) else nil
	d.neu = true
end

-- ── Farbe, Funken, Licht ──
function M.farbe(d, hex)
	local c = Color3.fromHex(hex)
	local hell = Color3.new(math.min(1, c.R + 0.5), math.min(1, c.G + 0.5), math.min(1, c.B + 0.5))
	for _, l in pairs(d.liste) do
		for _, t in ipairs(l.teil) do
			if t.Name == "Farbe" then t.Color = c end
		end
	end
	for _, q in ipairs(d.funken) do
		if q.e.Name == "Farbe" then q.e.Color = ColorSequence.new(hell, c) end
	end
	for _, q in ipairs(d.lichter) do
		if q.bunt then q.l.Color = c end
	end
end
function M.funkenAn(d, an)
	for _, q in ipairs(d.funken) do
		q.e.Enabled = an
	end
end
function M.licht(d, k)
	d.lk = k
	for _, q in ipairs(d.lichter) do
		q.l.Brightness = q.kraft * k
	end
end

-- ── Bewegen ── legt die neuen Lagen in die Sammelliste, bewegt wird alles auf einmal
local sammelT, sammelC, sammelN = {}, {}, 0
function M.sammle(t, c)
	sammelN += 1
	sammelT[sammelN], sammelC[sammelN] = t, c
end
function M.bewegeAlle()
	if sammelN == 0 then return end
	workspace:BulkMoveTo(sammelT, sammelC, Enum.BulkMoveMode.FireCFrameChanged)
	table.clear(sammelT)
	table.clear(sammelC)
	sammelN = 0
end
function M.schritt(d, t, direkt)
	local plan = d.plan
	if not d.neu and not plan.lebt then return end
	groesse(d)
	local neu, s, welt, eigene = d.neu, d.s, d.welt, d.eigene
	d.neu = false
	t += d.phase
	for i = 1, plan.n do
		local b = eigene[i] or bewege(plan.art[i], plan.w[i], t)
		if s ~= 1 then b = b.Rotation + b.Position * s end
		local e = plan.eltern[i]
		welt[i] = (if e > 0 then welt[e] else d.wurzel) * d.relS[i] * b
	end
	for g, l in pairs(d.liste) do
		if g > 0 or neu then
			local w = if g > 0 then welt[g] else d.wurzel
			local lage = l.lage
			for i, x in ipairs(l.teil) do
				local c = lage[i]
				if s ~= 1 then c = c.Rotation + c.Position * s end
				if direkt then
					x.CFrame = w * c
				else
					M.sammle(x, w * c)
				end
			end
		end
	end
end
-- Alle sichtbaren Dinge der Sitzung einen Schritt weiter
function M.alle(t)
	for d in pairs(M.dinge) do
		if d.da then M.schritt(d, t) end
	end
end
function M.weg(d)
	if not d or d.weg then return end
	d.weg = true
	M.dinge[d] = nil
	d.modell:Destroy()
end
function M.ende()
	for d in pairs(table.clone(M.dinge)) do
		M.weg(d)
	end
end

return M

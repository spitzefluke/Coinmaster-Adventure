-- Die Spielfigur im Fest: Ort, Tempo, Haltungen, Gegenstand in der Hand, Rettung nach einem Sturz.
-- Alle Orte sind Koordinaten des Jadefests { x, y, z }, gemessen an den Füßen. Winkel in Grad.
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local GuiService = game:GetService("GuiService")
local T = require(script.Parent.Takt)
local Modell = require(script.Parent.Modell)
local Kamera = require(script.Parent.Kamera)

local F = { gestuerzt = nil, puff = nil }
local spieler = Players.LocalPlayer
local ursprung, welt
local strahl = RaycastParams.new()
local figur, mensch, wurzel -- Character, Humanoid, HumanoidRootPart
local gelenke, teile, bindung = {}, {}, {}
local vorher = nil
local frei, traegt, sichtbar = false, false, true
local tempoMax, sprung = 18, 50
local steuer, steuerAn = nil, nil
local hand, geste = nil, nil
local sicher, sicherT = { 0, 1, 149 }, 0
local letzter, letzterBlick = { 0, 1, 149 }, 180
local armK = 0
local TIEFE = -26 -- darunter ist man in die Wolken gefallen
local WEIT = 900 -- weiter weg ist man nicht gefallen, sondern anderswo (Heimweg, Teleport eines anderen Skripts)

-- ── Boden und Sicht ── nur feste Teile der Festwelt zählen
local function treffer(von, weg)
	return workspace:Raycast(von, weg, strahl)
end
function F.boden(x, z, von, bis)
	von, bis = von or 60, bis or -14
	local r = treffer(ursprung * Vector3.new(x, von, z), ursprung:VectorToWorldSpace(Vector3.new(0, bis - von, 0)))
	return if r then ursprung:PointToObjectSpace(r.Position).Y else nil
end
local function duenn(t)
	local s = t.Size
	return s.X + s.Y + s.Z - math.max(s.X, s.Y, s.Z) - math.min(s.X, s.Y, s.Z) < 1.7
end
-- freie Sicht zwischen zwei Punkten der Welt; Seile, Pfosten und Zweige stören nicht
function F.sichtWelt(a, b)
	local d = b - a
	local l = d.Magnitude
	if l < 0.4 then return true end
	d = d / l
	local von = a
	for _ = 1, 5 do
		local rest = l - (von - a).Magnitude - 0.3
		if rest <= 0 then return true end
		local r = treffer(von, d * rest)
		if not r then return true end
		if not duenn(r.Instance) then return false end
		von = r.Position + d * 0.6
	end
	return true
end
function F.sicht(a, b)
	return F.sichtWelt(ursprung * Vector3.new(a[1], a[2], a[3]), ursprung * Vector3.new(b[1], b[2], b[3]))
end

-- ── Figur finden ──
local function fussHoehe()
	return wurzel.Size.Y / 2 + (if mensch.RigType == Enum.HumanoidRigType.R6 then 2 else mensch.HipHeight)
end
local NAMEN = { RightShoulder = "armR", LeftShoulder = "armL", Waist = "rumpf", RootJoint = "rumpf6", RightHip = "beinR", LeftHip = "beinL", RightElbow = "gerade", LeftElbow = "gerade" }
local function gelenk(x)
	local motor = x:IsA("Motor6D")
	if not motor and not x:IsA("AnimationConstraint") then return end
	local rolle = NAMEN[(string.gsub(x.Name, " ", ""))]
	if not rolle then return end
	local c0, c1
	if motor then
		c0, c1 = x.C0, x.C1
	elseif x.Attachment0 and x.Attachment1 then
		c0, c1 = x.Attachment0.CFrame, x.Attachment1.CFrame
	else
		return
	end
	table.insert(gelenke, { g = x, rolle = rolle, vor = c0.Rotation:Inverse(), nach = c1.Rotation })
end
local function nimmTeil(x)
	if x:IsA("BasePart") or x:IsA("Decal") then
		table.insert(teile, x)
	else
		gelenk(x)
	end
end
local function binde(c)
	if T.zu or c == figur then return end
	local m = c:WaitForChild("Humanoid", 10)
	local w = c:WaitForChild("HumanoidRootPart", 10)
	if not m or not w or T.zu then return end
	for _, v in ipairs(bindung) do
		v:Disconnect()
	end
	table.clear(bindung)
	table.clear(gelenke)
	table.clear(teile)
	figur, mensch, wurzel = c, m, w
	vorher = { WalkSpeed = m.WalkSpeed, JumpPower = m.JumpPower, JumpHeight = m.JumpHeight, CameraOffset = m.CameraOffset }
	for _, x in ipairs(c:GetDescendants()) do
		nimmTeil(x)
	end
	table.insert(bindung, c.DescendantAdded:Connect(nimmTeil))
	table.insert(bindung, m.StateChanged:Connect(function(_, neu)
		if not F.puff or Kamera.laeuft() then return end
		local p = F.ich()
		if neu == Enum.HumanoidStateType.Landed then
			F.puff({ p[1], p[2] + 0.1, p[3] }, "staub", 7)
		elseif neu == Enum.HumanoidStateType.Swimming then
			F.puff({ p[1], -1.4, p[3] }, "wasser", 26)
		end
	end))
	m:UnequipTools()
end
function F.start(u, w)
	ursprung, welt = u, w
	strahl.FilterType = Enum.RaycastFilterType.Include
	strahl.FilterDescendantsInstances = { w }
	strahl.RespectCanCollide = true
	strahl.IgnoreWater = true
	vorher = nil
	T.rest(spieler.CharacterAdded:Connect(function(c) task.spawn(binde, c) end))
	if spieler.Character then binde(spieler.Character) end
	-- Steuerung der Roblox-Spielerskripte
	T.lauf(function()
		local ok, modul = pcall(function()
			return require(spieler:WaitForChild("PlayerScripts"):WaitForChild("PlayerModule", 5))
		end)
		if ok and type(modul) == "table" and modul.GetControls then
			steuer = modul:GetControls()
			steuerAn = nil
		end
	end)
	T.rest(RunService.Stepped:Connect(F.haltung))
end

-- ── Ort ──
function F.kopf()
	if wurzel and wurzel.Parent then return wurzel.Position + Vector3.new(0, 1.5, 0) end
	return ursprung * Vector3.new(letzter[1], letzter[2] + 4.1, letzter[3])
end
function F.ich()
	if wurzel and wurzel.Parent then
		local p = ursprung:PointToObjectSpace(wurzel.Position - Vector3.new(0, fussHoehe(), 0))
		letzter = { p.X, p.Y, p.Z }
	end
	return { letzter[1], letzter[2], letzter[3] }
end
function F.blick()
	if wurzel and wurzel.Parent then
		local l = ursprung:VectorToObjectSpace(wurzel.CFrame.LookVector)
		letzterBlick = math.deg(math.atan2(l.X, l.Z))
	end
	return letzterBlick
end
function F.tempo()
	if not wurzel or not wurzel.Parent then return 0 end
	local v = wurzel.AssemblyLinearVelocity
	return math.sqrt(v.X * v.X + v.Z * v.Z)
end
function F.amBoden()
	if not mensch then return true end
	return mensch.FloorMaterial ~= Enum.Material.Air or mensch:GetState() == Enum.HumanoidStateType.Swimming
end
local function stelle(p, ry)
	letzter, letzterBlick = { p[1], p[2], p[3] }, ry
	sicher, sicherT = { p[1], p[2], p[3] }, 0
	if not wurzel or not wurzel.Parent then return end
	if mensch.Sit then mensch.Sit = false end
	local neu = ursprung * CFrame.new(p[1], p[2] + fussHoehe() + 0.05, p[3]) * CFrame.Angles(0, math.rad(ry + 180), 0)
	figur:PivotTo(neu * wurzel.CFrame:ToObjectSpace(figur:GetPivot()))
	wurzel.AssemblyLinearVelocity = Vector3.zero
	wurzel.AssemblyAngularVelocity = Vector3.zero
end
function F.versetze(p, ry)
	ry = ry or 0
	local y = F.boden(p[1], p[3], p[2] + 3, p[2] - 12) or p[2]
	stelle({ p[1], y, p[3] }, ry)
	Kamera.hinter(ry, nil)
end

-- Stoß durch die Luft (Geysir, Treffer): Geschwindigkeit { x, y, z }, passend zur Schwerkraft der Place
function F.stoss(v)
	if not wurzel or not wurzel.Parent then return end
	mensch:ChangeState(Enum.HumanoidStateType.Freefall)
	local k = math.sqrt(workspace.Gravity / 196.2)
	wurzel.AssemblyLinearVelocity = ursprung:VectorToWorldSpace(Vector3.new(v[1], v[2] * k, v[3]))
end

-- ── Steuerung ──
function F.steuerung(an) frei = an end
function F.gehen(t, s)
	tempoMax, sprung = t, s or 50
end
local function steuere()
	local an = frei and not Kamera.laeuft()
	if steuer and steuerAn ~= an then
		steuerAn = an
		pcall(function()
			if an then steuer:Enable(true) else steuer:Disable() end
		end)
		pcall(function() GuiService.TouchControlsEnabled = an end)
	end
	-- ohne die Roblox-Spielerskripte hält Tempo 0 die Figur an
	local t = if an or steuer then tempoMax else 0
	if mensch.WalkSpeed ~= t then mensch.WalkSpeed = t end
	local s = if an then sprung else 0
	if mensch.UseJumpPower then
		local k = s * math.sqrt(workspace.Gravity / 196.2)
		if math.abs(mensch.JumpPower - k) > 0.01 then mensch.JumpPower = k end
	else
		local h = 7.2 * (s / 50) * (s / 50)
		if math.abs(mensch.JumpHeight - h) > 0.01 then mensch.JumpHeight = h end
	end
	if mensch.CameraOffset ~= Vector3.zero then mensch.CameraOffset = Vector3.zero end
end

-- ── Haltungen ── überschreiben nach der Animation die Gelenke; Winkel wie in der Vorschau
local function dreh(rx, ry, rz) return CFrame.Angles(math.rad(-rx), math.rad(-ry), math.rad(rz)) end
function F.geste(art) geste = { art = art, d = 1.4, t = 0 } end
function F.traegt(an) traegt = an end
local sin = math.sin
function F.haltung(_, dt)
	if not mensch or not mensch.Parent then return end
	local armR, armL, rumpf
	local k = 0
	if geste then
		geste.t += dt
		if geste.t > geste.d then geste = nil end
	end
	local g = geste
	if traegt or hand then
		armK = math.min(1, armK + dt * 7)
	else
		armK = math.max(0, armK - dt * 7)
	end
	if hand then
		armR, armL, k = dreh(-58, 0, -10), dreh(-52, 0, 16), armK
	elseif traegt then
		armR, armL, k = dreh(-72, 0, -12), dreh(-72, 0, 12), armK
	end
	local kR, kL, kU = k, k, 0
	if g then
		local w = sin(math.min(1, g.t / g.d) * math.pi)
		local e = math.min(1, w * 3)
		if g.art == "winken" then
			armR, kR = dreh(-160 * w, 0, 12 + sin(g.t * 13) * 18 * w), math.max(kR, e)
		elseif g.art == "jubel" then
			armL, kL = dreh(-165 * w, 0, -14 - sin(g.t * 11) * 8), math.max(kL, e)
			armR, kR = dreh(-165 * w, 0, 14 + sin(g.t * 11) * 8), math.max(kR, e)
		elseif g.art == "verbeugen" then
			rumpf, kU = 44 * w, 1
		elseif g.art == "schlag" then
			local t = g.t / g.d
			local a = if t < 0.5 then -172 + math.min(1, t * 6) * 158 else -14 - (t - 0.5) * 2 * 44
			armR, armL, kR, kL = dreh(a, 0, -8), dreh(a + 6, 0, 14), 1, 1
			rumpf, kU = 14 * w, 1
		end
	end
	if not armR and not armL and not rumpf then return end
	for _, q in ipairs(gelenke) do
		local soll, kk = nil, 0
		if q.rolle == "armR" and armR then
			soll, kk = armR, kR
		elseif q.rolle == "armL" and armL then
			soll, kk = armL, kL
		elseif q.rolle == "gerade" and armR and armL then
			soll, kk = CFrame.identity, math.min(kR, kL) * 0.8
		elseif rumpf and (q.rolle == "rumpf" or q.rolle == "rumpf6") then
			soll, kk = dreh(rumpf, 0, 0), kU
		elseif rumpf and mensch.RigType == Enum.HumanoidRigType.R6 and (q.rolle == "beinR" or q.rolle == "beinL") then
			soll, kk = dreh(-rumpf, 0, 0), kU -- R6 hat keine Taille, die Beine bleiben gerade
		end
		if soll and kk > 0.01 then q.g.Transform = q.g.Transform:Lerp(q.vor * soll * q.nach, kk) end
	end
end

-- ── Gegenstand in der rechten Hand ──
function F.halte(name)
	if hand then
		Modell.weg(hand)
		hand = nil
	end
	if name then hand = Modell.neu(name, { 0, -400, 0 }, { 0, 0, 0 }, 1) end
end
local function handLage()
	local h = figur:FindFirstChild("RightHand") or figur:FindFirstChild("Right Arm")
	if not h or not h:IsA("BasePart") then return nil end
	local a = h:FindFirstChild("RightGripAttachment")
	local p = if a then a.Position else Vector3.new(0, -h.Size.Y / 2, 0)
	return h.CFrame * CFrame.new(p) * CFrame.Angles(0, math.pi, 0)
end

-- ── Sichtbarkeit ── eigene Figur ausblenden, in Szenen auch andere Spieler vor der Kamera
local warWeg, andere, andereT = false, {}, 0
function F.zeige(an) sichtbar = an end
local function zeigeTeile(liste, an)
	for _, x in ipairs(liste) do
		x.LocalTransparencyModifier = if an then 0 else 1
	end
end
local function mitspieler(dt)
	andereT -= dt
	if andereT > 0 then return end
	andereT = 0.15
	local szene = Kamera.laeuft()
	local a, b = Kamera.ort(), Kamera.ziel()
	for _, s in ipairs(Players:GetPlayers()) do
		local c = s ~= spieler and s.Character
		local w = c and c:FindFirstChild("HumanoidRootPart")
		if c and w then
			local weg = szene and ((w.Position - a).Magnitude < 34 or (w.Position - b).Magnitude < 34)
			if weg or andere[c] then
				local l = {}
				for _, x in ipairs(c:GetDescendants()) do
					if x:IsA("BasePart") or x:IsA("Decal") then table.insert(l, x) end
				end
				zeigeTeile(l, not weg)
			end
			andere[c] = weg or nil
		end
	end
end

-- Je Bild, nach der Roblox-Kamera
function F.schritt(dt, buehne)
	if not mensch or not wurzel or not wurzel.Parent then return end
	steuere()
	local p = F.ich()
	if p[2] < TIEFE and math.abs(p[1]) < WEIT and math.abs(p[3]) < WEIT then
		stelle(sicher, F.blick())
		if F.gestuerzt then F.gestuerzt() end
	else
		sicherT += dt
		if sicherT > 0.25 then
			sicherT = 0
			if mensch.FloorMaterial ~= Enum.Material.Air and mensch.FloorMaterial ~= Enum.Material.Water then
				local r = treffer(wurzel.Position, Vector3.new(0, -fussHoehe() - 1.5, 0))
				if r and not r.Instance:GetAttribute("G") then sicher = p end
			end
		end
	end
	local weg = not sichtbar or buehne
	if weg then
		zeigeTeile(teile, false)
	elseif warWeg then
		zeigeTeile(teile, true)
	end
	warWeg = weg
	if hand then
		local l = handLage()
		if l then Modell.setzeWelt(hand, l) end
		if hand.an == weg then
			hand.an = not weg
			Modell.sicht(hand)
		end
	end
	mitspieler(dt)
end
function F.ende()
	F.halte(nil)
	for _, v in ipairs(bindung) do
		v:Disconnect()
	end
	table.clear(bindung)
	zeigeTeile(teile, true)
	for c in pairs(andere) do
		for _, x in ipairs(c:GetDescendants()) do
			if x:IsA("BasePart") or x:IsA("Decal") then x.LocalTransparencyModifier = 0 end
		end
	end
	table.clear(andere)
	if steuer then pcall(function() steuer:Enable(true) end) end
	pcall(function() GuiService.TouchControlsEnabled = true end)
	if mensch and vorher then
		for name, wert in pairs(vorher) do
			mensch[name] = wert
		end
	end
	figur, mensch, wurzel = nil, nil, nil
end

return F

-- Jadefest · Client
-- Bringt den Spieler durchs Portal: Türen zu, Festwelt laden, Fest beginnen, und irgendwann wieder nach Hause.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ProximityPromptService = game:GetService("ProximityPromptService")
local CollectionService = game:GetService("CollectionService")
local RunService = game:GetService("RunService")

local spieler = Players.LocalPlayer
local Paket = ReplicatedStorage:WaitForChild("Jadefest")
local Haken = require(Paket:WaitForChild("Muenzhaken"))
task.spawn(Haken.start) -- Inventar und Münzanzeige des übrigen Spiels lernen die limitierten Münzen kennen
local Weltliste = require(Paket:WaitForChild("Weltliste"))
local Kern = Paket:WaitForChild("Kern")
local anfrage = Paket:WaitForChild("Anfrage")

local function frage(aktion, daten)
	local ok, r = pcall(function() return anfrage:InvokeServer(aktion, daten) end)
	if ok and type(r) == "table" then return r end
	return { ok = false, grund = "Der Server antwortet gerade nicht." }
end
local function wurzel()
	local c = spieler.Character
	return c and c:FindFirstChild("HumanoidRootPart")
end

-- Bilder, die nicht im Paket liegen: Münzen aus dem übrigen Spiel („muenze:12“) und echte Waren („ware:3“)
local function fremd(name)
	local nr = string.match(name, "^muenze:(%d+)$")
	if nr then return Haken.bild(nr) end
	if string.sub(name, 1, 5) ~= "ware:" then return nil end
	local bilder = Paket:FindFirstChild("Warenbilder")
	local m = bilder and bilder:FindFirstChild(name)
	if not m then return nil end
	m = m:Clone()
	local lage, mass = m:GetBoundingBox()
	local k = 3.4 / math.max(mass.X, mass.Y, mass.Z, 0.1)
	local mitte = lage:Inverse()
	for _, x in ipairs(m:GetDescendants()) do
		if x:IsA("BasePart") then
			local c = mitte * x.CFrame
			x.Size *= k
			x.CFrame = CFrame.new(0, 1.7, 0) * (c.Rotation + c.Position * k)
		elseif x:IsA("SpecialMesh") and x.MeshType == Enum.MeshType.FileMesh then
			x.Scale *= k
		end
	end
	return m
end

-- Wartet, bis die Festwelt vollständig auf diesem Gerät ist, und meldet den Fortschritt
local function warteAufWelt(teile, melde)
	local anfang = os.clock()
	local welt = workspace:WaitForChild("JadefestWelt", 20)
	if not welt then return nil end
	local dorf = welt:WaitForChild("Dorf", 20) -- die übrigen Gebiete kommen erst, wenn man in ihre Nähe läuft
	local bezug = dorf and dorf:WaitForChild("Ursprung", 20)
	if not bezug then return nil end
	local zuletzt, still = 0, os.clock()
	while true do
		local n = 0
		for _, x in ipairs(dorf:GetDescendants()) do
			if x:IsA("BasePart") then n += 1 end
		end
		if n >= teile then break end
		if n ~= zuletzt then
			zuletzt, still = n, os.clock()
		end
		local a = n / math.max(1, teile)
		melde(a)
		-- kommt nichts mehr nach oder dauert es sehr lange, geht es mit dem los, was da ist
		if a > 0.9 and os.clock() - still > 4 or os.clock() - anfang > 60 then break end
		task.wait(0.35)
	end
	melde(1)
	return welt, bezug.CFrame
end

local dran = false
local function besuche()
	local kern = Kern:Clone()
	kern.Name = "Sitzung"
	kern.Parent = script
	local P, K, Ablauf, Modell = require(kern.Plattform), require(kern.Kopf), require(kern.Ablauf), require(kern.Modell)
	Modell.fremd = fremd
	local fertig = false
	local function schluss()
		if fertig then return end
		fertig = true
		pcall(P.verlasse)
		K.tueren(false)
		P.beende()
		Weltliste.vergiss()
		kern:Destroy()
	end
	P.beginne(frage)
	local ok, fehler = xpcall(function()
		K.tueren(true)
		K.tuerText("Das Portal öffnet sich …")
		local r = frage("bereite")
		local welt, ursprung
		if r.ok then
			welt, ursprung = warteAufWelt(r.teile, function(a) K.tuerText(`Das Fest wird aufgebaut … {math.floor(a * 100)} %`) end)
			if welt then
				Weltliste.lies(welt, ursprung, task.wait)
				r = frage("eintreten")
			else
				r = { ok = false, grund = "Die Festwelt lädt gerade nicht. Versuch es gleich noch einmal." }
				frage("heim")
			end
		end
		if not r.ok then
			K.tuerText(r.grund)
			task.wait(2.6)
			schluss()
			return
		end
		-- kurz warten, bis die Figur auch auf diesem Gerät angekommen ist
		local anfang = os.clock()
		while os.clock() - anfang < 4 do
			local w = wurzel()
			if w and (w.Position - ursprung.Position).Magnitude < 700 then break end
			task.wait()
		end
		local heim = false
		P.setzeHeimweg(function() heim = true end)
		P.betrete(welt, ursprung)
		P.lauf(function() Ablauf.start(r.kurz) end)
		-- Der Besuch läuft, bis der Spieler heimgeht oder ihn ein anderes Skript wegbringt
		local fort = 0
		while not heim do
			task.wait(0.25)
			local w = wurzel()
			if w and (w.Position - ursprung.Position).Magnitude > 1500 then
				fort += 0.25
			else
				fort = 0
			end
			if fort > 1.2 then break end
		end
		K.tueren(true)
		frage("heim", { nur = not heim })
		schluss()
	end, debug.traceback)
	if not ok then
		warn("[Jadefest] Besuch: " .. tostring(fehler))
		frage("heim")
		pcall(schluss)
	end
end

-- ── Jadewirbel im Portal ── drei Arme drehen sich, solange jemand in der Nähe ist
local MITTE = CFrame.new(0, 5.65, 0) -- Achse des Wirbels über dem Boden des Portals
local NAH = 160
local lagen = setmetatable({}, { __mode = "k" }) -- [Teil] = Ruhelage zur Achse
local wirbel, stuecke, orte = {}, {}, {}
local function sucheWirbel()
	table.clear(wirbel)
	local auge = workspace.CurrentCamera.CFrame.Position
	for _, portal in ipairs(CollectionService:GetTagged("JadefestPortal")) do
		local mitte, ordner = portal:FindFirstChild("Mitte"), portal:FindFirstChild("Wirbel")
		if mitte and ordner and portal:IsDescendantOf(workspace) and (mitte.Position - auge).Magnitude < NAH then
			for _, arm in ipairs(ordner:GetChildren()) do
				local teile = {}
				for _, x in ipairs(arm:GetChildren()) do
					if x:IsA("BasePart") then
						lagen[x] = lagen[x] or (mitte.CFrame * MITTE):ToObjectSpace(x.CFrame)
						table.insert(teile, x)
					end
				end
				table.insert(wirbel, { mitte = mitte, tempo = arm:GetAttribute("Tempo") or 50, teile = teile })
			end
		end
	end
end
local seit = 1
RunService.Heartbeat:Connect(function(dt)
	seit += dt
	if seit >= 1 then
		seit = 0
		sucheWirbel()
	end
	if #wirbel == 0 then return end
	local t, n = os.clock(), 0
	for _, w in ipairs(wirbel) do
		local achse = w.mitte.CFrame * MITTE * CFrame.Angles(0, 0, math.rad(t * w.tempo % 360))
		for _, x in ipairs(w.teile) do
			n += 1
			stuecke[n], orte[n] = x, achse * lagen[x]
		end
	end
	for i = #stuecke, n + 1, -1 do
		stuecke[i], orte[i] = nil, nil
	end
	workspace:BulkMoveTo(stuecke, orte, Enum.BulkMoveMode.FireCFrameChanged)
end)

ProximityPromptService.PromptTriggered:Connect(function(prompt)
	if prompt.Name ~= "JadefestEintritt" or dran then return end
	dran = true
	local ok, fehler = xpcall(besuche, debug.traceback)
	if not ok then warn("[Jadefest] " .. tostring(fehler)) end
	dran = false
end)

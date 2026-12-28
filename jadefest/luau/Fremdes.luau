-- Während des Besuchs treten die Anzeigen des übrigen Spiels zurück: Fenster, Rucksack, Musik, Wetter um die Kamera.
-- Alles wird nur auf dem Gerät des Spielers und nur vorübergehend geändert. F.ende() stellt es wieder her.
local Players = game:GetService("Players")
local StarterGui = game:GetService("StarterGui")
local SoundService = game:GetService("SoundService")
local ProximityPromptService = game:GetService("ProximityPromptService")
local T = require(script.Parent.Takt)

local F = {}
local spieler = Players.LocalPlayer
local fenster, leisten, klaenge, wetter = {}, {}, {}, {}
local stille, prompts, sprung = nil, nil, nil
local BLEIBT = { Jadefest = true, JadefestRand = true, TouchGui = true, BubbleChat = true, Chat = true, Freecam = true }

-- ── Fenster ──
local function fensterZu(x)
	if not x:IsA("ScreenGui") or BLEIBT[x.Name] or fenster[x] then return end
	if x.Enabled then x.Enabled = false end
	-- öffnet das Spiel zwischendurch ein Fenster, wartet es bis zur Heimkehr
	fenster[x] = { war = true, c = nil }
	fenster[x].c = x:GetPropertyChangedSignal("Enabled"):Connect(function()
		if x.Enabled and fenster[x] then x.Enabled = false end
	end)
end
local function fensterMerken(x)
	if not x:IsA("ScreenGui") or BLEIBT[x.Name] then return end
	if x.Enabled then fensterZu(x) end
end

-- ── Klang ── Musik ohne Ort läuft überall; sie bekommt so lange eine stumme Gruppe
local function leise(x)
	if not x:IsA("Sound") or klaenge[x] ~= nil then return end
	if x.SoundGroup and x.SoundGroup.Name == "JadefestKlang" then return end
	if x:IsDescendantOf(stille) then return end
	local e = x.Parent
	if e and (e:IsA("BasePart") or e:IsA("Attachment")) then return end -- hört man nur in der Nähe
	if not x.Looped then return end
	klaenge[x] = x.SoundGroup or false
	x.SoundGroup = stille
end
local function klangSuche()
	for _, x in ipairs(SoundService:GetDescendants()) do
		if x:IsA("Sound") and not x:FindFirstAncestor("JadefestKlang") then leise(x) end
	end
	for _, x in ipairs(workspace:GetChildren()) do
		leise(x)
	end
	for _, x in ipairs(spieler.PlayerGui:GetDescendants()) do
		leise(x)
	end
end

-- ── Wetter ── Teile direkt in der Workspace, die mit der Kamera wandern (Regen, Blutmond, Blitze)
local function wetterWeg()
	for _, x in ipairs(workspace:GetChildren()) do
		if x:IsA("BasePart") and not x:IsA("Terrain") and not wetter[x] then
			local nah = (x.Position - F.mitte).Magnitude < 2600
			if nah then
				local l = {}
				x.LocalTransparencyModifier = 1
				for _, y in ipairs(x:GetDescendants()) do
					if y:IsA("ParticleEmitter") or y:IsA("Light") or y:IsA("Beam") or y:IsA("Trail") then
						if y.Enabled then
							y.Enabled = false
							table.insert(l, y)
						end
					elseif y:IsA("BasePart") then
						y.LocalTransparencyModifier = 1
					end
				end
				wetter[x] = l
			end
		end
	end
end

function F.start(mitte)
	F.mitte = mitte
	local gui = spieler:WaitForChild("PlayerGui")
	for _, x in ipairs(gui:GetChildren()) do
		fensterMerken(x)
	end
	T.rest(gui.ChildAdded:Connect(fensterMerken))
	for _, art in ipairs({ Enum.CoreGuiType.Backpack, Enum.CoreGuiType.PlayerList, Enum.CoreGuiType.EmotesMenu, Enum.CoreGuiType.Health }) do
		pcall(function()
			leisten[art] = StarterGui:GetCoreGuiEnabled(art)
			StarterGui:SetCoreGuiEnabled(art, false)
		end)
	end
	prompts = ProximityPromptService.Enabled
	ProximityPromptService.Enabled = false
	-- „Animationen überspringen“ schaltet im übrigen Spiel Kamera-Effekte ab, die hier stören würden (nur auf diesem Gerät)
	sprung = spieler:GetAttribute("Set_skipAnimations")
	if sprung ~= nil then spieler:SetAttribute("Set_skipAnimations", true) end
	stille = Instance.new("SoundGroup")
	stille.Name = "JadefestStille"
	stille.Volume = 0
	stille.Parent = SoundService
	klangSuche()
	wetterWeg()
end
-- alle zwei Sekunden nachsehen, ob Neues dazugekommen ist
local seit = 0
function F.schritt(dt)
	seit += dt
	if seit < 2 then return end
	seit = 0
	klangSuche()
	wetterWeg()
end
-- Hat der Spieler im übrigen Spiel ruhige Animationen gewählt?
function F.ruhig() return sprung == true end

function F.ende()
	for x, q in pairs(fenster) do
		q.c:Disconnect()
		fenster[x] = nil
		x.Enabled = true
	end
	for art, an in pairs(leisten) do
		pcall(function() StarterGui:SetCoreGuiEnabled(art, an) end)
	end
	if prompts ~= nil then ProximityPromptService.Enabled = prompts end
	if sprung ~= nil then spieler:SetAttribute("Set_skipAnimations", sprung) end
	for x, g in pairs(klaenge) do
		x.SoundGroup = g or nil
	end
	if stille then stille:Destroy() end
	for x, l in pairs(wetter) do
		if x.Parent then
			x.LocalTransparencyModifier = 0
			for _, y in ipairs(x:GetDescendants()) do
				if y:IsA("BasePart") then y.LocalTransparencyModifier = 0 end
			end
			for _, y in ipairs(l) do
				y.Enabled = true
			end
		end
	end
	table.clear(fenster)
	table.clear(leisten)
	table.clear(klaenge)
	table.clear(wetter)
end

return F

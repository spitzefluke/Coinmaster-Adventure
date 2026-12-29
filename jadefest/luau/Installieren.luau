-- Jadefest einbauen
-- In der Command Bar von Roblox Studio ausführen:   require(workspace.Jadefest.Installieren)()
-- Verteilt die Teile des Pakets an ihre Plätze. Beim erneuten Einfügen bleiben deine Einstellungen,
-- der Platz des Portals und der Platz der Festwelt erhalten.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerScriptService = game:GetService("ServerScriptService")
local CollectionService = game:GetService("CollectionService")
local ServerStorage = game:GetService("ServerStorage")
local RunService = game:GetService("RunService")

local WELTPLATZ = Vector3.new(-9000, 301.6, -9000) -- weit weg vom übrigen Spiel; Höhe passend zum Raster des Wassers
local SPAWNABSTAND = 30

-- Boden unter einem Punkt; Wasser und Dinge über Kopfhöhe zählen nicht
local function boden(p, ohne)
	local r = RaycastParams.new()
	r.FilterType = Enum.RaycastFilterType.Exclude
	r.FilterDescendantsInstances = ohne
	r.IgnoreWater = true
	r.RespectCanCollide = true
	return workspace:Raycast(p + Vector3.new(0, 6, 0), Vector3.new(0, -60, 0), r)
end
-- Freier Platz für das Portal: rund um den Spawn, eben, ohne Bauten darauf
local function portalPlatz(portal, ohne)
	local spawn = workspace:FindFirstChildWhichIsA("SpawnLocation", true)
	local mitte = if spawn then spawn.Position + Vector3.new(0, spawn.Size.Y / 2, 0) else Vector3.new(0, 0.5, 0)
	local filter = OverlapParams.new()
	filter.FilterType = Enum.RaycastFilterType.Exclude
	filter.FilterDescendantsInstances = ohne
	local best, wenig = nil, math.huge
	for _, r in ipairs({ SPAWNABSTAND, SPAWNABSTAND + 14, SPAWNABSTAND + 30, SPAWNABSTAND + 50 }) do
		for i = 0, 23 do
			local a = math.rad(i * 15)
			local p = mitte + Vector3.new(math.sin(a) * r, 0, math.cos(a) * r)
			local t = boden(p, ohne)
			if t and math.abs(t.Position.Y - mitte.Y) < 5 then
				-- Kasten so groß wie das Portal, knapp über dem Boden: Was steht dort im Weg?
				local c = CFrame.lookAt(t.Position, Vector3.new(mitte.X, t.Position.Y, mitte.Z))
				local n = #workspace:GetPartBoundsInBox(c * CFrame.new(0, 9.5, 0), Vector3.new(22, 17, 12), filter)
				if n < wenig then best, wenig = c, n end
				if n == 0 then return c end
			end
		end
	end
	if best then return best end
	local p = mitte + Vector3.new(0, 0, -SPAWNABSTAND)
	return CFrame.lookAt(p, mitte)
end

local function zahl(n)
	local s = tostring(math.floor(n))
	while true do
		local neu, k = string.gsub(s, "^(%d+)(%d%d%d)", "%1.%2")
		s = neu
		if k == 0 then return s end
	end
end

return function(imSpiel)
	local wurzel = script.Parent
	local neu, server, welt, portal = wurzel:FindFirstChild("Gemeinsam"), wurzel:FindFirstChild("Server"), wurzel:FindFirstChild("Welt"), wurzel:FindFirstChild("Portal")
	if not neu or not server or not welt or not portal then
		warn("[Jadefest] Das Paket ist unvollständig oder schon eingebaut. Füge Jadefest.rbxmx noch einmal ein.")
		return false
	end
	if not imSpiel and RunService:IsRunning() then
		warn("[Jadefest] Bitte erst das laufende Spiel stoppen, dann den Befehl noch einmal ausführen.")
		return false
	end
	local verlauf = nil
	if not imSpiel then
		pcall(function()
			verlauf = game:GetService("ChangeHistoryService")
			verlauf:SetWaypoint("Vor dem Jadefest")
		end)
	end

	-- Was schon da ist, wird ersetzt. Einstellungen und Plätze bleiben.
	local alt = ReplicatedStorage:FindFirstChild("Jadefest")
	local altWelt = workspace:FindFirstChild("JadefestWelt") or ServerStorage:FindFirstChild("JadefestWelt")
	local altPortal = workspace:FindFirstChild("JadefestPortal", true)
	local altServer = ServerScriptService:FindFirstChild("JadefestServer")
	local behalten = false
	if alt and alt:FindFirstChild("Einstellungen") then
		neu.Einstellungen:Destroy()
		alt.Einstellungen.Parent = neu
		behalten = true
	end
	local platz = CFrame.new(WELTPLATZ)
	local altUrsprung = altWelt and altWelt:FindFirstChild("Ursprung", true)
	if altUrsprung then platz = altUrsprung.CFrame end

	-- Festwelt: so verschieben, dass das Teil „Ursprung“ an seinem Platz liegt
	welt:PivotTo(platz * welt.Dorf.Ursprung.CFrame:ToObjectSpace(welt:GetPivot()))
	welt.Name = "JadefestWelt"

	-- Portal: an den alten Platz oder neben den Spawn
	local portalEltern = workspace
	if altPortal then
		portal:PivotTo(altPortal:GetPivot())
		portalEltern = altPortal.Parent
	else
		portal:PivotTo(portalPlatz(portal, { wurzel }))
	end
	portal.Name = "JadefestPortal"
	CollectionService:AddTag(portal, "JadefestPortal")

	for _, x in ipairs({ alt, altWelt, altPortal, altServer }) do
		if x then x:Destroy() end
	end
	neu.Name = "Jadefest"
	server.Name = "JadefestServer"
	welt.Parent = workspace
	portal.Parent = portalEltern
	neu.Parent = ReplicatedStorage
	neu.Client.Enabled = true
	server.Parent = ServerScriptService
	server.Server.Enabled = true

	if not imSpiel then
		wurzel:Destroy()
		pcall(function() verlauf:SetWaypoint("Jadefest eingebaut") end)
		local n = 0
		for _, x in ipairs(welt:GetDescendants()) do
			if x:IsA("BasePart") then n += 1 end
		end
		print("──────────── Jadefest ist eingebaut ────────────")
		print(`Festwelt: {zahl(n)} Teile in Workspace › JadefestWelt`)
		print("Portal: Workspace › JadefestPortal (du kannst es verschieben)")
		print("Einstellungen: ReplicatedStorage › Jadefest › Einstellungen" .. (if behalten then " (deine alten Werte gelten weiter)" else ""))
		if not ReplicatedStorage:FindFirstChild("CoinmasterAdventure") then print("Hinweis: „CoinmasterAdventure“ ist hier nicht installiert. Das Fest läuft trotzdem, die Münzen gibt es dann nur in seiner eigenen Sammlung.") end
		if not workspace.StreamingEnabled then print("Tipp: Schalte im Workspace „StreamingEnabled“ ein. Dann laden nur die Gäste die Festwelt.") end
		print("Drück jetzt Play und geh durch das Torii neben deinem Spawn.")
	end
	return true
end

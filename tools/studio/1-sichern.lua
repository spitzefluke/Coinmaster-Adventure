-- ── Sicherung (tools/studio) ─────────────────────────────────────────────────
-- Vor dem Import: alle Coinmaster-Skripte nach ServerStorage > CoinmasterSicherung_<Zeit> kopieren.
-- Danach holt der Installer von dort zurück, was nur in deinem Spiel steht: Garten-Skripte aus dem Insel-Editor,
-- Bild- und Produkt-IDs, eigene Dinge im Ordner CoinmasterAdventure.
local CM = { Zurueck = {}, Warnung = {} }
do
	local serverStorage = game:GetService("ServerStorage")
	local folder = Instance.new("Folder")
	folder.Name = "CoinmasterSicherung_" .. os.date("%Y-%m-%d_%H-%M-%S")
	local places = {
		{ "Module", game:GetService("ReplicatedStorage"):FindFirstChild("CoinmasterAdventure") },
		{ "Server", game:GetService("ServerScriptService") },
		{ "Client", game:GetService("StarterPlayer"):FindFirstChild("StarterPlayerScripts") },
	}
	-- baut der Installer selbst neu, muss nicht gesichert werden („Haustiere“ behält er)
	local generated = { Coins = true, Eggs = true, Rolls = true, Haustiere = true }
	local count = 0
	for _, place in ipairs(places) do
		local target = Instance.new("Folder")
		target.Name = place[1]
		target.Parent = folder
		for _, child in ipairs(place[2] and place[2]:GetChildren() or {}) do
			if not (place[1] == "Module" and generated[child.Name]) then
				local copy = child:Clone()
				if copy then
					copy.Parent = target
					count = count + 1
				end
			end
		end
	end
	folder.Parent = serverStorage
	CM.Sicherung = folder
	CM.Anzahl = count
	-- Schaustücke, die es vorher nicht gab, räumt der Import am Ende wieder weg
	CM.Schau = {}
	for _, name in ipairs({ "CoinmasterShowcase", "CoinmasterGardenShowcase", "CoinmasterAuraShowcase" }) do
		CM.Schau[name] = workspace:FindFirstChild(name) ~= nil
	end
	CM.WeltenDa = false
	for _, child in ipairs(workspace:GetChildren()) do
		if string.sub(child.Name, 1, 5) == "Welt_" then
			CM.WeltenDa = true
		end
	end
	print(("[Coinmaster] %d Dinge gesichert in ServerStorage > %s"):format(count, folder.Name))
end

-- Teil der Sicherung („Module“, „Server“, „Client“) mit diesem Namen oder nil
function CM.Alt(where, name)
	return CM.Sicherung[where]:FindFirstChild(name)
end

-- wurde der Garten im Insel-Editor angepasst? Dann gehören seine Skripte zusammen und bleiben alle.
CM.Garten = false
for _, place in ipairs({ { "Module", { "GardenData", "GardenBuilder", "LootBuilder" } }, { "Server", { "CoinmasterGarden" } }, { "Client", { "CoinmasterGardenClient" } } }) do
	for _, name in ipairs(place[2]) do
		local old = CM.Alt(place[1], name)
		if old and string.find(old.Source, "Insel-Editor", 1, true) then
			CM.Garten = true
		end
	end
end

-- neues Skript durch das gesicherte ersetzen
function CM.Ersetze(where, parent, name)
	local old, new = CM.Alt(where, name), parent:FindFirstChild(name)
	if not old then
		return
	end
	if new then
		new:Destroy()
	end
	local copy = old:Clone()
	copy.Parent = parent
	table.insert(CM.Zurueck, "Garten-Skript " .. name)
end

-- „<vor> <Wert>“ aus dem alten Quelltext übernehmen, wenn dort etwas eingetragen ist. leer = Wert ohne Eintrag
function CM.Wert(source, oldSource, before, pattern, isEmpty, label)
	local value = string.match(oldSource, before .. "(" .. pattern .. ")")
	if not value or isEmpty(value) then
		return source
	end
	local result, hits = string.gsub(source, "(" .. before .. ")" .. pattern, function(head)
		return head .. value
	end, 1)
	if hits > 0 then
		table.insert(CM.Zurueck, label)
	else
		table.insert(CM.Warnung, label .. " steht nur noch in der Sicherung: " .. value)
	end
	return result
end

-- Tabelle in einer Zeile ({ a = 1, b = 2 }): eingetragene Werte einzeln übernehmen
function CM.Tabelle(source, oldSource, before, valuePattern, label)
	local old = string.match(oldSource, before .. "(%b{})")
	if not old then
		return source
	end
	local count = 0
	local result = string.gsub(source, "(" .. before .. ")(%b{})", function(head, body)
		for key, value in string.gmatch(old, "([%w_]+) *= *(" .. valuePattern .. ")") do
			local hits
			body, hits = string.gsub(body, "(%f[%w_]" .. key .. " *= *)([^,}]-)( *[,}])", function(a, _, c)
				return a .. value .. c
			end, 1)
			count = count + hits
		end
		return head .. body
	end, 1)
	if count > 0 then
		table.insert(CM.Zurueck, ("%s (%d)"):format(label, count))
	end
	return result
end

-- Listen mit einem Eintrag pro Zeile: Zahl hinter field je Id übernehmen
function CM.Liste(source, oldSource, idPattern, field, label)
	local values, count = {}, 0
	for line in string.gmatch(oldSource, "[^\n]+") do
		local id, value = string.match(line, "{ Id = (" .. idPattern .. "),"), string.match(line, field .. " = (%d+)")
		if id and value and tonumber(value) > 0 then
			values[id] = value
		end
	end
	local result = string.gsub(source, "[^\n]+", function(line)
		local id = string.match(line, "{ Id = (" .. idPattern .. "),")
		if id and values[id] then
			local changed, hits = string.gsub(line, field .. " = %d+", function()
				return field .. " = " .. values[id]
			end, 1)
			count = count + hits
			return changed
		end
		return line
	end)
	if count > 0 then
		table.insert(CM.Zurueck, ("%s (%d)"):format(label, count))
	end
	return result
end
-- ── Ende der Sicherung ───────────────────────────────────────────────────────


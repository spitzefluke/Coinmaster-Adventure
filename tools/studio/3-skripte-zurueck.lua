
-- ── Skripte: eigene Einträge zurückholen, Schaustücke wegräumen (tools/studio) ──
do
	local server = game:GetService("ServerScriptService")
	local client = game:GetService("StarterPlayer"):WaitForChild("StarterPlayerScripts")
	local function patch(name, before, pattern, isEmpty, label)
		local new, old = server:FindFirstChild(name), CM.Alt("Server", name)
		if new and old then
			local source = new.Source
			local after = CM.Wert(source, old.Source, before, pattern, isEmpty, label)
			if after ~= source then
				setSource(new, after)
			end
		end
	end
	local function emptyTable(v) return string.match(v, "^{%s*}$") ~= nil end
	local function zero(v) return tonumber(v) == 0 end
	if CM.Garten then
		CM.Ersetze("Server", server, "CoinmasterGarden")
		CM.Ersetze("Client", client, "CoinmasterGardenClient")
	else
		patch("CoinmasterGarden", "local ROLL_PRODUCTS = ", "%b{}", emptyTable, "Robux-Rollen (ROLL_PRODUCTS)")
	end
	patch("CoinmasterPlayer", "local GROUP_ID = ", "%d+", zero, "Gruppen-Id (GROUP_ID)")
	patch("CoinmasterAdmin", "local ADMIN_IDS = ", "%b{}", emptyTable, "Admins (ADMIN_IDS)")
	-- eigene Module in CoinmasterServer, die der Installer nicht kennt
	local oldFolder, newFolder = CM.Alt("Server", "CoinmasterServer"), server:FindFirstChild("CoinmasterServer")
	if oldFolder and newFolder then
		for _, child in ipairs(oldFolder:GetChildren()) do
			if not newFolder:FindFirstChild(child.Name) then
				child:Clone().Parent = newFolder
				table.insert(CM.Zurueck, "eigenes Server-Modul " .. child.Name)
			end
		end
	end
	-- weitere Skripte aus dem Insel-Editor, die der Import ersetzt hat: nur melden, nicht zurücksetzen
	local gardenNames = { GardenData = true, GardenBuilder = true, LootBuilder = true, CoinmasterGarden = true, CoinmasterGardenClient = true }
	for _, place in ipairs({ { "Module", root }, { "Server", server }, { "Client", client } }) do
		for _, old in ipairs(CM.Sicherung[place[1]]:GetChildren()) do
			if old:IsA("LuaSourceContainer") and not gardenNames[old.Name] and string.find(old.Source, "Angepasst im Insel-Editor", 1, true) then
				local new = place[2]:FindFirstChild(old.Name)
				if new and new.Source ~= old.Source then
					table.insert(CM.Warnung, old.Name .. " war im Insel-Editor angepasst und ist jetzt neu. Die alte Fassung liegt in der Sicherung.")
				end
			end
		end
	end
	if CM.WeltenDa then
		for name, before in pairs(CM.Schau) do
			local model = workspace:FindFirstChild(name)
			if model and not before then
				model:Destroy()
			end
		end
	end
	if #CM.Zurueck > 0 then
		print("[Coinmaster] Aus deinem Spiel übernommen: " .. table.concat(CM.Zurueck, ", "))
	else
		print("[Coinmaster] Keine eigenen Einträge gefunden, alles kommt frisch aus dem Import.")
	end
	for _, text in ipairs(CM.Warnung) do
		warn("[Coinmaster] " .. text)
	end
	print("[Coinmaster] Schritt 1 fertig.")
end

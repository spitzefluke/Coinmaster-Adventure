-- ── Module: eigene Einträge zurückholen (tools/studio) ───────────────────────
do
	local function patch(name, change)
		local new, old = root:FindFirstChild(name), CM.Alt("Module", name)
		if new and old then
			local before = new.Source
			local after = change(before, old.Source)
			if after ~= before then
				setSource(new, after)
			end
		end
	end
	patch("UITheme", function(new, old)
		new = CM.Wert(new, old, "UITheme%.IconSheet = ", '"[^"\n]*"', function(v) return v == '""' end, "Icon-Bild (UITheme.IconSheet)")
		return CM.Tabelle(new, old, "UITheme%.SkillIconSheets = ", '"[^"\n]+"', "Skill-Icons")
	end)
	patch("CoinData", function(new, old)
		return CM.Liste(new, old, "%d+", "DecalId", "Münz-Motive")
	end)
	patch("AuraData", function(new, old)
		return CM.Tabelle(new, old, "AuraData%.Textures = ", "%d+", "Aura-Bilder")
	end)
	patch("ShopData", function(new, old)
		return CM.Liste(new, old, '"[^"\n]+"', "ProductId", "Robux-Produkte")
	end)
	if CM.Garten then
		for _, name in ipairs({ "GardenData", "GardenBuilder", "LootBuilder" }) do
			CM.Ersetze("Module", root, name)
		end
	end
	-- eigene Dinge im Ordner, die der Installer nicht kennt
	for _, child in ipairs(CM.Sicherung.Module:GetChildren()) do
		if not root:FindFirstChild(child.Name) then
			child:Clone().Parent = root
			table.insert(CM.Zurueck, "eigenes Modul " .. child.Name)
		end
	end
end


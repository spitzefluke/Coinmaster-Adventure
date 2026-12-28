-- Füllt den Fluss mit echtem Terrain-Wasser und nimmt es wieder heraus. Läuft auf dem Server.
-- Terrain besteht aus Würfeln von 4 Studs. Darum liegt „Ursprung“ so, dass die Wasserlinie genau auf dem Raster sitzt.
local Paket = game:GetService("ReplicatedStorage"):WaitForChild("Jadefest")
local Daten = require(Paket:WaitForChild("WeltDaten"))

local W = {}
local RASTER = 4

-- Würfel, in denen Wasser steht: „x,y,z“ → gefüllter Anteil (Weltkoordinaten durch 4)
local function felder(ursprung)
	local w = Daten.wasser
	local oben = (ursprung * Vector3.new(0, w.y, 0)).Y
	local unten = oben - RASTER
	local p = {}
	for i, q in ipairs(w.punkte) do
		local v = ursprung * Vector3.new(q[1], w.y, q[2])
		p[i] = { v.X, v.Z, q[3] }
	end
	local flaeche = {}
	for i = 1, #p - 1 do
		local a, b = p[i], p[i + 1]
		local dx, dz = b[1] - a[1], b[2] - a[2]
		local l2 = dx * dx + dz * dz
		local r = math.max(a[3], b[3]) / 2 + RASTER
		local x0, x1 = math.floor((math.min(a[1], b[1]) - r) / RASTER), math.ceil((math.max(a[1], b[1]) + r) / RASTER)
		local z0, z1 = math.floor((math.min(a[2], b[2]) - r) / RASTER), math.ceil((math.max(a[2], b[2]) + r) / RASTER)
		for x = x0, x1 - 1 do
			for z = z0, z1 - 1 do
				local px, pz = (x + 0.5) * RASTER - a[1], (z + 0.5) * RASTER - a[2]
				local t = (px * dx + pz * dz) / l2
				-- nur zwischen den beiden Enden des Flusses, sonst ragt Wasser über den Wasserfall hinaus
				if (t >= 0 or i > 1) and (t <= 1 or i < #p - 1) then
					local k = math.clamp(t, 0, 1)
					local ex, ez = px - dx * k, pz - dz * k
					local halb = (a[3] + (b[3] - a[3]) * k) / 2
					local anteil = math.clamp((halb - math.sqrt(ex * ex + ez * ez)) / RASTER + 0.5, 0, 1)
					if anteil > 0 then
						local s = x .. "," .. z
						flaeche[s] = math.max(flaeche[s] or 0, anteil)
					end
				end
			end
		end
	end
	return flaeche, unten, oben
end
-- Schreibt Kacheln von 64 × 64 Würfeln, dazwischen eine Pause
local function schreibe(ursprung, material)
	local terrain = workspace.Terrain
	local flaeche, unten, oben = felder(ursprung)
	-- Höhenlagen: genau eine, wenn die Wasserlinie auf dem Raster liegt, sonst zwei
	local lagen = {}
	for y = math.floor(unten / RASTER + 0.001), math.ceil(oben / RASTER - 0.001) - 1 do
		local teil = (math.min(oben, (y + 1) * RASTER) - math.max(unten, y * RASTER)) / RASTER
		table.insert(lagen, { y = y, teil = teil })
	end
	local kacheln = {}
	for s, anteil in pairs(flaeche) do
		local x, z = string.match(s, "^(%-?%d+),(%-?%d+)$")
		x, z = tonumber(x), tonumber(z)
		local kx, kz = math.floor(x / 64), math.floor(z / 64)
		local k = kx .. "," .. kz
		local q = kacheln[k]
		if not q then
			q = { x = kx * 64, z = kz * 64, liste = {} }
			kacheln[k] = q
		end
		table.insert(q.liste, { x - kx * 64 + 1, z - kz * 64 + 1, anteil })
	end
	for _, q in pairs(kacheln) do
		local ecke = Vector3.new(q.x, lagen[1].y, q.z) * RASTER
		local region = Region3.new(ecke, ecke + Vector3.new(64, #lagen, 64) * RASTER)
		local stoff, voll = terrain:ReadVoxels(region, RASTER)
		for _, e in ipairs(q.liste) do
			for h, l in ipairs(lagen) do
				local teil = e[3] * l.teil
				if teil > 0.02 then
					stoff[e[1]][h][e[2]] = material
					voll[e[1]][h][e[2]] = if material == Enum.Material.Air then 0 else teil
				end
			end
		end
		terrain:WriteVoxels(region, RASTER, stoff, voll)
		task.wait()
	end
end
function W.fuelle(ursprung) schreibe(ursprung, Enum.Material.Water) end
function W.leere(ursprung) schreibe(ursprung, Enum.Material.Air) end

return W

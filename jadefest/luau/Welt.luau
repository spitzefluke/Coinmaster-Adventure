-- Die Welt auf dem Gerät des Spielers: Laternen schwingen, Kraniche fliegen, Lampen gehen an, Tore öffnen sich.
-- Der Server kennt davon nichts, jeder Spieler sieht seinen eigenen Fortschritt.
local Paket = game:GetService("ReplicatedStorage"):WaitForChild("Jadefest")
local Daten = require(Paket:WaitForChild("WeltDaten"))
local Liste = require(Paket:WaitForChild("Weltliste"))
local Modell = require(script.Parent.Modell)
local Bewegung = require(script.Parent.Bewegung)
local bewege = Bewegung.bewege

local W = { an = true, eigene = {}, knapp = false, nah = 95, fern = 170, laterne = 1 }
local plan = Modell.plan(Daten.gruppen)
local gruppen = Daten.gruppen
local wurzelVon, mitte, immer, lampeVon, stand, alt = {}, {}, {}, {}, {}, {}
local wert, gezeigt, schmutz = {}, {}, {}
local bild = 0
for i = 0, 31 do
	wert[i] = 0
end
for i = 1, plan.n do
	local e = plan.eltern[i]
	wurzelVon[i] = if e > 0 then wurzelVon[e] else i
	local c = gruppen[i].cf
	mitte[i] = Vector3.new(c[1], c[2], c[3])
	immer[i] = plan.w[i].fern == true or plan.w[i].fern == 1
	lampeVon[i] = plan.w[i].licht
end

function W.start(ursprung)
	W.ursprung = ursprung
	for i in pairs(wert) do
		schmutz[i] = true
	end
	-- was erst jetzt ankommt, bekommt das richtige Licht nach
	Liste.neu = function(nr, g)
		schmutz[nr] = true
		if g then gezeigt[g] = nil end
	end
end
function W.punkt(name)
	local q = Daten.punkte[name]
	if not q then error("Punkt fehlt: " .. tostring(name)) end
	return { q[1], q[2], q[3], q[4] }
end
-- Gruppe von Hand stellen: lage = { x, y, z, rx, ry, rz } oder nil (läuft wieder von allein)
function W.gruppe(name, lage)
	local i = plan.namen[name]
	if not i then error("Gruppe fehlt: " .. tostring(name)) end
	W.eigene[i] = if lage then Bewegung.cf(table.unpack(lage, 1, 6)) else nil
	alt[wurzelVon[i]] = nil
end

-- ── Lichtgruppen ── 0 aus, 1 an, darüber blitzt es auf
function W.licht(nr, w)
	if math.abs((wert[nr] or 0) - w) < 0.004 then return end
	wert[nr] = w
	schmutz[nr] = true
end
function W.lichtWert(nr) return wert[nr] or 0 end
function W.laternen(k)
	if math.abs(W.laterne - k) < 0.03 then return end
	W.laterne = k
	for i in pairs(wert) do
		schmutz[i] = true
	end
end
local DUNKEL, WEISS = Color3.fromRGB(26, 18, 30), Color3.new(1, 1, 1)
local function lampen(nr)
	local w = wert[nr] or 0
	local an = w > 0.3
	for _, q in ipairs(Liste.lampen[nr] or {}) do
		q.t.Material = if an then Enum.Material.Neon else Enum.Material.SmoothPlastic
		q.t.Color = if w >= 1 then q.farbe:Lerp(WEISS, math.min(0.45, (w - 1) * 0.5)) elseif an then q.farbe:Lerp(DUNKEL, (1 - w) * 0.6) else q.farbe:Lerp(DUNKEL, 0.62 - w * 0.5)
	end
	for _, q in ipairs(Liste.lichter[nr] or {}) do
		q.l.Brightness = q.kraft * w * W.laterne
		q.l.Enabled = w > 0.04 and not (W.knapp and q.l.Range < 14)
	end
	for _, q in ipairs(Liste.funken[nr] or {}) do
		q.e.Rate = q.rate * math.min(1.5, w) * (if W.knapp then 0.35 else 1)
		q.e.Enabled = W.an and w > 0.04
	end
end
-- Schwache Geräte: kleine Lampen aus, weniger Partikel
function W.sparen(an)
	if W.knapp == an then return end
	W.knapp = an
	for i in pairs(wert) do
		schmutz[i] = true
	end
end
function W.zeige(an)
	W.an = an
	for _, l in pairs(Liste.funken) do
		for _, q in ipairs(l) do
			q.e.Enabled = an
		end
	end
	for i in pairs(wert) do
		schmutz[i] = true
	end
end

-- ── Bewegen ── nahe Gruppen jedes Bild, ferne seltener
local welt = {}
function W.schritt(t, kamera, sparsam)
	bild += 1
	for nr in pairs(schmutz) do
		schmutz[nr] = nil
		lampen(nr)
	end
	if not W.an then return end
	local nah, fern = W.nah, W.fern
	local takt = if sparsam then 2 else 1
	for i = 1, plan.n do
		local w = wurzelVon[i]
		if w == i then -- Wurzel entscheidet für alle Kinder mit
			local d = (kamera - mitte[i]).Magnitude
			local s = if immer[i] then takt elseif d > fern then 24 elseif d > nah then 3 * takt else takt
			stand[i] = alt[i] == nil or (bild + i) % s == 0
			alt[i] = true
		end
		if stand[w] then
			local l = lampeVon[i]
			if l then
				local an = (wert[l] or 0) > 0.03
				if gezeigt[i] ~= an then
					gezeigt[i] = an
					for _, x in ipairs(Liste.gruppen[i].teil) do
						x.LocalTransparencyModifier = if an then 0 else 1
					end
				end
			end
			local e = plan.eltern[i]
			local c = (if e > 0 then welt[e] else W.ursprung) * plan.rel[i] * (W.eigene[i] or bewege(plan.art[i], plan.w[i], t))
			welt[i] = c
			local g = Liste.gruppen[i]
			local lage = g.lage
			for k, x in ipairs(g.teil) do
				Modell.sammle(x, c * lage[k])
			end
		end
	end
end
-- Beim Verlassen steht alles wieder so da wie im Studio
function W.ende()
	for i = 1, plan.n do
		local g = Liste.gruppen[i]
		local c = W.ursprung * CFrame.new(table.unpack(gruppen[i].cf))
		for k, x in ipairs(g.teil) do
			Modell.sammle(x, c * g.lage[k])
			if gezeigt[i] == false then x.LocalTransparencyModifier = 0 end
		end
	end
	Modell.bewegeAlle()
	Liste.neu = nil
	for _, l in pairs(Liste.lampen) do
		for _, q in ipairs(l) do
			q.t.Material = Enum.Material.Neon
			q.t.Color = q.farbe
		end
	end
	for _, l in pairs(Liste.lichter) do
		for _, q in ipairs(l) do
			q.l.Brightness = q.kraft
			q.l.Enabled = true
		end
	end
	for _, l in pairs(Liste.funken) do
		for _, q in ipairs(l) do
			q.e.Rate = q.rate
			q.e.Enabled = true
		end
	end
end

return W

-- Bewegungen für Gruppen: liefert die Lage relativ zum Drehpunkt.
-- Zwilling von js/bewegung.js: dieselben Formeln, damit Vorschau und Spiel gleich aussehen.
local sin, cos, rad, pi = math.sin, math.cos, math.rad, math.pi
local neu, winkel = CFrame.new, CFrame.Angles

local function cf(x, y, z, rx, ry, rz) return neu(x, y, z) * winkel(rad(rx), rad(ry), rad(rz)) end
local function glatt(t) return t * t * (3 - 2 * t) end

local B = {}

-- Pendeln um X und Z (Laternen, Tücher, Glocken)
function B.schwingen(w, t)
	local v, ph, ax = w.v or 1, w.ph or 0, w.ax or 0
	return winkel(
		rad((w.x0 or 0) + ax * sin(t * v + ph) + ax * 0.35 * sin(t * v * 2.3 + ph * 1.7)),
		rad((w.y0 or 0) + (w.ay or 0) * sin(t * v * 0.8 + ph * 2.1)),
		rad((w.z0 or 0) + (w.az or 0) * sin(t * v * 0.87 + ph * 1.3))
	)
end
-- Drehen um eine Achse, Grad je Sekunde
function B.drehen(w, t)
	local g = rad((t * (w.v or 30) + (w.ph or 0)) % 360)
	if w.achse == "x" then return winkel(g, 0, 0) end
	if w.achse == "z" then return winkel(0, 0, g) end
	return winkel(0, g, 0)
end
-- Schweben mit langsamer Drehung
function B.schweben(w, t)
	local v, ph = w.v or 1.4, w.ph or 0
	return cf(0, (w.h or 0.3) * sin(t * v + ph), 0, 0, if w.dreh then t * w.dreh + ph * 57 else 0, (w.kipp or 0) * sin(t * v * 0.7 + ph))
end
-- Kreisbahn: rx/rz Halbachsen, Blick in Fahrtrichtung; steil kippt die Bahn
function B.kreis(w, t)
	local v, h, k = w.v or 0.3, w.h or 0, w.steil or 0
	local rx = w.rx or 5
	local rz = w.rz or rx
	local a = (w.ph or 0) + t * v
	local s = if v < 0 then -1 else 1
	local dx, dz = -rx * sin(a) * s, rz * cos(a) * s
	local c = cf(rx * cos(a), h * sin(a * 2 + 1) + k * sin(a), rz * sin(a), 0, math.deg(math.atan2(-dx, -dz)), if k ~= 0 then 0 else (w.neig or 0) * s)
	if k == 0 then return c end
	local dy = (2 * h * cos(a * 2 + 1) + k * cos(a)) * s
	return c * winkel(math.atan2(dy, math.sqrt(dx * dx + dz * dz)), 0, rad((w.neig or 0) * s))
end
-- Wasserwippe (Shishi-odoshi): füllt sich langsam, kippt schnell
function B.wippe(w, t)
	local dauer, von, bis = w.dauer or 7, w.von or -14, w.bis or 26
	local p = ((t + (w.ph or 0)) % dauer) / dauer
	local k = if p < 0.78 then 0 elseif p < 0.83 then glatt((p - 0.78) / 0.05) elseif p < 0.9 then 1 else 1 - glatt((p - 0.9) / 0.1)
	return winkel(rad(von + (bis - von) * k), 0, 0)
end
-- Glied einer wehenden Fahne: Welle läuft durch
function B.fahne(w, t)
	local v, i, ph = w.v or 3, w.i or 0, w.ph or 0
	return winkel(rad((w.ax or 6) * sin(t * v * 0.7 - i * 0.8 + ph)), rad((w.ay or 14) * sin(t * v - i * 0.95 + ph)), 0)
end
-- Hammerschlag, Trommelschlag: holt aus und schlägt
function B.schlag(w, t)
	local p = (t * (w.v or 1) + (w.ph or 0)) % 1
	local k = if p < 0.55 then glatt(p / 0.55) elseif p < 0.68 then 1 - glatt((p - 0.55) / 0.13) else 0
	local von, bis = w.von or 0, w.bis or 90
	return winkel(rad(von + (bis - von) * k), 0, rad(w.z0 or 0))
end
-- Aufsteigen und wieder von unten beginnen (Himmelslaternen, Blasen)
function B.steigen(w, t)
	local h, ph = w.h or 60, w.ph or 0
	local p = ((t * (w.v or 1)) / h + ph) % 1
	return cf((w.dx or 3) * sin(p * 9 + ph * 20), p * h, (w.dz or 3) * cos(p * 7 + ph * 31), 0, p * 140, 4 * sin(t + ph * 9))
end
-- Vor und zurück auf einer Strecke (Boote, Händler): dreht am Ende um
function B.pendeln(w, t)
	local p = (t / (w.dauer or 12) + (w.ph or 0)) % 1
	local q = if p < 0.5 then p * 2 else p * 2 - 1
	local weg = glatt(math.min(1, q / 0.92))
	local u = if p < 0.5 then weg else 1 - weg
	local k = glatt(math.max(0, (q - 0.92) / 0.08))
	return cf((w.x or 0) * u, 0, (w.z or 0) * u, 0, ((if p < 0.5 then 0 else 180) + 180 * k) % 360, 0)
end
-- steht still, wird vom Spiel gesetzt (Tore, Siegel, Mond …)
local RUHE = CFrame.identity
function B.frei() return RUHE end

return { arten = B, cf = cf, pi = pi, bewege = function(art, w, t) return (B[art] or B.frei)(w, t) end }

-- Kamera: Beim Laufen bleibt es bei der normalen Roblox-Kamera. Für Kamerafahrten übernimmt dieses Modul,
-- danach blendet es weich zurück. Dazu das Wackeln und das Umrechnen auf den Bildschirm.
local TweenService = game:GetService("TweenService")
local Players = game:GetService("Players")
local T = require(script.Parent.Takt)

local K = {}
local spieler = Players.LocalPlayer
local FOV_FOLGE, FOV_FAHRT, FOV_HOCH = 70, 62, 74
local ursprung, kopf
local eile, eileK = false, 0 -- weiter Blick beim Sprinten: gewünscht, Anteil 0–1
local fahrt = nil -- laufende Kamerafahrt
local folge = nil -- Lage, die die Roblox-Kamera gerade hätte
local verbogen = false -- haben wir die Lage im letzten Bild verändert?
local gier, neig = 180, 14 -- Blickwinkel der Folgekamera in Grad (Drehung, Neigung)
local wackS, wackT, zeit = 0, 0, 0
local sollFov = nil
local ort, ziel, fov = Vector3.zero, Vector3.new(0, 0, -1), FOV_FOLGE
local vorher = {}

local function kamera() return workspace.CurrentCamera end
local function hochkant()
	local g = kamera().ViewportSize
	return g.Y > g.X
end
-- Richtung vom Kopf zur Kamera
local function richtung()
	local a, b = math.rad(gier), math.rad(neig)
	return ursprung:VectorToWorldSpace(Vector3.new(math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b)))
end
local function folgeLage()
	local k = kopf()
	return CFrame.lookAt(k + richtung() * 15, k)
end
local function merkeWinkel(c)
	local d = -ursprung:VectorToObjectSpace(c.LookVector)
	neig = math.deg(math.asin(math.clamp(d.Y, -1, 1)))
	if math.abs(d.X) + math.abs(d.Z) > 0.001 then gier = math.deg(math.atan2(d.X, d.Z)) end
end
local function setzeFov(f)
	sollFov = f
	fov = f
	local c = kamera()
	if math.abs(c.FieldOfView - f) > 0.01 then c.FieldOfView = f end
end
local function ansehen(p, z)
	local d = z - p
	if d.Magnitude < 0.001 then z = p + Vector3.new(0, 0, -1) end
	-- senkrecht nach unten braucht eine andere Oberkante
	local oben = if math.abs(d.X) + math.abs(d.Z) < 0.01 then ursprung:VectorToWorldSpace(Vector3.new(0, 0, -1)) else Vector3.yAxis
	return CFrame.lookAt(p, z, oben)
end

-- kopfFn liefert den Punkt, um den die Kamera kreist (Weltkoordinaten)
function K.start(u, kopfFn)
	ursprung, kopf = u, kopfFn
	local c = kamera()
	vorher.fov, vorher.typ = c.FieldOfView, c.CameraType
	vorher.min, vorher.max, vorher.modus = spieler.CameraMinZoomDistance, spieler.CameraMaxZoomDistance, spieler.CameraMode
	spieler.CameraMode = Enum.CameraMode.Classic
	K.abstand(15)
	T.rest(c:GetPropertyChangedSignal("FieldOfView"):Connect(function()
		-- andere Skripte (Sprint, Landung) dürfen eine Kamerafahrt nicht verzerren
		if sollFov and math.abs(c.FieldOfView - sollFov) > 0.05 then c.FieldOfView = sollFov end
	end))
end
-- Abstand der Folgekamera einmal setzen, danach darf der Spieler wieder zoomen
function K.abstand(d)
	spieler.CameraMaxZoomDistance = d
	spieler.CameraMinZoomDistance = d
	T.spaeter(0.3, function()
		spieler.CameraMinZoomDistance = 5
		spieler.CameraMaxZoomDistance = 30
	end)
end
function K.ende()
	fahrt, sollFov, eile, eileK = nil, nil, false, 0
	local c = kamera()
	c.CameraType = Enum.CameraType.Custom
	c.FieldOfView = vorher.fov or 70
	spieler.CameraMinZoomDistance = 0.5
	spieler.CameraMaxZoomDistance = math.max(vorher.max or 128, vorher.min or 0.5)
	spieler.CameraMinZoomDistance = vorher.min or 0.5
	if vorher.modus then spieler.CameraMode = vorher.modus end
end

function K.laeuft() return fahrt ~= nil end
function K.eile(an) eile = an end
function K.ort() return ort end
function K.ziel() return ziel end
function K.nah() return not fahrt and (ort - kopf()).Magnitude < 2.6 end

-- ── Kamerafahrt ── p und z in Koordinaten des Jadefests
function K.fahre(p, z, dauer, stil, f, wie)
	if not fahrt and folge then merkeWinkel(folge) end
	fahrt = {
		von = { p = ort, z = ziel, f = fov },
		p = ursprung * Vector3.new(p[1], p[2], p[3]),
		z = ursprung * Vector3.new(z[1], z[2], z[3]),
		f = f or 0,
		t = 0,
		dauer = dauer or 1,
		stil = Enum.EasingStyle[stil or "Sine"],
		wie = Enum.EasingDirection[wie or "InOut"],
	}
	kamera().CameraType = Enum.CameraType.Scriptable
end
-- Zurück zur Folgekamera, sofort oder mit Blende
function K.frei(dauer)
	if not fahrt then return end
	local c = kamera()
	c.CameraType = Enum.CameraType.Custom
	folge = folgeLage()
	c.CFrame = folge
	verbogen = false
	if not dauer or dauer <= 0 then
		fahrt = nil
		sollFov = nil
		fov = FOV_FOLGE
		c.FieldOfView = FOV_FOLGE
		return
	end
	fahrt = { von = { p = ort, z = ziel, f = fov }, zurueck = true, t = 0, dauer = dauer, stil = Enum.EasingStyle.Sine, wie = Enum.EasingDirection.InOut }
	verbogen = true
end
-- Kamera hinter die Figur drehen; neigung nil lässt die Neigung, wie sie ist
function K.hinter(ry, neigung)
	gier = ry + 180
	if neigung then neig = neigung end
	folge = folgeLage()
	if not fahrt then
		kamera().CFrame = folge
	elseif fahrt.zurueck then
		verbogen = true
	end
end
function K.wackel(kraft, dauer)
	wackS, wackT = kraft, dauer or 0.4
end

-- Vor der Roblox-Kamera: ihr die eigene Lage zurückgeben, damit sie von dort weiterrechnet
function K.vor()
	if verbogen and folge and kamera().CameraType == Enum.CameraType.Custom then kamera().CFrame = folge end
	verbogen = false
end
-- Nach der Roblox-Kamera
function K.schritt(dt)
	zeit += dt
	local c = kamera()
	local lage
	local n = fahrt
	if not n or n.zurueck then
		if c.CameraType ~= Enum.CameraType.Custom then c.CameraType = Enum.CameraType.Custom end
		folge = c.CFrame
		merkeWinkel(folge)
		lage = folge
		ort = folge.Position
		ziel = ort + folge.LookVector * math.max(1, (c.Focus.Position - ort).Magnitude)
	end
	if n then
		eileK = 0
		n.t += dt
		local t = if n.dauer > 0 then math.min(1, n.t / n.dauer) else 1
		local e = TweenService:GetValue(t, n.stil, n.wie)
		if n.zurueck then
			ort = n.von.p:Lerp(ort, e)
			ziel = n.von.z:Lerp(ziel, e)
			setzeFov(n.von.f + (FOV_FOLGE - n.von.f) * e)
			if t >= 1 then
				fahrt, sollFov = nil, nil
			end
			verbogen = true
		else
			if c.CameraType ~= Enum.CameraType.Scriptable then c.CameraType = Enum.CameraType.Scriptable end
			ort = n.von.p:Lerp(n.p, e)
			ziel = n.von.z:Lerp(n.z, e)
			local h = hochkant()
			local f = if n.f > 0 then n.f * (if h then 1.25 else 1) elseif h then FOV_HOCH else FOV_FAHRT
			setzeFov(n.von.f + (math.min(110, f) - n.von.f) * e)
		end
		lage = ansehen(ort, ziel)
	elseif eile or eileK > 0 then
		eileK += ((if eile then 1 else 0) - eileK) * (1 - math.exp(-dt * 6))
		if not eile and eileK < 0.01 then eileK = 0 end
		setzeFov(FOV_FOLGE + 9 * eileK)
		if eileK == 0 then sollFov = nil end
	else
		fov = c.FieldOfView
	end
	if wackT > 0 then
		wackT -= dt
		local s, t = wackS * math.clamp(wackT * 2.4, 0, 1), zeit * 34
		lage = lage + Vector3.new(math.sin(t), math.sin(t * 1.31 + 2), math.sin(t * 0.83 + 4)) * s
		verbogen = true
	end
	if n or verbogen then
		c.CFrame = lage
		c.Focus = CFrame.new(ziel)
	end
end

return K

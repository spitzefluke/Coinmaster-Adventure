-- Plattform: alles, was die gemeinsame Spiellogik (die übrigen Module in „Kern“) von Roblox braucht.
-- Dieselben Funktionen gibt es in der Vorschau im Browser, darum läuft dort und hier dieselbe Logik.
-- Orte sind Koordinaten des Jadefests { x, y, z }, gemessen vom Teil „Ursprung“ in JadefestWelt. Winkel in Grad.
local GuiService = game:GetService("GuiService")
local RunService = game:GetService("RunService")
local Paket = game:GetService("ReplicatedStorage"):WaitForChild("Jadefest")
local WeltDaten = require(Paket:WaitForChild("WeltDaten"))
local Bewegung = require(script.Parent.Bewegung)
local T = require(script.Parent.Takt)
local O = require(script.Parent.Oberflaeche)
local Modell = require(script.Parent.Modell)
local Welt = require(script.Parent.Welt)
local Funken = require(script.Parent.Funken)
local Stimmung = require(script.Parent.Stimmung)
local Klang = require(script.Parent.Klang)
local Kamera = require(script.Parent.Kamera)
local Figur = require(script.Parent.Figur)
local Eingabe = require(script.Parent.Eingabe)
local Fremdes = require(script.Parent.Fremdes)

local P = {}
local sitz = { an = false, ordner = nil, ursprung = CFrame.identity, frage = nil, ruhig = false, sperren = {}, frei = false, buehne = false }

-- ── Werte und Oberfläche ──
P.ud, P.o, P.v2, P.udim, P.farbe, P.verlauf, P.zfolge = O.ud, O.o, O.v2, O.udim, O.farbe, O.verlauf, O.zfolge
P.E, P.gui, P.weg, P.leere, P.lebt, P.kind, P.eltern = O.E, O.gui, O.weg, O.leere, O.lebt, O.kind, O.eltern
P.klick, P.ueber, P.gedrueckt, P.ziehen, P.fange = O.klick, O.ueber, O.gedrueckt, O.ziehen, O.fange
P.schirm, P.beiGroesse, P.ohneGroesse = O.schirm, O.beiGroesse, O.ohneGroesse
P.modellbild, P.schwebe, P.namenAn = O.modellbild, O.schwebe, O.namenAn
P.tween, P.lauf, P.stopp, P.jedesBild, P.trenne, P.spaeter, P.animiere, P.jetzt = T.tween, T.lauf, T.stopp, T.jedesBild, T.trenne, T.spaeter, T.animiere, T.jetzt
P.ton, P.musik = Klang.ton, Klang.musik
P.aufTaste, P.tasteWeg = Eingabe.auf, Eingabe.weg
function P.datum() return os.time() end
function P.ruhig() return sitz.ruhig end

-- ── Figur ──
P.BUEHNE = { 0, 900, 0 }
P.ich, P.blick, P.tempo, P.amBoden = Figur.ich, Figur.blick, Figur.tempo, Figur.amBoden
P.versetze, P.gehen, P.geste, P.halte, P.zeigeIch, P.traegt = Figur.versetze, Figur.gehen, Figur.geste, Figur.halte, Figur.zeige, Figur.traegt
P.sicht, P.stoss = Figur.sicht, Figur.stoss
function P.tempoblick(an) Kamera.eile(an and not sitz.ruhig) end
function P.steuerung(an)
	sitz.frei = an
	Figur.steuerung(an)
	sitz.modal.Visible = not an
end
function P.beiSturz(fn) Figur.gestuerzt = fn end
function P.boden(x, z, von) return Figur.boden(x, z, von or 60, -14) end

-- ── Welt ──
P.punkt, P.gruppe, P.licht = Welt.punkt, Welt.gruppe, Welt.licht
function P.ort(id, i)
	local q = WeltDaten.orte[id][i + 1]
	return { q[1], q[2], q[3] }
end
function P.stimmung(s)
	Stimmung.setze(s)
	Welt.laternen(Stimmung.laternen)
	Welt.gruppe("mond", { 0, (Stimmung.mondhoehe - 1) * 330, 0, 0, 0, 0 })
end
function P.sperre(name, an)
	local t = sitz.sperren[name]
	if not t then error("Sperre fehlt: " .. tostring(name)) end
	t.CanCollide = an
end
function P.geist(w) Stimmung.geist(w) end
-- Nebel und fallende Blätter des Gebiets, in dem man steht (Eintrag aus GEBIETE oder nil)
function P.gebiet(g)
	Stimmung.gebiet(g)
	Funken.blaetter(if g then g.blatt[1] else nil, if g then g.blatt[2] else nil)
end
function P.wackel(kraft, dauer)
	if not sitz.ruhig then Kamera.wackel(kraft, dauer) end
end
P.kameraFahrt, P.kameraFrei = Kamera.fahre, Kamera.frei
function P.kameraHinter(ry) Kamera.hinter(ry, 14) end
function P.kamera()
	local a, b = sitz.ursprung:PointToObjectSpace(Kamera.ort()), sitz.ursprung:PointToObjectSpace(Kamera.ziel())
	return { p = { a.X, a.Y, a.Z }, z = { b.X, b.Y, b.Z } }
end
function P.aufSchirm(p) return O.aufSchirm(sitz.ursprung * Vector3.new(p[1], p[2], p[3])) end
-- Bildschirmpunkt (Anteile 0–1) auf eine waagrechte Ebene in Höhe y
function P.ebene(fx, fy, y)
	local r = O.strahlDurch(fx, fy)
	local o, d = sitz.ursprung:PointToObjectSpace(r.Origin), sitz.ursprung:VectorToObjectSpace(r.Direction)
	if math.abs(d.Y) < 1e-5 then return nil end
	local t = (y - o.Y) / d.Y
	if t < 0 then return nil end
	return { o.X + d.X * t, y, o.Z + d.Z * t }
end

-- ── Bühne ── dunkler Raum hoch über der Welt, in dem Münzen und der Drache erscheinen
local function baueBuehne()
	local o = Instance.new("Folder")
	o.Name = "Buehne"
	local b = P.BUEHNE
	for _, w in ipairs({ { 0, -90, 0, 260, 4, 260 }, { 0, 90, 0, 260, 4, 260 }, { -130, 0, 0, 4, 184, 260 }, { 130, 0, 0, 4, 184, 260 }, { 0, 0, -130, 260, 184, 4 }, { 0, 0, 130, 260, 184, 4 } }) do
		local t = Instance.new("Part")
		t.Name = "Wand"
		t.Anchored, t.CanCollide, t.CanQuery, t.CanTouch, t.CastShadow = true, false, false, false, false
		t.Material = Enum.Material.Neon
		t.Color = Color3.fromHex("#0c0514")
		t.Size = Vector3.new(w[4], w[5], w[6])
		t.CFrame = sitz.ursprung * CFrame.new(b[1] + w[1], b[2] + w[2], b[3] + w[3])
		t.Parent = o
	end
	return o
end
function P.buehne(an)
	if sitz.buehne == an then return end
	sitz.buehne = an
	if an and not sitz.raum then sitz.raum = baueBuehne() end
	if sitz.raum then sitz.raum.Parent = if an then sitz.ordner else nil end
	Welt.zeige(not an)
	Funken.bluetenAn(not an)
	Stimmung.buehne(an)
	Welt.laternen(Stimmung.laternen)
end

-- ── Dinge ──
function P.ding(name, p, ry, skala) return Modell.neu(name, { p[1], p[2], p[3] }, { 0, ry or 0, 0 }, skala or 1) end
function P.dingSetze(d, p, rx, ry, rz) Modell.lage(d, { p[1], p[2], p[3] }, rx, ry, rz) end
-- Blick (−Z) auf einen Punkt, roll in Grad
function P.dingBlick(d, p, ziel, roll)
	local x, y, w = ziel[1] - p[1], ziel[2] - p[2], ziel[3] - p[3]
	local c = CFrame.new(p[1], p[2], p[3]) * CFrame.Angles(0, math.atan2(-x, -w), 0) * CFrame.Angles(math.atan2(y, math.sqrt(x * x + w * w)), 0, math.rad(roll or 0))
	Modell.setzeCF(d, { p[1], p[2], p[3] }, c)
end
P.dingSkala, P.dingGruppe, P.dingTeile, P.dingFarbe, P.dingFunken, P.dingLicht, P.dingWeg = Modell.skala, Modell.gruppe, Modell.teile, Modell.farbe, Modell.funkenAn, Modell.licht, Modell.weg
function P.dingZeige(d, an)
	d.an = an
	Modell.sicht(d)
end
P.strahl, P.strahlSetze, P.strahlWeg = Funken.strahl, Funken.strahlSetze, Funken.strahlWeg
function P.puff(p, art, n, hex) Funken.puff(p, art, n, hex, T.jetzt()) end

-- ── Server ──
function P.frage(aktion, daten) return sitz.frage(aktion, daten or {}) end
-- Heimweg zum Portal; der Client setzt ihn vor dem Start
function P.heimweg() return sitz.heim end
function P.setzeHeimweg(fn) sitz.heim = fn end

-- ── Beginn und Ende eines Besuchs (ruft „Client“ auf) ──
-- Schritt 1: Oberfläche, Klang und Tasten, damit die Schiebetüren zugehen können
function P.beginne(frage)
	sitz.frage = frage
	O.start()
	Klang.start()
	Eingabe.start()
	sitz.ruhig = GuiService.ReducedMotionEnabled
	-- gibt bei offenen Fenstern den Mauszeiger frei
	local m = Instance.new("TextButton")
	m.Name = "Maus"
	m.Text = ""
	m.Modal = true
	m.Visible = false
	m.BackgroundTransparency = 1
	m.Selectable = false
	m.Size = UDim2.new()
	m.Parent = O.gibtSchirm()
	sitz.modal = m
	RunService:BindToRenderStep("JadefestSchritt", Enum.RenderPriority.Camera.Value + 1, P.schritt)
	T.rest(function() RunService:UnbindFromRenderStep("JadefestSchritt") end)
end
-- Schritt 2: Die Türen sind zu, die Welt ist da
function P.betrete(welt, ursprung)
	sitz.ursprung = ursprung
	local o = Instance.new("Folder")
	o.Name = "JadefestSitzung"
	o.Parent = workspace
	sitz.ordner = o
	Modell.ursprung = ursprung
	Modell.start(o)
	Funken.start(o, ursprung)
	Fremdes.start(ursprung.Position)
	if Fremdes.ruhig() then sitz.ruhig = true end
	Welt.start(ursprung)
	Stimmung.start()
	Figur.start(ursprung, welt)
	Figur.puff = P.puff
	Kamera.start(ursprung, Figur.kopf)
	local handy = P.schirm().touch
	Funken.dichte = if sitz.ruhig then 0.5 elseif handy then 0.7 else 1
	Funken.blueten(if sitz.ruhig then 24 elseif handy then 55 else 110)
	-- unsichtbare Sperre am Siegeltor; jeder Spieler hat seine eigene
	local t = Instance.new("Part")
	t.Name = "SperreTor"
	t.Anchored, t.CanQuery, t.CanTouch, t.CastShadow = true, false, false, false
	t.Transparency = 1
	t.Size = Vector3.new(15, 11, 1.4)
	t.CFrame = ursprung * CFrame.new(0, 6.5, -56.4)
	t.Parent = o
	sitz.sperren.tor = t
	RunService:BindToRenderStep("JadefestKamera", Enum.RenderPriority.Camera.Value - 1, Kamera.vor)
	T.rest(function() RunService:UnbindFromRenderStep("JadefestKamera") end)
	sitz.an = true
end
-- Reihenfolge je Bild: Spiellogik, Figur, Kamera, Licht, Welt, Dinge, Partikel, Anzeigen, Klang
local bild, padT, warFrei = 0, 0, true
function P.schritt(dt)
	dt = math.min(dt, 0.1)
	bild += 1
	T.schritt(dt)
	if sitz.an then
		local zeit = T.jetzt()
		Figur.schritt(dt, sitz.buehne)
		Kamera.schritt(dt)
		Stimmung.schritt(dt)
		local k = Kamera.ort()
		Welt.schritt(zeit, sitz.ursprung:PointToObjectSpace(k), sitz.sparsam)
		Modell.alle(zeit)
		Modell.bewegeAlle()
		Funken.schritt(zeit, k)
		Fremdes.schritt(dt)
	end
	O.schritt(dt, sitz.ursprung, Figur.sichtWelt)
	Klang.schritt(dt)
	-- Gamepad: Knöpfe in Fenstern auswählen
	padT -= dt
	if padT <= 0 or warFrei ~= sitz.frei then
		padT = 0.4
		if not sitz.frei and sitz.an then
			Eingabe.waehle(O.gibtSchirm())
		elseif sitz.frei and not warFrei then
			GuiService.SelectedObject = nil
		end
		warFrei = sitz.frei
	end
	-- langsame Geräte: ferne Bewegungen seltener rechnen
	sitz.mittel = (sitz.mittel or dt) * 0.98 + dt * 0.02
	if bild % 60 == 0 then
		sitz.sparsam = sitz.mittel > 1 / 38
		-- bleibt es langsam, gibt es weniger Partikel und Lampen; läuft es wieder rund, kommen sie zurück
		sitz.last = math.clamp((sitz.last or 0) + (if sitz.mittel > 1 / 34 then 1 elseif sitz.mittel < 1 / 50 then -0.5 else 0), 0, 6)
		if sitz.last >= 4 then Welt.sparen(true) elseif sitz.last <= 0.5 then Welt.sparen(false) end
	end
end
-- Schritt 3: Heimweg. Die Türen sind zu; alles außer ihnen verschwindet, das übrige Spiel sieht aus wie vorher
function P.verlasse()
	T.leeren()
	O.nur("Tueren")
	if sitz.an then
		sitz.an = false
		P.buehne(false)
		Figur.ende()
		Kamera.ende()
		Welt.ende()
		Modell.ende()
		Stimmung.ende()
		Fremdes.ende()
		if sitz.ordner then sitz.ordner:Destroy() end
	end
	sitz.modal.Visible = false
end
-- Schritt 4: Türen sind wieder offen
function P.beende()
	Eingabe.ende()
	Klang.ende()
	T.ende()
end
P.cf = Bewegung.cf

return P

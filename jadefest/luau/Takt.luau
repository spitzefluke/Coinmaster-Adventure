-- Takt: Bild-Funktionen, Abläufe und Tweens der laufenden Sitzung.
-- Alles, was hier entsteht, merkt sich das Modul. T.ende() räumt beim Verlassen des Events alles wieder weg.
local TweenService = game:GetService("TweenService")

local T = { zu = false }
local anfang = os.clock()
local faeden, bilder, reste = {}, {}, {}
local tweens = {} -- [Instanz] = { [Eigenschaft] = { tween | faden } }

function T.jetzt() return os.clock() - anfang end
-- Aufräumen am Ende der Sitzung (Verbindung, Instanz oder Funktion)
function T.rest(x)
	table.insert(reste, x)
	return x
end

-- ── Abläufe ── wie task.spawn, aber mit Griff zum Anhalten
function T.lauf(fn)
	local h = {}
	if T.zu then return h end
	faeden[h] = true
	task.spawn(function()
		h.co = coroutine.running()
		local ok, fehler = xpcall(fn, debug.traceback)
		faeden[h] = nil
		if not ok then warn("[Jadefest] Ablauf: " .. tostring(fehler)) end
	end)
	return h
end
function T.stopp(h)
	if not h or not faeden[h] then return end
	faeden[h] = nil
	if h.co and h.co ~= coroutine.running() then pcall(task.cancel, h.co) end
end
function T.spaeter(s, fn)
	return T.lauf(function()
		task.wait(s)
		fn()
	end)
end

-- ── Jedes Bild ── fn(dt) vor dem Zeichnen; dt ist begrenzt, damit nach einem Ruckler nichts springt
local tot = false
function T.jedesBild(fn)
	local h = { fn = fn, an = true }
	table.insert(bilder, h)
	return h
end
function T.trenne(h)
	if h then
		h.an = false
		tot = true
	end
end
-- Ruft die Plattform einmal je Bild auf
function T.schritt(dt)
	local n = #bilder
	for i = 1, n do
		local h = bilder[i]
		if h.an then
			local ok, fehler = xpcall(h.fn, debug.traceback, dt)
			if not ok then
				h.an = false
				tot = true
				warn("[Jadefest] Bild: " .. tostring(fehler))
			end
		end
	end
	if tot then
		tot = false
		local k = 1
		for i = 1, #bilder do
			local h = bilder[i]
			if h.an then
				bilder[k] = h
				k += 1
			end
		end
		for i = #bilder, k, -1 do
			bilder[i] = nil
		end
	end
end
-- fn(t) jedes Bild mit t = 0 … dauer, danach ende()
function T.animiere(dauer, fn, ende)
	local t, h = 0, nil
	h = T.jedesBild(function(dt)
		t += dt
		fn(math.min(t, dauer))
		if t >= dauer then
			T.trenne(h)
			if ende then ende() end
		end
	end)
	return h
end

-- ── Tweens ── ein neuer Tween ersetzt den alten auf derselben Eigenschaft
local function halt(ziel, name)
	local e = tweens[ziel]
	local h = e and e[name]
	if not h then return end
	e[name] = nil
	if next(e) == nil then tweens[ziel] = nil end
	h.an = false
	if h.faden then pcall(task.cancel, h.faden) end
	if h.tween then h.tween:Cancel() end
end
local function tweenStart(ziel, name, wert, info)
	local e = tweens[ziel]
	if not e then
		e = {}
		tweens[ziel] = e
	end
	local h = { an = true, tween = TweenService:Create(ziel, info, { [name] = wert }) }
	e[name] = h
	h.tween.Completed:Once(function()
		if h.an then
			h.an = false
			if e[name] == h then
				e[name] = nil
				if next(e) == nil and tweens[ziel] == e then tweens[ziel] = nil end
			end
		end
		h.tween:Destroy()
	end)
	h.tween:Play()
end
function T.tween(ziel, werte, dauer, stil, richtung, warte)
	dauer, warte = dauer or 0.3, warte or 0
	for name in pairs(werte) do
		halt(ziel, name)
	end
	if dauer <= 0 and warte <= 0 then
		for name, wert in pairs(werte) do
			ziel[name] = wert
		end
		return
	end
	local info = TweenInfo.new(math.max(dauer, 0.001), Enum.EasingStyle[stil or "Quad"], Enum.EasingDirection[richtung or "Out"])
	for name, wert in pairs(werte) do
		if warte > 0 then
			local e = tweens[ziel]
			if not e then
				e = {}
				tweens[ziel] = e
			end
			local h = { an = true }
			e[name] = h
			h.faden = task.delay(warte, function()
				if h.an then tweenStart(ziel, name, wert, info) end
			end)
		else
			tweenStart(ziel, name, wert, info)
		end
	end
end

-- ── Ende der Sitzung ──
-- Hält alle Abläufe, Bild-Funktionen und Tweens an (der eigene Ablauf läuft weiter)
function T.leeren()
	for ziel, e in pairs(table.clone(tweens)) do
		for name in pairs(table.clone(e)) do
			halt(ziel, name)
		end
	end
	for h in pairs(table.clone(faeden)) do
		T.stopp(h)
	end
	for _, h in ipairs(bilder) do
		h.an = false
	end
	tot = true
end
function T.ende()
	if T.zu then return end
	T.leeren()
	T.zu = true
	table.clear(bilder)
	for i = #reste, 1, -1 do
		local x = reste[i]
		local ok, fehler = pcall(function()
			if type(x) == "function" then
				x()
			elseif typeof(x) == "Instance" then
				x:Destroy()
			else
				x:Disconnect()
			end
		end)
		if not ok then warn("[Jadefest] Aufräumen: " .. tostring(fehler)) end
	end
	table.clear(reste)
end

return T

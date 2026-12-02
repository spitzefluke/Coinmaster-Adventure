// Skilltrees: der Zauberwald (Haupttree) und vier Bäume hinter Portalen – Pilzhain, Drachenhort,
// Himmelstempel und Supernova. Erzeugt aus dem gemeinsam geplanten Skilltree-Plan; Werte hier anpassbar.
//
// Ein Skill hat `max` Stufen; Stufe n kostet `costs[n-1]` in `currency`. Lernbar, wenn der Vorgänger (`req`)
// Stufe 1 hat, der Baum offen ist (Portal-Skill im Zauberwald gelernt), genug Wiedergeburten da sind
// (`rq[n-1]`), kein anderer Skill derselben Wahl (`choice`) gelernt ist und ein Secret Skill (`secret`)
// schon aufgetaucht ist. Wirkung: `fx` (Schlüssel) × `fv` pro Stufe; `per`/`total` sind die Texte.
// Zweig-Verstärker (b_<zweig>, b_all) erhöhen die Wirkung der Zauberwald-Skills eines Zweigs, b_sub die der
// Zwischen-Bäume; disc_<zweig> und disc_all senken die Zauberwald-Preise (höchstens 60 %).
// x, y: Platz im Baum in Baum-Einheiten (Mitte bei 0, 0).

export const CURRENCIES = {
  moneten: { id: 'moneten', name: 'Moneten', emoji: '🪙', attr: 'Moneten' },
  essenz: { id: 'essenz', name: 'Essenz', emoji: '🧬', attr: 'Essenz' },
  tokens: { id: 'tokens', name: 'Tokens', emoji: '🔄', attr: 'Tokens' },
  sporen: { id: 'sporen', name: 'Sporen', emoji: '🍄', attr: 'Sporen' },
  schuppen: { id: 'schuppen', name: 'Schuppen', emoji: '🐉', attr: 'Schuppen' },
  federn: { id: 'federn', name: 'Federn', emoji: '🪶', attr: 'Federn' },
  sternenstaub: { id: 'sternenstaub', name: 'Sternenstaub', emoji: '✴️', attr: 'Sternenstaub' },
};

export const TREES = [
  {"id":"main","name":"Zauberwald","emoji":"🌳","color":"#f3d77a","currency":"moneten","text":"Der Haupttree. Moneten bekommst du, wenn du gesammelte Münzen verkaufst."},
  {"id":"pilz","name":"Pilzhain","emoji":"🍄","color":"#c58cff","currency":"sporen","portal":"pilzhain","text":"Verstärkt Garten und Mutationen. 🍄 Sporen gibt es für jede verkaufte mutierte Münze."},
  {"id":"drache","name":"Drachenhort","emoji":"🐉","color":"#ff7a45","currency":"schuppen","portal":"drachenhort","text":"Verstärkt Pets und Edelsteine. 🐉 Schuppen gibt es für jedes geschlüpfte Haustier."},
  {"id":"himmel","name":"Himmelstempel","emoji":"⛩️","color":"#9fd3ff","currency":"federn","portal":"himmelstempel","text":"Verstärkt Welten, Rebirth, Coins und Taschen. 🪶 Federn findet man selten statt einer Münze."},
  {"id":"nova","name":"Supernova","emoji":"🌌","color":"#b388ff","currency":"sternenstaub","portal":"supernova","text":"Bleibt für immer. ✴️ Sternenstaub gibt es bei jeder Supernova."},
];

export const BRANCHES = [
  {"id":"coins","tree":"main","name":"🪙 Coins","color":"#e0a100"},
  {"id":"taschen","tree":"main","name":"🎒 Taschen","color":"#c9814a"},
  {"id":"garten","tree":"main","name":"🌱 Garten","color":"#7cc43a"},
  {"id":"mut","tree":"main","name":"🧪 Mutationen","color":"#d84fd0"},
  {"id":"pets","tree":"main","name":"🐾 Pets","color":"#2fb08a"},
  {"id":"edel","tree":"main","name":"💎 Edelsteine","color":"#4fc3f7"},
  {"id":"welten","tree":"main","name":"🌍 Welten","color":"#6b7dff"},
  {"id":"rb","tree":"main","name":"🔄 Rebirth","color":"#00d0d8"},
  {"id":"pilz-0","tree":"pilz","name":"🌱 Wurzelwerk","color":"#9fe36b"},
  {"id":"pilz-1","tree":"pilz","name":"☠️ Gift","color":"#d79bff"},
  {"id":"pilz-2","tree":"pilz","name":"🌫️ Sporen","color":"#7ef0d0"},
  {"id":"pilz-3","tree":"pilz","name":"🕸️ Myzel","color":"#d8c27a"},
  {"id":"drache-0","tree":"drache","name":"🐾 Brut","color":"#4fd6a6"},
  {"id":"drache-1","tree":"drache","name":"💎 Schatz","color":"#7fd8ff"},
  {"id":"drache-2","tree":"drache","name":"🔥 Feuer","color":"#ff7a45"},
  {"id":"drache-3","tree":"drache","name":"🪽 Schwingen","color":"#ff9fb0"},
  {"id":"himmel-0","tree":"himmel","name":"🌍 Pilgerweg","color":"#8f9cff"},
  {"id":"himmel-1","tree":"himmel","name":"🙏 Gebet","color":"#ffe08a"},
  {"id":"himmel-2","tree":"himmel","name":"🎒 Opfergaben","color":"#e0a060"},
  {"id":"himmel-3","tree":"himmel","name":"🌸 Kirschblüte","color":"#ffb3d1"},
  {"id":"nova-0","tree":"nova","name":"☄️ Kometen","color":"#7fd8ff"},
  {"id":"nova-1","tree":"nova","name":"🪐 Gravitation","color":"#ffb35c"},
  {"id":"nova-2","tree":"nova","name":"⚫ Schwarzes Loch","color":"#c77dff"},
  {"id":"nova-3","tree":"nova","name":"🌫️ Nebel","color":"#ff7eb6"},
  {"id":"nova-4","tree":"nova","name":"💠 Kristallsterne","color":"#6ff2e0"},
  {"id":"nova-5","tree":"nova","name":"🔭 Sternbilder","color":"#ffe680"},
];

export const SKILLS = [
  {"id":"kern","tree":"main","branch":null,"type":"K","name":"Kern","emoji":"✨","max":1,"currency":"moneten","costs":[10],"req":null,"rq":[0],"fx":null,"fv":0,"per":"startet das Auto-Sammeln","total":"Auto-Sammeln aktiv","x":0,"y":0},
  {"id":"coins","tree":"main","branch":"coins","type":"H","name":"Coins","emoji":"🪙","max":1,"currency":"moneten","costs":[50],"req":"kern","rq":[0],"fx":"coin","fv":0.1,"per":"+10 % Moneten","total":"+10 % Moneten","x":0,"y":-2.2},
  {"id":"coin-luck","tree":"main","branch":"coins","type":"S","name":"Coin-Luck","emoji":"🍀","max":3,"currency":"moneten","costs":[120,220,400],"req":"coins","rq":[0,0,0],"fx":"rare","fv":0.05,"per":"+5 % seltene Münzen","total":"+15 % seltene Münzen","x":-1.68,"y":-3.91},
  {"id":"muenzfund","tree":"main","branch":"coins","type":"U","name":"Münzfund","emoji":"🔍","max":1,"currency":"moneten","costs":[120],"req":"coins","rq":[0],"fx":"spawn","fv":0.05,"per":"+5 % mehr Münzen in der Welt","total":"+5 %","x":-0.86,"y":-4.16},
  {"id":"muenzsicht","tree":"main","branch":"coins","type":"S","name":"Münzsicht","emoji":"👀","max":2,"currency":"moneten","costs":[310,560],"req":"muenzfund","rq":[0,0],"fx":"vis","fv":1,"per":"+1 Münze gleichzeitig sichtbar","total":"3 statt 1 sichtbar","x":-1.22,"y":-5.93},
  {"id":"mehr-coins","tree":"main","branch":"coins","type":"S","name":"Mehr Coins","emoji":"🌧️","max":1,"currency":"moneten","costs":[3120],"req":"muenzsicht","rq":[1],"fx":"spawn","fv":0.25,"per":"+25 % mehr Münzen in der Welt","total":"+25 %","x":-1.58,"y":-7.69},
  {"id":"magnet","tree":"main","branch":"coins","type":"S","name":"Magnet","emoji":"🧲","max":3,"currency":"moneten","costs":[120,220,400],"req":"coins","rq":[0,0,0],"fx":"radius","fv":0.15,"per":"+15 % Sammelradius","total":"+45 % Sammelradius","x":0,"y":-4.25},
  {"id":"gier","tree":"main","branch":"coins","type":"S","name":"Gier","emoji":"💰","max":1,"currency":"moneten","costs":[120],"req":"coins","rq":[0],"choice":"c","fx":"coin","fv":0.25,"per":"+25 % Moneten","total":"+25 % Moneten","x":0.86,"y":-4.16},
  {"id":"glueckspilz","tree":"main","branch":"coins","type":"S","name":"Glückspilz","emoji":"🍄","max":1,"currency":"moneten","costs":[120],"req":"coins","rq":[0],"choice":"c","fx":"gem","fv":0.03,"per":"+3 % Gem-Chance","total":"+3 % Gem-Chance","x":1.68,"y":-3.91},
  {"id":"taschen","tree":"main","branch":"taschen","type":"H","name":"Taschen","emoji":"🎒","max":1,"currency":"moneten","costs":[60],"req":"kern","rq":[0],"fx":"bag","fv":0.1,"per":"+10 % Taschenplatz","total":"+10 %","x":1.59,"y":-1.52},
  {"id":"platz","tree":"main","branch":"taschen","type":"S","name":"Platz","emoji":"📦","max":2,"currency":"moneten","costs":[150,270],"req":"taschen","rq":[0,0],"fx":"bag","fv":0.25,"per":"+25 % Taschenplatz","total":"+50 %","x":2.43,"y":-3.49},
  {"id":"unendliche-tasche","tree":"main","branch":"taschen","type":"S","name":"Unendliche Tasche","emoji":"♾️","max":1,"currency":"moneten","costs":[15360000],"req":"platz","rq":[6],"secret":{"rebirths":5,"need":[["platz",2]]},"fx":"bag","fv":9,"per":"unendlich viel Platz","total":"∞ Taschenplatz","x":3.46,"y":-4.97},
  {"id":"shop","tree":"main","branch":"taschen","type":"U","name":"Shop","emoji":"🛒","max":1,"currency":"moneten","costs":[150],"req":"taschen","rq":[0],"fx":null,"fv":0,"per":"öffnet die Shop-Skills","total":"–","x":3.36,"y":-2.6},
  {"id":"rabatt","tree":"main","branch":"taschen","type":"S","name":"Rabatt","emoji":"🏷️","max":2,"currency":"moneten","costs":[380,680],"req":"shop","rq":[0,0],"fx":"rabatt","fv":0.1,"per":"+10 % Chance auf 20 % Rabatt","total":"20 % Chance","x":4.38,"y":-4.17},
  {"id":"autosell","tree":"main","branch":"taschen","type":"S","name":"Autosell","emoji":"⏳","max":1,"currency":"moneten","costs":[940],"req":"rabatt","rq":[0],"fx":"autosell","fv":1,"per":"verkauft alle 30 s automatisch","total":"alle 30 s","x":5.69,"y":-5.41},
  {"id":"haendler","tree":"main","branch":"taschen","type":"S","name":"Händler","emoji":"⚖️","max":3,"currency":"moneten","costs":[380,680,1220],"req":"shop","rq":[0,0,0],"fx":"sell","fv":0.08,"per":"+8 % Verkaufspreis","total":"+24 % Verkaufspreis","x":5.13,"y":-3.2},
  {"id":"garten","tree":"main","branch":"garten","type":"H","name":"Garten","emoji":"🌱","max":1,"currency":"moneten","costs":[80],"req":"kern","rq":[0],"fx":"fru","fv":0.1,"per":"+10 % Früchte","total":"+10 %","x":2.17,"y":-0.33},
  {"id":"wachstum","tree":"main","branch":"garten","type":"U","name":"Wachstum","emoji":"🌿","max":1,"currency":"moneten","costs":[200],"req":"garten","rq":[0],"fx":"grow","fv":0.05,"per":"+5 % Wachstumstempo","total":"+5 %","x":3.99,"y":-1.48},
  {"id":"schnellwuchs","tree":"main","branch":"garten","type":"S","name":"Schnellwuchs","emoji":"⏩","max":3,"currency":"moneten","costs":[500,900,6480],"req":"wachstum","rq":[0,0,1],"fx":"grow","fv":0.1,"per":"+10 % Wachstumstempo","total":"+30 %","x":5.67,"y":-2.1},
  {"id":"garten-luck","tree":"main","branch":"garten","type":"S","name":"Garten-Luck","emoji":"🍀","max":2,"currency":"moneten","costs":[1250,2250],"req":"schnellwuchs","rq":[0,0],"fx":"rareplant","fv":0.05,"per":"+5 % seltene Pflanzen","total":"+10 %","x":7.36,"y":-2.73},
  {"id":"sonnenpfad","tree":"main","branch":"garten","type":"S","name":"Sonnenpfad","emoji":"🌞","max":1,"currency":"moneten","costs":[200],"req":"garten","rq":[0],"choice":"g","fx":"fru","fv":0.3,"per":"+30 % Früchte","total":"+30 % Früchte","x":4.2,"y":-0.64},
  {"id":"mondpfad","tree":"main","branch":"garten","type":"S","name":"Mondpfad","emoji":"🌙","max":1,"currency":"moneten","costs":[200],"req":"garten","rq":[0],"choice":"g","fx":"mut","fv":0.3,"per":"+30 % Mutagen","total":"+30 % Mutagen","x":4.24,"y":0.22},
  {"id":"mutationen","tree":"main","branch":"mut","type":"H","name":"Mutationen","emoji":"🧪","max":1,"currency":"moneten","costs":[1200],"req":"kern","rq":[1],"fx":"mutch","fv":0.05,"per":"+5 % Mutationschance","total":"+5 %","x":1.87,"y":1.16},
  {"id":"mut-luck","tree":"main","branch":"mut","type":"S","name":"Mut-Luck","emoji":"🍀","max":2,"currency":"moneten","costs":[3000,5400],"req":"mutationen","rq":[0,0],"fx":"mutch","fv":0.05,"per":"+5 % Mutationschance","total":"+10 %","x":4.11,"y":1.07},
  {"id":"mut-multi","tree":"main","branch":"mut","type":"S","name":"Mut-Multi","emoji":"✖️","max":2,"currency":"moneten","costs":[7500,13500],"req":"mut-luck","rq":[0,0],"fx":"mutmul","fv":0.25,"per":"+0,25× Mutations-Multiplikator","total":"+0,5×","x":5.86,"y":1.52},
  {"id":"stapeln","tree":"main","branch":"mut","type":"U","name":"Stapeln","emoji":"📚","max":1,"currency":"moneten","costs":[3000],"req":"mutationen","rq":[0],"fx":null,"fv":0,"per":"öffnet Stapel","total":"–","x":3.82,"y":1.87},
  {"id":"stapel","tree":"main","branch":"mut","type":"S","name":"Stapel","emoji":"🧬","max":4,"currency":"moneten","costs":[7500,54000,388800,2799360],"req":"stapeln","rq":[1,2,3,4],"fx":"stack","fv":1,"per":"eine Mutation mehr stapelbar","total":"x2 → x3 → x4 → ∞","x":5.43,"y":2.66},
  {"id":"wetterfuehler","tree":"main","branch":"mut","type":"S","name":"Wetterfühler","emoji":"🌦️","max":3,"currency":"moneten","costs":[3000,5400,9720],"req":"mutationen","rq":[0,0,0],"fx":"weather","fv":0.1,"per":"+10 % Wetter-Mutationen","total":"+30 %","x":3.36,"y":2.6},
  {"id":"pilzhain","tree":"main","branch":"mut","type":"P","name":"Portal Pilzhain","emoji":"🍄","max":1,"currency":"moneten","costs":[15000],"req":"mutationen","rq":[1],"portal":"pilz","fx":null,"fv":0,"per":"öffnet den 🍄 Pilzhain","total":"Portal","x":2.77,"y":3.22},
  {"id":"pets","tree":"main","branch":"pets","type":"H","name":"Pets","emoji":"🐾","max":1,"currency":"essenz","costs":[160],"req":"kern","rq":[1],"fx":"ess","fv":0.1,"per":"+10 % Essenz","total":"+10 %","x":0.44,"y":2.15},
  {"id":"ausruestung","tree":"main","branch":"pets","type":"U","name":"Ausrüstung","emoji":"🎽","max":1,"currency":"essenz","costs":[400],"req":"pets","rq":[0],"fx":"petstr","fv":0.05,"per":"+5 % Pet-Stärke","total":"+5 %","x":2.06,"y":3.72},
  {"id":"pet-slots","tree":"main","branch":"pets","type":"S","name":"Pet-Slots","emoji":"🐾","max":3,"currency":"essenz","costs":[1000,1800,12960],"req":"ausruestung","rq":[1,1,2],"fx":"slots","fv":1,"per":"+1 Pet-Slot","total":"6 statt 3","x":2.94,"y":5.29},
  {"id":"frucht-xp","tree":"main","branch":"pets","type":"S","name":"Frucht-XP","emoji":"🍎","max":2,"currency":"essenz","costs":[10000,18000],"req":"pet-slots","rq":[2,2],"fx":"petxp","fv":0.25,"per":"+25 % XP aus Früchten","total":"+50 %","x":3.81,"y":6.86},
  {"id":"eier","tree":"main","branch":"pets","type":"U","name":"Eier","emoji":"🥚","max":1,"currency":"essenz","costs":[400],"req":"pets","rq":[0],"fx":null,"fv":0,"per":"öffnet Egg-Luck","total":"–","x":1.27,"y":4.06},
  {"id":"egg-luck","tree":"main","branch":"pets","type":"S","name":"Egg-Luck","emoji":"🍀","max":2,"currency":"essenz","costs":[1000,1800],"req":"eier","rq":[0,0],"fx":"rarepet","fv":0.05,"per":"+5 % seltene Pets","total":"+10 %","x":1.81,"y":5.77},
  {"id":"doppel-egg","tree":"main","branch":"pets","type":"S","name":"Doppel-Egg","emoji":"👯","max":1,"currency":"essenz","costs":[2500],"req":"egg-luck","rq":[1],"fx":"eggs","fv":1,"per":"2 Eier gleichzeitig","total":"×2","x":2.35,"y":7.49},
  {"id":"rudel","tree":"main","branch":"pets","type":"S","name":"Rudel","emoji":"🐺","max":1,"currency":"essenz","costs":[400],"req":"pets","rq":[0],"choice":"p","fx":"ess","fv":0.3,"per":"+30 % Essenz","total":"+30 % Essenz","x":0.43,"y":4.23},
  {"id":"weisheit","tree":"main","branch":"pets","type":"S","name":"Weisheit","emoji":"🦉","max":1,"currency":"essenz","costs":[400],"req":"pets","rq":[0],"choice":"p","fx":"petxp","fv":0.2,"per":"+20 % Pet-XP","total":"+20 % Pet-XP","x":-0.43,"y":4.23},
  {"id":"edelsteine","tree":"main","branch":"edel","type":"H","name":"Edelsteine","emoji":"💎","max":1,"currency":"moneten","costs":[1600],"req":"kern","rq":[1],"fx":"gem","fv":0.03,"per":"+3 % Gem-Chance","total":"+3 %","x":-1.07,"y":1.92},
  {"id":"polieren","tree":"main","branch":"edel","type":"U","name":"Polieren","emoji":"✨","max":1,"currency":"moneten","costs":[4000],"req":"edelsteine","rq":[0],"fx":"polish","fv":0.05,"per":"+5 % Poliertempo","total":"+5 %","x":-1.27,"y":4.06},
  {"id":"poliertempo","tree":"main","branch":"edel","type":"S","name":"Poliertempo","emoji":"⚡","max":4,"currency":"moneten","costs":[10000,18000,129600,233280],"req":"polieren","rq":[1,1,2,2],"fx":"polish","fv":0.15,"per":"+15 % Poliertempo","total":"+60 %","x":-1.81,"y":5.77},
  {"id":"stein-luck","tree":"main","branch":"edel","type":"S","name":"Stein-Luck","emoji":"🍀","max":2,"currency":"moneten","costs":[25000,45000],"req":"poliertempo","rq":[0,0],"fx":"stone","fv":0.05,"per":"+5 % seltene Steine","total":"+10 %","x":-2.35,"y":7.49},
  {"id":"gramm","tree":"main","branch":"edel","type":"U","name":"Gramm","emoji":"⚖️","max":1,"currency":"moneten","costs":[4000],"req":"edelsteine","rq":[0],"fx":null,"fv":0,"per":"öffnet Gramm-Chance","total":"–","x":-2.06,"y":3.72},
  {"id":"gramm-chance","tree":"main","branch":"edel","type":"S","name":"Gramm-Chance","emoji":"📈","max":3,"currency":"moneten","costs":[10000,288000,518400],"req":"gramm","rq":[1,3,3],"fx":"gramm","fv":0.05,"per":"+5 % hohe Gramm-Zahlen","total":"+15 %","x":-2.94,"y":5.29},
  {"id":"drachenhort","tree":"main","branch":"edel","type":"P","name":"Portal Drachenhort","emoji":"🐉","max":1,"currency":"moneten","costs":[80000],"req":"edelsteine","rq":[2],"portal":"drache","fx":null,"fv":0,"per":"öffnet den 🐉 Drachenhort","total":"Portal","x":-2.77,"y":3.22},
  {"id":"welten","tree":"main","branch":"welten","type":"H","name":"Welten","emoji":"🌍","max":1,"currency":"moneten","costs":[2000],"req":"kern","rq":[1],"fx":"gem","fv":0.02,"per":"+2 % Gem-Chance","total":"+2 %","x":-2.06,"y":0.76},
  {"id":"springen","tree":"main","branch":"welten","type":"U","name":"Springen","emoji":"🦘","max":1,"currency":"moneten","costs":[5000],"req":"welten","rq":[0],"fx":null,"fv":0,"per":"öffnet Sprungkraft","total":"–","x":-3.36,"y":2.6},
  {"id":"sprungkraft","tree":"main","branch":"welten","type":"S","name":"Sprungkraft","emoji":"🪽","max":6,"currency":"moneten","costs":[12500,22500,40500,72900,524880,3779140],"req":"springen","rq":[1,1,1,1,2,3],"fx":"jump","fv":1,"per":"+1 Sprung in der Luft","total":"7er Jump","x":-4.78,"y":3.7},
  {"id":"reisen","tree":"main","branch":"welten","type":"U","name":"Reisen","emoji":"🧭","max":1,"currency":"moneten","costs":[5000],"req":"welten","rq":[0],"fx":null,"fv":0,"per":"öffnet die Reise-Skills","total":"–","x":-3.99,"y":1.48},
  {"id":"fast-travel","tree":"main","branch":"welten","type":"S","name":"Fast Travel","emoji":"📍","max":1,"currency":"moneten","costs":[12500],"req":"reisen","rq":[0],"fx":"travel","fv":1,"per":"Schnellreise zu besuchten Welten","total":"freigeschaltet","x":-5.43,"y":2.66},
  {"id":"tempo","tree":"main","branch":"welten","type":"S","name":"Tempo","emoji":"👟","max":3,"currency":"moneten","costs":[12500,22500,648000],"req":"reisen","rq":[1,1,3],"fx":"walk","fv":0.1,"per":"+10 % Laufgeschwindigkeit","total":"+30 %","x":-5.86,"y":1.52},
  {"id":"fliegende-inseln","tree":"main","branch":"welten","type":"S","name":"Fliegende Inseln","emoji":"🏝️","max":1,"currency":"moneten","costs":[5000000],"req":"tempo","rq":[3],"secret":{"need":[["tempo",3]]},"fx":"islands","fv":1,"per":"Fliegende Inseln erscheinen in der Welt","total":"freigeschaltet","x":-7.6,"y":1.97},
  {"id":"himmelstempel","tree":"main","branch":"welten","type":"P","name":"Portal Himmelstempel","emoji":"⛩️","max":1,"currency":"moneten","costs":[400000],"req":"welten","rq":[3],"portal":"himmel","fx":null,"fv":0,"per":"öffnet den ⛩️ Himmelstempel","total":"Portal","x":-4.24,"y":0.22},
  {"id":"wiedergeburt","tree":"main","branch":"rb","type":"H","name":"Wiedergeburt","emoji":"🔄","max":1,"currency":"tokens","costs":[1],"req":"kern","rq":[0],"fx":"rbmul","fv":0.05,"per":"+5 % Rebirth-Multiplikator","total":"+5 %","x":-1.87,"y":-1.16},
  {"id":"ur-kraft","tree":"main","branch":"rb","type":"U","name":"Ur-Kraft","emoji":"🔥","max":1,"currency":"tokens","costs":[2],"req":"wiedergeburt","rq":[0],"fx":"rbmul","fv":0.05,"per":"+5 % Rebirth-Multiplikator","total":"+5 %","x":-4.2,"y":-0.64},
  {"id":"urfeuer","tree":"main","branch":"rb","type":"S","name":"Urfeuer","emoji":"🔥","max":6,"currency":"tokens","costs":[3,3,4,5,7,9],"req":"ur-kraft","rq":[0,0,0,0,0,0],"fx":"rbmul","fv":0.06,"per":"+6 % Rebirth-Multiplikator","total":"+36 %","x":-5.98,"y":-0.92},
  {"id":"glut","tree":"main","branch":"rb","type":"S","name":"Glut","emoji":"🔥","max":1,"currency":"tokens","costs":[2],"req":"wiedergeburt","rq":[0],"choice":"r","fx":"tok","fv":1,"per":"+1 🔄 beim Rebirth","total":"+1 🔄","x":-3.99,"y":-1.48},
  {"id":"saat","tree":"main","branch":"rb","type":"S","name":"Saat","emoji":"🌱","max":1,"currency":"tokens","costs":[2],"req":"wiedergeburt","rq":[0],"choice":"r","fx":"start","fv":150,"per":"+150 🪙 beim Start","total":"+150 🪙","x":-3.61,"y":-2.25},
  {"id":"erbe","tree":"main","branch":"rb","type":"U","name":"Erbe","emoji":"🎁","max":1,"currency":"tokens","costs":[2],"req":"wiedergeburt","rq":[0],"fx":null,"fv":0,"per":"öffnet Startkapital","total":"–","x":-3.08,"y":-2.93},
  {"id":"startkapital","tree":"main","branch":"rb","type":"S","name":"Startkapital","emoji":"💵","max":3,"currency":"tokens","costs":[3,3,4],"req":"erbe","rq":[0,0,0],"fx":"start","fv":50,"per":"+50 🪙 beim Start","total":"+150 🪙","x":-4.38,"y":-4.17},
  {"id":"phoenix","tree":"main","branch":"rb","type":"S","name":"Phoenix","emoji":"🦅","max":1,"currency":"tokens","costs":[8],"req":"startkapital","rq":[4],"fx":"rbmul","fv":0.15,"per":"+15 % Rebirth-Multiplikator","total":"+15 %","x":-5.69,"y":-5.41},
  {"id":"ew-flamme","tree":"main","branch":"rb","type":"S","name":"Ew. Flamme","emoji":"♾️","max":1,"currency":"tokens","costs":[11],"req":"phoenix","rq":[5],"fx":"keepcoin","fv":0.1,"per":"10 % der Moneten bleiben beim Rebirth","total":"10 %","x":-6.99,"y":-6.65},
  {"id":"zeitschleife","tree":"main","branch":"rb","type":"S","name":"Zeitschleife","emoji":"⏳","max":1,"currency":"tokens","costs":[14],"req":"ew-flamme","rq":[6],"fx":"rbreq","fv":0.15,"per":"Rebirth braucht 15 % weniger Moneten","total":"−15 %","x":-8.3,"y":-7.89},
  {"id":"supernova","tree":"main","branch":"rb","type":"P","name":"Portal Supernova","emoji":"🌌","max":1,"currency":"tokens","costs":[5],"req":"wiedergeburt","rq":[3],"portal":"nova","fx":null,"fv":0,"per":"öffnet die 🌌 Supernova","total":"Portal","x":-2.43,"y":-3.49},
  {"id":"pilzring","tree":"pilz","branch":null,"type":"K","name":"Pilzring","emoji":"🍄","max":1,"currency":"sporen","costs":[10],"req":null,"rq":[0],"fx":"b_garten","fv":0.1,"per":"🌱 Garten-Zweig +10 % stärker","total":"+10 %","x":0,"y":0},
  {"id":"wurzelgeflecht","tree":"pilz","branch":"pilz-0","type":"H","name":"Wurzelgeflecht","emoji":"🌱","max":3,"currency":"sporen","costs":[25,45,81],"req":"pilzring","rq":[0,0,0],"fx":"b_garten","fv":0.05,"per":"🌱 Garten-Zweig +5 % stärker","total":"+15 %","x":0,"y":-1.75},
  {"id":"morgentau","tree":"pilz","branch":"pilz-0","type":"U","name":"Morgentau","emoji":"💧","max":3,"currency":"sporen","costs":[63,110,200],"req":"wurzelgeflecht","rq":[0,0,0],"fx":"fru","fv":0.04,"per":"+4 % Früchte","total":"+12 %","x":0.79,"y":-3.15},
  {"id":"bluetezeit","tree":"pilz","branch":"pilz-0","type":"S","name":"Blütezeit","emoji":"🌻","max":3,"currency":"sporen","costs":[160,280,510],"req":"morgentau","rq":[0,0,0],"fx":"disc_garten","fv":0.03,"per":"Garten-Skills 3 % billiger","total":"−9 %","x":2.23,"y":-4.19},
  {"id":"uralter-baum","tree":"pilz","branch":"pilz-0","type":"S","name":"Uralter Baum","emoji":"🌳","max":1,"currency":"sporen","costs":[390],"req":"bluetezeit","rq":[0],"choice":"pilz-wahl-0","fx":"fru","fv":0.2,"per":"+20 % Früchte","total":"+20 %","x":2.92,"y":-5.73},
  {"id":"nektar","tree":"pilz","branch":"pilz-0","type":"S","name":"Nektar","emoji":"🍯","max":1,"currency":"sporen","costs":[390],"req":"bluetezeit","rq":[0],"choice":"pilz-wahl-0","fx":"res","fv":0.08,"per":"+8 % Essenz, Früchte, Mutagen","total":"+8 %","x":5.39,"y":-3.5},
  {"id":"giftdruese","tree":"pilz","branch":"pilz-1","type":"H","name":"Giftdrüse","emoji":"🧪","max":3,"currency":"sporen","costs":[25,45,81],"req":"pilzring","rq":[0,0,0],"fx":"mut","fv":0.05,"per":"+5 % Mutagen","total":"+15 %","x":1.75,"y":0},
  {"id":"mutagen-quelle","tree":"pilz","branch":"pilz-1","type":"U","name":"Mutagen-Quelle","emoji":"🧬","max":3,"currency":"sporen","costs":[63,110,200],"req":"giftdruese","rq":[0,0,0],"fx":"b_mut","fv":0.05,"per":"🧪 Mutations-Zweig +5 % stärker","total":"+15 %","x":3.15,"y":0.79},
  {"id":"toxin","tree":"pilz","branch":"pilz-1","type":"S","name":"Toxin","emoji":"☠️","max":3,"currency":"sporen","costs":[160,280,510],"req":"mutagen-quelle","rq":[0,0,0],"fx":"disc_mut","fv":0.03,"per":"Mutations-Skills 3 % billiger","total":"−9 %","x":4.19,"y":2.23},
  {"id":"mutantenkoenig","tree":"pilz","branch":"pilz-1","type":"S","name":"Mutantenkönig","emoji":"🦠","max":1,"currency":"sporen","costs":[390],"req":"toxin","rq":[0],"fx":"mutch","fv":0.03,"per":"+3 % Mutationschance","total":"+3 %","x":4.64,"y":4.18},
  {"id":"sporenwolke","tree":"pilz","branch":"pilz-2","type":"H","name":"Sporenwolke","emoji":"🌫️","max":3,"currency":"sporen","costs":[25,45,81],"req":"pilzring","rq":[0,0,0],"fx":"crit","fv":0.01,"per":"+1 % doppelt sammeln","total":"+3 %","x":0,"y":1.75},
  {"id":"riesenpilz","tree":"pilz","branch":"pilz-2","type":"U","name":"Riesenpilz","emoji":"🍄","max":2,"currency":"sporen","costs":[63,110],"req":"sporenwolke","rq":[0,0],"fx":"mutval","fv":0.05,"per":"mutierte Münzen +5 % wert","total":"+10 %","x":-0.79,"y":3.15},
  {"id":"regenbogenpilz","tree":"pilz","branch":"pilz-2","type":"S","name":"Regenbogenpilz","emoji":"🌈","max":2,"currency":"sporen","costs":[160,280],"req":"riesenpilz","rq":[0,0],"fx":"crit","fv":0.015,"per":"+1,5 % doppelt sammeln","total":"+3 %","x":-2.23,"y":4.19},
  {"id":"myzelnetz","tree":"pilz","branch":"pilz-3","type":"H","name":"Myzelnetz","emoji":"🕸️","max":3,"currency":"sporen","costs":[25,45,81],"req":"pilzring","rq":[0,0,0],"fx":"spd","fv":0.03,"per":"Auto-Sammeln 3 % schneller","total":"+9 %","x":-1.75,"y":0},
  {"id":"humus","tree":"pilz","branch":"pilz-3","type":"U","name":"Humus","emoji":"🍂","max":2,"currency":"sporen","costs":[63,110],"req":"myzelnetz","rq":[0,0],"fx":"grow","fv":0.05,"per":"Pflanzen wachsen 5 % schneller","total":"+10 %","x":-3.15,"y":-0.79},
  {"id":"waldgeist","tree":"pilz","branch":"pilz-3","type":"S","name":"Waldgeist","emoji":"👻","max":2,"currency":"sporen","costs":[160,280],"req":"humus","rq":[0,0],"fx":"auto","fv":0.05,"per":"Auto-Sammeln +5 % stärker","total":"+10 %","x":-4.19,"y":-2.23},
  {"id":"zauberpilz-kreis","tree":"pilz","branch":"pilz-1","type":"S","name":"Zauberpilz-Kreis","emoji":"✨","max":1,"currency":"sporen","costs":[9770],"req":"mutantenkoenig","rq":[0],"secret":{"need":[["mutantenkoenig",1],["regenbogenpilz",1]]},"fx":"mutmul","fv":0.15,"fx2":"stack","fv2":1,"per":"+0,15× Mutations-Multiplikator, +1 Stapel","total":"+0,15×, +1 Stapel","x":4.05,"y":6.48},
  {"id":"drachenei","tree":"drache","branch":null,"type":"K","name":"Drachenei","emoji":"🥚","max":1,"currency":"schuppen","costs":[10],"req":null,"rq":[0],"fx":"b_pets","fv":0.1,"per":"🐾 Pets-Zweig +10 % stärker","total":"+10 %","x":0,"y":0},
  {"id":"drachenjunges","tree":"drache","branch":"drache-0","type":"H","name":"Drachenjunges","emoji":"🐲","max":3,"currency":"schuppen","costs":[25,45,81],"req":"drachenei","rq":[0,0,0],"fx":"b_pets","fv":0.05,"per":"🐾 Pets-Zweig +5 % stärker","total":"+15 %","x":0,"y":-1.75},
  {"id":"fuetterung","tree":"drache","branch":"drache-0","type":"U","name":"Fütterung","emoji":"🍖","max":3,"currency":"schuppen","costs":[63,110,200],"req":"drachenjunges","rq":[0,0,0],"fx":"ess","fv":0.04,"per":"+4 % Essenz","total":"+12 %","x":0.79,"y":-3.15},
  {"id":"brutstaette","tree":"drache","branch":"drache-0","type":"S","name":"Brutstätte","emoji":"🪺","max":3,"currency":"schuppen","costs":[160,280,510],"req":"fuetterung","rq":[0,0,0],"fx":"disc_pets","fv":0.03,"per":"Pets-Skills 3 % billiger","total":"−9 %","x":2.23,"y":-4.19},
  {"id":"drachenmutter","tree":"drache","branch":"drache-0","type":"S","name":"Drachenmutter","emoji":"🐉","max":1,"currency":"schuppen","costs":[390],"req":"brutstaette","rq":[0],"fx":"rarepet","fv":0.03,"per":"+3 % seltene Pets","total":"+3 %","x":4.18,"y":-4.64},
  {"id":"hort","tree":"drache","branch":"drache-1","type":"H","name":"Hort","emoji":"💰","max":3,"currency":"schuppen","costs":[25,45,81],"req":"drachenei","rq":[0,0,0],"fx":"gem","fv":0.01,"per":"+1 % Gem-Chance","total":"+3 %","x":1.75,"y":0},
  {"id":"juwelenbett","tree":"drache","branch":"drache-1","type":"U","name":"Juwelenbett","emoji":"💎","max":3,"currency":"schuppen","costs":[63,110,200],"req":"hort","rq":[0,0,0],"fx":"b_edel","fv":0.05,"per":"💎 Edelstein-Zweig +5 % stärker","total":"+15 %","x":3.15,"y":0.79},
  {"id":"drachenschmiede","tree":"drache","branch":"drache-1","type":"S","name":"Drachenschmiede","emoji":"⚒️","max":3,"currency":"schuppen","costs":[160,280,510],"req":"juwelenbett","rq":[0,0,0],"fx":"disc_edel","fv":0.03,"per":"Edelstein-Skills 3 % billiger","total":"−9 %","x":4.19,"y":2.23},
  {"id":"krone","tree":"drache","branch":"drache-1","type":"S","name":"Krone","emoji":"👑","max":1,"currency":"schuppen","costs":[390],"req":"drachenschmiede","rq":[0],"fx":"gemn","fv":1,"per":"+1 💎 pro Fund","total":"+1","x":4.64,"y":4.18},
  {"id":"feueratem","tree":"drache","branch":"drache-2","type":"H","name":"Feueratem","emoji":"🔥","max":3,"currency":"schuppen","costs":[25,45,81],"req":"drachenei","rq":[0,0,0],"fx":"coin","fv":0.04,"per":"+4 % Moneten","total":"+12 %","x":0,"y":1.75},
  {"id":"lava","tree":"drache","branch":"drache-2","type":"U","name":"Lava","emoji":"🌋","max":2,"currency":"schuppen","costs":[63,110],"req":"feueratem","rq":[0,0],"fx":"polish","fv":0.05,"per":"+5 % Poliertempo","total":"+10 %","x":-0.79,"y":3.15},
  {"id":"inferno","tree":"drache","branch":"drache-2","type":"S","name":"Inferno","emoji":"☄️","max":2,"currency":"schuppen","costs":[160,280],"req":"lava","rq":[0,0],"fx":"crit","fv":0.015,"per":"+1,5 % doppelt sammeln","total":"+3 %","x":-2.23,"y":4.19},
  {"id":"fluegelschlag","tree":"drache","branch":"drache-3","type":"H","name":"Flügelschlag","emoji":"🪽","max":3,"currency":"schuppen","costs":[25,45,81],"req":"drachenei","rq":[0,0,0],"fx":"spd","fv":0.03,"per":"Auto-Sammeln 3 % schneller","total":"+9 %","x":-1.75,"y":0},
  {"id":"sturmflug","tree":"drache","branch":"drache-3","type":"U","name":"Sturmflug","emoji":"🌪️","max":2,"currency":"schuppen","costs":[63,110],"req":"fluegelschlag","rq":[0,0],"fx":"walk","fv":0.05,"per":"+5 % Laufgeschwindigkeit","total":"+10 %","x":-3.15,"y":-0.79},
  {"id":"drachenkoenig","tree":"drache","branch":"drache-3","type":"S","name":"Drachenkönig","emoji":"🐲","max":1,"currency":"schuppen","costs":[160],"req":"sturmflug","rq":[0],"choice":"drache-wahl-3","fx":"all","fv":0.05,"per":"+5 % auf alles","total":"+5 %","x":-4.8,"y":-1.11},
  {"id":"drachenpanzer","tree":"drache","branch":"drache-3","type":"S","name":"Drachenpanzer","emoji":"🛡️","max":1,"currency":"schuppen","costs":[160],"req":"sturmflug","rq":[0],"choice":"drache-wahl-3","fx":"b_coins","fv":0.15,"per":"🪙 Coins-Zweig +15 % stärker","total":"+15 %","x":-3.6,"y":-3.36},
  {"id":"drachenblut","tree":"drache","branch":"drache-0","type":"S","name":"Drachenblut","emoji":"🩸","max":1,"currency":"schuppen","costs":[9770],"req":"drachenmutter","rq":[0],"secret":{"need":[["drachenmutter",1],["krone",1]]},"fx":"slots","fv":1,"fx2":"ess","fv2":0.1,"per":"+1 Pet-Slot und +10 % Essenz","total":"7 Slots, +10 % Essenz","x":6.48,"y":-4.05},
  {"id":"tempeltor","tree":"himmel","branch":null,"type":"K","name":"Tempeltor","emoji":"⛩️","max":1,"currency":"federn","costs":[10],"req":null,"rq":[0],"fx":"b_welten","fv":0.1,"per":"🌍 Welten-Zweig +10 % stärker","total":"+10 %","x":0,"y":0},
  {"id":"pilgerpfad","tree":"himmel","branch":"himmel-0","type":"H","name":"Pilgerpfad","emoji":"🧭","max":3,"currency":"federn","costs":[25,45,81],"req":"tempeltor","rq":[0,0,0],"fx":"b_welten","fv":0.05,"per":"🌍 Welten-Zweig +5 % stärker","total":"+15 %","x":0,"y":-1.75},
  {"id":"himmelsinsel","tree":"himmel","branch":"himmel-0","type":"U","name":"Himmelsinsel","emoji":"🏝️","max":2,"currency":"federn","costs":[63,110],"req":"pilgerpfad","rq":[0,0],"fx":"gem","fv":0.01,"per":"+1 % Gem-Chance","total":"+2 %","x":0.79,"y":-3.15},
  {"id":"sternenkarte","tree":"himmel","branch":"himmel-0","type":"S","name":"Sternenkarte","emoji":"🗺️","max":3,"currency":"federn","costs":[160,280,510],"req":"himmelsinsel","rq":[0,0,0],"fx":"disc_welten","fv":0.03,"per":"Welten-Skills 3 % billiger","total":"−9 %","x":2.23,"y":-4.19},
  {"id":"wolkensprung","tree":"himmel","branch":"himmel-0","type":"S","name":"Wolkensprung","emoji":"☁️","max":2,"currency":"federn","costs":[390,700],"req":"sternenkarte","rq":[0,0],"fx":"height","fv":0.05,"per":"+5 % Sprunghöhe","total":"+10 %","x":4.18,"y":-4.64},
  {"id":"andacht","tree":"himmel","branch":"himmel-1","type":"H","name":"Andacht","emoji":"🙏","max":3,"currency":"federn","costs":[25,45,81],"req":"tempeltor","rq":[0,0,0],"fx":"rbreq","fv":0.02,"per":"Rebirth braucht 2 % weniger Moneten","total":"−6 %","x":1.75,"y":0},
  {"id":"tempelglocke","tree":"himmel","branch":"himmel-1","type":"U","name":"Tempelglocke","emoji":"🔔","max":2,"currency":"federn","costs":[63,110],"req":"andacht","rq":[0,0],"fx":"tok","fv":1,"per":"+1 🔄 pro Rebirth","total":"+2 🔄","x":3.15,"y":0.79},
  {"id":"erleuchtung","tree":"himmel","branch":"himmel-1","type":"S","name":"Erleuchtung","emoji":"🪷","max":2,"currency":"federn","costs":[160,280],"req":"tempelglocke","rq":[0,0],"fx":"rbmul","fv":0.03,"per":"+3 % Rebirth-Multiplikator","total":"+6 %","x":4.19,"y":2.23},
  {"id":"ewiges-licht","tree":"himmel","branch":"himmel-1","type":"S","name":"Ewiges Licht","emoji":"🕯️","max":1,"currency":"federn","costs":[390],"req":"erleuchtung","rq":[0],"fx":"b_rb","fv":0.1,"per":"🔄 Rebirth-Zweig +10 % stärker","total":"+10 %","x":4.64,"y":4.18},
  {"id":"opfermuenze","tree":"himmel","branch":"himmel-2","type":"H","name":"Opfermünze","emoji":"🪙","max":3,"currency":"federn","costs":[25,45,81],"req":"tempeltor","rq":[0,0,0],"fx":"b_coins","fv":0.05,"per":"🪙 Coins-Zweig +5 % stärker","total":"+15 %","x":0,"y":1.75},
  {"id":"pilgertasche","tree":"himmel","branch":"himmel-2","type":"U","name":"Pilgertasche","emoji":"🎒","max":2,"currency":"federn","costs":[63,110],"req":"opfermuenze","rq":[0,0],"fx":"b_taschen","fv":0.05,"per":"🎒 Taschen-Zweig +5 % stärker","total":"+10 %","x":-0.79,"y":3.15},
  {"id":"tempelmarkt","tree":"himmel","branch":"himmel-2","type":"S","name":"Tempelmarkt","emoji":"🏷️","max":3,"currency":"federn","costs":[160,280,510],"req":"pilgertasche","rq":[0,0,0],"fx":"disc_coins","fv":0.03,"per":"Coins-Skills 3 % billiger","total":"−9 %","x":-2.23,"y":4.19},
  {"id":"bluetenregen","tree":"himmel","branch":"himmel-3","type":"H","name":"Blütenregen","emoji":"🌸","max":2,"currency":"federn","costs":[25,45],"req":"tempeltor","rq":[0,0],"fx":"res","fv":0.04,"per":"+4 % Früchte, Essenz, Mutagen","total":"+8 %","x":-1.75,"y":0},
  {"id":"sanduhr","tree":"himmel","branch":"himmel-3","type":"U","name":"Sanduhr","emoji":"⏳","max":2,"currency":"federn","costs":[63,110],"req":"bluetenregen","rq":[0,0],"fx":"spd","fv":0.04,"per":"Auto-Sammeln 4 % schneller","total":"+8 %","x":-3.15,"y":-0.79},
  {"id":"zeitfluss","tree":"himmel","branch":"himmel-3","type":"S","name":"Zeitfluss","emoji":"🌀","max":1,"currency":"federn","costs":[160],"req":"sanduhr","rq":[0],"choice":"himmel-wahl-3","fx":"auto","fv":0.08,"per":"Auto-Sammeln +8 % stärker","total":"+8 %","x":-4.8,"y":-1.11},
  {"id":"donnerschlag","tree":"himmel","branch":"himmel-3","type":"S","name":"Donnerschlag","emoji":"⚡","max":1,"currency":"federn","costs":[160],"req":"sanduhr","rq":[0],"choice":"himmel-wahl-3","fx":"crit","fv":0.03,"per":"+3 % doppelt sammeln","total":"+3 %","x":-3.6,"y":-3.36},
  {"id":"himmelsleiter","tree":"himmel","branch":"himmel-1","type":"S","name":"Himmelsleiter","emoji":"🪜","max":1,"currency":"federn","costs":[9770],"req":"ewiges-licht","rq":[0],"secret":{"need":[["ewiges-licht",1],["fliegende-inseln",1]]},"fx":"tok","fv":1,"fx2":"featherx","fv2":1,"per":"+1 🔄 pro Rebirth, doppelte Federn auf den Fliegenden Inseln","total":"+1 🔄, ×2 🪶","x":4.05,"y":6.48},
  {"id":"nova-herz","tree":"nova","branch":null,"type":"K","name":"Nova-Herz","emoji":"🌟","max":1,"currency":"sternenstaub","costs":[2],"req":null,"rq":[0],"fx":"all","fv":0.1,"per":"+10 % auf alles","total":"+10 %","x":0,"y":0},
  {"id":"kometen","tree":"nova","branch":"nova-0","type":"H","name":"Kometen","emoji":"☄️","max":1,"currency":"sternenstaub","costs":[4],"req":"nova-herz","rq":[0],"fx":"auto","fv":0.05,"per":"Auto-Sammeln +5 % stärker","total":"+5 %","x":0,"y":-1.75},
  {"id":"schweif","tree":"nova","branch":"nova-0","type":"S","name":"Schweif","emoji":"💨","max":2,"currency":"sternenstaub","costs":[8,14],"req":"kometen","rq":[0,0],"fx":"spd","fv":0.05,"per":"Auto-Sammeln 5 % schneller","total":"+10 %","x":0.59,"y":-3.01},
  {"id":"einschlag","tree":"nova","branch":"nova-0","type":"U","name":"Einschlag","emoji":"💥","max":1,"currency":"sternenstaub","costs":[16],"req":"schweif","rq":[0],"fx":"auto","fv":0.1,"per":"Auto-Sammeln +10 % stärker","total":"+10 %","x":1.64,"y":-4.07},
  {"id":"kometensturm","tree":"nova","branch":"nova-0","type":"S","name":"Kometensturm","emoji":"🌪️","max":1,"currency":"sternenstaub","costs":[32],"req":"einschlag","rq":[0],"fx":"auto","fv":0.15,"per":"Auto-Sammeln +15 % stärker","total":"+15 %","x":3.11,"y":-4.79},
  {"id":"halleys-rueckkehr","tree":"nova","branch":"nova-0","type":"S","name":"Halleys Rückkehr","emoji":"🌠","max":1,"currency":"sternenstaub","costs":[64],"req":"kometensturm","rq":[0],"fx":"spd","fv":0.1,"per":"Auto-Sammeln 10 % schneller","total":"+10 %","x":4.88,"y":-5.06},
  {"id":"gravitation","tree":"nova","branch":"nova-1","type":"H","name":"Gravitation","emoji":"🪐","max":1,"currency":"sternenstaub","costs":[4],"req":"nova-herz","rq":[0],"fx":"coin","fv":0.1,"per":"+10 % Moneten","total":"+10 %","x":1.52,"y":-0.87},
  {"id":"anziehung","tree":"nova","branch":"nova-1","type":"S","name":"Anziehung","emoji":"🧲","max":2,"currency":"sternenstaub","costs":[8,14],"req":"gravitation","rq":[0,0],"fx":"coin","fv":0.05,"per":"+5 % Moneten","total":"+10 %","x":2.9,"y":-1},
  {"id":"orbit","tree":"nova","branch":"nova-1","type":"U","name":"Orbit","emoji":"🌀","max":1,"currency":"sternenstaub","costs":[16],"req":"anziehung","rq":[0],"fx":"all","fv":0.03,"per":"+3 % auf alles","total":"+3 %","x":4.35,"y":-0.61},
  {"id":"gasriese","tree":"nova","branch":"nova-1","type":"S","name":"Gasriese","emoji":"🟠","max":1,"currency":"sternenstaub","costs":[32],"req":"orbit","rq":[0],"fx":"coin","fv":0.25,"per":"+25 % Moneten","total":"+25 %","x":5.7,"y":0.3},
  {"id":"neutronenkern","tree":"nova","branch":"nova-1","type":"S","name":"Neutronenkern","emoji":"🌑","max":1,"currency":"sternenstaub","costs":[64],"req":"gasriese","rq":[0],"fx":"b_coins","fv":0.2,"per":"🪙 Coins-Zweig +20 % stärker","total":"+20 %","x":6.82,"y":1.7},
  {"id":"schwarzes-loch","tree":"nova","branch":"nova-2","type":"H","name":"Schwarzes Loch","emoji":"⚫","max":2,"currency":"sternenstaub","costs":[4,7],"req":"nova-herz","rq":[0,0],"fx":"rbreq","fv":0.03,"per":"Rebirth braucht 3 % weniger Moneten","total":"−6 %","x":1.52,"y":0.87},
  {"id":"spaghettisierung","tree":"nova","branch":"nova-2","type":"S","name":"Spaghettisierung","emoji":"🍝","max":1,"currency":"sternenstaub","costs":[8],"req":"schwarzes-loch","rq":[0],"fx":"tok","fv":1,"per":"+1 🔄 pro Rebirth","total":"+1","x":2.32,"y":2.01},
  {"id":"wurmloch","tree":"nova","branch":"nova-2","type":"U","name":"Wurmloch","emoji":"🌀","max":1,"currency":"sternenstaub","costs":[16],"req":"spaghettisierung","rq":[0],"fx":"tok","fv":2,"per":"+2 🔄 pro Rebirth","total":"+2","x":2.7,"y":3.46},
  {"id":"ewigkeit","tree":"nova","branch":"nova-2","type":"S","name":"Ewigkeit","emoji":"♾️","max":1,"currency":"sternenstaub","costs":[32],"req":"wurmloch","rq":[0],"fx":"keeprb","fv":1,"per":"1 Rebirth bleibt bei der Supernova","total":"1","x":2.59,"y":5.09},
  {"id":"singularitaet","tree":"nova","branch":"nova-2","type":"S","name":"Singularität","emoji":"🕳️","max":2,"currency":"sternenstaub","costs":[64,115],"req":"ewigkeit","rq":[0,0],"fx":"disc_all","fv":0.05,"per":"alle Haupttree-Skills 5 % billiger","total":"−10 %","x":1.94,"y":6.76},
  {"id":"nebel","tree":"nova","branch":"nova-3","type":"H","name":"Nebel","emoji":"🌫️","max":1,"currency":"sternenstaub","costs":[4],"req":"nova-herz","rq":[0],"fx":"res","fv":0.1,"per":"+10 % Früchte, Essenz, Mutagen","total":"+10 %","x":0,"y":1.75},
  {"id":"protostern","tree":"nova","branch":"nova-3","type":"S","name":"Protostern","emoji":"🌟","max":2,"currency":"sternenstaub","costs":[8,14],"req":"nebel","rq":[0,0],"fx":"res","fv":0.05,"per":"+5 % Früchte, Essenz, Mutagen","total":"+10 %","x":-0.59,"y":3.01},
  {"id":"sternenstaub","tree":"nova","branch":"nova-3","type":"U","name":"Sternenstaub","emoji":"✨","max":1,"currency":"sternenstaub","costs":[16],"req":"protostern","rq":[0],"fx":"dust","fv":0.1,"per":"+10 % ✴️ pro Supernova","total":"+10 %","x":-1.64,"y":4.07},
  {"id":"magnetar","tree":"nova","branch":"nova-3","type":"S","name":"Magnetar","emoji":"🧲","max":1,"currency":"sternenstaub","costs":[32],"req":"sternenstaub","rq":[0],"fx":"all","fv":0.05,"per":"+5 % auf alles","total":"+5 %","x":-3.11,"y":4.79},
  {"id":"sternwiege","tree":"nova","branch":"nova-3","type":"S","name":"Sternwiege","emoji":"🌌","max":1,"currency":"sternenstaub","costs":[64],"req":"magnetar","rq":[0],"fx":"b_garten","fv":0.2,"per":"🌱 Garten-Zweig +20 % stärker","total":"+20 %","x":-4.88,"y":5.06},
  {"id":"kristallsterne","tree":"nova","branch":"nova-4","type":"H","name":"Kristallsterne","emoji":"💠","max":1,"currency":"sternenstaub","costs":[4],"req":"nova-herz","rq":[0],"fx":"gem","fv":0.01,"per":"+1 % Gem-Chance","total":"+1 %","x":-1.52,"y":0.87},
  {"id":"prisma","tree":"nova","branch":"nova-4","type":"S","name":"Prisma","emoji":"🔺","max":2,"currency":"sternenstaub","costs":[8,14],"req":"kristallsterne","rq":[0,0],"fx":"gem","fv":0.01,"per":"+1 % Gem-Chance","total":"+2 %","x":-2.9,"y":1},
  {"id":"diamantplanet","tree":"nova","branch":"nova-4","type":"U","name":"Diamantplanet","emoji":"💎","max":1,"currency":"sternenstaub","costs":[16],"req":"prisma","rq":[0],"fx":"gemn","fv":1,"per":"+1 💎 pro Fund","total":"+1","x":-4.35,"y":0.61},
  {"id":"neutronenstern","tree":"nova","branch":"nova-4","type":"S","name":"Neutronenstern","emoji":"⚪","max":1,"currency":"sternenstaub","costs":[32],"req":"diamantplanet","rq":[0],"fx":"gemn","fv":1,"per":"+1 💎 pro Fund","total":"+1","x":-5.7,"y":-0.3},
  {"id":"kristallgitter","tree":"nova","branch":"nova-4","type":"S","name":"Kristallgitter","emoji":"💠","max":1,"currency":"sternenstaub","costs":[64],"req":"neutronenstern","rq":[0],"fx":"b_edel","fv":0.2,"per":"💎 Edelstein-Zweig +20 % stärker","total":"+20 %","x":-6.82,"y":-1.7},
  {"id":"sternbilder","tree":"nova","branch":"nova-5","type":"H","name":"Sternbilder","emoji":"🔭","max":1,"currency":"sternenstaub","costs":[4],"req":"nova-herz","rq":[0],"fx":"start","fv":1000,"per":"Start nach jedem Rebirth mit 1.000 🪙","total":"1.000 🪙","x":-1.52,"y":-0.88},
  {"id":"grosser-wagen","tree":"nova","branch":"nova-5","type":"S","name":"Großer Wagen","emoji":"🐻","max":2,"currency":"sternenstaub","costs":[8,14],"req":"sternbilder","rq":[0,0],"fx":"all","fv":0.03,"per":"+3 % auf alles","total":"+6 %","x":-2.32,"y":-2.01},
  {"id":"navigator","tree":"nova","branch":"nova-5","type":"U","name":"Navigator","emoji":"🧭","max":1,"currency":"sternenstaub","costs":[16],"req":"grosser-wagen","rq":[0],"fx":"buy","fv":1,"per":"kauft automatisch den günstigsten Haupttree-Skill","total":"Auto-Kauf","x":-2.7,"y":-3.46},
  {"id":"polarstern","tree":"nova","branch":"nova-5","type":"S","name":"Polarstern","emoji":"⭐","max":1,"currency":"sternenstaub","costs":[32],"req":"navigator","rq":[0],"fx":"all","fv":0.05,"per":"+5 % auf alles","total":"+5 %","x":-2.59,"y":-5.09},
  {"id":"sternenregen","tree":"nova","branch":"nova-5","type":"S","name":"Sternenregen","emoji":"🌠","max":1,"currency":"sternenstaub","costs":[64],"req":"polarstern","rq":[0],"fx":"b_all","fv":0.1,"per":"alle Haupttree-Zweige +10 % stärker","total":"+10 %","x":-1.94,"y":-6.76},
  {"id":"urknall","tree":"nova","branch":null,"type":"S","name":"Urknall","emoji":"💥","max":1,"currency":"sternenstaub","costs":[1280],"req":"nova-herz","rq":[0],"secret":{"need":[["halleys-rueckkehr",1],["neutronenkern",1],["singularitaet",1],["sternwiege",1],["kristallgitter",1],["sternenregen",1]]},"fx":"b_sub","fv":0.1,"fx2":"dust","fv2":0.25,"per":"alle Zwischen-Bäume +10 % stärker, +25 % ✴️","total":"+10 %, +25 % ✴️","x":1.7,"y":2.94},
];

export const skillById = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
export const branchById = Object.fromEntries(BRANCHES.map((b) => [b.id, b]));
export const treeById = Object.fromEntries(TREES.map((t) => [t.id, t]));
export const skillsOf = (tree) => SKILLS.filter((s) => s.tree === tree);
// Spielstand-Startwert: der Kern ist gelernt
export const START_LEVELS = { kern: 1 };

// Stufen als Text am Spieler ("kern:1,magnet:2") und zurück
export function parseLevels(text) {
  const levels = {};
  for (const part of String(text || '').split(',')) {
    const [id, n] = part.split(':');
    const s = skillById[id];
    if (s) levels[id] = Math.max(0, Math.min(s.max, Math.floor(Number(n) || 0)));
  }
  if (!levels.kern) levels.kern = 1;
  return levels;
}
export const formatLevels = (levels) => SKILLS.filter((s) => levels[s.id] > 0).map((s) => `${s.id}:${levels[s.id]}`).join(',');

export const skillLevel = (levels, id) => (levels && levels[id]) | 0;
export const treeOpen = (levels, tree) => tree === 'main' || skillLevel(levels, treeById[tree].portal) > 0;
// Secret Skills tauchen erst auf, wenn ihre Bedingung erfüllt ist (danach bleiben sie sichtbar, solange gelernt)
export function secretShown(levels, rebirths, s) {
  if (!s.secret || skillLevel(levels, s.id) > 0) return true;
  if ((rebirths | 0) < (s.secret.rebirths || 0)) return false;
  return s.secret.need.every(([id, n]) => skillLevel(levels, id) >= n);
}
const partners = (s) => (s.choice ? SKILLS.filter((o) => o !== s && o.choice === s.choice) : []);
export const choiceTaken = (levels, s) => partners(s).find((o) => skillLevel(levels, o.id) > 0) || null;
export const nextRebirths = (levels, s) => s.rq[Math.min(skillLevel(levels, s.id), s.max - 1)] || 0;

// ── Wirkung ──────────────────────────────────────────────────────────────────
// effect(levels, 'coin') = Summe aller gelernten Stufen mit diesem Schlüssel, inklusive Zweig-Verstärkern.
const cache = new Map();
function effects(levels) {
  const key = formatLevels(levels);
  let e = cache.get(key);
  if (!e) {
    e = {};
    if (cache.size > 30) cache.clear();
    cache.set(key, e);
  }
  return e;
}
function boostOf(levels, s, memo) {
  if (s.tree === 'main') return 1 + sum(levels, 'b_' + s.branch, memo) + sum(levels, 'b_all', memo);
  if (s.tree === 'nova') return 1;
  return 1 + sum(levels, 'b_sub', memo);
}
function sum(levels, key, memo) {
  if (key in memo) return memo[key];
  memo[key] = 0;
  let total = 0;
  for (const s of SKILLS) {
    const n = skillLevel(levels, s.id);
    if (!n || (s.fx !== key && s.fx2 !== key)) continue;
    const b = boostOf(levels, s, memo);
    if (s.fx === key) total += n * s.fv * b;
    if (s.fx2 === key) total += n * s.fv2 * b;
  }
  return (memo[key] = total);
}
export const effect = (levels, key) => sum(levels, key, effects(levels));
// Höchster Bonus auf die Mutationschance (in Prozentpunkten, wie in findCoin), wenn alle Skills für
// Mutationschance und Wetter-Mutationen voll gelernt sind (ohne Verstärker aus anderen Zweigen).
// Die Wetter-Seite zeigt damit, wie hoch die Chance pro Münze werden kann.
export const MUTATION_FX = ['mutch', 'weather'];
export function mutationSkillBonus() {
  const levels = Object.fromEntries(SKILLS.filter((s) => MUTATION_FX.includes(s.fx) || MUTATION_FX.includes(s.fx2)).map((s) => [s.id, s.max]));
  return MUTATION_FX.reduce((a, k) => a + effect(levels, k), 0) * 100;
}
// Verstärkung eines Skills durch andere Bäume (1 = keine)
export const skillBoost = (levels, s) => (s.fx ? boostOf(levels, s, effects(levels)) : 1);

// Preis der nächsten Stufe (stage = jetzige Stufe, 0 = erste) mit Rabatten aus anderen Bäumen
export function skillCost(levels, id, stage = skillLevel(levels, id)) {
  const s = skillById[id];
  const base = s.costs[Math.min(stage, s.max - 1)];
  const disc = s.tree === 'main' && s.currency !== 'tokens' ? Math.min(0.6, effect(levels, 'disc_' + s.branch) + effect(levels, 'disc_all')) : 0;
  return Math.max(1, Math.round(base * (1 - disc)));
}

// Zustand für die Anzeige: own (gelernt), secret (unsichtbar), locked (Baum zu oder Vorgänger fehlt),
// taken (andere Wahl getroffen), rebirth (braucht mehr Wiedergeburten), open (lernbar)
export function skillState(levels, rebirths, id) {
  const s = skillById[id];
  if (skillLevel(levels, id) > 0) return 'own';
  if (!secretShown(levels, rebirths, s)) return 'secret';
  if (!treeOpen(levels, s.tree) || (s.req && skillLevel(levels, s.req) < 1)) return 'locked';
  if (choiceTaken(levels, s)) return 'taken';
  if ((rebirths | 0) < nextRebirths(levels, s)) return 'rebirth';
  return 'open';
}

// Kann die nächste Stufe gelernt werden? Gibt einen Grund zurück, wenn nicht. wallet(currencyId) = Kontostand
export function canLearn(levels, rebirths, wallet, id) {
  const s = skillById[id];
  if (!s) return 'Diesen Skill gibt es nicht';
  if (skillLevel(levels, id) >= s.max) return 'Höchste Stufe erreicht';
  if (!secretShown(levels, rebirths, s)) return 'Dieser Skill ist noch geheim';
  if (!treeOpen(levels, s.tree)) return `Erst das Portal zum ${treeById[s.tree].name} öffnen`;
  if (s.req && skillLevel(levels, s.req) < 1) return `Erst „${skillById[s.req].name}“ lernen`;
  const other = choiceTaken(levels, s);
  if (other) return `Du hast schon „${other.name}“ gewählt`;
  const rq = nextRebirths(levels, s);
  if ((rebirths | 0) < rq) return `Braucht ${rq} Wiedergeburt${rq > 1 ? 'en' : ''}`;
  if (wallet(s.currency) < skillCost(levels, id)) return `Zu wenig ${CURRENCIES[s.currency].name}`;
  return null;
}

// Nach einer Wiedergeburt bleiben der Rebirth-Zweig (ohne Wahl-Knoten), die Portale und alle
// anderen Bäume; nach einer Supernova nur der Supernova-Baum, der Kern und das Supernova-Portal.
export function afterRebirth(levels) {
  const keep = {};
  for (const s of SKILLS) {
    const n = skillLevel(levels, s.id);
    if (!n) continue;
    if (s.tree !== 'main' || s.id === 'kern' || s.portal || (s.branch === 'rb' && !s.choice)) keep[s.id] = n;
  }
  return keep;
}
export function afterSupernova(levels) {
  const keep = { kern: 1, supernova: skillLevel(levels, 'supernova') };
  if (!keep.supernova) delete keep.supernova;
  for (const s of SKILLS) if (s.tree === 'nova' && skillLevel(levels, s.id)) keep[s.id] = levels[s.id];
  return keep;
}
// Gemeinsame Regeln für Belohnungen (Web-Spiel und Roblox nutzen dieselben Zahlen)
export const REWARDS = {
  rebirthTokens: (rebirths, levels) => 2 + rebirths + Math.round(effect(levels, 'tok')), // rebirths = Stand vor der Wiedergeburt
  supernovaDust: (rebirths, levels) => Math.round(rebirths * 10 * (1 + effect(levels, 'dust'))),
  // Haustier schlüpft: Essenz und Schuppen je Seltenheit (Index 0 = Common)
  hatchEssence: (rarityIndex, levels) => Math.round(10 * (rarityIndex + 1) ** 2 * (1 + effect(levels, 'ess') + effect(levels, 'res'))),
  hatchScales: (rarityIndex) => Math.min(5, 1 + Math.floor(rarityIndex / 2)),
  // mutierte Münze verkauft: 1 Spore je Mutation (höchstens 5)
  sporesPerCoin: (mutations, levels) => Math.min(5, mutations) * (1 + effect(levels, 'mut') + effect(levels, 'res')),
  featherChance: 0.02, // je Fund
  feathersPerFind: (levels) => (skillLevel(levels, 'fliegende-inseln') ? 2 : 1) * (1 + effect(levels, 'featherx')),
};

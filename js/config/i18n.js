// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Language: the German text is the key, {0} {1} are placeholders
   ====================================================================== */
const GAME_NAME = 'Plink Arena';
const LANGS = { de: 'Deutsch', en: 'English' };
// Pages of the same address share one storage, so all keys of the game begin with this
const STORE_PREFIX = 'plink_';
/* Values from before there was the prefix are copied once. The old ones stay, they may belong to another page
   Stored                                      What follows
   nothing                                     only the mark that it is done
   keys of the game without the prefix         copied, unless there is a newer value
   keys of other pages                         untouched
   storage blocked                             nothing */
const OLD_KEYS = /^(?:lang|settings|sight|smoothing|led|led_power|comic_words|(?:best|count|setup|ton)_.+)$/;
function adoptOldKeys() {
  try {
    if (localStorage.getItem(STORE_PREFIX + 'adopted') !== null) return;
    for (const key of Object.keys(localStorage))
      if (OLD_KEYS.test(key) && localStorage.getItem(STORE_PREFIX + key) === null)
        localStorage.setItem(STORE_PREFIX + key, localStorage.getItem(key));
    localStorage.setItem(STORE_PREFIX + 'adopted', '1');
  } catch {
    /* storage blocked: there is nothing to copy */
  }
}
adoptOldKeys();
function store(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(STORE_PREFIX + key);
    localStorage.setItem(STORE_PREFIX + key, value);
  } catch {
    /* storage blocked: the default applies */
  }
  return null;
}
const LANG = Object.hasOwn(LANGS, store('lang')) ? store('lang') : (navigator.language || '').startsWith('de') ? 'de' : 'en';
const EN = {
  'Sprache': 'Language',
  'Einstellungen': 'Settings',
  'Pause': 'Pause',
  'Spiel pausiert': 'Game paused',
  'Umfang': 'Length',
  'Ziel': 'Target',
  'Figur': 'Figure',
  'Gemischt': 'Mixed',
  'Kamera einrichten': 'Set up camera',
  'Starten': 'Start',
  'unbegrenzt': 'unlimited',
  'Klassisch': 'Classic',
  'Zielfernrohr': 'Scope',
  'Futuristisch': 'Futuristic',
  'Kreuz': 'Cross',
  'Vorschau des Fadenkreuzes': 'Crosshair preview',
  'Fadenkreuz wechseln': 'Next crosshair',
  'Beleuchtung': 'Illumination',
  'Aus': 'Off',
  'Leuchtstärke': 'Brightness',
  'Leuchtstärke {0} %': 'Brightness {0}%',
  '{0} %': '{0}%',
  'Leuchtstärke − / +': 'Brightness − / +',
  'L': 'L',
  '1 / 2': '1 / 2',
  'Rot': 'Red',
  'Grün': 'Green',
  'Bernstein': 'Amber',
  'V': 'V',
  'Fadenkreuz': 'Crosshair',
  'Leuchtpunkt': 'Red dot',
  'Kreis mit Punkt': 'Circle with dot',
  'Zielstachel': 'Post',
  'Ringkorn': 'Ring front sight',
  'Mil-Dot': 'Mil-dot',
  'Mit der Maus ausprobieren': 'Try it with the mouse',
  'Maus': 'Mouse',
  'Probemodus: Die Maus zielt, Bestwerte zählen nicht': 'Trial: the mouse aims, best results do not count',
  'Ziele mit der Maus und löse mit der linken Maustaste aus': 'Aim with the mouse and fire with the left mouse button',
  'Esc hält das Spiel an': 'Esc pauses the game',
  'Das war der Probemodus. Mit einer Webcam in der Hand zielst du selbst auf den Bildschirm: Wähle dafür im Hauptmenü „Spielen“.':
    'That was the trial. With a webcam in your hand you aim at the screen yourself: choose “Play” in the main menu.',
  'Webcam-Schießbude im Browser': 'webcam shooting gallery in your browser',
  'Geschicklichkeitsspiel im Browser: Die Webcam zielt, die Maustaste löst aus. Ohne Installation, das Kamerabild bleibt auf dem Gerät.':
    'A game of skill in the browser: the webcam aims, the mouse button fires. No installation, the camera image stays on the device.',
  'Datenschutz': 'Privacy',
  'Verantwortlich': 'Data controller',
  'Maik-0000FF, erreichbar über GitHub': 'Maik-0000FF, can be contacted through GitHub',
  'Das Spiel braucht die Kamera, um zu erkennen, wohin du zielst. Der Browser fragt dich vorher um Erlaubnis, und du kannst sie dort jederzeit zurücknehmen. Im Probemodus mit der Maus bleibt sie aus.':
    'The game needs the camera to see where you are aiming. The browser asks for your permission first, and you can withdraw it there at any time. In the trial with the mouse it stays off.',
  'Einstellungen und Bestwerte': 'Settings and best scores',
  'Sie bleiben in deinem Browser, weil das Spiel sie braucht (§ 25 Abs. 2 Nr. 2 TDDDG). Ich habe keinen Zugriff darauf. Du löschst sie zusammen mit den Websitedaten im Browser.':
    'They stay in your browser because the game needs them (section 25 (2) no. 2 of the German TDDDG). I have no access to them. You delete them together with the site data in your browser.',
  'Online-Fassung': 'Online version',
  'Die Online-Fassung liegt bei GitHub Pages, einem Dienst von GitHub (GitHub, Inc., USA, und GitHub B.V., Niederlande). Beim Aufruf speichert GitHub deine IP-Adresse aus Sicherheitsgründen. Rechtsgrundlage ist mein berechtigtes Interesse an einer sicheren und zuverlässigen Bereitstellung (Art. 6 Abs. 1 lit. f DSGVO).':
    'The online version is hosted on GitHub Pages, a service of GitHub (GitHub, Inc., USA, and GitHub B.V., Netherlands). When you open it, GitHub stores your IP address for security purposes. The legal basis is my legitimate interest in providing the game safely and reliably (Art. 6 (1) (f) GDPR).',
  'Dabei können Daten in die USA gelangen. GitHub stützt sich dafür auf Standardvertragsklauseln und nimmt am EU-U.S. Data Privacy Framework teil. Eine genaue Speicherdauer nennt GitHub nicht.':
    'Data may be transferred to the USA. For this GitHub relies on standard contractual clauses and takes part in the EU-U.S. Data Privacy Framework. GitHub does not state an exact storage period.',
  'Datenschutzerklärung von GitHub': 'Privacy statement of GitHub',
  'Das Spiel selbst enthält keine Werbung, keine Statistik und keine Cookies. Automatisierte Entscheidungen und Profiling gibt es nicht.':
    'The game itself has no advertising, no statistics and no cookies. There are no automated decisions and no profiling.',
  'Deine Rechte': 'Your rights',
  'Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren.':
    'You have the right to access, rectification, erasure, restriction of processing, data portability and objection. You can also lodge a complaint with a data protection authority.',
  'Version {0}, Zielerkennung mit camera-pointer {1}': 'Version {0}, aiming with camera-pointer {1}',
  'Winkel': 'Chevron',
  'Duplex': 'Duplex',
  'Mechanische Visierung': 'Iron sights',
  'Kimme und Korn': 'Notch and post',
  'Diopter': 'Aperture sight',
  '„Kimme und Korn“ und „Diopter“: Auf „Schwer“ oder mit „Visierung selbst ausrichten“ bringst du beide Teile selbst in eine Linie.':
    '“Notch and post” and “Aperture sight”: on “Hard”, or with “Line up the sights yourself”, you bring both parts into one line yourself.',
  'Jäger-Dreipunkt': 'Hunter tri-dot',
  'Cyborg-Sicht': 'Cyborg vision',
  'Sternenschiff': 'Starship',
  'Kampfjet': 'Fighter jet',
  'Hologramm': 'Hologram',
  'ZIEL ERFASST': 'TARGET LOCKED',
  'SUCHE ZIEL': 'SEARCHING',
  'Zielerfassung': 'Acquiring',
  'Aus (eigene Visierung am Controller)': 'Off (own sights on the controller)',
  'Klappziel': 'Knockdown target',
  'Klappziel-Gelände': 'Knockdown Range',
  'Acht Figuren gegen die Uhr': 'Eight figures against the clock',
  'Texas Star': 'Texas Star',
  'Fünf Platten, die ins Pendeln geraten': 'Five plates that start to swing',
  'Schießbude': 'Shooting Gallery',
  'Enten, Pfeifen und Ballons auf Zeit': 'Ducks, clay pipes and balloons on the clock',
  'Freies Training': 'Free Practice',
  'Laufende Enten und Hasen, Tonpfeifen, Rosen, Sterne, Ballons und ein Drehrad. So viele Punkte wie möglich, bis die Zeit abläuft.':
    'Moving ducks and hares, clay pipes, roses, stars, balloons and a spinning wheel. Score as many points as you can before time runs out.',
  'Weltraum': 'Outer Space',
  'Ufos, Asteroiden und Kometen': 'UFOs, asteroids and comets',
  'Pixel-Invasion': 'Pixel Invasion',
  'Retro: Die Formation rückt näher': 'Retro: the formation closes in',
  'Arcade im Stil alter Konsolen: Die Pixel-Aliens rücken Reihe um Reihe vor und werden immer schneller. Erreichen sie den Boden, verlierst du ein Leben.':
    'Arcade in the style of old consoles: the pixel aliens advance row by row and keep getting faster. If they reach the ground, you lose a life.',
  'Pixel-Flug': 'Pixel Flight',
  'Retro: Vögel im Zickzack': 'Retro: zigzagging birds',
  'Arcade im Stil alter Konsolen: Pixelvögel steigen aus dem Gras auf und fliegen im Zickzack. Entkommt einer, verlierst du ein Leben. Jede Welle ist schneller.':
    'Arcade in the style of old consoles: pixel birds rise from the grass and fly in zigzags. If one escapes, you lose a life. Every wave is faster.',
  'Laufende Scheibe': 'Running Target',
  'Ein Schuss je Lauf, erst langsam, dann schnell': 'One shot per run, first slow, then fast',
  'Leben': 'lives',
  'Läufe': 'runs',
  'Asteroid': 'Asteroid',
  'Satellit': 'Satellite',
  'Ufo': 'UFO',
  'Alien': 'Alien',
  'Raumjäger': 'Space fighter',
  'Komet': 'Comet',
  'Astronaut (nicht treffen!)': "Astronaut (don't hit!)",
  'Qualle': 'Jellyfish',
  'Käfer': 'Beetle',
  'Krake': 'Octopus',
  'Mutterschiff': 'Mothership',
  'Pixelvogel': 'Pixel bird',
  'Schneller Spatz': 'Fast sparrow',
  'PUNKTE {0}': 'SCORE {0}',
  'LEBEN {0}': 'LIVES {0}',
  'Ein Leben verloren': 'Life lost',
  'Letztes Leben': 'Last life',
  'Entkommen': 'Got away',
  'Lauf {0} von {1}': 'Run {0} of {1}',
  'Kein Schuss': 'No shot',
  'Neuer Bestwert': 'New best result',
  'bisher {0}': 'previously {0}',
  'Bestwert': 'Best result',
  'Schwierigkeit': 'Difficulty',
  'Leicht': 'Easy',
  'Mittel': 'Medium',
  'Eigene Einstellung': 'Custom',
  'Feinjustierung': 'Fine-tuning',
  'Zielgröße': 'Target size',
  'Tempo der Ziele': 'Target speed',
  'Wie groß die Ziele erscheinen.': 'How large the targets appear.',
  'Tempo beweglicher Ziele, etwa Enten, Ufos, Texas Star und Laufende Scheibe. Stehende Ziele bleiben unverändert.':
    'Speed of moving targets such as ducks, UFOs, the Texas Star and the Running Target. Stationary targets do not change.',
  'Seitenleiste': 'Sidebar',
  'Comic-Wörter bei Treffern': 'Comic words on hits',
  'Ein': 'On',
  'Alle Angaben': 'All details',
  'Nur Punkte': 'Score only',
  'Ausgeblendet': 'Hidden',
  'H': 'H',
  'Seitenleiste ein / aus': 'Show / hide sidebar',
  'Design': 'Look',
  'Comic': 'Comic',
  'Retro': 'Retro',
  'Ton': 'Sound',
  'Effekte': 'Effects',
  'Musik und Umgebung': 'Music and ambience',
  'Schuss': 'shots',
  'Runden': 'rounds',
  'Sekunden': 'seconds',
  'Hase': 'Hare',
  'Krähe': 'Crow',
  'Ratte': 'Rat',
  'Eichhörnchen': 'Squirrel',
  'Stockente': 'Mallard',
  'Taube': 'Pigeon',
  'Fuchs': 'Fox',
  'Wildschwein': 'Wild boar',
  'Hahn': 'Rooster',
  'Bär': 'Bear',
  'Eule': 'Owl',
  'Widder': 'Ram',
  'Runde Platte': 'Round plate',
  'Flasche': 'Bottle',
  'Dose': 'Can',
  'Ente': 'Duck',
  'Ballon': 'Balloon',
  'Teller am Drehrad': 'Plate on the wheel',
  'Tonpfeife': 'Clay pipe',
  'Stern': 'Star',
  'Rose (Röhrchen treffen)': 'Rose (hit the tube)',
  'SCHIESSBUDE': 'SHOOTING GALLERY',
  '{0} Punkte': '{0} points',
  '{0} Punkt': '{0} point',
  'PING!': 'PING!',
  'KLONK!': 'CLONK!',
  'PENG!': 'BANG!',
  'PONK!': 'PONK!',
  'PLOPP!': 'POP!',
  'KLIRR!': 'SMASH!',
  'BUMM!': 'BOOM!',
  'KAWUMM!': 'KABOOM!',
  'KRACH!': 'CRACK!',
  'ZAPP!': 'ZAP!',
  'BINGO!': 'BINGO!',
  'AUTSCH!': 'OUCH!',
  'TACK!': 'TACK!',
  'Spielen': 'Play',
  'Über das Spiel': 'About',
  'Zurück': 'Back',
  'Spiel wählen': 'Choose a game',
  'Hauptmenü': 'Main menu',
  'Neu starten': 'Restart',
  'Spiel': 'Game',
  'Kamera und Bildschirm': 'Camera and screen',
  'Steuerung': 'Controls',
  'nur unter „Kamera einrichten“': 'under “Set up camera” only',
  'Pause, im Menü zurück': 'Pause, back in menus',
  'Zielen, klicken, treffen.': 'Aim, click, hit.',
  'Ein Geschicklichkeitsspiel für zwischendurch: Die Webcam zielt, die Maustaste löst aus.':
    'A quick game of skill for in between: the webcam aims, the mouse button fires.',
  'Das Kamerabild wird nur auf diesem Gerät ausgewertet. Es wird weder gespeichert noch übertragen.':
    'The camera image is processed on this device only. It is neither stored nor sent anywhere.',
  'Einstellungen und Bestwerte werden nur in diesem Browser gespeichert.': 'Settings and best scores are stored in this browser only.',
  'Freie Software unter der Lizenz GPL-3.0-or-later. © 2026 Maik-0000FF':
    'Free software under the GPL-3.0-or-later license. © 2026 Maik-0000FF',
  'Los!': 'Go!',
  'Zeit abgelaufen!': "Time's up!",
  'Spiel vorbei!': 'Game over!',
  'Fertig!': 'Finished!',
  'Ziele mit der Kamera und löse mit der linken Maustaste aus': 'Aim with the camera, fire with the left mouse button',
  'C setzt die Mitte, Esc hält das Spiel an': 'C sets the center, Esc pauses the game',
  'Mitte gesetzt': 'Center set',
  'Vorbei': 'Miss',
  'Alle getroffen: {0} s': 'All hit: {0} s',
  'Runde {0} von {1}': 'Round {0} of {1}',
  'Schuss {0} von {1}': 'Shot {0} of {1}',
  'Eckmarken nicht erkannt': 'Corner marks not detected',
  'Erkennung im Ersatzbetrieb': 'Detection in fallback mode',
  'Das Spiel kann etwas ruckeln': 'The game may stutter a little',
  'Richte die Kamera auf den Bildschirm, bis mindestens zwei Eckmarken ganz im Bild sind':
    'Point the camera at the screen until at least two corner marks are fully in view',
  'Trefferbild': 'Shot group',
  'Punkte': 'Score',
  'Punkte je Ziel': 'Points per target',
  'Kamera': 'Camera',
  'Zielen': 'Aim',
  'Linksklick': 'Left click',
  'C': 'C',
  'X': 'X',
  'Esc': 'Esc',
  'Auslösen': 'Fire',
  'Mitte setzen': 'Set center',
  'Letzter Schuss: {0}': 'Last shot: {0}',
  'Trefferquote': 'Hit rate',
  'Schnitt': 'Average',
  'Zehner': 'Tens',
  'Treffer': 'Hits',
  'Schüsse': 'Shots',
  'Beste Zeit': 'Best time',
  'Mittlere Zeit': 'Average time',
  'Verkantung': 'Tilt',
  'Fortsetzen': 'Resume',
  'Spiel beenden': 'End game',
  'Noch einmal spielen': 'Play again',
  'Der Zugriff auf die Kamera wurde blockiert. Erlaube ihn in den Browser-Berechtigungen und versuche es erneut.':
    'Camera access was blocked. Allow it in the browser permissions and try again.',
  'Es wurde keine Kamera gefunden. Prüfe, ob sie angeschlossen ist.': 'No camera was found. Check that it is connected.',
  'Die Kamera konnte nicht gestartet werden. Möglicherweise wird sie bereits von einer anderen Anwendung verwendet.':
    'The camera could not be started. It may already be in use by another application.',
  'Die Verbindung zur Kamera wurde unterbrochen. Prüfe, ob sie angeschlossen ist.':
    'The connection to the camera was lost. Check that it is connected.',
  'Die Kamera konnte nicht gestartet werden.': 'The camera could not be started.',
  'Dieser Browser ist zu alt für das Spiel. Aktualisiere ihn und versuche es erneut.':
    'This browser is too old for the game. Update it and try again.',
  'Die Kamera funktioniert nur über eine sichere Verbindung (HTTPS).': 'The camera only works over a secure connection (HTTPS).',
  'Dieser Browser gibt keinen Zugriff auf die Kamera.': 'This browser does not provide access to the camera.',
  'Das Spiel braucht eine Maus oder ein Touchpad.': 'The game needs a mouse or a touchpad.',
  'Genauigkeit': 'Accuracy',
  'Linse einmessen': 'Calibrate lens',
  'Stelle oben Größe und Form deines Bildschirms ein. Davon hängt ab, ob die Messung stimmt.':
    'Set the size and shape of your screen above. The measurement is only right if they are.',
  'Alle vier Eckmarken müssen im Kamerabild sein. An einem Monitor passt etwa 1 m Abstand.':
    'All four corner marks must be in the camera image. About 1 m away works well for a monitor.',
  'Bewege die ganze Kamera nach links, rechts, oben und unten und ziele dabei weiter auf die Mitte. Drehen auf der Stelle reicht nicht.':
    'Move the whole camera to the left, right, up and down and keep aiming at the center. Turning it on the spot is not enough.',
  'Halte in jeder Richtung mehrmals kurz still.': 'Hold still for a moment several times in each direction.',
  'Links': 'Left',
  'Rechts': 'Right',
  'Oben': 'Up',
  'Unten': 'Down',
  'Abbrechen': 'Cancel',
  'Wiederholen': 'Repeat',
  'Bildschirm prüfen': 'Check screen',
  'Verschwinden die Marken bei Bewegung, schalte den Autofokus der Kamera aus und stelle die Belichtung fest ein.':
    'If the marks disappear while you move, turn off the autofocus of the camera and set a fixed exposure.',
  'Autofokus und Belichtung einstellen': 'How to set autofocus and exposure',
  'Kamerabild': 'Camera image',
  'Details': 'Details',
  'Verzögerung messen': 'Measure latency',
  'Messbild / Zielscheibe': 'Test pattern / target',
  'T': 'T',
  'Fehler im Mittel': 'Mean error',
  'Größter Fehler': 'Largest error',
  'Streuung in Ruhe': 'Spread at rest',
  'Verzögerung': 'Latency',
  'Messung nicht möglich, der mittlere Punkt ist verdeckt': 'Measurement not possible, the center point is hidden',
  'Bewege die Kamera nach links und ziele weiter auf die Mitte': 'Move the camera to the left and keep aiming at the center',
  'Bewege die Kamera nach rechts und ziele weiter auf die Mitte': 'Move the camera to the right and keep aiming at the center',
  'Bewege die Kamera nach oben und ziele weiter auf die Mitte': 'Move the camera up and keep aiming at the center',
  'Bewege die Kamera nach unten und ziele weiter auf die Mitte': 'Move the camera down and keep aiming at the center',
  'Ziele aus weiteren Richtungen auf die Mitte': 'Aim at the center from more directions',
  'Halte zwischendurch kurz still ({0} von {1})': 'Hold still for a moment in between ({0} of {1})',
  'Die Richtungen waren zu ähnlich. Gehe mit der Kamera weiter zur Seite.':
    'The directions were too similar. Move the camera further to the side.',
  'Die Messung passt nicht zum Bildschirm. Prüfe Diagonale und Biegeradius.':
    'The measurement does not match the screen. Check the diagonal and the curve radius.',
  'Die Linse konnte nicht eingemessen werden.': 'The lens could not be calibrated.',
  'Bildwinkel {0}°, berechneter Abstand {1} cm': 'Field of view {0}°, calculated distance {1} cm',
  'Prüfe den Abstand mit einem Maßband: vom Objektiv bis zur Mitte des Bildschirms':
    'Check the distance with a tape measure: from the lens to the center of the screen',
  'Das Fadenkreuz zeigt, wohin die Kamera gerichtet ist. Mindestens zwei Eckmarken müssen im Kamerabild sein.':
    'The crosshair shows where the camera is pointing. At least two corner marks must be in the camera image.',
  'Probetreffer': 'Test shot',
  'Treffer löschen': 'Clear hits',
  'Eckmarken': 'Corner marks',
  'Abstand zum Bildschirm': 'Distance to screen',
  'nicht erkannt': 'not detected',
  'nur eine im Bild': 'only one in view',
  'Bild zu dunkel': 'image too dark',
  'Bild zu hell': 'image too bright',
  'Stelle den Bildschirm heller und richte die Kamera auf ihn': 'Turn up the screen brightness and point the camera at the screen',
  'Mach den Raum heller oder stelle den Bildschirm dunkler': 'Brighten the room or turn down the screen brightness',
  'Mach den Raum heller, bei wenig Licht liefern viele Kameras weniger Bilder':
    'Brighten the room: in dim light many cameras deliver fewer frames',
  'Nutze „Linse einmessen“ und stelle dort die Bildschirmdiagonale ein':
    'Enter your screen diagonal under Settings and use “Calibrate lens”',
  'Die Kamera liefert nur {0} Bilder je Sekunde': 'The camera delivers only {0} frames per second',
  'Einrichtung': 'Setup',
  'Kamerabildrate': 'Camera frame rate',
  'Zielgenauigkeit': 'Aiming accuracy',
  'Alles bereit': 'All set',
  'Weiter zum Spiel': 'Continue to the game',
  'Fertig': 'Done',
  'Vor dem ersten Spiel, in vier Schritten:': 'Before your first game, in four steps:',
  'Richte die Kamera auf den Bildschirm, bis alle vier weißen Eckmarken im Kamerabild sind.':
    'Point the camera at the screen until all four white corner marks are in the camera image.',
  'Bewege die Kamera: Das Fadenkreuz folgt ihr. Du musst nichts treffen.':
    'Move the camera: the crosshair follows it. You do not need to hit anything.',
  'Zeigt das Fadenkreuz nicht dorthin, wohin du zielst, ziele auf den Punkt in der Mitte und drücke C.':
    'If the crosshair is not where you are aiming, aim at the dot in the center and press C.',
  'Stehen die Anzeigen unten auf Grün oder Gelb, drücke „Weiter zum Spiel“.':
    'When the items below are green or yellow, press “Continue to the game”.',
  'Richte die Kamera auf den Bildschirm': 'Point the camera at the screen',
  'Bildschärfe': 'Sharpness',
  'Vollbild ein / aus': 'Enter / exit fullscreen',
  'Vollbild ist nicht verfügbar': 'Fullscreen is unavailable',
  'Bildschirmform': 'Screen shape',
  'Automatisch': 'Automatic',
  'Gerade': 'Flat',
  'Gebogen': 'Curved',
  'gerade': 'flat',
  'Abweichung': 'Deviation',
  'Spielfeld': 'Playing field',
  'Berechnung': 'Processing',
  'im Hintergrund': 'background thread',
  'in der Seite': 'main thread',
  'Belichtung': 'Exposure',
  'automatisch': 'automatic',
  'fest eingestellt': 'fixed',
  'Glättung': 'Smoothing',
  'Weniger: Das Fadenkreuz folgt sofort. Mehr: Es läuft ruhiger, reagiert aber etwas später.':
    'Less: the crosshair follows at once. More: it moves more calmly but reacts a little later.',
  'Belichtung der Kamera': 'Camera exposure',
  'Fest eingestellt': 'Fixed',
  'Wähle „Fest eingestellt“, wenn du die Belichtungszeit der Kamera selbst eingestellt hast.':
    'Choose “Fixed” if you have set the exposure time of the camera yourself.',
  'Dunkle Szenen aufhellen': 'Brighten dark scenes',
  'Hilft, wenn das Fadenkreuz bei schnellen Bewegungen verschwindet. Die Farben werden dabei blasser.':
    'Helps when the crosshair disappears during fast movements. The colors become paler.',
  'Biegeradius (z. B. 1500R)': 'Curve radius (e.g. 1500R)',
  'Steht im Datenblatt des Bildschirms. Je kleiner die Zahl, desto stärker ist er gebogen.':
    'Stated in the data sheet of the screen. The smaller the number, the stronger the curve.',
  'Volle Auflösung': 'Full resolution',
  'Ausgewogen': 'Balanced',
  'Schnell': 'Fast',
  'Bildschirmdiagonale': 'Screen diagonal',
  'Bildwinkel der Kamera (waagerecht)': 'Camera field of view (horizontal)',
  'Zoll': 'in',
  'Bilder je Sekunde': 'Frames per second',
  'Auswertung je Bild': 'Processing per frame',
  'Darstellung': 'Display',
  'Bilder/s': 'fps',
  'erkannt': 'detected',
  'kein Kamerabild': 'no camera image',
  'Schwer': 'Hard',
  'Ringscheibe': 'Ring Target',
  'In Ruhe auf die Zehn zielen': 'Take your time and go for the ten',
  'Eine Scheibe, zehn Ringe, keine Uhr. Höchstens 10,9 Punkte je Schuss.': 'One target, ten rings, no clock. Up to 10.9 points per shot.',
  'Üben ohne Uhr und Punkte': 'Practice without clock or score',
  'Klappziel oder Ringscheibe, so lange du willst. X stellt ein neues Ziel auf, Esc öffnet die Pause.':
    'Knockdown target or ring target, for as long as you like. X sets up a new target, Esc pauses the game.',
  'Ufos, Aliens, Asteroiden und schnelle Kometen ziehen vorbei. Der Astronaut kostet Punkte.':
    'UFOs, aliens, asteroids and fast comets fly by. Hitting the astronaut costs points.',
  'Pixel-Labyrinth': 'Pixel Maze',
  'Retro: Unterwegs in 3D-Gängen': 'Retro: a ride through 3D corridors',
  'Arcade im Stil früher 3D-Spiele: Du fährst von selbst durch ein Labyrinth. Triff Schleimis, Geister und Roboter, bevor sie dich erreichen, sonst verlierst du ein Leben. Truhen und Kristalle bringen Extrapunkte, hinter dem Ausgang wartet die nächste Ebene.':
    'Arcade in the style of early 3D games: you ride through a maze automatically. Hit slimes, ghosts and robots before they reach you, or you lose a life. Chests and crystals give extra points, and the next level waits behind the exit.',
  'Fünf Platten an einem drehbaren Stern. Jeder Treffer bringt den Stern aus dem Gleichgewicht, er pendelt immer stärker. Die Zeit läuft vom Start bis zur letzten Platte.':
    'Five plates on a rotating star. Every hit unbalances the star and it swings more and more. Time runs from the start to the last plate.',
  'Acht Klappfiguren stehen zugleich auf der Wiese, manche nah, manche weit weg. Die Zeit läuft vom Start bis zur letzten Figur.':
    'Eight knockdown figures stand in the meadow at the same time, some near, some far away. Time runs from the start to the last figure.',
  'Die Ringscheibe fährt quer durch das Fenster, ein Schuss je Lauf. Die erste Hälfte läuft langsam, die zweite schnell.':
    'The ring target crosses the window, one shot per run. The first half is slow, the second half is fast.',
  'Schleimi': 'Slime',
  'Geist': 'Ghost',
  'Roboter': 'Robot',
  'Truhe': 'Chest',
  'Kristall': 'Crystal',
  'Erwischt': 'Caught',
  'Ebene': 'Level',
  'Welle': 'Wave',
  'Leben: {0}': 'Lives: {0}',
  'Neues Ziel': 'New target',
  'im Freien Training. Unter „Kamera einrichten“: Treffer löschen': 'in Free Practice. Under “Set up camera”: clear hits',
  'Passend zum Spiel': 'Match the game',
  'Eine Schwierigkeitsstufe setzt diese Werte auf ihre Vorgaben zurück.': 'Choosing a difficulty resets these values.',
  'Visierung selbst ausrichten': 'Line up the sights yourself',
  'Bei „Kimme und Korn“ und „Diopter“ bringst du beide Teile selbst in eine Linie. C richtet sie neu aus.':
    'With “Notch and post” and “Aperture sight” you bring both parts into one line yourself. C aligns them again.',
  'Der Bildwinkel lässt sich unter „Kamera einrichten“ mit „Linse einmessen“ messen.':
    'Use “Calibrate lens” under “Set up camera” to measure the field of view.',
};
// Singular of the counted words in each language, the key is the German plural. Without an entry the singular equals the plural
const ONE = {
  de: { 'Runden': 'Runde', 'Läufe': 'Lauf', 'Sekunden': 'Sekunde' },
  en: { 'Leben': 'life', 'Runden': 'round', 'Läufe': 'run', 'Sekunden': 'second', 'Schuss': 'shot' },
};
const MISSING = new Set(); // Texts without a translation, for the test
function T(text, ...args) {
  if (EN[text] === undefined) MISSING.add(text);
  return (LANG === 'en' ? (EN[text] ?? text) : text).replace(/\{(\d)\}/g, (_, i) => args[i]);
}
// Number with a counted word, such as "1 round" and "3 rounds"
function countText(n, many) {
  return n + ' ' + ((n === 1 && ONE[LANG][many]) || T(many));
}
function scoreText(n) {
  return T(n === 1 ? '{0} Punkt' : '{0} Punkte', n);
}

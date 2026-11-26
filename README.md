# Algo Radio

Une station de radio musicale générative et infinie, entièrement composée et synthétisée en temps réel dans votre navigateur avec l'API Web Audio.

## 🎵 Caractéristiques

- **Composition algorithmique en temps réel :**
  - Moteur génétique / algorithme évolutionnaire guidé par des règles musicales (conduite des voix, relations d'accords, syncopes, équilibre spectral).
  - 10 couches d'instruments indépendantes : *Kick, Clap/Snare, Closed Hat, Open Hat, Percussions, Bass, Chords, Pad, Arp, Lead melody*.
- **Synthèse sonore Web Audio intégrée :**
  - Synthétiseurs FM, tables d'ondes périodiques (orgue), filtres biquadratiques modulés, délais ping-pong stéréo, réverbération à convolution, distorsions/saturation tanh.
  - Émulateur d'enregistrement cassette/vinyle *lo-fi* (pleurage et scintillement / *tape wobble*, filtrage chaud, saturation et craquements de vinyle).
- **Styles & Familles musicales :**
  - **Lo-fi :** Lo-fi chill, Lo-fi jazz, Lo-fi night.
  - **House :** Deep house, Classic house, Tech house.
  - **Techno & Trance :** Psytrance, etc.
- **Démarrage instantané & Enchaînement fluide :**
  - La première piste démarre immédiatement au clic avec l'assemblage progressif en direct des instruments (*live composition*).
  - Les pistes suivantes sont calculées et rendues en tâche de fond via `OfflineAudioContext` pendant la lecture, garantissant des transitions impeccables sans interruption.
- **Enregistrement & Export :**
  - Enregistrement continu de votre session d'écoute.
  - Export direct en **MP3** (ou WAV) d'un simple clic sur « End & save MP3 ».
- **Bruit de fond ambiant :**
  - Générateur de bruit intégré (blanc, rose, brun) avec contrôle de volume dédié.
- **Zéro dépendance de build :**
  - Fonctionne directement dans n'importe quel navigateur moderne (fichier HTML/CSS/JS autonome).

## 🚀 Lancement

Ouvrez simplement `index.html` ou `algo-radio.html` dans votre navigateur :

```bash
# Directement avec votre navigateur :
firefox index.html

# Ou via un serveur local léger :
python3 -m http.server 8000
```
Puis accédez à `http://localhost:8000`.

## 📂 Structure du projet

- `algo-radio.html` (ou `index.html`) : Code source complet de l'application (UI, moteur de composition, synthétiseurs, mixeur, enregistreur).

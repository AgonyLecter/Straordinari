# STRAORDINARI

Un incrementale che lo è davvero. Parti stagista e fotocopi fogli. Poi qualcuno in ufficio ha un'idea che non dovrebbe funzionare, i numeri esplodono, il gioco si "rompe"… e lo schermo di prima diventa una tessera minuscola del livello successivo. Da lì si può solo salire.

**[⬇ Scarica l'APK per Android](https://github.com/AgonyLecter/Straordinari/releases/latest/download/Straordinari.apk)**

## Cosa c'è dentro
- 12 carriere disegnate (Stagista → Entità Aziendale) e poi livelli infiniti
- Ogni livello ha il suo "exploit" da scoprire: crescita esponenziale vera
- Numeri fino a 10^(10^6) e oltre (motore in logaritmi)
- Sequenza di rottura: diluvio, crepe, errore di sistema, zoom indietro, promozione
- Grafica disegnata in codice, suoni sintetizzati, vibrazioni, progressi anche offline

## Struttura
- `www/`: il gioco (HTML5 + canvas). `engine.js` economia, `art.js` illustrazioni, `audio.js` suoni, `game.js` tutto il resto
- `android/`: app Android che lo avvolge e lo serve offline
- `.github/workflows/build-apk.yml`: a ogni push su `main` compila l'APK e lo pubblica nelle Release

Creato da AgonyApp

## Crediti
- Font: Archivo Black e Space Mono (SIL Open Font License, licenze in `www/fonts/`)

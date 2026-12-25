# Cucciolo tascabile

Animaletto virtuale in stile cartone, giocabile dal browser su iPhone e Android e installabile sulla schermata Home.

## Metterlo online
1. In Supabase crea un progetto gratuito, apri **SQL Editor**, incolla `supabase.sql` ed esegui.
2. Copia l'indirizzo del progetto e la chiave pubblica (`anon` o `publishable`) in `config.js`. Non usare mai la chiave `service_role` o `secret`.
3. In GitHub apri **Settings > Pages** e pubblica dal ramo principale, cartella `/ (root)`.

Aggiungendo `?prova` all'indirizzo compaiono tempo veloce e scelta di meteo, stagione, ora e festa.

Quando cambi un file `.js`, aumenta il numero `?v=` in `index.html`: così i telefoni non mescolano versioni vecchie e nuove.

## File
- `regole.js`: regole del gioco, senza grafica (anche missioni, prezzi degli accessori e date delle feste)
- `index.html`: schermate, comandi e minigiochi
- `disegni.js`: tutta la grafica in stile cartone (animali, accessori, luoghi, meteo)
- `suoni.js`: suoni creati al momento dal telefono, senza file audio
- `compat.js`: funzioni mancanti nei browser meno recenti e messaggio se qualcosa si rompe
- `rete.js`: salvataggi, piazza dal vivo e meteo
- `passatempi.js`: puzzle, indovinelli e disegni da colorare
- `prova.js`: tre amici finti per provare la piazza, attivi solo con `?prova` (lì la piazza vera è spenta)
- `supabase.js`: libreria Supabase, convertita con esbuild per i browser meno recenti (licenza MIT, in `supabase.LICENSE.txt`)

Meteo: [Open-Meteo](https://open-meteo.com/), CC BY 4.0, gratuito per uso non commerciale.

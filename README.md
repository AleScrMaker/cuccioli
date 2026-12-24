# Cucciolo tascabile

Animaletto virtuale in pixel art, giocabile dal browser su iPhone e Android e installabile sulla schermata Home.

## Metterlo online
1. In Supabase crea un progetto gratuito, apri **SQL Editor**, incolla `supabase.sql` ed esegui.
2. Copia l'indirizzo del progetto e la chiave pubblica (`anon` o `publishable`) in `config.js`. Non usare mai la chiave `service_role` o `secret`.
3. In GitHub apri **Settings > Pages** e pubblica dal ramo principale, cartella `/ (root)`.

Aggiungendo `?prova` all'indirizzo compaiono tempo veloce e scelta di meteo, stagione e ora.

## File
- `regole.js`: regole del gioco, senza grafica
- `index.html`: grafica e comandi
- `rete.js`: salvataggi, piazza dal vivo e meteo
- `supabase.js`: libreria Supabase (licenza MIT, in `supabase.LICENSE.txt`)

Meteo: [Open-Meteo](https://open-meteo.com/), CC BY 4.0, gratuito per uso non commerciale.

# Guida: dal file al tuo telefono (Samsung, gratis)

Tempo: circa 15 minuti. Fai tutto dal telefono, oppure da un computer se preferisci.

## PARTE A – Metti i file su GitHub

1. **Crea l'account.** Apri **github.com** e tocca "Sign up". Usa una mail che controlli e scegli un nome utente semplice (es. `mario-rossi`). Conferma la mail.

2. **Prepara i file.** Hai scaricato `hub-app.zip` dalla chat. Apri **I miei file** (Samsung), tocca lo zip e scegli **Estrai**. Otterrai 8 file: `index.html`, `app.js`, `style.css`, `sw.js`, `manifest.json` e tre icone `.png`.

3. **Crea il "deposito" (repository).**
   - Su GitHub tocca **+** in alto, poi **New repository**.
   - Nome: `hub` (tutto minuscolo).
   - Scegli **Public** (serve per la pubblicazione gratuita; nessuno trova i tuoi dati, che restano nel telefono).
   - Spunta **Add a README file**, poi **Create repository**.

4. **Carica i file.**
   - Nel repository tocca **Add file → Upload files**.
   - Tocca "choose your files" e seleziona **tutti e 8** i file estratti.
   - Aspetta che finiscano di caricarsi, poi in fondo tocca **Commit changes**.

## PARTE B – Pubblica gratis con GitHub Pages

1. Nel repository tocca **Settings** (se non lo vedi, passa alla vista "Desktop site" dal menu del browser).
2. A sinistra tocca **Pages**.
3. Sotto **Build and deployment → Source** scegli **Deploy from a branch**.
4. Sotto **Branch** scegli **main** e la cartella **/ (root)**, poi **Save**.
5. Aspetta 1-2 minuti e ricarica la pagina. In alto comparirà il tuo indirizzo:
   `https://TUO-NOME.github.io/hub/`
6. Aprilo in **Chrome**. L'app deve comparire.

## PARTE C – Installala sul Samsung

1. Con l'app aperta in Chrome tocca i **tre puntini** in alto a destra.
2. Tocca **Aggiungi a schermata Home** (o **Installa app**) e conferma.
3. Ora hai l'icona "Il mio Hub" tra le tue app, e si apre a schermo intero.

**Primo avvio:**
- Tocca l'ingranaggio in "Oggi" → **Notifiche del telefono → Attiva** e consenti.
- In **Meteo** scegli la tua città (o tocca "Usa il GPS").
- In **Impostazioni** regola tema, colore e suoni.
- Dopo qualche giorno, salva un backup da **Impostazioni → Esporta backup**.

## PARTE D – Aggiornare l'app in futuro

Quando ti darò un file nuovo: apri il repository su GitHub → tocca il file da sostituire → matita/**Upload** → carica il nuovo e **Commit changes**. Dopo un minuto chiudi e riapri l'app per vedere le novità. **I tuoi dati non si perdono**: stanno nel telefono, non su GitHub.

## PARTE E – Google Calendar e Tasks (facoltativo)

L'app funziona benissimo anche senza. Se vuoi la sincronizzazione, serve una configurazione gratuita una tantum. Meglio farla da un **computer**.

1. Vai su **console.cloud.google.com** con il tuo account Google e accetta i termini.
2. In alto tocca il selettore dei progetti → **Nuovo progetto** → nome `hub` → **Crea**.
3. Menu ☰ → **API e servizi → Libreria**. Cerca **Google Calendar API** → **Abilita**. Poi cerca **Google Tasks API** → **Abilita**.
4. Menu ☰ → **API e servizi → Schermata consenso OAuth** (o "Google Auth Platform"):
   - Tipo utente: **Esterno** → Crea.
   - Nome app: `Il mio Hub`. Email assistenza e contatto: la tua. Salva e continua.
   - In **Utenti di prova** aggiungi **il tuo indirizzo Gmail**. Salva.
5. Menu ☰ → **API e servizi → Credenziali → Crea credenziali → ID client OAuth**:
   - Tipo: **Applicazione web**.
   - Sotto **Origini JavaScript autorizzate** aggiungi: `https://TUO-NOME.github.io` (solo questo, senza `/hub`).
   - **Crea**. Copia l'**ID client** (finisce con `.apps.googleusercontent.com`).
6. Nell'app: **Agenda → Google Calendar e Tasks** → incolla l'ID → **Collega e sincronizza**. Google ti avviserà che l'app non è verificata: è normale, è la tua. Tocca **Avanzate → Vai a Il mio Hub** e consenti.

**Da sapere:** l'accesso dura circa un'ora. Per aggiornare tocca di nuovo "Sincronizza ora". Le notifiche di Google Calendar suonano da sole anche ad app chiusa.

## Se qualcosa non va

- **L'app mostra la pagina 404:** aspetta qualche minuto dopo aver attivato Pages, poi controlla che l'indirizzo finisca con `/hub/`.
- **Le icone sono quadratini vuoti:** serve la rete la prima volta; poi restano salvate.
- **Non sento i suoni:** controlla il volume multimediale del telefono e che "Suoni al tocco" sia acceso.
- **Notifiche assenti con l'app chiusa:** è il limite di cui abbiamo parlato; usa Google Calendar, oppure tieni l'app aperta in background.

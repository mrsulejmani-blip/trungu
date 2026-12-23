/* Trungu Familjar – Online-Version mit Anmeldung (Supabase, Zürich).
   Gast = Code + Name · Familie = Code + Vorname + Nachname + Vatername · Admin = Name + Passwort.
   Die App-Dateien enthalten keine Familiendaten: alles kommt erst nach der Anmeldung. */
(function(){
'use strict';
const CFG=window.TF_CLOUD;const LSK='tf.cloud',MEK='tf.meov';const LANGS=['sq','de','en','fr','it'];
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};const put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const navLang=()=>{try{for(const l of (navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''])){const c=String(l||'').slice(0,2).toLowerCase();if(LANGS.includes(c))return c}}catch(e){}return 'sq'};
let lang=LANGS.includes(get('tf.lang'))?get('tf.lang'):navLang();
const W={
 title:['Hyrja','Anmeldung','Sign in','Connexion','Accesso'],
 lead:['Shkruaj kodin e familjes dhe emrin tënd.','Gib den Familiencode und deinen Namen ein.','Enter the family code and your name.','Saisissez le code de la famille et votre nom.','Inserisci il codice della famiglia e il tuo nome.'],
 code:['Kodi i familjes','Familiencode','Family code','Code de la famille','Codice della famiglia'],
 first:['Emri','Vorname','First name','Prénom','Nome'],last:['Mbiemri','Nachname','Surname','Nom','Cognome'],
 father:['Emri i babait','Vorname des Vaters','Father\'s first name','Prénom du père','Nome del padre'],
 fatherT:['Me emrin e babait hyn si anëtar i familjes dhe sheh të gjitha të dhënat. Pa të hyn si mysafir.','Mit dem Namen des Vaters kommst du als Familienmitglied hinein und siehst alle Angaben. Ohne ihn kommst du als Gast.','With your father\'s name you enter as a family member and see all details. Without it you enter as a guest.','Avec le prénom du père, vous entrez comme membre de la famille et voyez tout. Sans lui, vous entrez comme invité.','Con il nome del padre entri come membro della famiglia e vedi tutti i dati. Senza, entri come ospite.'],
 go:['Hyr','Anmelden','Sign in','Entrer','Entra'],admin:['Hyrja për administratorë','Anmeldung für Admins','Sign in for admins','Connexion admin','Accesso admin'],back:['Kthehu','Zurück','Back','Retour','Indietro'],
 aname:['Emri i administratorit','Name des Admins','Admin name','Nom de l\'admin','Nome admin'],pass:['Fjalëkalimi','Passwort','Password','Mot de passe','Password'],
 newpass:['Fjalëkalimi i ri (të paktën 8 shenja)','Neues Passwort (mindestens 8 Zeichen)','New password (at least 8 characters)','Nouveau mot de passe (au moins 8 caractères)','Nuova password (almeno 8 caratteri)'],
 invite:['Kam një ftesë','Ich habe eine Einladung','I have an invitation','J\'ai une invitation','Ho un invito'],invcode:['Kodi i ftesës','Einladungscode','Invitation code','Code d\'invitation','Codice d\'invito'],
 setup:['Konfigurimi i parë','Erste Einrichtung','First setup','Première configuration','Prima configurazione'],setupT:['Krijo administratorin kryesor dhe kodin e familjes. Kjo bëhet vetëm një herë.','Lege den Haupt-Admin und den Familiencode an. Das geht nur einmal.','Create the main admin and the family code. This is done only once.','Créez l\'admin principal et le code de la famille. Une seule fois.','Crea l\'admin principale e il codice della famiglia. Si fa una sola volta.'],
 newcode:['Kodi i familjes (të paktën 6 shenja)','Familiencode (mindestens 6 Zeichen)','Family code (at least 6 characters)','Code de la famille (au moins 6 caractères)','Codice della famiglia (almeno 6 caratteri)'],
 e_code:['Kodi i familjes nuk është i saktë.','Der Familiencode stimmt nicht.','The family code is not correct.','Le code de la famille est incorrect.','Il codice della famiglia non è corretto.'],
 e_family:['Nuk të gjetëm në pemë. Kontrollo emrin, mbiemrin dhe emrin e babait – ose hyr si mysafir pa emrin e babait.','Wir haben dich im Baum nicht gefunden. Prüfe Vorname, Nachname und Vatername – oder komm ohne Vatername als Gast.','We could not find you in the tree. Check first name, surname and father\'s name – or enter as a guest without the father\'s name.','Nous ne vous avons pas trouvé dans l\'arbre. Vérifiez prénom, nom et prénom du père – ou entrez comme invité sans le prénom du père.','Non ti abbiamo trovato nell\'albero. Controlla nome, cognome e nome del padre – oppure entra come ospite senza il nome del padre.'],
 e_name:['Shkruaj emrin tënd.','Bitte Namen eingeben.','Please enter your name.','Veuillez saisir votre nom.','Inserisci il tuo nome.'],
 e_wait:['Shumë provime. Provo sërish pas 10 minutash.','Zu viele Versuche. Bitte in 10 Minuten nochmals.','Too many attempts. Try again in 10 minutes.','Trop d\'essais. Réessayez dans 10 minutes.','Troppi tentativi. Riprova tra 10 minuti.'],
 e_admin:['Emri ose fjalëkalimi nuk është i saktë.','Name oder Passwort stimmt nicht.','Name or password is not correct.','Nom ou mot de passe incorrect.','Nome o password non corretti.'],
 e_pass:['Fjalëkalimi duhet të ketë të paktën 8 shenja.','Das Passwort braucht mindestens 8 Zeichen.','The password needs at least 8 characters.','Le mot de passe doit avoir au moins 8 caractères.','La password deve avere almeno 8 caratteri.'],
 e_codelen:['Kodi duhet të ketë të paktën 6 shenja.','Der Code braucht mindestens 6 Zeichen.','The code needs at least 6 characters.','Le code doit avoir au moins 6 caractères.','Il codice deve avere almeno 6 caratteri.'],
 e_invite:['Kodi i ftesës nuk vlen.','Der Einladungscode gilt nicht.','The invitation code is not valid.','Le code d\'invitation n\'est pas valable.','Il codice d\'invito non è valido.'],
 e_net:['Nuk ka lidhje. Kontrollo internetin.','Keine Verbindung. Prüfe das Internet.','No connection. Check the internet.','Pas de connexion. Vérifiez internet.','Nessuna connessione. Controlla internet.'],
 e_session:['Hyrja ka skaduar. Hyr sërish.','Die Anmeldung ist abgelaufen. Bitte neu anmelden.','Your sign-in has expired. Please sign in again.','La connexion a expiré. Reconnectez-vous.','L\'accesso è scaduto. Accedi di nuovo.'],
 loading:['Po hapet…','Wird geöffnet…','Opening…','Ouverture…','Apertura…'],
 r_guest:['Mysafir','Gast','Guest','Invité','Ospite'],r_family:['Anëtar i familjes','Familienmitglied','Family member','Membre de la famille','Membro della famiglia'],r_admin:['Administrator','Administrator','Administrator','Administrateur','Amministratore'],
 logout:['Dil','Abmelden','Sign out','Se déconnecter','Esci'],you:['Ti je brenda si','Du bist angemeldet als','You are signed in as','Vous êtes connecté comme','Hai effettuato l\'accesso come'],
 guestNote:['Si mysafir sheh pemën pa të dhëna personale dhe pa emrat e fëmijëve. Nuk mund të shkarkosh asgjë.','Als Gast siehst du den Baum ohne persönliche Angaben und ohne Namen der Kinder. Herunterladen ist nicht möglich.','As a guest you see the tree without personal details and without the children\'s names. Downloads are not possible.','En tant qu\'invité, vous voyez l\'arbre sans données personnelles ni noms des enfants. Aucun téléchargement.','Come ospite vedi l\'albero senza dati personali e senza i nomi dei bambini. Nessun download.'],
 famNote:['Si anëtar i familjes sheh të gjitha të dhënat dhe mund të shkarkosh fotografinë e pemës dhe librin.','Als Familienmitglied siehst du alle Angaben und kannst das Familienbild und das Buch herunterladen.','As a family member you see all details and can download the family picture and the book.','En tant que membre de la famille, vous voyez tout et pouvez télécharger l\'image et le livre.','Come membro della famiglia vedi tutti i dati e puoi scaricare il quadro e il libro.'],
 t_log:['Protokolli','Protokoll','Log','Journal','Registro'],t_logins:['Hyrjet','Anmeldungen','Sign-ins','Connexions','Accessi'],t_admins:['Adminët','Admins','Admins','Admins','Admin'],t_props:['Propozimet & mendimet','Vorschläge & Rückmeldungen','Proposals & feedback','Propositions & avis','Proposte & pareri'],
 logT:['Çdo ndryshim ruhet këtu. Me «Fshih» e heq një hyrje nga lista – nuk fshihet, e gjen te «Të fshehurat». Me «Kthe mbrapa» rikthehet gjendja e mëparshme.','Jede Änderung wird hier festgehalten. «Ausblenden» nimmt einen Eintrag aus der Liste – gelöscht wird nichts, du findest ihn unter «Ausgeblendete». «Rückgängig» stellt den vorherigen Stand wieder her.','Every change is recorded here. «Hide» removes an entry from the list – nothing is deleted, you find it under «Hidden». «Undo» restores the previous state.','Chaque modification est enregistrée ici. « Masquer » retire une entrée de la liste – rien n\'est supprimé, elle reste dans « Masquées ». « Annuler » rétablit l\'état précédent.','Ogni modifica è registrata qui. «Nascondi» toglie una voce dalla lista – non viene eliminata, la trovi in «Nascoste». «Annulla» ripristina lo stato precedente.'],
 undo:['Kthe mbrapa','Rückgängig','Undo','Annuler','Annulla'],undone:['U kthye mbrapa','Rückgängig gemacht','Undone','Annulé','Annullato'],
 a_put:['ndryshoi','änderte','changed','a modifié','ha modificato'],a_new:['shtoi','fügte hinzu','added','a ajouté','ha aggiunto'],a_del:['fshiu','löschte','deleted','a supprimé','ha eliminato'],a_meta:['ndryshoi cilësimet','änderte die Einstellungen','changed the settings','a modifié les réglages','ha cambiato le impostazioni'],a_undo:['ktheu mbrapa','machte rückgängig','undid','a annulé','ha annullato'],
 a_other:{access:['pranoi qasjen e','liess zu','allowed access for','a autorisé','ha consentito'],import:['lexoi të dhënat','las die Daten ein','imported the data','a importé les données','ha importato i dati'],backup:['bëri kopje','sicherte die Daten','backed up the data','a sauvegardé','ha eseguito il backup'],setup:['krijoi aplikacionin','richtete die App ein','set up the app','a configuré l\'app','ha configurato l\'app'],invite:['ftoi admin','lud Admin ein','invited admin','a invité l\'admin','ha invitato l\'admin'],admin_join:['u bë admin','wurde Admin','became admin','est devenu admin','è diventato admin'],admin_remove:['hoqi adminin','entfernte Admin','removed admin','a retiré l\'admin','ha rimosso l\'admin'],pass:['ndryshoi fjalëkalimin','änderte das Passwort','changed the password','a changé le mot de passe','ha cambiato la password'],code:['ndryshoi kodin e familjes','änderte den Familiencode','changed the family code','a changé le code','ha cambiato il codice']},
 mainA:['Administrator kryesor','Haupt-Admin','Main admin','Admin principal','Admin principale'],inviteBtn:['Fto një admin të ri','Neuen Admin einladen','Invite a new admin','Inviter un nouvel admin','Invita un nuovo admin'],
 inviteT:['Dërgoja këtë kod personit. Ai e hap aplikacionin, zgjedh «Hyrja për administratorë» → «Kam një ftesë» dhe vendos vetë fjalëkalimin. Kodi vlen 7 ditë.','Schick diesen Code der Person. Sie öffnet die App, wählt «Anmeldung für Admins» → «Ich habe eine Einladung» und setzt selbst ihr Passwort. Der Code gilt 7 Tage.','Send this code to the person. They open the app, choose «Sign in for admins» → «I have an invitation» and set their own password. Valid for 7 days.','Envoyez ce code à la personne. Elle ouvre l\'app, choisit « Connexion admin » → « J\'ai une invitation » et définit son mot de passe. Valable 7 jours.','Invia questo codice alla persona. Apre l\'app, sceglie «Accesso admin» → «Ho un invito» e imposta la propria password. Valido 7 giorni.'],
 remove:['Hiq','Entfernen','Remove','Retirer','Rimuovi'],changePass:['Ndrysho fjalëkalimin tim','Mein Passwort ändern','Change my password','Changer mon mot de passe','Cambia la mia password'],oldpass:['Fjalëkalimi i tanishëm','Aktuelles Passwort','Current password','Mot de passe actuel','Password attuale'],
 codeT:['Kodi i familjes','Familiencode','Family code','Code de la famille','Codice della famiglia'],codeX:['Ky kod u jepet familjes dhe mysafirëve. Kur e ndryshon, të gjithë duhet ta marrin të riun.','Diesen Code erhalten Familie und Gäste. Wenn du ihn änderst, brauchen alle den neuen.','Family and guests get this code. If you change it, everyone needs the new one.','La famille et les invités reçoivent ce code. Si vous le changez, tous auront besoin du nouveau.','Famiglia e ospiti ricevono questo codice. Se lo cambi, tutti avranno bisogno di quello nuovo.'],
 setCode:['Vendos kodin e ri','Neuen Code setzen','Set new code','Définir le nouveau code','Imposta nuovo codice'],ok:['U ruajt','Gespeichert','Saved','Enregistré','Salvato'],role:['Roli','Rolle','Role','Rôle','Ruolo'],when:['Kur','Wann','When','Quand','Quando'],who:['Kush','Wer','Who','Qui','Chi'],
 choose:['A je ti njëri prej tyre?','Bist du eine dieser Personen?','Are you one of these people?','Êtes-vous l\'une de ces personnes ?','Sei una di queste persone?'],
 chooseT:['Nuk të gjetëm saktësisht. Zgjidh veten.','Wir haben dich nicht genau gefunden. Wähle dich aus.','We did not find you exactly. Choose yourself.','Nous ne vous avons pas trouvé exactement. Choisissez-vous.','Non ti abbiamo trovato esattamente. Scegli te stesso.'],
 noneOf:['Asnjë prej tyre – kërko qasje','Keine davon – Zugang anfragen','None of them – request access','Aucune – demander l\'accès','Nessuna – chiedi l\'accesso'],
 fa:['babai','Vater','father','père','padre'],gfa:['gjyshi','Grossvater','grandfather','grand-père','nonno'],
 sibQ:['Për siguri: shkruaj emrin e një vëllai ose motre tënde.','Zur Sicherheit: Schreib den Vornamen eines Bruders oder einer Schwester.','For safety: write the first name of one of your brothers or sisters.','Par sécurité : écrivez le prénom d\'un de vos frères ou sœurs.','Per sicurezza: scrivi il nome di un tuo fratello o di una tua sorella.'],
 sibL:['Emri i vëllait ose motrës','Vorname von Bruder oder Schwester','First name of brother or sister','Prénom du frère ou de la sœur','Nome del fratello o della sorella'],
 e_sibling:['Ky emër nuk përputhet. Provo një vëlla ose motër tjetër.','Dieser Name passt nicht. Versuch einen anderen Bruder oder eine andere Schwester.','That name does not match. Try another brother or sister.','Ce prénom ne correspond pas. Essayez un autre frère ou une autre sœur.','Questo nome non corrisponde. Prova un altro fratello o sorella.'],
 e_nosib:['Nuk mund të të verifikojmë automatikisht. Kërko qasje dhe administratori të konfirmon.','Wir können dich nicht automatisch prüfen. Frag den Zugang an, der Admin bestätigt dich.','We cannot check you automatically. Request access and the admin will confirm you.','Nous ne pouvons pas vous vérifier automatiquement. Demandez l\'accès, l\'admin vous confirmera.','Non possiamo verificarti automaticamente. Chiedi l\'accesso, l\'admin ti confermerà.'],
 req:['Kërko qasje','Zugang anfragen','Request access','Demander l\'accès','Chiedi l\'accesso'],
 reqT:['Administratori e sheh kërkesën dhe të lidh me veten tënde në pemë. Pastaj hyn me të njëjtat të dhëna.','Der Admin sieht die Anfrage und verknüpft dich mit deinem Eintrag im Baum. Danach meldest du dich mit denselben Angaben an.','The admin sees the request and links you to your entry in the tree. Then sign in with the same details.','L\'admin voit la demande et vous relie à votre fiche dans l\'arbre. Ensuite, connectez-vous avec les mêmes données.','L\'admin vede la richiesta e ti collega alla tua scheda nell\'albero. Poi accedi con gli stessi dati.'],
 reqNote:['Shënim për administratorin (p.sh. kush janë prindërit e tu)','Notiz für den Admin (z. B. wer deine Eltern sind)','Note for the admin (e.g. who your parents are)','Note pour l\'admin (p. ex. qui sont vos parents)','Nota per l\'admin (ad es. chi sono i tuoi genitori)'],
 reqOk:['Kërkesa u dërgua. Kur administratori të konfirmon, hyn me të njëjtat të dhëna.','Anfrage gesendet. Sobald der Admin dich bestätigt, meldest du dich mit denselben Angaben an.','Request sent. Once the admin confirms you, sign in with the same details.','Demande envoyée. Dès que l\'admin vous confirme, connectez-vous avec les mêmes données.','Richiesta inviata. Quando l\'admin ti conferma, accedi con gli stessi dati.'],
 t_acc:['Kërkesat','Anfragen','Requests','Demandes','Richieste'],
 accT:['Këta persona duan të hyjnë si anëtarë të familjes. Lidhi me personin e duhur në pemë.','Diese Personen möchten als Familienmitglied hinein. Verknüpfe sie mit der richtigen Person im Baum.','These people want to enter as family members. Link them to the right person in the tree.','Ces personnes veulent entrer comme membres de la famille. Reliez-les à la bonne personne.','Queste persone vogliono entrare come membri della famiglia. Collegale alla persona giusta.'],
 approve:['Lidhe dhe prano','Verknüpfen und zulassen','Link and allow','Relier et autoriser','Collega e consenti'],reject:['Refuzo','Ablehnen','Decline','Refuser','Rifiuta'],
 s_pending:['Në pritje','Offen','Waiting','En attente','In attesa'],s_approved:['U pranua','Zugelassen','Allowed','Autorisé','Consentito'],s_rejected:['U refuzua','Abgelehnt','Declined','Refusé','Rifiutato'],
 noReq:['Asnjë kërkesë.','Keine Anfragen.','No requests.','Aucune demande.','Nessuna richiesta.'],
 t_inv:['Ftesa','Einladung','Invitation','Invitation','Invito'],
 invLead:['Mesazh i gatshëm për WhatsApp me lidhjen, kodin dhe tre hapat. Kodin e shkruan këtu – nuk ruhet.','Fertige Nachricht für WhatsApp mit Link, Code und drei Schritten. Den Code tippst du hier ein – er wird nicht gespeichert.','A ready WhatsApp message with link, code and three steps. Type the code here – it is not stored.','Un message WhatsApp prêt avec lien, code et trois étapes. Tapez le code ici – il n\'est pas enregistré.','Un messaggio WhatsApp pronto con link, codice e tre passaggi. Scrivi qui il codice – non viene salvato.'],
 invCode:['Kodi i familjes (nuk ruhet)','Familiencode (wird nicht gespeichert)','Family code (not stored)','Code de la famille (non enregistré)','Codice della famiglia (non salvato)'],
 invLang:['Gjuhët e mesazhit','Sprachen der Nachricht','Message languages','Langues du message','Lingue del messaggio'],
 copy:['Kopjo','Kopieren','Copy','Copier','Copia'],copied:['U kopjua','Kopiert','Copied','Copié','Copiato'],
 img:['Shkarko udhëzimin si foto','Anleitung als Bild herunterladen','Download the guide as a picture','Télécharger le guide en image','Scarica la guida come immagine'],
 t_bak:['Sigurimi','Sicherung','Backup','Sauvegarde','Backup'],
 bakT:['Çdo muaj, më 1, ruhet automatikisht një kopje e të gjitha të dhënave. Mbahen 12 kopjet e fundit.','Jeden Monat am 1. wird automatisch eine Kopie aller Daten gespeichert. Die letzten 12 bleiben erhalten.','On the 1st of every month a copy of all data is saved automatically. The last 12 are kept.','Le 1er de chaque mois, une copie de toutes les données est enregistrée automatiquement. Les 12 dernières sont conservées.','Il 1° di ogni mese viene salvata automaticamente una copia di tutti i dati. Si conservano le ultime 12.'],
 bakNow:['Bëj kopje tani','Jetzt sichern','Back up now','Sauvegarder maintenant','Esegui backup ora'],bakDl:['Shkarko kopjen e fundit','Letzte Sicherung herunterladen','Download latest backup','Télécharger la dernière sauvegarde','Scarica l\'ultimo backup'],bakNone:['Ende asnjë kopje.','Noch keine Sicherung.','No backup yet.','Pas encore de sauvegarde.','Ancora nessun backup.'],
 appT:['Aplikacioni në telefon','App auf dem Handy','App on your phone','Application sur le téléphone','App sul telefono'],
 appIos:['iPhone: shtyp «Ndaj» poshtë, pastaj «Shto në ekranin kryesor».','iPhone: unten auf «Teilen» tippen, dann «Zum Home-Bildschirm».','iPhone: tap «Share» at the bottom, then «Add to Home Screen».','iPhone : touchez « Partager » en bas, puis « Sur l\'écran d\'accueil ».','iPhone: tocca «Condividi» in basso, poi «Aggiungi alla schermata Home».'],
 appAnd:['Android: menyja me tri pika lart, pastaj «Instalo aplikacionin».','Android: Menü mit den drei Punkten oben, dann «App installieren».','Android: the three-dot menu at the top, then «Install app».','Android : le menu à trois points en haut, puis « Installer l\'application ».','Android: il menu a tre punti in alto, poi «Installa app».'],
 install:['Instalo tani','Jetzt installieren','Install now','Installer maintenant','Installa ora'],
 pcT:['Për Windows dhe Mac','Für Windows und Mac','For Windows and Mac','Pour Windows et Mac','Per Windows e Mac'],
 pcX:['Një skedar i vetëm që hapet në çdo shfletues, edhe pa internet. Vetëm për ta parë – nuk mund të ndryshohet. Mos ia dërgo të huajve: përmban datat e lindjes.','Eine einzige Datei, die in jedem Browser öffnet, auch ohne Internet. Nur zum Ansehen – ändern geht nicht. Bitte nicht an Fremde weitergeben: Sie enthält die Geburtsdaten.','A single file that opens in any browser, even without internet. View only – it cannot be changed. Please do not pass it to strangers: it contains dates of birth.','Un seul fichier qui s\'ouvre dans tout navigateur, même sans internet. Lecture seule – aucune modification. Ne le transmettez pas à des inconnus : il contient les dates de naissance.','Un unico file che si apre in ogni browser, anche senza internet. Solo da guardare – non si può modificare. Non darlo a estranei: contiene le date di nascita.'],
 pcBtn:['Shkarko','Herunterladen','Download','Télécharger','Scarica'],
 share:['Ndaj me WhatsApp','Per WhatsApp teilen','Share via WhatsApp','Partager par WhatsApp','Condividi via WhatsApp'],linkT:['Lidhja për të gjithë','Link für alle','Link for everyone','Lien pour tous','Link per tutti'],
 imp:['Lexo të dhënat','Daten einlesen','Import data','Importer les données','Importa i dati'],
 impT:['Aplikacioni është gati, por ende pa të dhëna. Zgjidh skedarin me të dhënat e familjes (.json) nga kompjuteri yt.','Die App ist bereit, aber noch ohne Daten. Wähle die Datei mit den Familiendaten (.json) auf deinem Computer.','The app is ready but has no data yet. Choose the file with the family data (.json) on your computer.','L\'application est prête, mais sans données. Choisissez le fichier des données familiales (.json) sur votre ordinateur.','L\'app è pronta ma ancora senza dati. Scegli il file con i dati della famiglia (.json) sul tuo computer.'],
 impMain:['Të dhënat i lexon vetëm administratori kryesor.','Die Daten liest nur der Haupt-Admin ein.','Only the main admin can import the data.','Seul l\'admin principal peut importer les données.','Solo l\'admin principale può importare i dati.'],
 impPick:['Zgjidh skedarin','Datei wählen','Choose file','Choisir le fichier','Scegli il file'],
 impPrev:['{0} anëtarë · {1} foto dhe tekste','{0} Mitglieder · {1} Fotos und Texte','{0} members · {1} photos and texts','{0} membres · {1} photos et textes','{0} membri · {1} foto e testi'],
 impGo:['Lexo tani','Jetzt einlesen','Import now','Importer maintenant','Importa ora'],
 impWarn:['Të gjitha të dhënat zëvendësohen me ato të skedarit. Më parë bëhet automatikisht një kopje.','Alle Daten werden durch die Datei ersetzt. Vorher wird automatisch eine Sicherung gemacht.','All data will be replaced by the file. A backup is made automatically first.','Toutes les données seront remplacées par celles du fichier. Une sauvegarde est faite automatiquement avant.','Tutti i dati verranno sostituiti da quelli del file. Prima viene fatto automaticamente un backup.'],
 impOk:['U lexuan {0} anëtarë.','{0} Mitglieder eingelesen.','{0} members imported.','{0} membres importés.','{0} membri importati.'],
 e_badfile:['Ky skedar nuk ka të dhëna të familjes.','Diese Datei enthält keine Familiendaten.','This file contains no family data.','Ce fichier ne contient pas de données familiales.','Questo file non contiene dati della famiglia.'],
 lf_main:['Ndryshimet','Änderungen','Changes','Modifications','Modifiche'],lf_del:['Fshirjet','Löschungen','Deletions','Suppressions','Eliminazioni'],lf_tech:['Teknike','Technisch','Technical','Technique','Tecniche'],lf_all:['Të gjitha','Alle','All','Tout','Tutte'],
 lf_hid:['Të fshehurat','Ausgeblendete','Hidden','Masquées','Nascoste'],lf_back:['Kthehu te lista','Zurück zur Liste','Back to the list','Retour à la liste','Torna alla lista'],lf_hide:['Fshih','Ausblenden','Hide','Masquer','Nascondi'],lf_show:['Shfaq','Einblenden','Show','Afficher','Mostra'],
 lf_hall:['Fshih të gjitha këto ({0})','Alle diese ausblenden ({0})','Hide all of these ({0})','Masquer tout ceci ({0})','Nascondi tutte queste ({0})'],lf_none:['Asnjë hyrje këtu.','Hier gibt es keine Einträge.','No entries here.','Aucune entrée ici.','Nessuna voce qui.'],
 lf_hidok:['U fsheh.','Ausgeblendet.','Hidden.','Masqué.','Nascosto.'],lf_showok:['U shfaq përsëri.','Wieder eingeblendet.','Shown again.','Affiché à nouveau.','Mostrato di nuovo.'],
 n_title:['Njoftimet','Meldungen','Notifications','Notifications','Notifiche'],n_none:['Asgjë e re.','Nichts Neues.','Nothing new.','Rien de nouveau.','Niente di nuovo.'],
 n_contrib:['dërgoi një propozim','hat einen Vorschlag geschickt','sent a proposal','a envoyé une proposition','ha inviato una proposta'],n_bd:['dërgoi një ditëlindje','hat einen Geburtstag geschickt','sent a birthday','a envoyé un anniversaire','ha inviato un compleanno'],
 n_fb:['dha një mendim','hat eine Rückmeldung gegeben','gave feedback','a donné un avis','ha lasciato un parere'],n_acc:['kërkon qasje','bittet um Zugang','asks for access','demande l\'accès','chiede l\'accesso'],
 push_t:['Njoftime në telefon','Meldungen aufs Handy','Notifications on the phone','Notifications sur le téléphone','Notifiche sul telefono'],
 push_x:['Merr njoftim menjëherë, edhe kur aplikacioni është i mbyllur.','Sofort benachrichtigt werden, auch wenn die App zu ist.','Get notified at once, even when the app is closed.','Soyez averti tout de suite, même quand l\'app est fermée.','Ricevi subito una notifica, anche con l\'app chiusa.'],
 push_on:['Aktivizo','Einschalten','Turn on','Activer','Attiva'],push_off:['Çaktivizo','Ausschalten','Turn off','Désactiver','Disattiva'],push_test:['Dërgo provë','Test senden','Send a test','Envoyer un test','Invia una prova'],
 push_ok:['Aktiv në këtë pajisje.','Auf diesem Gerät eingeschaltet.','On for this device.','Activé sur cet appareil.','Attivo su questo dispositivo.'],push_test_ok:['Prova u dërgua.','Test gesendet.','Test sent.','Test envoyé.','Prova inviata.'],
 push_no:['Ky shfletues nuk i mbështet njoftimet. Përdor Chrome.','Dieser Browser kann keine Meldungen. Bitte Chrome verwenden.','This browser cannot show notifications. Please use Chrome.','Ce navigateur ne gère pas les notifications. Utilisez Chrome.','Questo browser non supporta le notifiche. Usa Chrome.'],
 push_ios:['Në iPhone: hape faqen në Safari, pastaj Ndaj › «Shto në ekranin bazë». Hape aplikacionin nga ekrani dhe aktivizo njoftimet këtu.','Auf dem iPhone: Seite in Safari öffnen, dann Teilen › «Zum Home-Bildschirm». App vom Home-Bildschirm öffnen und hier einschalten.','On iPhone: open the page in Safari, then Share › «Add to Home Screen». Open the app from the Home Screen and turn it on here.','Sur iPhone : ouvrez la page dans Safari, puis Partager › « Sur l\'écran d\'accueil ». Ouvrez l\'app depuis l\'écran et activez ici.','Su iPhone: apri la pagina in Safari, poi Condividi › «Aggiungi alla schermata Home». Apri l\'app dalla Home e attiva qui.'],
 push_apk:['Në aplikacionin APK nuk ka njoftime. Hape faqen në Chrome dhe instaloje nga atje.','In der APK gibt es keine Meldungen. Öffne die Seite in Chrome und installiere sie von dort.','The APK cannot show notifications. Open the page in Chrome and install it from there.','L\'APK ne gère pas les notifications. Ouvrez la page dans Chrome et installez-la depuis là.','L\'APK non supporta le notifiche. Apri la pagina in Chrome e installala da lì.'],
 push_denied:['Njoftimet janë bllokuar te cilësimet e shfletuesit.','Meldungen sind in den Browser-Einstellungen gesperrt.','Notifications are blocked in the browser settings.','Les notifications sont bloquées dans les réglages du navigateur.','Le notifiche sono bloccate nelle impostazioni del browser.']
};
const L=(k,...a)=>{let s=(W[k]||[k])[LANGS.indexOf(lang)]??W[k][0];a.forEach((v,i)=>s=s.split('{'+i+'}').join(v));return s};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Verbindung ---------- */
async function rpc(fn,args){let r;try{r=await fetch(CFG.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:CFG.key,Authorization:'Bearer '+CFG.key,'Content-Type':'application/json'},body:JSON.stringify(args||{})})}catch(e){const er=new Error('net');er.code='net';throw er}
  const tx=await r.text();if(!r.ok){let m='error';try{m=JSON.parse(tx).message||m}catch(e){}const er=new Error(m);er.code=m;throw er}return tx?JSON.parse(tx):null}
let SESS=get(LSK);const tok=()=>SESS&&SESS.token;
function errText(e){const c=(e&&e.code)||'';return W['e_'+c]?L('e_'+c):c==='forbidden'?L('e_admin'):(c||'Error')}
function expired(){put(LSK,null);SESS=null;location.reload()}
async function call(fn,args){try{return await rpc(fn,{p_token:tok(),...(args||{})})}catch(e){if(e.code==='session')expired();throw e}}
/* Datei einlesen (erste Einrichtung oder Sicherung zurückholen) */
function badFile(){const e=new Error('badfile');e.code='badfile';return e}
async function readImport(file){let d;try{d=JSON.parse(await file.text())}catch(e){throw badFile()}
  if(d&&d.data&&Array.isArray(d.data.persons))d=d.data;
  if(!d||!Array.isArray(d.persons))throw badFile();
  const persons=d.persons.filter(p=>p&&typeof p==='object').map(p=>p.data&&typeof p.data==='object'&&!Array.isArray(p.data)&&Object.keys(p).every(k=>k==='id'||k==='data')?{...p.data,id:p.id}:p).filter(p=>p.id);
  if(!persons.length)throw badFile();
  const out={persons};if(d.meta&&typeof d.meta==='object'&&!Array.isArray(d.meta))out.meta=d.meta;if(Array.isArray(d.assets))out.assets=d.assets;return out}
function pickFile(){return new Promise(ok=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.style.display='none';document.body.appendChild(i);
  i.onchange=()=>{ok(i.files&&i.files[0]||null);i.remove()};i.oncancel=()=>{ok(null);i.remove()};i.click()})}

/* ---------- Anmeldung ---------- */
const box=document.createElement('div');box.id='tfLogin';
function shell(inner){return `<div class="lg-card"><div class="lg-top"><div class="lg-wm">Trungu <b>Familjar</b></div><div class="lg-langs">${LANGS.map(l=>`<button data-ll="${l}" class="${l===lang?'on':''}">${l.toUpperCase()}</button>`).join('')}</div></div>${inner}</div>`}
function field(id,label,type,extra){return `<label class="lg-f"><span>${esc(label)}</span><input id="${id}" type="${type||'text'}" ${extra||''}></label>`}
let mode=new URLSearchParams(location.search).get('setup')?'setup':'main';
const LG={code:'',first:'',last:'',father:'',cand:[],pick:'',offer:false};
function render(msg,good){const m=msg?`<p class="${good?'lg-ok':'lg-err'}" role="alert">${esc(msg)}</p>`:'';const vv=k=>esc(LG[k]||'');
  if(mode==='main')box.innerHTML=shell(`<h1>${esc(L('title'))}</h1><p class="lg-lead">${esc(L('lead'))}</p>${m}
    <form id="lg_main" autocomplete="on">${field('lg_code',L('code'),'password',`autocomplete="current-password" required value="${vv('code')}"`)}
      <div class="lg-row">${field('lg_first',L('first'),'text',`autocomplete="given-name" required value="${vv('first')}"`)}${field('lg_last',L('last'),'text',`autocomplete="family-name" value="${vv('last')}"`)}</div>
      ${field('lg_father',L('father'),'text',`autocomplete="off" value="${vv('father')}"`)}<p class="lg-hint">${esc(L('fatherT'))}</p>
      <button class="lg-btn" type="submit">${esc(L('go'))}</button></form>
    ${LG.offer?`<button class="lg-link" data-mode="req">${esc(L('req'))}</button>`:''}
    <button class="lg-link" data-mode="admin">${esc(L('admin'))}</button>`);
  else if(mode==='choose')box.innerHTML=shell(`<h1>${esc(L('choose'))}</h1><p class="lg-lead">${esc(L('chooseT'))}</p>${m}
    <div class="lg-cands">${LG.cand.map(c=>`<button class="lg-cand" data-pick="${esc(c.id)}"><b>${esc([c.n,c.ln].filter(Boolean).join(' '))}</b><small>${esc([c.fa?L('fa')+': '+c.fa:'',c.gfa?L('gfa')+': '+c.gfa:''].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>
    <button class="lg-link" data-mode="req">${esc(L('noneOf'))}</button><button class="lg-link" data-mode="main">${esc(L('back'))}</button>`);
  else if(mode==='sib'){const c=LG.cand.find(x=>x.id===LG.pick)||{};box.innerHTML=shell(`<h1>${esc([c.n,c.ln].filter(Boolean).join(' '))}</h1><p class="lg-lead">${esc(L('sibQ'))}</p>${m}
    <form id="lg_sib">${field('lg_sibn',L('sibL'),'text','autocomplete="off" required')}<button class="lg-btn" type="submit">${esc(L('go'))}</button></form>
    <button class="lg-link" data-mode="req">${esc(L('req'))}</button><button class="lg-link" data-mode="choose">${esc(L('back'))}</button>`)}
  else if(mode==='req')box.innerHTML=shell(`<h1>${esc(L('req'))}</h1><p class="lg-lead">${esc(L('reqT'))}</p>${m}
    <form id="lg_req">${LG.code?'':field('lr_code',L('code'),'password','autocomplete="current-password" required')}
      <div class="lg-row">${field('lr_first',L('first'),'text',`required value="${vv('first')}"`)}${field('lr_last',L('last'),'text',`value="${vv('last')}"`)}</div>
      ${field('lr_father',L('father'),'text',`required value="${vv('father')}"`)}
      <label class="lg-f"><span>${esc(L('reqNote'))}</span><textarea id="lr_note" maxlength="300" rows="3"></textarea></label>
      <button class="lg-btn" type="submit">${esc(L('req'))}</button></form><button class="lg-link" data-mode="main">${esc(L('back'))}</button>`);
  else if(mode==='admin')box.innerHTML=shell(`<h1>${esc(L('admin'))}</h1>${m}<form id="lg_admin">${field('la_name',L('aname'),'text','autocomplete="username" required')}${field('la_pass',L('pass'),'password','autocomplete="current-password" required')}<button class="lg-btn" type="submit">${esc(L('go'))}</button></form>
    <button class="lg-link" data-mode="invite">${esc(L('invite'))}</button><button class="lg-link" data-mode="main">${esc(L('back'))}</button>`);
  else if(mode==='invite')box.innerHTML=shell(`<h1>${esc(L('invite'))}</h1>${m}<form id="lg_inv">${field('li_name',L('aname'),'text','autocomplete="username" required')}${field('li_code',L('invcode'),'text','autocomplete="off" required')}${field('li_pass',L('newpass'),'password','autocomplete="new-password" minlength="8" required')}<button class="lg-btn" type="submit">${esc(L('go'))}</button></form><button class="lg-link" data-mode="admin">${esc(L('back'))}</button>`);
  else box.innerHTML=shell(`<h1>${esc(L('setup'))}</h1><p class="lg-lead">${esc(L('setupT'))}</p>${m}<form id="lg_setup">${field('ls_name',L('aname'),'text','autocomplete="username" required')}${field('ls_pass',L('newpass'),'password','autocomplete="new-password" minlength="8" required')}${field('ls_code',L('newcode'),'text','autocomplete="off" minlength="6" required')}<button class="lg-btn" type="submit">${esc(L('go'))}</button></form>`);
  const f=[...box.querySelectorAll('input')].find(i=>!i.value);f&&setTimeout(()=>f.focus(),50)}
box.addEventListener('click',e=>{const l=e.target.closest('[data-ll]');if(l){lang=l.dataset.ll;put('tf.lang',lang);IMP?importScreen():render();return}
  const pk=e.target.closest('[data-pick]');if(pk){LG.pick=pk.dataset.pick;mode='sib';render();return}
  const md=e.target.closest('[data-mode]');if(md){mode=md.dataset.mode;render()}});
function signedIn(r,isSetup){SESS=r;put(LSK,r);if(isSetup)history.replaceState(null,'',location.pathname);boot()}
box.addEventListener('submit',async e=>{e.preventDefault();const v=id=>((box.querySelector('#'+id)||{}).value||'').trim();const btn=box.querySelector('.lg-btn');btn.disabled=true;btn.textContent=L('loading');const id=e.target.id;
  try{let r;
    if(id==='lg_main'){Object.assign(LG,{code:(box.querySelector('#lg_code')||{}).value||'',first:v('lg_first'),last:v('lg_last'),father:v('lg_father'),pick:''});
      r=await rpc('tf_login',{p_code:LG.code,p_first:LG.first,p_last:LG.last,p_father:LG.father});
      if(r&&r.choose){LG.cand=r.choose;mode='choose';render();return}signedIn(r);return}
    if(id==='lg_sib'){try{r=await rpc('tf_login',{p_code:LG.code,p_first:LG.first,p_last:LG.last,p_father:LG.father,p_pick:LG.pick,p_sib:v('lg_sibn')})}
      catch(x){if(x.code==='nosib'){mode='req';render(L('e_nosib'));return}throw x}signedIn(r);return}
    if(id==='lg_req'){const code=LG.code||(box.querySelector('#lr_code')||{}).value||'';Object.assign(LG,{first:v('lr_first'),last:v('lr_last'),father:v('lr_father')});
      if(!LG.first||!LG.father){render(L('e_name'));return}
      await rpc('tf_access_add',{p_code:code,p_first:LG.first,p_last:LG.last,p_father:LG.father,p_note:v('lr_note')});LG.code=code;LG.offer=false;mode='main';render(L('reqOk'),true);return}
    if(id==='lg_admin')r=await rpc('tf_admin_login',{p_name:v('la_name'),p_pass:(box.querySelector('#la_pass')||{}).value||''});
    else if(id==='lg_inv')r=await rpc('tf_admin_join',{p_name:v('li_name'),p_invite:v('li_code'),p_pass:(box.querySelector('#li_pass')||{}).value||''});
    else r=await rpc('tf_setup',{p_key:new URLSearchParams(location.search).get('setup'),p_name:v('ls_name'),p_pass:(box.querySelector('#ls_pass')||{}).value||'',p_code:v('ls_code')});
    signedIn(r,id==='lg_setup')}
  catch(x){if(x.code==='family'){LG.offer=true}render(errText(x))}});

/* ---------- Daten-Brücke (gleiche Schnittstelle wie in der Artefakt-Version) ---------- */
let DATA=null;const subs={meta:[],persons:[],kontribute:[],pershtypje:[]};const extra={kontribute:[],pershtypje:[]};
const snap=(id,d)=>({id,exists:!!d,data:()=>d,metadata:{fromCache:false}});
const kidName=p=>window.TF&&window.TF.kidW?window.TF.kidW(p):window.TF&&window.TF.t?window.TF.t('kid_hidden'):'Fëmijë';
function persons(){return DATA.persons.map(p=>p.hid?{...p,n:kidName(p)}:p)}
function emit(k){if(k==='meta'){subs.meta.forEach(cb=>cb(snap('info',DATA.meta)));return}
  const list=k==='persons'?persons():extra[k];const docs=list.map(x=>snap(x.id,x));subs[k].forEach(cb=>cb({docs,size:docs.length,metadata:{fromCache:false}}))}
async function reload(){const d=await call('tf_data');DATA=d;emit('meta');emit('persons');if(SESS.role==='admin'){try{extra.kontribute=await call('tf_contrib_list');extra.pershtypje=await call('tf_fb_list');emit('kontribute');emit('pershtypje')}catch(e){}}else if(SESS.role==='family'){try{extra.kontribute=await call('tf_contrib_mine');emit('kontribute')}catch(e){}}}
const fail=()=>Promise.reject(new Error('forbidden'));
const db={
  doc(path){const [col,id]=path.split('/');return{
    onSnapshot(cb){if(col==='meta'){subs.meta.push(cb);setTimeout(()=>cb(snap('info',DATA.meta)),0)}return()=>{}},
    get(){return Promise.resolve(col==='meta'?snap('info',DATA.meta):snap(id,(DATA.persons.find(p=>p.id===id))||null))},
    async set(data){
      if(col==='persons'){await call('tf_put',{p_id:id,p_data:data});const i=DATA.persons.findIndex(p=>p.id===id);const row={...data,id};if(i>=0)DATA.persons[i]=row;else DATA.persons.push(row);emit('persons');return}
      if(col==='meta'){const ch={};for(const k in data)if(JSON.stringify(data[k])!==JSON.stringify(DATA.meta[k]))ch[k]=data[k];if(!Object.keys(ch).length)return;await call('tf_meta_set',{p_meta:ch});DATA.meta={...DATA.meta,...ch};emit('meta');return}
      if(col==='kontribute'){await call('tf_contrib_add',{p_id:id,p_data:data});if(SESS.role==='family'){extra.kontribute=[{...data,id,st:'pending'},...extra.kontribute.filter(x=>x.id!==id)];emit('kontribute')}if(SESS.role==='admin'){const i=extra.kontribute.findIndex(x=>x.id===id);const row={...data,id};if(i>=0)extra.kontribute[i]=row;else extra.kontribute.unshift(row);emit('kontribute')}return}
      if(col==='pershtypje'){await call('tf_fb_add',{p_id:id,p_data:data});if(SESS.role==='admin'){extra.pershtypje.unshift({...data,id});emit('pershtypje')}return}
      return fail()},
    update(data){return this.set(data)},
    async delete(){
      if(col==='persons'){await call('tf_del',{p_id:id});DATA.persons=DATA.persons.filter(p=>p.id!==id);emit('persons');return}
      if(col==='kontribute'){await call('tf_contrib_del',{p_id:id});extra.kontribute=extra.kontribute.filter(x=>x.id!==id);emit('kontribute');return}
      if(col==='pershtypje'){await call('tf_fb_del',{p_id:id});extra.pershtypje=extra.pershtypje.filter(x=>x.id!==id);emit('pershtypje');return}
      return fail()}}},
  collection(c){return{onSnapshot(cb){if(subs[c]){subs[c].push(cb);setTimeout(()=>emit(c),0)}return()=>{}}}}
};
const dl={save(o){const b=o.data instanceof Blob?o.data:new Blob([o.data],{type:o.mimeType||''});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=String(o.filename);document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000);return Promise.resolve({status:'saved'})}};
const user={canEdit:()=>Promise.resolve(SESS.role==='admin'),can:k=>Promise.resolve(SESS.role!=='guest'),isOwner:()=>Promise.resolve(!!SESS.main)};
window.TF_SHIM={use:n=>Promise.resolve(n==='db'?db:n==='downloads'?(SESS.role==='guest'?null:dl):n==='user'?user:null)};

/* ---------- Start nach der Anmeldung ---------- */
const ALLOW={guest:['ballina','pema','anetaret','lidhja','posteri','libri','rreth','llogaria'],family:['ballina','pema','anetaret','lidhja','posteri','libri','rreth','llogaria','kontribute','statistika','datat']};
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.body.appendChild(s)})}
let IMP=false,PEND=null,IMPOK=0;
function importScreen(msg,good){const main=!!(DATA&&DATA.main);const m=msg?`<p class="${good?'lg-ok':'lg-err'}" role="alert">${esc(msg)}</p>`:'';
  box.innerHTML=shell(`<h1>${esc(L('imp'))}</h1><p class="lg-lead">${esc(main?L('impT'):L('impMain'))}</p>${m}
    ${main?(PEND?`<button class="lg-btn" id="imp_go">${esc(L('impGo'))}</button><button class="lg-link" id="imp_pick">${esc(L('impPick'))}</button>`:`<button class="lg-btn" id="imp_pick">${esc(L('impPick'))}</button>`):''}
    <button class="lg-link" id="imp_out">${esc(L('logout'))}</button>`);
  box.querySelector('#imp_pick')?.addEventListener('click',async()=>{const f=await pickFile();if(!f)return;
    try{PEND=await readImport(f);importScreen(L('impPrev',PEND.persons.length,(PEND.assets||[]).length)+' · '+f.name,true)}catch(x){PEND=null;importScreen(errText(x))}});
  box.querySelector('#imp_go')?.addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;b.textContent=L('loading');
    try{const r=await call('tf_import',{p_data:PEND});PEND=null;IMPOK=r&&r.persons||0;boot()}catch(x){importScreen(errText(x))}});
  box.querySelector('#imp_out')?.addEventListener('click',async()=>{try{await rpc('tf_logout',{p_token:tok()})}catch(e){}put(LSK,null);location.reload()})}
async function boot(){
  box.innerHTML=`<div class="lg-wait"><div class="lg-wm">Trungu <b>Familjar</b></div><p>${esc(L('loading'))}</p></div>`;
  try{DATA=await call('tf_data');SESS={...SESS,role:DATA.role,name:DATA.name,main:DATA.main};put(LSK,SESS)}catch(e){if(e.code!=='session'){render(errText(e))}return}
  if(DATA.role==='admin'&&!(DATA.persons||[]).length){IMP=true;importScreen();return}IMP=false;
  window.TF_navAllow=v=>SESS.role==='admin'||(ALLOW[SESS.role]||ALLOW.guest).includes(v);
  window.TF_dlMode=SESS.role==='guest'?'none':SESS.role==='family'?'limited':'all';
  document.documentElement.dataset.role=SESS.role;
  try{const as=await call('tf_assets_get');window.TF_FILES=window.TF_FILES||{};for(const a of as){if(a.mime==='text/javascript'){(window.TF_SRC=window.TF_SRC||{})[a.name]=a.body;await loadScript(URL.createObjectURL(new Blob([a.body],{type:'text/javascript'})))}else window.TF_FILES['art/'+a.name]=`data:${a.mime};base64,${a.body}`}}catch(e){console.warn('assets',e)}
  for(const s of CFG.scripts)await loadScript(s);
  box.remove();extend();
  if(IMPOK&&window.TF){window.TF.toast(L('impOk',IMPOK));IMPOK=0}
  if(window.TF){const S2=window.TF.S,T=tok(),ov=get(MEK);let me=DATA.me||DATA.person_id||'',how=DATA.me_how||(me?'login':'');
    if(ov&&ov.t===T){me=ov.id||'';how='own'}S2.meGuess='';if(how==='guess'){S2.meGuess=me;me=''}
    S2.me=me;S2.meHow=how;window.TF.LS.set('me',me);if(S2.loaded)try{window.TF.renderChrome();window.TF.renderView(false)}catch(e){}}
  window.TF_onMe=id=>{put(MEK,{t:tok(),id:id||''});if(SESS.role==='admin')call('tf_me_set',{p_person:id||''}).catch(()=>{})};
  if(SESS.role==='family')reload().catch(()=>{});
  setInterval(()=>{if(document.visibilityState==='visible')reload().catch(()=>{})},120000);
}

let INST=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();INST=e;window.TF&&window.TF.S&&window.TF.S.view==='llogaria'&&window.TF.renderView(false)});
if('serviceWorker' in navigator&&location.protocol==='https:')window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
/* ---------- Konto- und Admin-Seiten ---------- */
function extend(){const TF=window.TF;if(!TF)return;const {RV,ico,toast,renderView,dialog}=TF;
  const ROLE={guest:L('r_guest'),family:L('r_family'),admin:L('r_admin')};
  RV.llogaria=()=>`<div class="ph"><div><h1>${esc(TF.t('nav_llogaria'))}</h1></div></div>
    <div class="card acc"><div class="acc-h">${ico('llogaria')}<div><small class="muted">${esc(L('you'))}</small><b>${esc(SESS.name||'')}</b><span class="badge">${esc(ROLE[SESS.role]||'')}</span></div></div>
    <p class="muted">${esc(SESS.role==='guest'?L('guestNote'):SESS.role==='family'?L('famNote'):'')}</p>
    <div class="seg wrap" style="margin:6px 0 14px">${LANGS.map(l=>`<button data-lang="${l}" class="${TF.lang===l?'on':''}">${{sq:'Shqip',de:'Deutsch',en:'English',fr:'Français',it:'Italiano'}[l]}</button>`).join('')}</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn line" id="acc_out">${ico('logout')}${esc(L('logout'))}</button></div></div>
    ${matchMedia('(display-mode: standalone)').matches?'':`<div class="card acc" style="margin-top:16px"><h3>${esc(L('appT'))}</h3><p class="muted">${esc(/iphone|ipad|ipod/i.test(navigator.userAgent)?L('appIos'):L('appAnd'))}</p>${INST?`<button class="btn" id="acc_inst">${ico('download')}${esc(L('install'))}</button>`:''}</div>`}
    ${SESS.role!=='guest'&&window.TF_buildOffline?`<div class="card acc" style="margin-top:16px"><h3>${esc(L('pcT'))}</h3><p class="muted">${esc(L('pcX'))}</p><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn" id="acc_pc">${ico('download')}${esc(L('pcBtn'))}</button><span class="muted" id="acc_pcst" style="font-size:14px"></span></div></div>`:''}`;
  RV.llogaria_after=v=>{v.querySelector('#acc_out').onclick=async()=>{try{await rpc('tf_logout',{p_token:tok()})}catch(e){}put(LSK,null);location.reload()};
    v.querySelector('#acc_inst')?.addEventListener('click',async()=>{if(!INST)return;INST.prompt();try{await INST.userChoice}catch(e){}INST=null;renderView(false)});
    v.querySelector('#acc_pc')?.addEventListener('click',async e=>{const b=e.currentTarget,st=v.querySelector('#acc_pcst');b.disabled=true;
      try{const r=await window.TF_buildOffline(m=>{st.textContent=m},{full:true});st.textContent=TF.t('off_done',r.count,(r.size/1048576).toFixed(1));await TF.saveFile(r.name,new Blob([r.html],{type:'text/html'}));TF.confetti()}catch(x){console.warn(x);st.textContent=TF.t('off_fail')}b.disabled=false})};
  let tab='log',cache={},logF='main',logHid=false;
  const TECH=['import','backup','setup','invite','admin_join','admin_remove','pass','code','access'];
  const logCat=x=>(x.who==='Claude'||TECH.includes(x.action))?'tech':x.action==='del'?'del':'main';
  const logRows=()=>{const all=cache.log||[];const vis=all.filter(x=>!!x.hid===logHid);return {all,vis,list:vis.filter(x=>logF==='all'||logCat(x)===logF)}};
  const VIEWT=['kontribute','importo','cilesimet'];
  const nCount={contrib:0,acc:0,fb:0};
  const ADM=()=>[['log',L('t_log')],['kontribute',TF.t('nav_kontribute')],['acc',L('t_acc')],['importo',TF.t('nav_importo')],['inv',L('t_inv')],['logins',L('t_logins')],['admins',L('t_admins')],['bak',L('t_bak')],['cilesimet',TF.t('nav_cilesimet')]];
  const AD5={log:['Ndryshimet e fundit në pemë','Letzte Änderungen im Baum','Latest changes in the tree','Dernières modifications','Ultime modifiche'],kontribute:['Propozime nga familja','Vorschläge der Familie','Suggestions from the family','Propositions de la famille','Proposte della famiglia'],acc:['Kërkesa për hyrje','Zugangsanfragen','Access requests','Demandes d’accès','Richieste di accesso'],importo:['Ngjit mesazhe nga WhatsApp','Nachrichten aus WhatsApp einlesen','Read messages from WhatsApp','Lire des messages WhatsApp','Leggi messaggi da WhatsApp'],inv:['Fto anëtarë të rinj','Neue Mitglieder einladen','Invite new members','Inviter de nouveaux membres','Invita nuovi membri'],logins:['Kush hyri dhe kur','Wer sich wann angemeldet hat','Who signed in and when','Qui s’est connecté et quand','Chi è entrato e quando'],admins:['Kush mund të ndihmojë','Wer mithelfen darf','Who may help','Qui peut aider','Chi può aiutare'],bak:['Kopje rezervë','Sicherungen','Backups','Sauvegardes','Backup'],cilesimet:['Emri, fshati, rregullat','Name, Dorf, Regeln','Name, village, rules','Nom, village, règles','Nome, villaggio, regole']};
  let admList=true,admLay=null;const admMob=()=>matchMedia('(max-width:760px)').matches;
  const admCnt=k=>k==='kontribute'?nCount.contrib:k==='acc'?nCount.acc:0;
  const admListHTML=()=>`<div class="ph"><div><h1>${esc(TF.t('nav_admini'))}</h1></div></div><div class="admlist">${ADM().map((x,i)=>[x,i]).sort((a,b)=>(admCnt(b[0][0])>0)-(admCnt(a[0][0])>0)||a[1]-b[1]).map(([[k,l]])=>`<button data-adm="${k}" data-admopen="1"><span><b>${esc(l)}</b><small>${esc((AD5[k]||[])[LANGS.indexOf(TF.lang)]||(AD5[k]||[''])[0])}</small></span>${admCnt(k)?`<span class="cnt">${admCnt(k)}</span>`:''}</button>`).join('')}</div>`;
  document.addEventListener('click',e=>{if(e.target.closest('[data-admlist]')){e.preventDefault();if(admLay){const f=admLay;admLay=null;f()}admList=true;renderView(false)}},true);
  const admBar0=act=>`<div class="ph"><div><h1>${esc(TF.t('nav_admini'))}</h1></div></div><div class="seg admtabs" role="tablist">${ADM().map(([k,l])=>`<button data-adm="${k}" role="tab" aria-selected="${act===k}" class="${act===k?'on':''}">${esc(l)}${k==='kontribute'&&nCount.contrib?`<span class="cnt n">${nCount.contrib}</span>`:''}${k==='acc'&&nCount.acc?`<span class="cnt n">${nCount.acc}</span>`:''}</button>`).join('')}</div>`;
  const admBar=act=>!admMob()?admBar0(act):admList?admListHTML():`<button class="admback" data-admlist="1">‹ ${esc(TF.t('nav_admini'))}</button><div class="ph" style="margin-top:0"><div><h1>${esc((ADM().find(x=>x[0]===act)||[0,''])[1])}</h1></div></div>`;
  const tabScroll=v=>{const b=v&&v.querySelector('.admtabs .on');if(b&&b.parentElement.scrollWidth>b.parentElement.clientWidth)b.parentElement.scrollLeft=b.offsetLeft-b.parentElement.clientWidth/2+b.offsetWidth/2};
  window.TF_navHide=v=>SESS.role==='admin'&&VIEWT.includes(v);
  VIEWT.forEach(k=>{const o=RV[k];if(!o||o.__adm)return;const w=()=>SESS.role==='admin'?admBar(k)+(admMob()&&admList?'':`<div class="adm-sub">${o()}</div>`):o();w.__adm=1;RV[k]=w;
    const oa=RV[k+'_after'];RV[k+'_after']=(v,...a)=>{oa&&oa(v,...a);if(SESS.role==='admin')tabScroll(v)}});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-adm]');if(!b)return;e.preventDefault();const k=b.dataset.adm;
    if(admMob()){admList=false;if(!admLay&&TF.layerOpen)admLay=TF.layerOpen('admlist',()=>{admLay=null;admList=true;renderView(false);return true})}
    if(VIEWT.includes(k)){TF.go(k);return}tab=k;if(TF.S.view!=='admini'){TF.go('admini');return}if(tab==='inv')renderView(false);else load()});
  const fmt=d=>{try{return new Date(d).toLocaleString({sq:'sq-AL',de:'de-CH',en:'en-GB',fr:'fr-CH',it:'it-CH'}[TF.lang]||'de-CH',{dateStyle:'short',timeStyle:'short'})}catch(e){return d}};
  const pname=(x)=>{const d=x.after||x.before||{};return [d.n,d.ln].filter(Boolean).join(' ')};
  const diff=x=>{if(!x.before||!x.after)return '';const out=[];const ks=new Set([...Object.keys(x.before),...Object.keys(x.after)]);ks.forEach(k=>{if(['t','c','id'].includes(k))return;const a=x.before[k],b=x.after[k];if(JSON.stringify(a)!==JSON.stringify(b))out.push(`${k}: ${a??'–'} → ${b??'–'}`)});return out.slice(0,6).join(' · ')};
  const act=x=>x.action==='put'?(x.before?L('a_put'):L('a_new')):x.action==='del'?L('a_del'):x.action==='meta'?L('a_meta'):x.action==='undo'?L('a_undo'):((W.a_other[x.action]||[x.action])[LANGS.indexOf(TF.lang)]||x.action);
  async function load(){try{if(tab==='acc')cache.acc=await call('tf_access_list');if(tab==='bak')cache.bak=await call('tf_backup_info');if(tab==='log')cache.log=await call('tf_log_list',{p_limit:400});if(tab==='logins')cache.logins=await call('tf_logins_list');if(tab==='admins')cache.admins=await call('tf_admins_list')}catch(e){toast(errText(e))}renderView(false)}
  const invText=(code,langs)=>{const url=location.origin+location.pathname;const tt=(TF.S.meta&&TF.S.meta.title)||'';const c=code||'……';
    const M={sq:`Trungu Familjar${tt?' – '+tt:''}\nPema e familjes sonë tani është në internet.\n1. Hap lidhjen: ${url}\n2. Shkruaj kodin e familjes: ${c}\n3. Shkruaj emrin, mbiemrin dhe emrin e babait. Kështu hyn si anëtar i familjes dhe sheh gjithçka.\nNë telefon: «Shto në ekranin kryesor» – dhe e ke si aplikacion.`,
      de:`Trungu Familjar${tt?' – '+tt:''}\nUnser Familienbaum ist jetzt online.\n1. Öffne den Link: ${url}\n2. Gib den Familiencode ein: ${c}\n3. Gib Vorname, Nachname und den Vornamen deines Vaters ein. So kommst du als Familienmitglied hinein und siehst alles.\nAuf dem Handy: «Zum Home-Bildschirm» – dann hast du es wie eine App.`,
      en:`Trungu Familjar${tt?' – '+tt:''}\nOur family tree is now online.\n1. Open the link: ${url}\n2. Enter the family code: ${c}\n3. Enter your first name, surname and your father's first name. This way you enter as a family member and see everything.\nOn your phone: «Add to Home Screen» – then you have it like an app.`,
      fr:`Trungu Familjar${tt?' – '+tt:''}\nNotre arbre de famille est maintenant en ligne.\n1. Ouvrez le lien : ${url}\n2. Saisissez le code de la famille : ${c}\n3. Saisissez votre prénom, votre nom et le prénom de votre père. Vous entrez ainsi comme membre de la famille et voyez tout.\nSur le téléphone : « Sur l'écran d'accueil » – et vous l'avez comme une application.`,
      it:`Trungu Familjar${tt?' – '+tt:''}\nIl nostro albero di famiglia ora è online.\n1. Apri il link: ${url}\n2. Inserisci il codice della famiglia: ${c}\n3. Inserisci nome, cognome e il nome di tuo padre. Così entri come membro della famiglia e vedi tutto.\nSul telefono: «Aggiungi alla schermata Home» – e lo hai come un'app.`};
    return langs.map(l=>M[l]).join('\n\n— — —\n\n')};
  let invLangs=['sq','de'],invCode='';
  function invImage(code){const W2=1080,H2=1350,c=document.createElement('canvas');c.width=W2;c.height=H2;const x=c.getContext('2d');const cs=getComputedStyle(document.documentElement);
    const red='#8a1c2b',ink='#1f1a17',paper='#f6f0e6';void cs;x.fillStyle=paper;x.fillRect(0,0,W2,H2);x.fillStyle=red;x.fillRect(0,0,W2,18);x.fillRect(0,H2-18,W2,18);
    const F=(w,s)=>`${w} ${s}px "Cormorant Garamond", Georgia, serif`,I=(w,s)=>`${w} ${s}px Inter, Arial, sans-serif`;x.textAlign='center';x.fillStyle=ink;x.font=F(700,84);x.fillText('Trungu Familjar',W2/2,170);
    const tt=(TF.S.meta&&TF.S.meta.title)||'';if(tt){x.font=F(500,52);x.fillStyle=red;x.fillText(tt,W2/2,240)}
    const wrap=(txt,maxW)=>{const w=txt.split(' ');const out=[];let ln='';w.forEach(q=>{const t2=ln?ln+' '+q:q;if(x.measureText(t2).width>maxW&&ln){out.push(ln);ln=q}else ln=t2});if(ln)out.push(ln);return out};
    const steps=[[L('code')+': '+(code||'……'),''],[TF.t?L('first')+', '+L('last')+', '+L('father'):'',''],[L('go'),'']];
    const lines=[[L('linkT'),location.host+location.pathname],[L('code'),code||'……'],[L('first')+' · '+L('last')+' · '+L('father'),L('fatherT')]];
    let y=360;x.textAlign='left';lines.forEach(([h,b],i)=>{x.fillStyle=red;x.beginPath();x.arc(140,y+8,44,0,7);x.fill();x.fillStyle='#fff';x.font=I(600,48);x.textAlign='center';x.fillText(String(i+1),140,y+25);x.textAlign='left';
      x.fillStyle=ink;x.font=I(600,40);wrap(h,760).forEach((l,k)=>x.fillText(l,215,y+k*50));const hy=y+wrap(h,760).length*50;const big=i===1&&code;x.font=big?I(700,56):I(400,34);x.fillStyle=big?red:'#4a423c';const lh=big?66:44;const bl=wrap(b,760);bl.forEach((l,k)=>x.fillText(l,215,hy+(big?20:6)+k*lh));y=hy+bl.length*lh+110});
    x.textAlign='center';x.font=I(400,30);x.fillStyle='#4a423c';const tip=[...wrap(L('appIos'),900),...wrap(L('appAnd'),900)];tip.forEach((l,k)=>x.fillText(l,W2/2,H2-60-(tip.length-k)*40));
    return new Promise(ok=>c.toBlob(ok,'image/png'))}
  RV.admini=()=>{const T=[['log','history',L('t_log')],['acc','llogaria',L('t_acc')],['inv','chat',L('t_inv')],['logins','llogaria',L('t_logins')],['admins','key',L('t_admins')],['bak','download',L('t_bak')]];
    let body='';
    if(tab==='acc'){const list=cache.acc;const pend=(list||[]).filter(a=>a.status==='pending'),done=(list||[]).filter(a=>a.status!=='pending');
      body=`<p class="muted">${esc(L('accT'))}</p>`+(!list?'<p class="muted">…</p>':!list.length?`<p class="muted">${esc(L('noReq'))}</p>`:`<div class="lgl">${[...pend,...done].map(a=>`<div class="lgi"><div><b>${esc([a.first,a.last].filter(Boolean).join(' '))}</b> <span class="badge${a.status==='pending'?'':' ink'}">${esc(L('s_'+a.status))}</span><small>${esc(L('father'))}: ${esc(a.father)} · ${esc(fmt(a.at))}</small>${a.note?`<small class="df">${esc(a.note)}</small>`:''}${a.person_id&&TF.P(a.person_id)?`<small>→ ${esc(TF.fullName(TF.P(a.person_id)))}</small>`:''}</div>${a.status==='pending'?`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-acc="${a.id}">${ico('plus')}${esc(L('approve'))}</button><button class="btn line sm" data-accno="${a.id}">${esc(L('reject'))}</button></div>`:''}</div>`).join('')}</div>`)}
    if(tab==='inv'){const txt=invText(invCode,invLangs);body=`<p class="muted">${esc(L('invLead'))}</p>
      <div class="card" style="margin-top:12px"><label class="f"><span>${esc(L('invCode'))}</span><input type="text" id="iv_code" autocomplete="off" value="${esc(invCode)}"></label>
      <div class="f" style="display:grid;gap:6px;margin-top:8px"><span class="muted" style="font-size:14px;font-weight:600">${esc(L('invLang'))}</span><div class="seg wrap" id="iv_l">${LANGS.map(l=>`<button data-il="${l}" class="${invLangs.includes(l)?'on':''}" aria-pressed="${invLangs.includes(l)}">${l.toUpperCase()}</button>`).join('')}</div></div>
      <pre class="ivtxt" id="iv_txt">${esc(txt)}</pre>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" id="iv_wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">${ico('chat')}WhatsApp</a><button class="btn line" id="iv_cp">${ico('copy')}${esc(L('copy'))}</button><button class="btn line" id="iv_img">${ico('download')}${esc(L('img'))}</button></div></div>`}
    if(tab==='bak'){const list=cache.bak;body=`<p class="muted">${esc(L('bakT'))}</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin:12px 0"><button class="btn" id="bk_now">${ico('refresh')}${esc(L('bakNow'))}</button>${list&&list.length?`<button class="btn line" id="bk_dl">${ico('download')}${esc(L('bakDl'))}</button>`:''}${SESS.main?`<button class="btn line" id="bk_in">${ico('upload')}${esc(L('imp'))}</button>`:''}</div>`+
      (!list?'<p class="muted">…</p>':!list.length?`<p class="muted">${esc(L('bakNone'))}</p>`:`<div class="lgl">${list.map(b=>`<div class="lgi"><div><b>${esc(fmt(b.at))}</b><small>${b.n} ${esc(TF.t('k_members'))}</small></div></div>`).join('')}</div>`)}
    if(tab==='log'){const {all,vis,list}=logRows();const cnt=k=>vis.filter(x=>k==='all'||logCat(x)===k).length;const nHid=all.filter(x=>x.hid).length;
      body=`<p class="muted">${esc(L('logT'))}</p><div class="logf"><div class="seg wrap">${[['main',L('lf_main')],['del',L('lf_del')],['tech',L('lf_tech')],['all',L('lf_all')]].map(([k,l])=>`<button data-lf="${k}" class="${logF===k?'on':''}">${esc(l)}<span class="cnt">${cache.log?cnt(k):''}</span></button>`).join('')}</div><button class="btn line sm" id="lg_hid">${ico(logHid?'chevl':'history')}${esc(logHid?L('lf_back'):L('lf_hid')+' ('+nHid+')')}</button></div>`+
      (!cache.log?`<p class="muted">…</p>`:!list.length?`<p class="muted" style="margin-top:14px">${esc(L('lf_none'))}</p>`:`<div class="lgl">${list.map(x=>`<div class="lgi${x.hid?' hid':''}"><div><b>${esc(x.who)}</b> ${esc(act(x))} <b>${esc(pname(x)||x.note||'')}</b><small>${esc(fmt(x.at))}${x.note&&x.action!=='invite'?' · '+esc(x.note):''}</small>${diff(x)?`<small class="df">${esc(diff(x))}</small>`:''}</div><div class="lga">${['put','del','meta','undo'].includes(x.action)?`<button class="btn line sm" data-undo="${x.id}">${ico('refresh')}${esc(L('undo'))}</button>`:''}<button class="btn line sm lgh" data-lh="${x.id}">${ico(x.hid?'history':'x')}${esc(x.hid?L('lf_show'):L('lf_hide'))}</button></div></div>`).join('')}</div>`+
      (list.length>1&&!logHid?`<button class="btn line sm" id="lg_hall" style="margin-top:12px">${ico('x')}${esc(L('lf_hall',list.length))}</button>`:''))}
    if(tab==='admins')body=`<div class="card" id="ad_push" style="margin-bottom:16px"></div>`;
    if(tab==='logins'){const list=cache.logins;body=!list?'<p class="muted">…</p>':`<div class="lgl">${list.map(x=>`<div class="lgi"><div><b>${esc(x.name||'')}</b> <span class="badge ink">${esc(ROLE[x.role]||x.role)}</span><small>${esc(fmt(x.at))}</small></div></div>`).join('')}</div>`}
    if(tab==='admins'){const list=cache.admins;body+=`<div class="lgl">${(list||[]).map(a=>`<div class="lgi"><div><b>${esc(a.name)}</b>${a.main?` <span class="badge">${esc(L('mainA'))}</span>`:''}<small>${esc(fmt(a.at))}${a.by&&a.by!=='setup'?' · '+esc(a.by):''}</small></div>${SESS.main&&!a.main?`<button class="btn line sm" data-rm="${esc(a.id)}">${ico('x')}${esc(L('remove'))}</button>`:''}</div>`).join('')}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">${SESS.main?`<button class="btn" id="ad_inv">${ico('plus')}${esc(L('inviteBtn'))}</button>`:''}<button class="btn line" id="ad_pass">${ico('key')}${esc(L('changePass'))}</button></div>
      ${SESS.main?`<div class="card" style="margin-top:18px"><h3>${esc(L('codeT'))}</h3><small class="muted">${esc(L('codeX'))}</small><form id="ad_code" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><input type="text" id="ad_codev" minlength="6" autocomplete="off" style="flex:1;min-width:180px" placeholder="${esc(L('newcode'))}"><button class="btn">${esc(L('setCode'))}</button></form></div>`:''}
      <div class="card" style="margin-top:18px"><h3>${esc(L('linkT'))}</h3><p class="muted" style="word-break:break-all">${esc(location.origin+location.pathname)}</p><a class="btn line sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Trungu Familjar: '+location.origin+location.pathname)}">${ico('chat')}${esc(L('share'))}</a></div>`}
    return admBar(tab)+(admMob()&&admList?'':body)};
  RV.admini_after=v=>{
    tabScroll(v);pushCard(v.querySelector('#ad_push'));
    v.querySelectorAll('[data-lf]').forEach(b=>b.onclick=()=>{logF=b.dataset.lf;renderView(false)});
    v.querySelector('#lg_hid')?.addEventListener('click',()=>{logHid=!logHid;renderView(false)});
    const hideIds=async(ids,h)=>{if(!ids.length)return;try{await call('tf_log_hide',{p_ids:ids,p_hide:h});(cache.log||[]).forEach(x=>{if(ids.includes(x.id))x.hid=h});renderView(false);toast(h?L('lf_hidok'):L('lf_showok'))}catch(e){toast(errText(e))}};
    v.querySelectorAll('[data-lh]').forEach(b=>b.onclick=()=>{const id=+b.dataset.lh;const x=(cache.log||[]).find(y=>y.id===id);hideIds([id],!(x&&x.hid))});
    v.querySelector('#lg_hall')?.addEventListener('click',()=>hideIds(logRows().list.map(x=>x.id),true));
    v.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>{tab=b.dataset.at;if(tab==='inv')renderView(false);else load()});
    if(!cache[tab]&&tab!=='inv')load();
    v.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>TF.pickPerson({title:L('approve'),onPick:async pid=>{if(!pid)return;try{await call('tf_access_decide',{p_id:+b.dataset.acc,p_ok:true,p_person:pid});toast(L('ok'));cache.acc=null;load()}catch(e){toast(errText(e))}}}));
    v.querySelectorAll('[data-accno]').forEach(b=>b.onclick=async()=>{try{await call('tf_access_decide',{p_id:+b.dataset.accno,p_ok:false});cache.acc=null;load()}catch(e){toast(errText(e))}});
    const upd=()=>{const tx=invText(invCode,invLangs);const pre=v.querySelector('#iv_txt');if(pre)pre.textContent=tx;const wa=v.querySelector('#iv_wa');if(wa)wa.href='https://wa.me/?text='+encodeURIComponent(tx)};
    v.querySelector('#iv_code')?.addEventListener('input',e=>{invCode=e.target.value.trim();upd()});
    v.querySelectorAll('[data-il]').forEach(b=>b.onclick=()=>{const l=b.dataset.il;invLangs=invLangs.includes(l)?invLangs.filter(x=>x!==l):[...invLangs,l];if(!invLangs.length)invLangs=[l];invLangs.sort((a,c)=>LANGS.indexOf(a)-LANGS.indexOf(c));v.querySelectorAll('[data-il]').forEach(x=>{const on=invLangs.includes(x.dataset.il);x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});upd()});
    v.querySelector('#iv_cp')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(invText(invCode,invLangs));toast(L('copied'))}catch(e){toast(errText(e))}});
    v.querySelector('#iv_img')?.addEventListener('click',async()=>{const b=await invImage(invCode);await TF.saveFile('Trungu Familjar - udhezimi.png',b)});
    v.querySelector('#bk_now')?.addEventListener('click',async e=>{e.currentTarget.disabled=true;try{await call('tf_backup_now');toast(L('ok'));cache.bak=null;load()}catch(x){toast(errText(x))}});
    v.querySelector('#bk_in')?.addEventListener('click',async()=>{const f=await pickFile();if(!f)return;let d;try{d=await readImport(f)}catch(x){toast(errText(x));return}
      dialog({title:L('imp'),body:`<p><b>${esc(L('impPrev',d.persons.length,(d.assets||[]).length))}</b></p><p class="muted">${esc(f.name)}</p><p>${esc(L('impWarn'))}</p>`,
        actions:[{label:L('back'),kind:'line'},{label:L('impGo'),icon:'upload',fn:()=>{(async()=>{try{const r=await call('tf_import',{p_data:d});toast(L('impOk',r.persons));setTimeout(()=>location.reload(),900)}catch(x){toast(errText(x))}})()}}]})});
    v.querySelector('#bk_dl')?.addEventListener('click',async()=>{try{const r=await call('tf_backup_get');const d=new Date(r.at||Date.now());await TF.saveFile(`Trungu Familjar - kopje ${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}.json`,new Blob([JSON.stringify(r.data||{},null,1)],{type:'application/json'}))}catch(x){toast(errText(x))}});
    v.querySelectorAll('[data-undo]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await call('tf_undo',{p_log:+b.dataset.undo});await reload();toast(L('undone'));cache.log=null;load()}catch(e){toast(errText(e));b.disabled=false}});
    v.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{try{await call('tf_admin_remove',{p_id:b.dataset.rm});cache.admins=null;load()}catch(e){toast(errText(e))}});
    v.querySelector('#ad_inv')?.addEventListener('click',()=>dialog({title:L('inviteBtn'),body:`<label class="f"><span>${esc(L('aname'))}</span><input id="iv_n" type="text" maxlength="60"></label><div id="iv_out"></div>`,
      actions:[{label:TF.t('close'),kind:'line'},{label:L('go'),fn:w=>{const n=w.querySelector('#iv_n').value.trim();if(!n)return false;call('tf_admin_invite',{p_name:n}).then(c=>{w.querySelector('#iv_out').innerHTML=`<p class="muted">${esc(L('inviteT'))}</p><p class="ivc">${esc(c)}</p><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Trungu Familjar\n'+location.origin+location.pathname+'\n'+L('invcode')+': '+c)}">${ico('chat')}WhatsApp</a>`}).catch(e=>toast(errText(e)));return false}}]}));
    v.querySelector('#ad_pass')?.addEventListener('click',()=>dialog({title:L('changePass'),body:`<label class="f"><span>${esc(L('oldpass'))}</span><input id="pw_o" type="password" autocomplete="current-password"></label><label class="f"><span>${esc(L('newpass'))}</span><input id="pw_n" type="password" autocomplete="new-password" minlength="8"></label>`,
      actions:[{label:TF.t('cancel'),kind:'line'},{label:TF.t('save'),fn:w=>{call('tf_pass_change',{p_old:w.querySelector('#pw_o').value,p_new:w.querySelector('#pw_n').value}).then(()=>toast(L('ok'))).catch(e=>toast(errText(e)));return true}}]}));
    v.querySelector('#ad_code')?.addEventListener('submit',async e=>{e.preventDefault();const c=v.querySelector('#ad_codev').value;try{await call('tf_code_set',{p_code:c});v.querySelector('#ad_codev').value='';toast(L('ok'))}catch(x){toast(errText(x))}});
  };
  /* Meldungen: Glocke + Push */
  const NOTE={items:[],now:null,seen:+(get('tf.nseen')||0),first:true};
  const nTxt=i=>L(i.k==='acc'?'n_acc':i.k==='fb'?'n_fb':i.sub==='bd'?'n_bd':'n_contrib');
  const nNew=()=>NOTE.items.filter(i=>Date.parse(i.at)>NOTE.seen);
  function nPaint(){const b=document.getElementById('nbtn');if(!b)return;const n=nNew().length;b.querySelector('.nb').textContent=n>9?'9+':String(n);b.classList.toggle('has',n>0);b.setAttribute('aria-label',L('n_title')+(n?' ('+n+')':''));b.title=L('n_title')}
  async function nPoll(){if(SESS.role!=='admin')return;try{const r=await call('tf_notify');const before=new Set(NOTE.items.map(i=>i.k+i.id));NOTE.items=r.items||[];NOTE.now=r.now;
    nCount.contrib=NOTE.items.filter(i=>i.k==='contrib').length;nCount.acc=NOTE.items.filter(i=>i.k==='acc').length;nCount.fb=NOTE.items.filter(i=>i.k==='fb').length;
    const fresh=NOTE.first?[]:NOTE.items.filter(i=>!before.has(i.k+i.id)&&Date.parse(i.at)>NOTE.seen);NOTE.first=false;
    if(fresh.length){const f=fresh[0];toast(`${f.who||''} ${nTxt(f)}${f.txt&&f.k!=='fb'?': '+f.txt:''}${fresh.length>1?' (+'+(fresh.length-1)+')':''}`);try{navigator.vibrate&&navigator.vibrate([60,40,60])}catch(e){}
      if(fresh.some(i=>i.k!=='acc'))reload().catch(()=>{});if(fresh.some(i=>i.k==='acc'))cache.acc=null;
      if(['admini','kontribute','importo','cilesimet'].includes(TF.S.view)&&!document.querySelector('.dlg'))renderView(false)}
    nPaint()}catch(e){}}
  function nOpen(){const isNew=i=>Date.parse(i.at)>NOTE.seen;const items=NOTE.items.slice(0,40);
    dialog({title:L('n_title'),body:`<div id="n_push"></div>${!items.length?`<p class="muted" style="margin:14px 0 4px">${esc(L('n_none'))}</p>`:`<div class="nlist">${items.map(i=>`<button class="nit${isNew(i)?' new':''}" data-ngo="${i.k}">${ico(i.k==='acc'?'llogaria':i.k==='fb'?'star':'kontribute')}<span><b>${esc(i.who||'—')}</b> ${esc(nTxt(i))}${i.txt?`<small>${esc(i.txt)}</small>`:''}${i.k==='fb'&&+i.sub?`<small class="stars-s">${'★'.repeat(Math.min(5,+i.sub))}</small>`:''}<small class="muted">${esc(fmt(i.at))}</small></span></button>`).join('')}</div>`}`,
      actions:[{label:TF.t('close'),kind:'line'}],
      onMount:w=>{NOTE.seen=Math.max(Date.now(),NOTE.now?Date.parse(NOTE.now):0);put('tf.nseen',NOTE.seen);nPaint();pushCard(w.querySelector('#n_push'));
        w.querySelectorAll('[data-ngo]').forEach(b=>b.onclick=()=>{const k=b.dataset.ngo;if(k==='acc'){tab='acc';cache.acc=null}TF.go(k==='acc'?'admini':'kontribute')})}})}
  const VAPID='BPyJZ6-vyPDP2zWaElgh2dgYt9W05SXhMUqoDtu9q9Dwn-JKdrNI7rwiMoqsXkDWDUlMP9nA_uhvXOAI2GIuwRo';
  const b64u=x=>{const r=atob((x+'='.repeat((4-x.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
  const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
  const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const isApk=/; wv\)|TrunguFamiljar/.test(navigator.userAgent);
  const swReg=()=>Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),4000))]).catch(()=>null);
  const curSub=async()=>{try{const reg=await swReg();return reg?await reg.pushManager.getSubscription():null}catch(e){return null}};
  async function pushCard(el){if(!el||SESS.role!=='admin')return;
    el.innerHTML=`<div class="pushc"><div><b>${ico('chat')}${esc(L('push_t'))}</b><small>…</small></div></div>`;
    if(!pushOK()||!(await swReg())){el.innerHTML=`<div class="pushc"><div><b>${ico('chat')}${esc(L('push_t'))}</b><small>${esc(isApk?L('push_apk'):isIOS?L('push_ios'):L('push_no'))}</small></div></div>`;return}
    const sub=await curSub();const denied=Notification.permission==='denied';
    el.innerHTML=`<div class="pushc"><div><b>${ico('chat')}${esc(L('push_t'))}</b><small>${esc(denied?L('push_denied'):sub?L('push_ok'):L('push_x'))}</small></div><div class="pa">${sub?`<button class="btn line sm" data-pu="test">${esc(L('push_test'))}</button><button class="btn line sm" data-pu="off">${esc(L('push_off'))}</button>`:denied?'':`<button class="btn sm" data-pu="on">${esc(L('push_on'))}</button>`}</div></div>`;
    el.querySelectorAll('[data-pu]').forEach(b=>b.onclick=async()=>{b.disabled=true;const a=b.dataset.pu;
      try{if(a==='on'){const p=await Notification.requestPermission();if(p==='granted'){const reg=await swReg();let s=await reg.pushManager.getSubscription();if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID)});await call('tf_push_sub',{p_sub:s.toJSON(),p_ua:navigator.userAgent});toast(L('push_ok'));TF.confetti&&TF.confetti()}}
        else if(a==='off'){const s=await curSub();if(s){await call('tf_push_unsub',{p_endpoint:s.endpoint}).catch(()=>{});await s.unsubscribe()}}
        else if(a==='test'){const s=await curSub();if(s)await call('tf_push_sub',{p_sub:s.toJSON(),p_ua:navigator.userAgent});await call('tf_push_test');toast(L('push_test_ok'))}}
      catch(x){console.warn(x);toast(errText(x))}pushCard(el)})}
  if(SESS.role==='admin'&&!document.getElementById('nbtn')){const acts=document.querySelector('header.top .acts');const nb=document.createElement('button');nb.className='ib nbell';nb.id='nbtn';
    nb.innerHTML='<svg class="ico" viewBox="0 0 24 24"><path d="M6 16v-5a6 6 0 1 1 12 0v5l1.6 2.2H4.4Z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg><span class="nb">0</span>';
    nb.onclick=nOpen;acts&&acts.insertBefore(nb,acts.querySelector('#szbtn')||acts.firstChild);nPaint();
    nPoll();setInterval(()=>{if(document.visibilityState==='visible')nPoll()},20000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')nPoll()});
    if(pushOK())curSub().then(s=>{if(s)call('tf_push_sub',{p_sub:s.toJSON(),p_ua:navigator.userAgent}).catch(()=>{})})}
  if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.tf==='go'){const h=String(d.url||'').replace(/^#/,'')||'admini';if(h==='admini'){tab='acc';cache.acc=null}TF.go(h)}});
  TF.navSync&&TF.navSync();TF.renderChrome&&TF.renderChrome();if(['admini','llogaria',...VIEWT].includes(TF.S.view))renderView(true);
}

document.addEventListener('DOMContentLoaded',()=>{document.body.appendChild(box);if(tok()&&mode!=='setup')boot();else render()});
})();

/* Trungu Familjar – Online-Version mit Anmeldung (Supabase, Zürich).
   Gast = Code + Name · Familie = Code + Vorname + Nachname + Vatername · Admin = Name + Passwort.
   Die App-Dateien enthalten keine Familiendaten: alles kommt erst nach der Anmeldung. */
(function(){
'use strict';
const CFG=window.TF_CLOUD;const VER=((document.currentScript&&document.currentScript.src||'').match(/[?&]v=(\d+)/)||[])[1]||'';const LSK='tf.cloud',MEK='tf.meov';const LANGS=['sq','de','en','fr','it'],LSEL=['sq','de','en'];
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};const put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const navLang=()=>{try{for(const l of (navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''])){const c=String(l||'').slice(0,2).toLowerCase();if(LSEL.includes(c))return c}}catch(e){}return 'sq'};
let lang=LSEL.includes(get('tf.lang'))?get('tf.lang'):navLang();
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
e_conflict:['Ndërkohë u ndryshua në një pajisje tjetër. Të lutem kontrollo.','Inzwischen auf einem anderen Gerät geändert. Bitte prüfen.','Changed on another device in the meantime. Please check.','Modifié entre-temps sur un autre appareil. Veuillez vérifier.','Modificato nel frattempo su un altro dispositivo. Controlla.'],
 e_gone:['Ky person nuk është më në pemë.','Diese Person steht nicht mehr im Baum.','This person is no longer in the tree.','Cette personne n\'est plus dans l\'arbre.','Questa persona non è più nell\'albero.'],
 e_haskids:['Ky person mbetet, sepse fëmijët ose vëllezërit e motrat varen prej tij.','Diese Person bleibt, weil Kinder oder Geschwister an ihr hängen.','This person stays because children or siblings are linked to them.','Cette personne reste, car des enfants ou des frères et sœurs y sont liés.','Questa persona resta perché vi sono collegati figli o fratelli.'],e_session:['Hyrja ka skaduar. Hyr sërish.','Die Anmeldung ist abgelaufen. Bitte neu anmelden.','Your sign-in has expired. Please sign in again.','La connexion a expiré. Reconnectez-vous.','L\'accesso è scaduto. Accedi di nuovo.'],
 loading:['Po hapet…','Wird geöffnet…','Opening…','Ouverture…','Apertura…'],
 r_guest:['Mysafir','Gast','Guest','Invité','Ospite'],r_family:['Anëtar i familjes','Familienmitglied','Family member','Membre de la famille','Membro della famiglia'],r_admin:['Administrator','Administrator','Administrator','Administrateur','Amministratore'],
 logout:['Dil','Abmelden','Sign out','Se déconnecter','Esci'],you:['Ti je brenda si','Du bist angemeldet als','You are signed in as','Vous êtes connecté comme','Hai effettuato l\'accesso come'],
 guestNote:['Si mysafir sheh pemën pa të dhëna personale dhe pa emrat e fëmijëve. Nuk mund të shkarkosh asgjë.','Als Gast siehst du den Baum ohne persönliche Angaben und ohne Namen der Kinder. Herunterladen ist nicht möglich.','As a guest you see the tree without personal details and without the children\'s names. Downloads are not possible.','En tant qu\'invité, vous voyez l\'arbre sans données personnelles ni noms des enfants. Aucun téléchargement.','Come ospite vedi l\'albero senza dati personali e senza i nomi dei bambini. Nessun download.'],
 famNote:['Si anëtar i familjes sheh të gjitha të dhënat dhe mund të shkarkosh fotografinë e pemës dhe librin.','Als Familienmitglied siehst du alle Angaben und kannst das Familienbild und das Buch herunterladen.','As a family member you see all details and can download the family picture and the book.','En tant que membre de la famille, vous voyez tout et pouvez télécharger l\'image et le livre.','Come membro della famiglia vedi tutti i dati e puoi scaricare il quadro e il libro.'],
 g_pertu:['Për ty','Für dich','For you'],g_pertuX:['Çfarë pret për ty: përgjigje, propozime, kërkesa','Was auf dich wartet: Antworten, Vorschläge, Anfragen','What is waiting for you: answers, suggestions, requests'],g_fb:['Përshtypjet','Eindrücke','Impressions'],g_fbX:['Të gjitha përshtypjet nga familja dhe mysafirët','Alle Rückmeldungen von Familie und Gästen','All feedback from family and guests'],g_qasja:['Qasja','Zugang','Access'],g_qasjaX:['Fto, kush ishte këtu, adminët, kodet','Einladen, wer war da, Admins, Codes','Invite, who was here, admins, codes'],g_sys:['Sistemi','System','System'],g_sysX:['Cilësimet, kopjet, protokolli','Einstellungen, Sicherungen, Protokoll','Settings, backups, log'],
 fm_t:['Përshtypjet e mia','Meine Eindrücke','My impressions'],fm_all:['Të gjithë e shohin','Alle sehen es','Everyone sees it'],fm_adm:['Vetëm admini','Nur der Admin','Only the admin'],fm_hold:['Pret për adminin','Wartet auf den Admin','Waiting for the admin'],fm_toAll:['Trego për të gjithë','Für alle zeigen','Show to everyone'],fm_toAdm:['Vetëm për adminin','Nur für den Admin','Only for the admin'],
 t_pertu:['Përmbledhje','Übersicht','Overview'],pt_open:['Të hapura','Offen','Open'],pt_arch:['Arkivi','Archiv','Archive'],pt_none:['Asgjë nuk pret për ty. Je gati!','Nichts wartet auf dich. Du bist fertig!','Nothing is waiting for you. You are done!'],pt_archNone:['Arkivi është bosh.','Das Archiv ist leer.','The archive is empty.'],
 pt_toArch:['Arkivo','Archiv','Archive'],pt_back:['Ktheje','Zurückholen','Restore'],pt_del:['Fshije nga lista','Aus der Liste löschen','Remove from list'],pt_delQ:['Ta heq nga lista përgjithmonë? Në pemë nuk ndryshon asgjë.','Für immer aus der Liste nehmen? Am Baum ändert sich nichts.','Remove from the list for good? Nothing changes in the tree.'],pt_allArch:['Të gjitha të kryerat në arkiv','Alle erledigten ins Archiv','All done items to the archive'],
 pt_see:['Shiko','Ansehen','View'],pt_ask:['Pyet të afërmit','Verwandte fragen','Ask relatives'],pt_imp:['Lexo mesazhin e WhatsApp','WhatsApp-Nachricht einlesen','Read in a WhatsApp message'],pt_k_q:['Përgjigje','Antwort','Answer'],pt_k_k:['Propozim','Vorschlag','Suggestion'],pt_k_a:['Kërkesë për qasje','Zugangsanfrage','Access request'],pt_k_f:['Përshtypje','Eindruck','Impression'],pt_done:['U krye','Erledigt','Done'],pt_arched:['Në arkiv','Im Archiv','In the archive'],pt_restored:['U kthye','Zurückgeholt','Restored'],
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
 bakT:['Çdo natë ruhet automatikisht një kopje e të gjitha të dhënave, edhe pyetjet. Mbahen 30 kopjet e fundit.','Jede Nacht wird automatisch eine Kopie aller Daten gespeichert, auch die Fragen. Die letzten 30 bleiben erhalten.','Every night a copy of all data, questions included, is saved automatically. The last 30 are kept.','Chaque nuit, une copie de toutes les données, questions comprises, est enregistrée automatiquement. Les 30 dernières sont conservées.','Ogni notte viene salvata automaticamente una copia di tutti i dati, domande comprese. Si conservano le ultime 30.'],bakRow:['Shkarko','Herunterladen','Download','Télécharger','Scarica'],gcPh:['Kodi i ri për mysafirët (të paktën 6 shenja)','Neuer Code für Gäste (mindestens 6 Zeichen)','New guest code (at least 6 characters)','Nouveau code invités (au moins 6 caractères)','Nuovo codice ospiti (almeno 6 caratteri)'],gcT:['Kodi për mysafirët','Code für Gäste','Guest code','Code pour les invités','Codice per gli ospiti'],gcX:['Me këtë kod njeriu hyn gjithmonë vetëm si mysafir, edhe nëse shkruan emrin e babait. Jepja të njohurve jashtë familjes.','Mit diesem Code kommt man immer nur als Gast hinein, auch wenn man den Namen des Vaters eintippt. Gib ihn Bekannten ausserhalb der Familie.','With this code people always come in as guests only, even if they type a father’s name. Give it to acquaintances outside the family.','Avec ce code, on entre toujours seulement comme invité, même en tapant le nom du père. Donne-le aux connaissances hors de la famille.','Con questo codice si entra sempre solo come ospite, anche scrivendo il nome del padre. Dallo ai conoscenti fuori dalla famiglia.'],gcOn:['Kodi për mysafirët është vendosur.','Ein Code für Gäste ist gesetzt.','A guest code is set.','Un code pour les invités est défini.','È impostato un codice per gli ospiti.'],gcOff:['Ende nuk ka kod për mysafirët. Mysafirët përdorin kodin e familjes.','Noch kein Code für Gäste. Gäste benutzen den Familiencode.','No guest code yet. Guests use the family code.','Pas encore de code pour les invités. Ils utilisent le code de la famille.','Ancora nessun codice per gli ospiti. Usano il codice della famiglia.'],gcDel:['Hiqe kodin','Code entfernen','Remove code','Supprimer le code','Rimuovi codice'],e_samecode:['Ky kod është i njëjtë me kodin e familjes. Zgjidh një tjetër.','Dieser Code ist gleich wie der Familiencode. Wähle einen anderen.','This code is the same as the family code. Choose another one.','Ce code est le même que celui de la famille. Choisis-en un autre.','Questo codice è uguale a quello della famiglia. Scegline un altro.'],
 bakNow:['Bëj kopje tani','Jetzt sichern','Back up now','Sauvegarder maintenant','Esegui backup ora'],bakDl:['Shkarko kopjen e fundit','Letzte Sicherung herunterladen','Download latest backup','Télécharger la dernière sauvegarde','Scarica l\'ultimo backup'],bakNone:['Ende asnjë kopje.','Noch keine Sicherung.','No backup yet.','Pas encore de sauvegarde.','Ancora nessun backup.'],
 appT:['Aplikacioni në telefon','App auf dem Handy','App on your phone','Application sur le téléphone','App sul telefono'],
 appIos:['iPhone dhe iPad: shtyp «Ndaj» (katrori me shigjetë; në modelet e reja së pari «•••»), pastaj «Shto në ekranin kryesor».','iPhone und iPad: auf «Teilen» tippen (Viereck mit Pfeil; auf neuen iPhones zuerst «•••»), dann «Zum Home-Bildschirm».','iPhone and iPad: tap «Share» (square with arrow; on newer iPhones tap «•••» first), then «Add to Home Screen».','iPhone et iPad : touchez « Partager » (carré avec flèche ; sur les nouveaux iPhone d\'abord « ••• »), puis « Sur l\'écran d\'accueil ».','iPhone e iPad: tocca «Condividi» (quadrato con freccia; sui nuovi iPhone prima «•••»), poi «Aggiungi alla schermata Home».'],
 appPc:['Në kompjuter: në Chrome ose Edge kliko djathtas në shiritin e adresës «Instalo».','Am Computer: in Chrome oder Edge rechts in der Adresszeile auf «Installieren» klicken.','On a computer: in Chrome or Edge, click «Install» at the right of the address bar.','Sur ordinateur : dans Chrome ou Edge, cliquez sur « Installer » à droite de la barre d\'adresse.','Sul computer: in Chrome o Edge clicca «Installa» a destra della barra degli indirizzi.'],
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
 push_ios:['Në iPhone: hape faqen në Safari, pastaj Ndaj (në modelet e reja së pari «•••») › «Shto në ekranin kryesor». Hape aplikacionin nga ekrani dhe aktivizo njoftimet këtu.','Auf dem iPhone: Seite in Safari öffnen, dann Teilen (auf neuen iPhones zuerst «•••») › «Zum Home-Bildschirm». App vom Home-Bildschirm öffnen und hier einschalten.','On iPhone: open the page in Safari, then Share (on newer iPhones «•••» first) › «Add to Home Screen». Open the app from the Home Screen and turn it on here.','Sur iPhone : ouvrez la page dans Safari, puis Partager › « Sur l\'écran d\'accueil ». Ouvrez l\'app depuis l\'écran et activez ici.','Su iPhone: apri la pagina in Safari, poi Condividi › «Aggiungi alla schermata Home». Apri l\'app dalla Home e attiva qui.'],
 push_apk:['Në aplikacionin APK nuk ka njoftime. Hape faqen në Chrome dhe instaloje nga atje.','In der APK gibt es keine Meldungen. Öffne die Seite in Chrome und installiere sie von dort.','The APK cannot show notifications. Open the page in Chrome and install it from there.','L\'APK ne gère pas les notifications. Ouvrez la page dans Chrome et installez-la depuis là.','L\'APK non supporta le notifiche. Apri la pagina in Chrome e installala da lì.'],
 push_denied:['Njoftimet janë bllokuar te cilësimet e shfletuesit.','Meldungen sind in den Browser-Einstellungen gesperrt.','Notifications are blocked in the browser settings.','Les notifications sont bloquées dans les réglages du navigateur.','Le notifiche sono bloccate nelle impostazioni del browser.']
};
const L=(k,...a)=>{const lg=!box.isConnected&&window.TF&&LANGS.includes(window.TF.lang)?window.TF.lang:lang;let s=(window.TF&&window.TF.lang==='tr'&&!box.isConnected&&window.TF.trX)?window.TF.trX((W[k]||[k])[1],(W[k]||[k])[0]):(W[k]||[k])[LANGS.indexOf(lg)]??(W[k]||[k])[0];a.forEach((v,i)=>s=s.split('{'+i+'}').join(v));return s};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Verbindung ---------- */
Object.assign(W,{codeOut:['Mbyll të gjitha hyrjet e familjes dhe të mysafirëve (duhet të hyjnë sërish me kodin e ri)','Alle Familien- und Gast-Anmeldungen beenden (sie müssen sich mit dem neuen Code neu anmelden)','Sign out all family and guest devices (they must sign in again with the new code)','Déconnecter toutes les familles et invités (ils devront se reconnecter avec le nouveau code)','Disconnetti tutti i familiari e gli ospiti (dovranno rientrare con il nuovo codice)'],
  codeOutOk:['Kodi u ndryshua. Të gjithë duhet të hyjnë sërish.','Code geändert. Alle müssen sich neu anmelden.','Code changed. Everyone must sign in again.','Code modifié. Tout le monde doit se reconnecter.','Codice cambiato. Tutti devono rientrare.']});
Object.assign(W,{netT:['Nuk ka lidhje.','Keine Verbindung.','No connection.','Pas de connexion.','Nessuna connessione.'],
  netX:['Je ende brenda. Sapo të kthehet interneti, vazhdon vetë.','Du bist noch angemeldet. Sobald das Internet wieder da ist, geht es von selbst weiter.','You are still signed in. As soon as the internet is back, it continues by itself.','Vous êtes toujours connecté. Dès qu’Internet revient, tout reprend automatiquement.','Sei ancora connesso. Appena torna internet, si riprende da solo.'],
  netRetry:['Provo përsëri','Nochmals versuchen','Try again','Réessayer','Riprova']});
Object.assign(W,{
 or:['ose','oder','or','ou','oppure'],
 demo:['Shiko si duket – pa kod','So sieht es aus – ohne Code','See how it looks – no code','Voir à quoi ça ressemble – sans code','Guarda com’è – senza codice'],
 demoT:['Një familje shembull me emra të sajuar. Asgjë nga familja jonë.','Eine Beispiel-Familie mit erfundenen Namen. Nichts von unserer Familie.','An example family with made-up names. Nothing from our family.','Une famille d’exemple aux noms inventés. Rien de notre famille.','Una famiglia di esempio con nomi inventati. Niente della nostra famiglia.'],
 demoTag:['Shembull','Beispiel','Example','Exemple','Esempio'],
 demoBar:['· emrat janë të sajuar','· erfundene Namen','· made-up names','· noms inventés','· nomi inventati'],
 demoOut:['Hyr me kod','Mit Code anmelden','Sign in with code','Se connecter','Accedi con codice'],
 demoWho:['Shembull','Beispiel','Example','Exemple','Esempio'],
 demoNo:['Në shembull nuk dërgohet asgjë.','Im Beispiel wird nichts gesendet.','Nothing is sent in the example.','Rien n’est envoyé dans l’exemple.','Nell’esempio non si invia nulla.'],
 help:['Nuk hyn dot?','Kommst du nicht hinein?','Can’t get in?','Vous n’arrivez pas à entrer ?','Non riesci a entrare?'],
 helpT:['Shkruaj emrin tënd dhe emrin e babait. Administratori të dërgon në WhatsApp një lidhje të re për të hyrë.','Gib deinen Namen und den Vornamen deines Vaters ein. Der Admin schickt dir per WhatsApp einen neuen Link zum Hineinkommen.','Enter your name and your father’s first name. The admin will send you a new sign-in link on WhatsApp.','Saisissez votre nom et le prénom de votre père. L’administrateur vous enverra un nouveau lien par WhatsApp.','Inserisci il tuo nome e il nome di tuo padre. L’amministratore ti manda un nuovo link su WhatsApp.'],
 helpNote:['Numri yt i WhatsApp-it ose dy fjalë (nuk është e detyrueshme)','Deine WhatsApp-Nummer oder ein paar Worte (freiwillig)','Your WhatsApp number or a few words (optional)','Votre numéro WhatsApp ou quelques mots (facultatif)','Il tuo numero WhatsApp o due parole (facoltativo)'],
 helpGo:['Dërgo kërkesën','Anfrage senden','Send request','Envoyer la demande','Invia la richiesta'],
 helpOk:['Faleminderit! Kërkesa u dërgua. Së shpejti merr një lidhje në WhatsApp.','Danke! Die Anfrage ist gesendet. Du bekommst bald einen Link per WhatsApp.','Thank you! The request has been sent. You will soon get a link on WhatsApp.','Merci ! La demande est envoyée. Vous recevrez bientôt un lien par WhatsApp.','Grazie! Richiesta inviata. Presto riceverai un link su WhatsApp.'],
 helpBadge:['Nuk hyn dot','Kommt nicht hinein','Can’t get in','N’arrive pas à entrer','Non riesce a entrare'],
 e_link:['Kjo lidhje nuk vlen më. Kërko një të re.','Dieser Link gilt nicht mehr. Bitte um einen neuen.','This link is no longer valid. Ask for a new one.','Ce lien n’est plus valable. Demandez-en un nouveau.','Questo link non vale più. Chiedine uno nuovo.'],
 e_qlink:['Kjo lidhje me pyetje nuk vlen më.','Dieser Fragen-Link gilt nicht mehr.','This question link is no longer valid.','Ce lien de questions n’est plus valable.','Questo link di domande non vale più.'],
 linkIn:['Po hyn me lidhjen…','Anmeldung mit dem Link…','Signing in with the link…','Connexion avec le lien…','Accesso con il link…'],
 forgot:['Harrove fjalëkalimin?','Passwort vergessen?','Forgot your password?','Mot de passe oublié ?','Password dimenticata?'],
 rescueT:['Përdor një nga kodet e emergjencës që i ke në letër. Çdo kod vlen vetëm një herë.','Nimm einen der Notfall-Codes, die du auf Papier hast. Jeder Code gilt nur einmal.','Use one of the emergency codes you keep on paper. Each code works only once.','Utilisez un des codes de secours gardés sur papier. Chaque code ne sert qu’une fois.','Usa uno dei codici di emergenza che hai su carta. Ogni codice vale una volta sola.'],
 rescueCode:['Kodi i emergjencës','Notfall-Code','Emergency code','Code de secours','Codice di emergenza'],
 e_rescue:['Emri ose kodi i emergjencës nuk është i saktë.','Name oder Notfall-Code stimmt nicht.','Name or emergency code is not correct.','Nom ou code de secours incorrect.','Nome o codice di emergenza non corretto.'],
 codeKeep:['Kodi mbetet i njëjtë derisa ta ndryshosh ti.','Der Code bleibt gleich, bis du ihn änderst.','The code stays the same until you change it.','Le code reste le même jusqu’à ce que vous le changiez.','Il codice resta lo stesso finché non lo cambi tu.'],
 sendLink:['Dërgo hyrje të re','Neuen Zugang schicken','Send new access','Envoyer un nouvel accès','Invia nuovo accesso'],
 sendLinkT:['Lidhja vlen 24 orë dhe vetëm një herë. Pajisjet e vjetra të këtij personi dalin nga llogaria.','Der Link gilt 24 Stunden und nur einmal. Die alten Geräte dieser Person werden abgemeldet.','The link is valid for 24 hours and only once. This person’s old devices are signed out.','Le lien vaut 24 heures et une seule fois. Les anciens appareils de cette personne sont déconnectés.','Il link vale 24 ore e una sola volta. I vecchi dispositivi di questa persona vengono disconnessi.'],
 linkMsg:['Përshëndetje {0}! Kjo është lidhja jote e re për Trungu Familjar. Shtyp mbi të dhe je brenda. Vlen 24 orë dhe vetëm një herë:\n{1}','Hallo {0}! Das ist dein neuer Link für Trungu Familjar. Tippe darauf, dann bist du drin. Er gilt 24 Stunden und nur einmal:\n{1}','Hello {0}! This is your new link for Trungu Familjar. Tap it and you are in. It is valid for 24 hours and only once:\n{1}','Bonjour {0} ! Voici votre nouveau lien pour Trungu Familjar. Touchez-le et vous êtes connecté. Il vaut 24 heures et une seule fois :\n{1}','Ciao {0}! Ecco il tuo nuovo link per Trungu Familjar. Toccalo e sei dentro. Vale 24 ore e una sola volta:\n{1}'],
 linkReady:['Lidhja është gati','Der Link ist bereit','The link is ready','Le lien est prêt','Il link è pronto'],
 resT:['Kodet e emergjencës','Notfall-Codes','Emergency codes','Codes de secours','Codici di emergenza'],
 resX:['Nëse e harron fjalëkalimin, hyn me një nga këto kode. Shkruaji në letër dhe ruaji në shtëpi, jo vetëm në telefon.','Wenn du das Passwort vergisst, kommst du mit einem dieser Codes hinein. Schreib sie auf Papier und bewahre sie zu Hause auf, nicht nur auf dem Handy.','If you forget your password, you can get in with one of these codes. Write them on paper and keep them at home, not only on your phone.','Si vous oubliez le mot de passe, vous entrez avec un de ces codes. Notez-les sur papier et gardez-les chez vous, pas seulement sur le téléphone.','Se dimentichi la password, entri con uno di questi codici. Scrivili su carta e conservali a casa, non solo sul telefono.'],
 resLeft:['Kode të mbetura: {0}','Übrige Codes: {0}','Codes left: {0}','Codes restants : {0}','Codici rimasti: {0}'],
 resNew:['Krijo kode të reja','Neue Codes erstellen','Create new codes','Créer de nouveaux codes','Crea nuovi codici'],
 resOld:['Kodet e vjetra nuk vlejnë më pas kësaj.','Die alten Codes gelten danach nicht mehr.','The old codes will then no longer work.','Les anciens codes ne fonctionneront plus.','I vecchi codici poi non valgono più.'],
 resShow:['Shkruaji tani këto 10 kode. Nuk tregohen më.','Schreib dir diese 10 Codes jetzt auf. Sie werden nicht nochmals gezeigt.','Write down these 10 codes now. They will not be shown again.','Notez ces 10 codes maintenant. Ils ne seront plus affichés.','Scrivi ora questi 10 codici. Non verranno più mostrati.'],
 print:['Printo','Drucken','Print','Imprimer','Stampa'],
 t_q:['Pyetjet','Fragen','Questions','Questions','Domande'],
 ask:['Pyet për këtë person','Zu dieser Person fragen','Ask about this person','Poser des questions','Chiedi di questa persona'],
 askT:['I afërmi merr një lidhje dhe përgjigjet me një prekje. Lidhja tregon vetëm këtë person, pa emra fëmijësh dhe pa data lindjeje të të gjallëve.','Der Verwandte bekommt einen Link und antwortet mit einem Tipp. Der Link zeigt nur diese Person, keine Kindernamen und keine Geburtsdaten von Lebenden.','The relative gets a link and answers with one tap. The link shows only this person, no children’s names and no birth dates of living people.','Le proche reçoit un lien et répond d’un geste. Le lien ne montre que cette personne, sans prénoms d’enfants ni dates de naissance de vivants.','Il parente riceve un link e risponde con un tocco. Il link mostra solo questa persona, senza nomi di bambini né date di nascita di persone in vita.'],
 askOwn:['Pyetje tjetër (shkruaje vetë)','Eigene Frage (selbst schreiben)','Your own question','Votre propre question','Una domanda tua'],
 askTo:['Kë pyet? (vetëm për ty)','Wen fragst du? (nur für dich)','Whom are you asking? (just for you)','Qui demandez-vous ? (pour vous)','Chi chiedi? (solo per te)'],
 askLang:['Gjuha e pyetjeve','Sprache der Fragen','Language of the questions','Langue des questions','Lingua delle domande'],
 askGo:['Krijo lidhjen','Link erstellen','Create link','Créer le lien','Crea il link'],
 askNone:['Zgjidh të paktën një pyetje.','Wähle mindestens eine Frage.','Choose at least one question.','Choisissez au moins une question.','Scegli almeno una domanda.'],
 askReady:['Dërgoje në WhatsApp te personi që di. Lidhja vlen 30 ditë.','Schick ihn per WhatsApp an die Person, die es weiss. Der Link gilt 30 Tage.','Send it on WhatsApp to the person who knows. The link is valid for 30 days.','Envoyez-le par WhatsApp à la personne qui sait. Le lien vaut 30 jours.','Mandalo su WhatsApp alla persona che lo sa. Il link vale 30 giorni.'],
 q_none:['Ende nuk ke pyetur askënd. Hap profilin e një personi dhe shtyp «Pyet për këtë person».','Du hast noch niemanden gefragt. Öffne das Profil einer Person und tippe auf «Zu dieser Person fragen».','You haven’t asked anyone yet. Open a person’s profile and tap «Ask about this person».','Vous n’avez encore rien demandé. Ouvrez le profil d’une personne et touchez « Poser des questions ».','Non hai ancora chiesto niente. Apri il profilo di una persona e tocca «Chiedi di questa persona».'],
 q_new:['Pyetje e re','Neue Frage','New question','Nouvelle question','Nuova domanda'],
 st_open:['Në pritje','Wartet','Waiting','En attente','In attesa'],st_answered:['U përgjigj','Beantwortet','Answered','Répondu','Risposto'],st_done:['U krye','Erledigt','Done','Terminé','Fatto'],st_expired:['Skadoi','Abgelaufen','Expired','Expiré','Scaduto'],st_revoked:['Mbyllur','Gesperrt','Closed','Fermé','Chiuso'],
 q_take:['Merr në pemë','Übernehmen','Apply','Appliquer','Applica'],q_taken:['U mor në pemë','Übernommen','Applied','Appliqué','Applicato'],
 q_doneBtn:['U krye','Erledigt','Done','Terminé','Fatto'],q_resend:['Lidhje e re','Neuer Link','New link','Nouveau lien','Nuovo link'],q_revoke:['Mbyll lidhjen','Link sperren','Close link','Fermer le lien','Chiudi il link'],
 q_open:['Hap profilin','Profil öffnen','Open profile','Ouvrir le profil','Apri profilo'],a_yes:['E saktë','Stimmt','Correct','Correct','Giusto'],a_idk:['Nuk e di','Weiss nicht','Doesn’t know','Ne sait pas','Non sa'],
 q_to:['Pyetur','Gefragt','Asked','Demandé','Chiesto'],q_by:['Përgjigjur nga','Geantwortet von','Answered by','Répondu par','Risposto da'],q_wait:['Ende pa përgjigje','Noch keine Antwort','No answer yet','Pas encore de réponse','Ancora nessuna risposta'],
 q_remind:['Pa përgjigje prej 7 ditësh – dërgoji një lidhje të re si kujtesë.','Seit 7 Tagen keine Antwort – schick einen neuen Link als Erinnerung.','No answer for 7 days – send a new link as a reminder.','Pas de réponse depuis 7 jours – envoyez un nouveau lien pour rappel.','Nessuna risposta da 7 giorni – manda un nuovo link come promemoria.'],
 n_q:['u përgjigj në pyetjet','hat die Fragen beantwortet','answered the questions','a répondu aux questions','ha risposto alle domande'],n_help:['nuk hyn dot','kommt nicht hinein','can’t get in','n’arrive pas à entrer','non riesce a entrare'],
 e_passlen:['Fjalëkalimi duhet të ketë të paktën 8 shenja.','Das Passwort braucht mindestens 8 Zeichen.','The password needs at least 8 characters.','Le mot de passe doit avoir au moins 8 caractères.','La password deve avere almeno 8 caratteri.'],
 e_items:['Diçka nuk shkoi me pyetjet.','Mit den Fragen stimmt etwas nicht.','Something is wrong with the questions.','Problème avec les questions.','Qualcosa non va con le domande.'],
 e_person:['Ky person nuk u gjet.','Diese Person wurde nicht gefunden.','This person was not found.','Personne introuvable.','Persona non trovata.']
});
['codeX'].forEach(k=>{W[k]=W[k].map((s,i)=>W.codeKeep[i]+' '+s)});

async function rpc(fn,args){let r;try{r=await fetch(CFG.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:CFG.key,Authorization:'Bearer '+CFG.key,'Content-Type':'application/json'},body:JSON.stringify(args||{})})}catch(e){const er=new Error('net');er.code='net';throw er}
  const tx=await r.text();if(!r.ok){let m='error';try{m=JSON.parse(tx).message||m}catch(e){}const er=new Error(m);er.code=m;throw er}
  /* der Server meldet Fehler, die gezählt werden müssen (falscher Code), als {error:'…'} statt als Abbruch */
  const j=tx?JSON.parse(tx):null;if(j&&typeof j==='object'&&!Array.isArray(j)&&typeof j.error==='string'&&Object.keys(j).length===1){const er=new Error(j.error);er.code=j.error;throw er}return j}
let SESS=get(LSK);const tok=()=>SESS&&SESS.token;
function errText(e){const c=(e&&e.code)||'';return W['e_'+c]?L('e_'+c):c==='forbidden'?L('e_admin'):(c||'Error')}
/* was auf dem Gerät zu einer Person gehört; Sprache, Schriftgrösse und Farbe bleiben */
const PKEYS=['tf.fixQ','tf.sender','tf.sender3','tf.me','tf.meSp','tf.qAns','tf.qSkip','tf.famUndo','tf.pfDraft','tf.fbDraft','tf.exp','tf.lk','tf.who',MEK];
const wipeMe=()=>PKEYS.forEach(k=>put(k,null));
/* von selbst abgelaufen: kurz merken, damit die Anmeldung es erklärt und den Namen schon einträgt */
function expired(){const s=SESS;if(s&&!s.check&&!s.demo){const a=s.role==='admin',w=String(s.name||'').trim().split(/\s+/);put('tf.exp',{a:a?1:0,f:a?'':s.f||w[0]||'',l:a?'':s.f?s.l||'':w.slice(1).join(' ')})}put(LSK,null);SESS=null;location.reload()}
async function logoutNow(){try{await rpc('tf_logout',{p_token:tok()})}catch(e){}put(LSK,null);wipeMe();location.reload()}
/* Abmelden: noch nicht gesendete Korrekturen zuerst senden oder löschen */
function askLogout(){const TF=window.TF,q=TF&&TF.S&&TF.S.fixQ||[];if(!q.length||SESS&&SESS.role==='admin'){logoutNow();return}
  const n=q.length;TF.dialog({title:L3(n===1?'1 korrigjim ende nuk është dërguar':n+' korrigjime ende nuk janë dërguar',n===1?'1 Korrektur ist noch nicht gesendet':n+' Korrekturen sind noch nicht gesendet',n===1?'1 correction not sent yet':n+' corrections not sent yet'),
    body:`<p>${esc(L3('Dërgoji para se të dalësh. Përndryshe fshihen nga kjo pajisje.','Sende sie vor dem Abmelden. Sonst werden sie auf diesem Gerät gelöscht.','Send them before you sign out. Otherwise they are deleted from this device.'))}</p>`,
    actions:[{label:L3('Fshij dhe dil','Löschen und abmelden','Delete and sign out'),kind:'line',fn:()=>{logoutNow();return true}},{label:L3('Së pari dërgo','Zuerst senden','Send first'),icon:'dergo',fn:()=>{setTimeout(async()=>{await TF.fixSend();if(!(TF.S.fixQ||[]).length)logoutNow()},80);return true}}]})}
/* WR zählt Speichervorgänge: ein Laden, das davor begonnen hat, wird nicht mehr verwendet */
let WR=0;const WRF=new Set(['tf_patch','tf_put','tf_del','tf_meta_set']);
async function call(fn,args){const w=WRF.has(fn);if(w)WR++;try{return await rpc(fn,{p_token:tok(),...(args||{})})}catch(e){if(e.code==='session')expired();throw e}finally{if(w)WR++}}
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
function shell(inner){return `<div class="lg-card"><div class="lg-top"><div class="lg-wm">Trungu <b>Familjar</b></div><div class="lg-langs">${LSEL.map(l=>`<button data-ll="${l}" class="${l===lang?'on':''}">${l.toUpperCase()}</button>`).join('')}</div></div>${inner}</div>`}
function field(id,label,type,extra){return `<label class="lg-f"><span>${esc(label)}</span><input id="${id}" type="${type||'text'}" ${extra||''}></label>`}
let mode=new URLSearchParams(location.search).get('setup')?'setup':'main';
const LG={code:'',first:'',last:'',father:'',cand:[],pick:'',offer:false};
const EYE=o=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>${o?'<path d="M4 20 20 4"/>':''}</svg>`;
const eyeL=o=>o?L3('Fshihe kodin','Code verbergen','Hide code'):L3('Trego kodin','Code zeigen','Show code');
const codeField=(id,val)=>`<label class="lg-f"><span>${esc(L('code'))}</span><span class="lg-eyew"><input id="${id}" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required value="${val||''}"><button type="button" class="lg-eye" data-eye aria-label="${esc(eyeL(0))}">${EYE(0)}</button></span></label>`;
function render(msg,good,at){render0(at?'':msg,good);if(!msg)return;let p=box.querySelector('.lg-err,.lg-ok');
  if(at){const i=box.querySelector('#'+at);if(i){p=document.createElement('p');p.className='lg-err';p.setAttribute('role','alert');p.textContent=msg;(i.closest('.lg-row')||i.closest('.lg-f')).after(p);setTimeout(()=>{i.focus({preventScroll:true});i.select&&i.select();p.scrollIntoView({block:'center'})},70);return}render0(msg,good);p=box.querySelector('.lg-err')}
  p&&setTimeout(()=>p.scrollIntoView({block:'center'}),70)}
function render0(msg,good){const m=msg?`<p class="${good?'lg-ok':'lg-err'}" role="alert">${esc(msg)}</p>`:'';const vv=k=>esc(LG[k]||'');
  if(mode==='main')box.innerHTML=shell(`<h1>${esc(L('title'))}</h1><p class="lg-lead">${esc(L('lead'))}</p>${m}
    <form id="lg_main" autocomplete="on">${codeField('lg_code',vv('code'))}
      <div class="lg-row">${field('lg_first',L('first'),'text',`autocomplete="given-name" required value="${vv('first')}"`)}${field('lg_last',L('last'),'text',`autocomplete="family-name" value="${vv('last')}"`)}</div>
      ${field('lg_father',L('father'),'text',`autocomplete="off" value="${vv('father')}"`)}<p class="lg-hint">${esc(L('fatherT'))}</p>
      <button class="lg-btn" type="submit">${esc(L('go'))}</button></form>
    ${LG.offer?`<button class="lg-link" data-mode="req">${esc(L('req'))}</button>`:''}
    ${V5?`<button class="lg-link" data-mode="help">${esc(L('help'))}</button>`:''}<button class="lg-link" data-mode="admin">${esc(L('admin'))}</button>${demoBtn()}`);
  else if(mode==='choose')box.innerHTML=shell(`<h1>${esc(L('choose'))}</h1><p class="lg-lead">${esc(L('chooseT'))}</p>${m}
    <div class="lg-cands">${LG.cand.map(c=>`<button class="lg-cand" data-pick="${esc(c.id)}"><b>${esc([c.n,c.ln].filter(Boolean).join(' '))}</b><small>${esc([c.fa?L('fa')+': '+c.fa:'',c.gfa?L('gfa')+': '+c.gfa:''].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>
    <button class="lg-link" data-mode="req">${esc(L('noneOf'))}</button><button class="lg-link" data-mode="main">${esc(L('back'))}</button>`);
  else if(mode==='sib'){const c=LG.cand.find(x=>x.id===LG.pick)||{};box.innerHTML=shell(`<h1>${esc([c.n,c.ln].filter(Boolean).join(' '))}</h1><p class="lg-lead">${esc(L('sibQ'))}</p>${m}
    <form id="lg_sib">${field('lg_sibn',L('sibL'),'text','autocomplete="off" required')}<button class="lg-btn" type="submit">${esc(L('go'))}</button></form>
    <button class="lg-link" data-mode="req">${esc(L('req'))}</button><button class="lg-link" data-mode="choose">${esc(L('back'))}</button>`)}
  else if(mode==='req')box.innerHTML=shell(`<h1>${esc(L('req'))}</h1><p class="lg-lead">${esc(L('reqT'))}</p>${m}
    <form id="lg_req">${LG.code?'':codeField('lr_code')}
      <div class="lg-row">${field('lr_first',L('first'),'text',`required value="${vv('first')}"`)}${field('lr_last',L('last'),'text',`value="${vv('last')}"`)}</div>
      ${field('lr_father',L('father'),'text',`required value="${vv('father')}"`)}
      <label class="lg-f"><span>${esc(L('reqNote'))}</span><textarea id="lr_note" maxlength="300" rows="3"></textarea></label>
      <button class="lg-btn" type="submit">${esc(L('req'))}</button></form><button class="lg-link" data-mode="main">${esc(L('back'))}</button>`);
  else if(mode==='admin')box.innerHTML=shell(`<h1>${esc(L('admin'))}</h1>${m}<form id="lg_admin">${field('la_name',L('aname'),'text','autocomplete="username" required')}${field('la_pass',L('pass'),'password','autocomplete="current-password" required')}<button class="lg-btn" type="submit">${esc(L('go'))}</button></form>
    ${V5?`<button class="lg-link" data-mode="rescue">${esc(L('forgot'))}</button>`:''}<button class="lg-link" data-mode="invite">${esc(L('invite'))}</button><button class="lg-link" data-mode="main">${esc(L('back'))}</button>`);
  else if(mode==='invite')box.innerHTML=shell(`<h1>${esc(L('invite'))}</h1>${m}<form id="lg_inv">${field('li_name',L('aname'),'text','autocomplete="username" required')}${field('li_code',L('invcode'),'text','autocomplete="off" required')}${field('li_pass',L('newpass'),'password','autocomplete="new-password" minlength="8" required')}<button class="lg-btn" type="submit">${esc(L('go'))}</button></form><button class="lg-link" data-mode="admin">${esc(L('back'))}</button>`);
  else if(mode==='help')box.innerHTML=shell(`<h1>${esc(L('help'))}</h1><p class="lg-lead">${esc(L('helpT'))}</p>${m}
    <form id="lg_help"><div class="lg-row">${field('lh_first',L('first'),'text',`required value="${vv('first')}"`)}${field('lh_last',L('last'),'text',`value="${vv('last')}"`)}</div>
      ${field('lh_father',L('father'),'text',`required value="${vv('father')}"`)}${field('lh_note',L('helpNote'),'text','maxlength="120" autocomplete="tel"')}
      <button class="lg-btn" type="submit">${esc(L('helpGo'))}</button></form><button class="lg-link" data-mode="main">${esc(L('back'))}</button>`);
  else if(mode==='rescue')box.innerHTML=shell(`<h1>${esc(L('forgot'))}</h1><p class="lg-lead">${esc(L('rescueT'))}</p>${m}<form id="lg_rescue">${field('lr2_name',L('aname'),'text','autocomplete="username" required')}${field('lr2_code',L('rescueCode'),'text','autocomplete="off" required')}${field('lr2_pass',L('newpass'),'password','autocomplete="new-password" minlength="8" required')}<button class="lg-btn" type="submit">${esc(L('go'))}</button></form>
    <button class="lg-link" data-mode="admin">${esc(L('back'))}</button>`);
  else if(mode==='q')box.innerHTML=qHTML(msg);
  else box.innerHTML=shell(`<h1>${esc(L('setup'))}</h1><p class="lg-lead">${esc(L('setupT'))}</p>${m}<form id="lg_setup">${field('ls_name',L('aname'),'text','autocomplete="username" required')}${field('ls_pass',L('newpass'),'password','autocomplete="new-password" minlength="8" required')}${field('ls_code',L('newcode'),'text','autocomplete="off" minlength="6" required')}<button class="lg-btn" type="submit">${esc(L('go'))}</button></form>`);
  const f=[...box.querySelectorAll('input')].find(i=>!i.value);f&&setTimeout(()=>f.focus(),50)}
box.addEventListener('click',e=>{const ey=e.target.closest('[data-eye]');if(ey){e.preventDefault();const i=ey.parentElement.querySelector('input'),o=i.type==='password';i.type=o?'text':'password';ey.innerHTML=EYE(o);ey.setAttribute('aria-label',eyeL(o));return}if(e.target.closest('#lg_demo')){startDemo();return}if(qClick(e))return;const l=e.target.closest('[data-ll]');if(l){lang=l.dataset.ll;put('tf.lang',lang);IMP?importScreen():render();return}
  const pk=e.target.closest('[data-pick]');if(pk){LG.pick=pk.dataset.pick;mode='sib';render();return}
  const md=e.target.closest('[data-mode]');if(md){mode=md.dataset.mode;render()}});
function signedIn(r,isSetup){if(r&&r.role!=='admin'&&LG.first)r={...r,f:LG.first,l:LG.last};SESS=r;put(LSK,r);if(isSetup)history.replaceState(null,'',location.pathname);boot()}
box.addEventListener('submit',async e=>{e.preventDefault();const v=id=>((box.querySelector('#'+id)||{}).value||'').trim();const btn=box.querySelector('.lg-btn');btn.disabled=true;btn.textContent=L('loading');const id=e.target.id;
  try{let r;
    if(id==='lg_main'){const raw=(box.querySelector('#lg_code')||{}).value||'';Object.assign(LG,{code:raw.trim(),first:v('lg_first'),last:v('lg_last'),father:v('lg_father'),pick:''});
      const lgi=()=>rpc('tf_login',{p_code:LG.code,p_first:LG.first,p_last:LG.last,p_father:LG.father});
      try{r=await lgi()}catch(x){/* alter Code mit Leerzeichen am Rand */if(x.code==='code'&&raw!==LG.code){LG.code=raw;try{r=await lgi()}catch(y){LG.code=raw.trim();throw y}}else throw x}
      if(r&&r.choose){LG.cand=r.choose;mode='choose';render();return}signedIn(r);return}
    if(id==='lg_sib'){try{r=await rpc('tf_login',{p_code:LG.code,p_first:LG.first,p_last:LG.last,p_father:LG.father,p_pick:LG.pick,p_sib:v('lg_sibn')})}
      catch(x){if(x.code==='nosib'){mode='req';render(L('e_nosib'));return}throw x}signedIn(r);return}
    if(id==='lg_req'){const code=LG.code||((box.querySelector('#lr_code')||{}).value||'').trim();Object.assign(LG,{first:v('lr_first'),last:v('lr_last'),father:v('lr_father')});
      if(!LG.first||!LG.father){render(L('e_name'));return}
      await rpc('tf_access_add',{p_code:code,p_first:LG.first,p_last:LG.last,p_father:LG.father,p_note:v('lr_note')});LG.code=code;LG.offer=false;mode='main';render(L('reqOk'),true);return}
    if(id==='lg_help'){const f=v('lh_first'),fa=v('lh_father');Object.assign(LG,{first:f,last:v('lh_last'),father:fa});if(!f||!fa){render(L('e_name'));return}
      await rpc('tf_help_add',{p_first:f,p_last:v('lh_last'),p_father:fa,p_note:v('lh_note')});mode='main';render(L('helpOk'),true);return}
    if(id==='lg_rescue'){r=await rpc('tf_admin_rescue',{p_name:v('lr2_name'),p_code:v('lr2_code'),p_new:(box.querySelector('#lr2_pass')||{}).value||''});signedIn(r);return}
    if(id==='q_send'){Q.name=v('q_name');qKeep();await rpc('tf_q_answer',{p_link:Q.link,p_answers:Q.ans.filter(a=>a.v),p_name:Q.name});Q.sent=true;put(qKey(),null);render();return}
    if(id==='lg_admin')r=await rpc('tf_admin_login',{p_name:v('la_name'),p_pass:(box.querySelector('#la_pass')||{}).value||''});
    else if(id==='lg_inv')r=await rpc('tf_admin_join',{p_name:v('li_name'),p_invite:v('li_code'),p_pass:(box.querySelector('#li_pass')||{}).value||''});
    else r=await rpc('tf_setup',{p_key:new URLSearchParams(location.search).get('setup'),p_name:v('ls_name'),p_pass:(box.querySelector('#ls_pass')||{}).value||'',p_code:v('ls_code')});
    signedIn(r,id==='lg_setup')}
  catch(x){if(x.code==='family'){LG.offer=true}render(errText(x),false,mode==='main'?({code:'lg_code',family:'lg_first',name:'lg_first'})[x.code]:mode==='req'&&x.code==='code'?'lr_code':'')}});

/* ---------- Daten-Brücke (gleiche Schnittstelle wie in der Artefakt-Version) ---------- */
let DATA=null;const subs={meta:[],persons:[],kontribute:[],pershtypje:[],zerat:[]};const extra={kontribute:[],pershtypje:[]};
const snap=(id,d)=>({id,exists:!!d,data:()=>d,metadata:{fromCache:false}});
const kidName=p=>window.TF&&window.TF.kidW?window.TF.kidW(p):window.TF&&window.TF.t?window.TF.t('kid_hidden'):'Fëmijë';
function persons(){return DATA.persons.map(p=>p.hid?{...p,n:kidName(p)}:p)}
function emit(k){if(k==='meta'){subs.meta.forEach(cb=>cb(snap('info',DATA.meta)));return}
  const list=k==='persons'?persons():k==='zerat'?(DATA.zerat||[]):extra[k];const docs=list.map(x=>snap(x.id,x));subs[k].forEach(cb=>cb({docs,size:docs.length,metadata:{fromCache:false}}))}
/* Gäste: Heiratsort und besondere Texte nicht anzeigen */
const guestTrim=d=>{if(d&&d.role==='guest')for(const p of d.persons||[]){delete p.vm;delete p.fm}return d};
async function reload(){let d=null;for(let i=0;i<3&&!d;i++){const w=WR;const x=guestTrim(await call('tf_data'));if(w===WR)d=x}if(!d)return;DATA=d;emit('meta');emit('persons');emit('zerat');if(SESS.role==='admin'){try{extra.kontribute=await call('tf_contrib_list');extra.pershtypje=await call('tf_fb_list');emit('kontribute');emit('pershtypje')}catch(e){}}else if(SESS.role==='family'){try{extra.kontribute=await call('tf_contrib_mine');emit('kontribute')}catch(e){}}}
const fail=()=>Promise.reject(new Error('forbidden'));
const db={
  doc(path){const [col,id]=path.split('/');return{
    onSnapshot(cb){if(col==='meta'){subs.meta.push(cb);setTimeout(()=>cb(snap('info',DATA.meta)),0)}return()=>{}},
    get(){return Promise.resolve(col==='meta'?snap('info',DATA.meta):snap(id,(DATA.persons.find(p=>p.id===id))||null))},
    async set(data){
      if(SESS&&SESS.check){if(col==='kontribute'||col==='pershtypje'){await rpc('tf_check_send',{p_k:CHK,p_kind:col==='kontribute'?'k':'fb',p_id:id,p_data:data});chkMineAdd({id,k:col==='kontribute'?'k':'fb',p:data.pid||data.par||'',n:data.pid?'':String(data.n||'').slice(0,40),g:data.pid?'':String(data.g||''),fx:!!data.pid,t:Date.now()});if(col==='kontribute'&&window.TF_CHECKED&&(data.pid||data.par))window.TF_CHECKED.add(data.pid||data.par);return}return fail()}
      if(DEMO){setTimeout(()=>window.TF&&window.TF.toast(L('demoNo')),80);return}
      if(col==='zerat'){const z=DATA.zerat=(DATA.zerat||[]).filter(x=>x.id!==id);z.unshift({...data,id});emit('zerat');return}
      if(col==='persons'){/* nur Geändertes schicken: der Server setzt es in den neusten Stand ein und lehnt ab, wenn ein anderes Gerät das gleiche Feld geändert hat */
        const old=DATA.persons.find(p=>p.id===id);let row=null;
        if(old&&!window.TF_NOPATCH){const set={},unset=[],was={};const keys=new Set([...Object.keys(old),...Object.keys(data)]);keys.delete('id');
          for(const k of keys){const a=old[k],b=data[k];if(JSON.stringify(a)===JSON.stringify(b))continue;if(b===undefined||b===null)unset.push(k);else set[k]=b;if(a!==undefined&&a!==null)was[k]=a}
          if(!Object.keys(set).length&&!unset.length)return;
          try{row=await call('tf_patch',{p_id:id,p_set:set,p_unset:unset,p_was:was})}catch(e){const m=String((e&&e.code)||'')+' '+String((e&&e.message)||'');if(/PGRST202|Could not find|does not exist|404/i.test(m))window.TF_NOPATCH=1;else{if(e&&(e.code==='conflict'||e.code==='gone'))reload().catch(()=>{});throw e}}}
        if(!row){await call('tf_put',{p_id:id,p_data:data});row={...data,id}}
        const i=DATA.persons.findIndex(p=>p.id===id);if(i>=0)DATA.persons[i]=row;else DATA.persons.push(row);emit('persons');return}
      if(col==='meta'){const ch={};for(const k in data)if(JSON.stringify(data[k])!==JSON.stringify(DATA.meta[k]))ch[k]=data[k];if(!Object.keys(ch).length)return;await call('tf_meta_set',{p_meta:ch});DATA.meta={...DATA.meta,...ch};emit('meta');return}
      if(col==='kontribute'){await call('tf_contrib_add',{p_id:id,p_data:data});if(SESS.role==='family'){extra.kontribute=[{...data,id,st:'pending'},...extra.kontribute.filter(x=>x.id!==id)];emit('kontribute')}if(SESS.role==='admin'){const i=extra.kontribute.findIndex(x=>x.id===id);const row={...data,id};if(i>=0)extra.kontribute[i]=row;else extra.kontribute.unshift(row);emit('kontribute')}return}
      if(col==='pershtypje'){await call(SESS.role==='admin'&&V5?'tf_fb_set':'tf_fb_add',{p_id:id,p_data:data});if(SESS.role==='admin'){const i=extra.pershtypje.findIndex(x=>x.id===id);const row={...data,id};if(i>=0)extra.pershtypje[i]=row;else extra.pershtypje.unshift(row);emit('pershtypje')}return}
      return fail()},
    update(data){return this.set(data)},
    async delete(){
      if(DEMO)return;
      if(col==='zerat'){DATA.zerat=(DATA.zerat||[]).filter(x=>x.id!==id);emit('zerat');return}
      if(col==='persons'){await call('tf_del',{p_id:id});DATA.persons=DATA.persons.filter(p=>p.id!==id);emit('persons');return}
      if(col==='kontribute'){await call('tf_contrib_del',{p_id:id});extra.kontribute=extra.kontribute.filter(x=>x.id!==id);emit('kontribute');return}
      if(col==='pershtypje'){await call('tf_fb_del',{p_id:id});extra.pershtypje=extra.pershtypje.filter(x=>x.id!==id);emit('pershtypje');return}
      return fail()}}},
  collection(c){return{onSnapshot(cb){if(subs[c]){subs[c].push(cb);setTimeout(()=>emit(c),0)}return()=>{}}}}
};
const dl={save(o){const b=o.data instanceof Blob?o.data:new Blob([o.data],{type:o.mimeType||''});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=String(o.filename);document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000);return Promise.resolve({status:'saved'})}};
/* Fotos: liegen geschützt auf dem Server, nur Familie und Admin bekommen sie. Fehlt der Speicher noch, bleibt alles wie bisher */
const PHU=new Map(),PHW=new Set();let PHN=null,PHT=0;
const phHas=()=>PHN||(PHN=call('tf_photo_get',{p_ids:[]}).then(()=>true,()=>false));
const phFlush=async()=>{PHT=0;const ids=[...PHW].slice(0,20);if(!ids.length||!(await phHas()))return;ids.forEach(i=>{PHW.delete(i);if(!PHU.has(i))PHU.set(i,'')});
  try{for(const x of await call('tf_photo_get',{p_ids:ids}))PHU.set(x.id,`data:${x.mime};base64,${x.body}`);if(ids.some(i=>PHU.get(i)))window.TF&&window.TF.refresh()}catch(e){ids.forEach(i=>PHU.delete(i))}if(PHW.size)PHT=setTimeout(phFlush,60)};
window.TF_PH=id=>{const u=PHU.get(id);if(u!==undefined)return u;if(SESS&&(SESS.role==='family'||SESS.role==='admin')&&!SESS.check){PHW.add(id);if(!PHT)PHT=setTimeout(phFlush,60)}return ''};
window.TF_PHA=async id=>{if(PHU.get(id))return PHU.get(id);if(!(await phHas()))return '';try{const x=(await call('tf_photo_get',{p_ids:[id]}))[0];if(x)PHU.set(id,`data:${x.mime};base64,${x.body}`)}catch(e){}return PHU.get(id)||''};
const assetsUp={upload:async b=>{const d=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(String(f.result));f.onerror=no;f.readAsDataURL(b)});const id=await call('tf_photo_put',{p_mime:b.type||'image/jpeg',p_body:d.slice(d.indexOf(',')+1)});PHU.set(id,d);return {id}}};
const user={canEdit:()=>Promise.resolve(SESS.role==='admin'),can:k=>Promise.resolve(SESS.role!=='guest'),isOwner:()=>Promise.resolve(!!SESS.main)};
window.TF_SHIM={use:n=>n==='assets'?(SESS&&SESS.role==='admin'&&!DEMO?phHas().then(o=>o?assetsUp:null):Promise.resolve(null)):Promise.resolve(n==='db'?db:n==='downloads'?(SESS.role==='guest'?null:dl):n==='user'?user:null)};

/* ---------- Runde 5: Beispiel ohne Code, Zugang vergessen, Fragen-Link, Notfall-Codes ---------- */
const V5=!!CFG.v5;let DEMO=false;
const QW={
 qTitle:['Pyetje për pemën e familjes','Fragen zum Familienbaum','Questions about the family tree','Questions sur l’arbre de famille','Domande sull’albero di famiglia'],
 qLead:['{0} ka {1} pyetje për ty. Përgjigju me një prekje. Nuk të duhet kod.','{0} hat {1} Fragen an dich. Antworte mit einem Tipp. Du brauchst keinen Code.','{0} has {1} questions for you. Answer with one tap. No code needed.','{0} vous pose {1} questions. Répondez d’un geste. Pas besoin de code.','{0} ti fa {1} domande. Rispondi con un tocco. Non serve il codice.'],
 qLead1:['{0} ka {1} pyetje për ty. Përgjigju me një prekje. Nuk të duhet kod.','{0} hat {1} Frage an dich. Antworte mit einem Tipp. Du brauchst keinen Code.','{0} has {1} question for you. Answer with one tap. No code needed.','{0} a {1} question pour vous. Répondez d’un geste. Pas besoin de code.','{0} ha {1} domanda per te. Rispondi con un tocco. Non serve il codice.'],
 qStart:['Fillo','Los geht’s','Start','Commencer','Inizia'],
 qOther:['Tjetër…','Anderes…','Other…','Autre…','Altro…'],
 qNow:['Në pemë tani:','Im Baum steht:','In the tree now:','Dans l’arbre :','Nell’albero ora:'],
 qYes:['Po, është e saktë','Ja, stimmt','Yes, that’s right','Oui, c’est juste','Sì, è giusto'],
 qNo:['Jo, e saktë është …','Nein, richtig ist …','No, it should be …','Non, c’est plutôt …','No, è giusto …'],
 qIdk:['Nuk e di','Weiss ich nicht','I don’t know','Je ne sais pas','Non lo so'],
 qNext:['Vazhdo','Weiter','Next','Suivant','Avanti'],
 qBack:['Prapa','Zurück','Back','Retour','Indietro'],
 qType:['Shkruaj këtu…','Hier schreiben…','Write here…','Écrivez ici…','Scrivi qui…'],
 qName:['Emri yt (që të dihet kush u përgjigj)','Dein Name (damit man weiss, wer geantwortet hat)','Your name (so we know who answered)','Votre nom (pour savoir qui a répondu)','Il tuo nome (per sapere chi ha risposto)'],
 qSend:['Dërgo përgjigjet','Antworten senden','Send answers','Envoyer les réponses','Invia le risposte'],
 qThanks:['Faleminderit!','Danke!','Thank you!','Merci !','Grazie!'],
 qThanksT:['Përgjigjet arritën. Falë teje pema bëhet më e plotë.','Die Antworten sind angekommen. Dank dir wird der Baum vollständiger.','Your answers have arrived. Thanks to you the tree is more complete.','Vos réponses sont arrivées. Grâce à vous, l’arbre est plus complet.','Le risposte sono arrivate. Grazie a te l’albero è più completo.'],
 qAgain:['Këto pyetje i ke përgjigjur më parë. Mund t’i ndryshosh.','Diese Fragen hast du schon beantwortet. Du kannst die Antworten ändern.','You already answered these questions. You can change your answers.','Vous avez déjà répondu. Vous pouvez modifier vos réponses.','Hai già risposto. Puoi cambiare le risposte.'],
 qClosed:['Këto pyetje janë mbyllur. Faleminderit!','Diese Fragen sind abgeschlossen. Danke!','These questions are closed. Thank you!','Ces questions sont closes. Merci !','Queste domande sono chiuse. Grazie!'],
 qOpen:['Hap aplikacionin','App öffnen','Open the app','Ouvrir l’application','Apri l’app'],
 qOf:['{0} nga {1}','{0} von {1}','{0} of {1}','{0} sur {1}','{0} di {1}'],
 qFa:['Babai: {0}','Vater: {0}','Father: {0}','Père : {0}','Padre: {0}'],qMo:['Nëna: {0}','Mutter: {0}','Mother: {0}','Mère : {0}','Madre: {0}'],
 askMsg:['Përshëndetje! Kam disa pyetje të shkurtra për pemën e familjes. Hape lidhjen dhe përgjigju me një prekje:\n{0}','Hallo! Ich habe ein paar kurze Fragen zum Familienbaum. Öffne den Link und antworte mit einem Tipp:\n{0}','Hello! I have a few short questions about the family tree. Open the link and answer with one tap:\n{0}','Bonjour ! J’ai quelques petites questions sur l’arbre de famille. Ouvrez le lien et répondez d’un geste :\n{0}','Ciao! Ho alcune brevi domande sull’albero di famiglia. Apri il link e rispondi con un tocco:\n{0}'],
 n:['A është emri i saktë?','Ist der Name richtig?','Is the name correct?','Le nom est-il correct ?','Il nome è corretto?'],
 by:['Në cilin vit ka lindur ky person?','In welchem Jahr ist diese Person geboren?','In which year was this person born?','En quelle année cette personne est-elle née ?','In che anno è nata questa persona?'],
 dy:['A është gjallë? Nëse jo, në cilin vit ka ndërruar jetë?','Lebt diese Person noch? Wenn nicht, in welchem Jahr ist sie gestorben?','Is this person still alive? If not, in which year did they pass away?','Cette personne est-elle encore en vie ? Sinon, en quelle année est-elle décédée ?','Questa persona è ancora in vita? Se no, in che anno è morta?'],
 sp:['Si quhet bashkëshorti ose bashkëshortja?','Wie heisst der Ehepartner oder die Ehepartnerin?','What is the name of the husband or wife?','Comment s’appelle le conjoint ?','Come si chiama il coniuge?'],
 kids:['Sa fëmijë ka dhe si quhen?','Wie viele Kinder hat diese Person und wie heissen sie?','How many children does this person have, and what are their names?','Combien d’enfants a cette personne et comment s’appellent-ils ?','Quanti figli ha questa persona e come si chiamano?'],
 res:['Ku jeton sot?','Wo wohnt diese Person heute?','Where does this person live today?','Où vit cette personne aujourd’hui ?','Dove vive oggi questa persona?'],
 job:['Çfarë pune bën ose ka bërë?','Welchen Beruf hat oder hatte diese Person?','What is or was this person’s job?','Quel est ou était son métier ?','Che lavoro fa o faceva?']};
const QL=(lg,k,...a)=>{let s=(QW[k]||[k])[LANGS.indexOf(lg)]??QW[k][0];a.forEach((v,i)=>s=s.split('{'+i+'}').join(v));return s};
function demoBtn(){return `<div class="lg-or"><span>${esc(L('or'))}</span></div><button class="lg-demo" type="button" id="lg_demo"><b>${esc(L('demo'))}</b><small>${esc(L('demoT'))}</small></button>`}
async function startDemo(){box.innerHTML=`<div class="lg-wait"><div class="lg-wm">Trungu <b>Familjar</b></div><p>${esc(L('loading'))}</p></div>`;
  try{if(!window.TF_DEMO)await loadScript(CFG.demo||'demo.js')}catch(e){render(L('e_net'));return}
  const D=window.TF_DEMO;DEMO=true;DATA={role:'guest',name:'',main:false,meta:D.meta,persons:D.persons,zerat:D.zerat||[],me:D.me,me_how:'own'};
  SESS={role:'guest',demo:true,name:L('demoWho')};window.TF_BOOKTXT=D.book;
  window.TF_navAllow=v=>['ballina','pema','anetaret','lidhja','posteri','libri','statistika','datat','kuizi','udhetimi'].includes(v);window.TF_dlMode='none';
  document.documentElement.dataset.role='guest';document.documentElement.dataset.demo='1';
  if(!(await loadApp()))return;box.remove();extend();
  if(window.TF){const S2=window.TF.S;S2.me=D.me;S2.meHow='own';S2.meGuess='';if(S2.loaded)try{window.TF.renderChrome();window.TF.renderView(false)}catch(e){}}
  const bar=document.createElement('div');bar.className='demobar';bar.innerHTML=`<span><b>${esc(L('demoTag'))}</b> ${esc(L('demoBar'))}</span><button type="button">${esc(L('demoOut'))}</button>`;
  bar.querySelector('button').onclick=()=>location.reload();document.body.appendChild(bar)}
/* fertige Fragen und Antworten in der Sprache zeigen, die oben gewählt ist; eigene Fragen bleiben, wie sie geschrieben wurden */
const QXT={
 g:['Djalë apo vajzë?','Männlich oder weiblich?','Male or female?','Homme ou femme ?','Maschio o femmina?'],
 alive:['A jeton ende?','Lebt diese Person noch?','Is this person still alive?','Cette personne est-elle encore en vie ?','Questa persona è ancora in vita?'],
 by:['Në cilin vit ka lindur?','In welchem Jahr ist diese Person geboren?','In which year was this person born?','En quelle année cette personne est-elle née ?','In che anno è nata questa persona?'],
 dy:['Në cilin vit ka ndërruar jetë?','In welchem Jahr ist diese Person gestorben?','In which year did this person pass away?','En quelle année cette personne est-elle décédée ?','In che anno è morta questa persona?'],
 kids:['A ka fëmijë?','Hat diese Person Kinder?','Does this person have children?','Cette personne a-t-elle des enfants ?','Questa persona ha figli?'],
 kn:['Si quhen fëmijët që ende s’kanë emër?','Wie heissen die Kinder, die noch keinen Namen haben?','What are the names of the children who have no name yet?','Comment s’appellent les enfants qui n’ont pas encore de nom ?','Come si chiamano i figli che non hanno ancora un nome?'],
 spF:['Si quhet bashkëshorti i saj?','Wie heisst ihr Ehemann?','What is her husband’s name?','Comment s’appelle son mari ?','Come si chiama suo marito?'],
 spM:['Si quhet bashkëshortja e tij?','Wie heisst seine Ehefrau?','What is his wife’s name?','Comment s’appelle sa femme ?','Come si chiama sua moglie?'],
 sp:['Si quhet bashkëshorti ose bashkëshortja?','Wie heisst der Ehepartner oder die Ehepartnerin?','What is the name of the husband or wife?','Comment s’appelle le conjoint ?','Come si chiama il coniuge?'],
 cs:['Cila është gjendja civile?','Wie ist der Zivilstand?','What is the marital status?','Quelle est la situation familiale ?','Qual è lo stato civile?'],
 pl:['Ku ka lindur?','Wo ist diese Person geboren?','Where was this person born?','Où cette personne est-elle née ?','Dove è nata questa persona?'],
 res:['Ku jeton sot?','Wo wohnt diese Person heute?','Where does this person live today?','Où vit cette personne aujourd’hui ?','Dove vive oggi questa persona?'],
 job:['Çfarë pune bën?','Welchen Beruf hat diese Person?','What is this person’s job?','Quel est son métier ?','Che lavoro fa?']};
const QXO={m:['Mashkull','Männlich','Male','Homme','Maschio'],f:['Femër','Weiblich','Female','Femme','Femmina'],
 y:['Po, jeton','Ja, lebt noch','Yes, still alive','Oui, en vie','Sì, è in vita'],d:['Jo, ka vdekur','Nein, gestorben','No, passed away','Non, décédé(e)','No, è morto/a'],
 ky:['Po, ka fëmijë','Ja, hat Kinder','Yes, has children','Oui, a des enfants','Sì, ha figli'],kn:['Jo, s’ka fëmijë','Nein, keine Kinder','No children','Pas d’enfants','Nessun figlio'],
 martuar:['I/e martuar','Verheiratet','Married','Marié(e)','Sposato/a'],beqar:['Beqar/e','Ledig','Single','Célibataire','Celibe/nubile'],ndare:['I/e ndarë','Geschieden','Divorced','Divorcé(e)','Divorziato/a'],ve:['I/e ve','Verwitwet','Widowed','Veuf/veuve','Vedovo/a'],
 spx:['Askush s’e di','Weiss niemand','Nobody knows','Personne ne sait','Nessuno lo sa'],
 unk:['Viti nuk dihet','Jahr unbekannt','Year unknown','Année inconnue','Anno sconosciuto'],other:['Tjetër…','Anderes…','Other…','Autre…','Altro…'],
 fa:['Babai: {0}','Vater: {0}','Father: {0}','Père : {0}','Padre: {0}'],mo:['Nëna: {0}','Mutter: {0}','Mother: {0}','Mère : {0}','Madre: {0}']};
let QMAP=null;
function qTr(s){s=String(s??'');if(!s)return s;const n=Math.max(0,LANGS.indexOf(lang));
  if(!QMAP){QMAP=new Map();[QW,QXT,QXO].forEach(T=>Object.values(T).forEach(a=>Array.isArray(a)&&a.forEach(x=>{if(!/\{0\}/.test(x)&&!QMAP.has(x))QMAP.set(x,a)})))}
  const a=QMAP.get(s);if(a)return a[n]||a[0];
  for(const f of [QW.qFa,QW.qMo])for(const x of f){const pre=x.replace('{0}','');if(s.startsWith(pre))return f[n].replace('{0}',s.slice(pre.length))}
  for(const w of KCW){if(!s.endsWith(w[2]))continue;const c=s.slice(0,-w[2].length).split(', ');let m=0,f=0,ok=true;for(const x of c){const p=x.match(/^(\d+) (.+)$/);if(p&&w[0].includes(p[2]))m=+p[1];else if(p&&w[1].includes(p[2]))f=+p[1];else ok=false}if(ok)return kCnt(lang,m,f)}
  return s}
/* Antworten bleiben auf diesem Gerät, bis sie gesendet sind */
const qKey=()=>'tf.qa.'+String(Q.link).slice(0,10);const qKeep=()=>{if(Q.d&&!Q.sent)put(qKey(),{n:(Q.d.items||[]).length,a:Q.ans,name:Q.name,i:Q.i})};
/* Zugang per einmaligem Link */
async function linkLogin(k,sure){const clean=()=>history.replaceState(null,'',location.pathname);
  /* der gleiche Link nochmals auf dem gleichen Gerät: einfach öffnen */
  if(tok()&&get('tf.lk')===k){clean();await boot();if(window.TF&&window.TF.toast)window.TF.toast(L3('Mirë se u ktheve!','Willkommen zurück!','Welcome back!'));return}
  if(tok()&&!sure){const nm=(SESS&&SESS.name)||'';box.innerHTML=shell(`<h1>${esc(L3('Je tashmë brenda','Du bist schon angemeldet','You are already signed in'))}</h1><p class="lg-lead">${esc(L3(`Tani: ${nm}. Kjo lidhje vlen vetëm një herë.`,`Jetzt: ${nm}. Dieser Link gilt nur einmal.`,`Now: ${nm}. This link works only once.`))}</p><button type="button" class="lg-btn" id="lk_stay">${esc(L3(`Vazhdo si ${nm}`,`Weiter als ${nm}`,`Continue as ${nm}`))}</button><button type="button" class="lg-link" id="lk_new">${esc(L3('Hyr me lidhjen','Mit dem Link neu anmelden','Sign in with the link'))}</button>`);
    box.querySelector('#lk_stay').onclick=()=>{clean();boot()};box.querySelector('#lk_new').onclick=()=>linkLogin(k,true);return}
  box.innerHTML=`<div class="lg-wait"><div class="lg-wm">Trungu <b>Familjar</b></div><p>${esc(L('linkIn'))}</p></div>`;
  try{const r=await rpc('tf_link_login',{p_link:k});clean();if(tok())wipeMe();signedIn(r);put('tf.lk',k)}
  catch(e){if(e.code==='net'){netPage(L3('Lidhja jote mbetet e vlefshme.','Dein Link bleibt gültig.','Your link stays valid.'),()=>linkLogin(k,sure));return}clean();mode='main';render(e.code==='link'?L('e_link'):errText(e))}}
/* Fragen-Seite für Verwandte: ohne Anmeldung, nur die nötigen Namen */
const Q={link:'',d:null,i:-1,ans:[],name:'',no:false,sent:false};
async function qStart(link){Q.link=link;mode='q';box.innerHTML=`<div class="lg-wait"><div class="lg-wm">Trungu <b>Familjar</b></div><p>${esc(L('loading'))}</p></div>`;
  try{Q.d=await rpc('tf_q_get',{p_link:link});if(LSEL.includes(Q.d.lang)&&!get('tf.lang'))lang=Q.d.lang;
    Q.ans=(Q.d.items||[]).map((it,i)=>{const a=(Q.d.answers||[]).find(x=>x.i===i);return a?{...a}:{i,v:'',txt:''}});Q.name=Q.d.name||'';Q.i=-1;const sv=get(qKey());if(sv&&Array.isArray(sv.a)&&sv.n===Q.ans.length&&Q.d.status!=='done'){Q.ans=sv.a;Q.name=sv.name||Q.name;Q.i=Math.min(sv.n,+sv.i||0)}render()}
  catch(e){Q.d=null;box.innerHTML=shell(`<h1>${esc(QL(lang,'qTitle'))}</h1><p class="lg-err" role="alert">${esc(e.code==='qlink'?L('e_qlink'):errText(e))}</p><a class="lg-btn" href="${esc(location.pathname)}">${esc(QL(lang,'qOpen'))}</a>`)}}
function qHTML(msg){const d=Q.d;if(!d)return shell('');const it=d.items||[],n=it.length,lg=lang;
  if(Q.sent)return shell(`<div class="q-done"><div class="q-ok">✓</div><h1>${esc(QL(lg,'qThanks'))}</h1><p class="lg-lead">${esc(QL(lg,'qThanksT'))}</p><a class="lg-btn" href="${esc(location.pathname)}">${esc(QL(lg,'qOpen'))}</a></div>`);
  if(d.status==='done')return shell(`<h1>${esc(QL(lg,'qTitle'))}</h1><p class="lg-lead">${esc(QL(lg,'qClosed'))}</p><a class="lg-btn" href="${esc(location.pathname)}">${esc(QL(lg,'qOpen'))}</a>`);
  if(Q.i<0)return shell(`<h1>${esc(QL(lg,'qTitle'))}</h1>${d.title?`<p class="q-fis">${esc(d.title)}</p>`:''}<p class="lg-lead">${esc(QL(lg,n===1?'qLead1':'qLead',d.from||'',n))}</p>${d.status==='answered'?`<p class="lg-ok">${esc(QL(lg,'qAgain'))}</p>`:''}<button class="lg-btn" data-q="start">${esc(QL(lg,'qStart'))}</button>`);
  if(Q.i>=n)return shell(`<h1>${esc(QL(lg,'qSend'))}</h1>${msg?`<p class="lg-err" role="alert"><b>${esc(msg)}</b><br>${esc(L3('Përgjigjet e tua mbeten në këtë telefon. Prek përsëri kur të kesh internet.','Deine Antworten bleiben auf diesem Handy. Tippe nochmals, wenn du Internet hast.','Your answers stay on this phone. Tap again when you have internet.'))}</p>`:''}<form id="q_send">${field('q_name',QL(lg,'qName'),'text',`autocomplete="name" maxlength="80" value="${esc(Q.name)}"`)}<button class="lg-btn" type="submit">${esc(QL(lg,'qSend'))}</button></form><button class="lg-link" data-q="back">${esc(QL(lg,'qBack'))}</button>`);
  const x=it[Q.i],a=Q.ans[Q.i]||{},chk=x.kind==='check'&&x.cur;
  if(x.kind==='pick'||x.kind==='year'||(x.opts&&x.opts.length)){const op=x.opts||[];let mid='';
    if(x.kind==='year'){const lo=+x.lo||1880,hi=+x.hi||new Date().getFullYear();
      if(Q.dec){const ys=[];for(let y=Math.max(lo,Q.dec);y<=Math.min(hi,Q.dec+9);y++)ys.push(y);mid=`<div class="q-grid">${ys.map(y=>`<button class="q-b${a.txt===String(y)?' on':''}" data-q="yr" data-y="${y}">${y}</button>`).join('')}</div><button class="lg-link" data-q="dec" data-d="0">← ${esc(QL(lg,'qBack'))}</button>`}
      else{const ds=[];for(let d=Math.floor(lo/10)*10;d<=hi;d+=10)ds.push(d);mid=`<div class="q-grid">${ds.map(d=>`<button class="q-b" data-q="dec" data-d="${d}">${d}–${String(d+9).slice(2)}</button>`).join('')}</div>`}}
    const chips=op.length?`<div class="q-grid">${op.map((o,i)=>`<button class="q-b opt${a.c===o.v&&a.v&&(o.v||a.txt===o.l)?' on':''}" data-q="opt" data-o="${i}">${esc(qTr(o.l))}</button>`).join('')}${x.other?`<button class="q-b" data-q="other">✎ ${esc(QL(lg,'qOther'))}</button>`:''}</div>`:'';
    const tx=x.kind==='text'||Q.no;
    return shell(`<div class="q-step"><span>${esc(QL(lg,'qOf',Q.i+1,n))}</span><b><i style="width:${Math.round((Q.i+1)/n*100)}%"></i></b></div>
    <div class="q-who"><b>${esc(x.who||'')}</b>${x.sub?`<small>${esc(qTr(x.sub))}</small>`:''}</div><h1 class="q-q">${esc(qTr(x.q))}</h1>
    ${x.cur?`<div class="q-cur"><b>${esc(qTr(x.cur))}</b></div>`:''}
    <div class="q-btns">${mid}${chips}${tx?`<label class="lg-f q-tx"><textarea id="q_txt" rows="2" maxlength="500" placeholder="${esc(QL(lg,'qType'))}">${esc(a.c?'':a.txt||'')}</textarea></label><button class="lg-btn" data-q="next">${esc(QL(lg,'qNext'))}</button>`:''}
      <button class="q-b idk${a.v==='idk'?' on':''}" data-q="idk">? ${esc(QL(lg,'qIdk'))}</button></div>
    <button class="lg-link" data-q="back">${esc(QL(lg,'qBack'))}</button>`)}
  const showTx=!chk||a.v==='no'||Q.no;
  return shell(`<div class="q-step"><span>${esc(QL(lg,'qOf',Q.i+1,n))}</span><b><i style="width:${Math.round((Q.i+1)/n*100)}%"></i></b></div>
    <div class="q-who"><b>${esc(x.who||'')}</b>${x.sub?`<small>${esc(qTr(x.sub))}</small>`:''}</div><h1 class="q-q">${esc(qTr(x.q))}</h1>
    ${x.cur?`<div class="q-cur"><small>${esc(QL(lg,'qNow'))}</small><b>${esc(qTr(x.cur))}</b></div>`:''}
    <div class="q-btns">${chk?`<button class="q-b yes${a.v==='yes'?' on':''}" data-q="yes">✓ ${esc(QL(lg,'qYes'))}</button><button class="q-b no${a.v==='no'?' on':''}" data-q="no">✎ ${esc(QL(lg,'qNo'))}</button>`:''}
      ${showTx?`<label class="lg-f q-tx"><textarea id="q_txt" rows="${x.k==='kids'||x.k==='own'?4:2}" maxlength="500" placeholder="${esc(QL(lg,'qType'))}">${esc(a.txt||'')}</textarea></label><button class="lg-btn" data-q="next">${esc(QL(lg,'qNext'))}</button>`:''}
      <button class="q-b idk${a.v==='idk'?' on':''}" data-q="idk">? ${esc(QL(lg,'qIdk'))}</button></div>
    <button class="lg-link" data-q="back">${esc(QL(lg,'qBack'))}</button>`)}
function qClick(e){const b=e.target.closest('[data-q]');if(!b||mode!=='q')return false;const a=b.dataset.q;const cur=Q.ans[Q.i];const tx=()=>((box.querySelector('#q_txt')||{}).value||'').trim();
  const x=(Q.d.items||[])[Q.i]||{};
  if(a==='start'){Q.i=0;Q.no=false;Q.dec=0}
  else if(a==='back'){Q.i=Math.max(-1,Q.i-1);Q.no=false;Q.dec=0}
  else if(a==='dec'){Q.dec=+b.dataset.d||0}
  else if(a==='yr'){cur.v='txt';cur.c='';cur.o=1;cur.txt=b.dataset.y;Q.i++;Q.dec=0;Q.no=false}
  else if(a==='opt'){const o=(x.opts||[])[+b.dataset.o];if(!o)return true;if(o.then){cur.c=o.v;cur.v='';Q.no=true;render();setTimeout(()=>{const t=box.querySelector('#q_txt');t&&t.focus()},50);return true}cur.v='txt';cur.c=o.v||'';cur.o=1;cur.txt=o.l;Q.i++;Q.no=false;Q.dec=0}
  else if(a==='other'){cur.c='';delete cur.o;Q.no=true;render();setTimeout(()=>{const t=box.querySelector('#q_txt');t&&t.focus()},50);return true}
  else if(a==='yes'){cur.v='yes';cur.txt='';Q.i++;Q.no=false}
  else if(a==='no'){cur.v='no';Q.no=true;render();setTimeout(()=>{const t=box.querySelector('#q_txt');t&&t.focus()},50);return true}
  else if(a==='idk'){cur.v='idk';cur.txt='';cur.c='';delete cur.o;Q.i++;Q.no=false;Q.dec=0}
  else if(a==='next'){const t=tx();if(!t){const el=box.querySelector('#q_txt');el&&el.focus();return true}cur.v=cur.v==='no'?'no':'txt';cur.txt=t;delete cur.o;if(!(x.opts||[]).some(o=>o.then&&o.v===cur.c))cur.c='';Q.i++;Q.no=false;Q.dec=0}
  qKeep();render();return true}
/* Admin: Fragen stellen */
const QF=['n','by','dy','sp','kids','res','job'];const QMAX=30;
function qWho(p){const TF=window.TF;const par=TF.P(p.p);const fa=p.ft?String(p.ft).split(' ')[0]:par&&par.g!=='f'?par.n:'';const mo=par&&par.g==='f'?par.n:'';return {who:TF.fullName(p),sub:fa?['qFa',fa]:mo?['qMo',mo]:null}}
const QM=['ln','nk','pl','bd','par','sib','dd','bur','story'];
function askQ(pid){const TF=window.TF;const p=TF.P(pid);if(!p||p.hid||TF.isMinor(p))return;let ql=TF.lang;const al=TF.alive(p);const par=TF.P(p.p);const parK=par?(par.g==='f'?'ft':'mt'):'';
  const curOf=k=>k==='n'?TF.fullName(p):k==='by'?(al?'':p.by||''):k==='dy'?(al?'':p.dy||''):k==='sp'?p.sp||'':k==='res'?p.res||'':k==='job'?p.job||'':k==='ln'?p.ln||'':k==='nk'?p.nk||'':k==='pl'?p.pl||'':k==='bd'?(al?'':p.bd||''):k==='dd'?p.dd||'':k==='mt'?p.mt||'':k==='ft'?p.ft||'':'';
  const more=QM.map(k=>k==='par'?parK:k).filter(k=>k&&!((k==='dd'||k==='bur')&&al));
  const row=k=>`<label class="aq"><input type="checkbox" data-aq="${k}"><span><b>${esc(QL(ql,k))}</b>${curOf(k)?`<small>${esc(QL(ql,'qNow'))} ${esc(curOf(k))}</small>`:''}</span></label>`;
  const keep=(w,f)=>{const on=new Set([...w.querySelectorAll('[data-aq]:checked')].map(c=>c.dataset.aq));f();on.forEach(k=>{const c=w.querySelector(`[data-aq="${k}"]`);if(c)c.checked=true})};
  TF.dialog({title:L('ask'),body:`<div class="aq-p">${TF.av(pid,44)}<span><b>${esc(TF.fullName(p))}</b><small>${esc(L('askT'))}</small></span></div><div class="aqlist" id="aq_list">${QF.map(row).join('')}</div>
    <details class="aq-more"><summary>${TF.ico('plus')}${esc(L('askMoreQ',more.length))}</summary><div class="aqlist" id="aq_more">${more.map(row).join('')}</div></details>
    <label class="f"><span>${esc(L('askOwn2'))}</span><textarea id="aq_own" rows="3" maxlength="2000"></textarea></label>
    <label class="f"><span>${esc(L('askTo'))}</span><input id="aq_to" type="text" maxlength="60"></label>
    <div class="f"><span>${esc(L('askLang'))}</span><div class="seg wrap" id="aq_l">${LSEL.map(l=>`<button type="button" data-aql="${l}" class="${l===ql?'on':''}">${l.toUpperCase()}</button>`).join('')}</div></div>`,
    actions:[{label:TF.t('cancel'),kind:'line'},{label:L('askGo'),icon:'chat',fn:w=>{const sel=[...w.querySelectorAll('[data-aq]:checked')].map(c=>c.dataset.aq);
      const own=w.querySelector('#aq_own').value.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>x.slice(0,300));
      if(!sel.length&&!own.length){TF.toast(L('askNone'));return false}if(sel.length+own.length>QMAX){TF.toast(L('askMax'));return false}
      const wq=qWho(p);const sub=wq.sub?QL(ql,wq.sub[0],wq.sub[1]):'';
      const items=sel.map(k=>{const c=curOf(k);const tx=['kids','sib','bur','story'].includes(k);return {k,pid,who:wq.who,sub,q:QL(ql,k),cur:tx?'':c,kind:c&&!tx?'check':'text'}});own.forEach(q=>items.push({k:'own',pid,who:wq.who,sub,q,cur:'',kind:'text'}));
      (async()=>{try{const l=await call('tf_q_create',{p_person:pid,p_to:w.querySelector('#aq_to').value.trim(),p_lang:ql,p_items:items});qShare(l,ql);qCache(null)}catch(e){TF.toast(errText(e))}})();return true}}],
    onMount:w=>{w.querySelector('#aq_l').onclick=e=>{const b=e.target.closest('[data-aql]');if(!b)return;ql=b.dataset.aql;
      w.querySelectorAll('[data-aql]').forEach(x=>x.classList.toggle('on',x===b));keep(w,()=>{w.querySelector('#aq_list').innerHTML=QF.map(row).join('');w.querySelector('#aq_more').innerHTML=more.map(row).join('')})}}})}
function qShare(l,ql){const TF=window.TF;const url=location.origin+location.pathname+'?q='+encodeURIComponent(l);const msg=QL(ql,'askMsg',url);
  TF.dialog({title:L('linkReady'),body:`<p class="muted">${esc(L('askReady'))}</p><pre class="ivtxt">${esc(msg)}</pre><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">${TF.ico('chat')}WhatsApp</a><button class="btn line" id="qs_cp">${TF.ico('copy')}${esc(L('copy'))}</button></div>`,
    actions:[{label:TF.t('close'),kind:'line'}],onMount:w=>{w.querySelector('#qs_cp').onclick=async()=>{try{await navigator.clipboard.writeText(msg);TF.toast(L('copied'))}catch(e){}}}})}
let qCache=()=>{};
window.TF_sheetExtra=p=>SESS&&SESS.role==='admin'&&V5&&!DEMO&&window.TF&&!p.hid&&!window.TF.isMinor(p)?`<button class="btn line sm pf-ask" data-askq="${esc(p.id)}">${window.TF.ico('chat')}${esc(L('ask'))}</button>`:'';
document.addEventListener('click',e=>{const b=e.target.closest('[data-askq]');if(b){e.preventDefault();askQ(b.dataset.askq)}});
/* Die alten Frage-Knöpfe (Profil «Pyet familjen», Plotësimi, pro Ast) machen online auch einen Fragen-Link */
Object.assign(W,{
 askMany:['{0} pyetje për {1} persona','{0} Fragen zu {1} Personen','{0} questions about {1} people','{0} questions sur {1} personnes','{0} domande su {1} persone'],
 askT2:['I afërmi merr një lidhje dhe përgjigjet me një prekje. Lidhja s’tregon emra fëmijësh dhe as data lindjeje të të gjallëve.','Der Verwandte bekommt einen Link und antwortet mit einem Tipp. Der Link zeigt keine Kindernamen und keine Geburtsdaten von Lebenden.','The relative gets a link and answers with one tap. The link shows no children’s names and no birth dates of living people.','Le proche reçoit un lien et répond d’un geste. Le lien ne montre ni prénoms d’enfants ni dates de naissance de vivants.','Il parente riceve un link e risponde con un tocco. Il link non mostra nomi di bambini né date di nascita di persone in vita.'],
 askMax:['Në një lidhje hyjnë deri në 30 pyetje. Të tjerat i pyet me një lidhje tjetër.','In einen Link passen bis zu 30 Fragen. Den Rest fragst du mit einem weiteren Link.','A link holds up to 30 questions. Ask the rest with another link.','Un lien contient jusqu’à 30 questions. Posez les autres avec un autre lien.','Un link contiene fino a 30 domande. Il resto lo chiedi con un altro link.'],
 askMoreQ:['Më shumë pyetje ({0})','Weitere Fragen ({0})','More questions ({0})','Autres questions ({0})','Altre domande ({0})'],
 askOwn2:['Pyetjet e tua (një pyetje për rresht)','Eigene Fragen (eine Frage pro Zeile)','Your own questions (one per line)','Vos propres questions (une par ligne)','Le tue domande (una per riga)'],
 qf_ans:['Me përgjigje','Mit Antwort','Answered','Avec réponse','Con risposta'],qf_open:['Në pritje','Warten','Waiting','En attente','In attesa'],qf_done:['Të mbyllura','Abgeschlossen','Closed','Clôturées','Chiuse'],qf_all:['Të gjitha','Alle','All','Toutes','Tutte'],
 q_prog:['{0} nga {1}','{0} von {1}','{0} of {1}','{0} sur {1}','{0} di {1}'],st_new:['E re','Neu','New','Nouveau','Nuovo'],q_more:['Më shumë','Mehr','More','Plus','Altro'],
 q_openN:['{0} pyetje ende pa përgjigje','{0} Fragen noch ohne Antwort','{0} questions not answered yet','{0} questions sans réponse','{0} domande ancora senza risposta'],
 q_openAll:['{0} pyetje – ende pa përgjigje','{0} Fragen – noch keine Antwort','{0} questions – no answer yet','{0} questions – pas encore de réponse','{0} domande – ancora nessuna risposta'],
 q_empty:['Këtu s’ka asgjë.','Hier ist nichts.','Nothing here.','Rien ici.','Niente qui.'],
 qs_n:['Emri','Name','Name','Nom','Nome'],qs_g:['Gjinia','Geschlecht','Gender','Genre','Genere'],qs_alive:['Gjallë?','Lebt noch?','Alive?','En vie ?','In vita?'],qs_cs:['Gjendja civile','Zivilstand','Marital status','Situation familiale','Stato civile'],qs_kn:['Emrat e fëmijëve','Kindernamen','Children’s names','Prénoms des enfants','Nomi dei figli'],qs_by:['Viti i lindjes','Geburtsjahr','Year of birth','Année de naissance','Anno di nascita'],qs_dy:['Gjallë / viti i vdekjes','Lebt / Todesjahr','Alive / year of death','En vie / année du décès','In vita / anno della morte'],
 qs_sp:['Bashkëshorti','Ehepartner','Spouse','Conjoint','Coniuge'],qs_kids:['Fëmijët','Kinder','Children','Enfants','Figli'],qs_res:['Vendbanimi','Wohnort','Lives in','Domicile','Residenza'],qs_job:['Puna','Beruf','Job','Métier','Lavoro'],
 qs_ln:['Mbiemri','Nachname','Surname','Nom de famille','Cognome'],qs_nk:['Nofka','Spitzname','Nickname','Surnom','Soprannome'],qs_pl:['Vendlindja','Geburtsort','Place of birth','Lieu de naissance','Luogo di nascita'],
 qs_bd:['Data e lindjes','Geburtsdatum','Date of birth','Date de naissance','Data di nascita'],qs_mt:['Nëna','Mutter','Mother','Mère','Madre'],qs_ft:['Babai','Vater','Father','Père','Padre'],
 qs_sib:['Vëllezërit e motrat','Geschwister','Siblings','Frères et sœurs','Fratelli e sorelle'],qs_dd:['Data e vdekjes','Todesdatum','Date of death','Date du décès','Data della morte'],qs_bur:['Varri','Grab','Grave','Tombe','Tomba'],qs_story:['Kujtim','Erinnerung','Memory','Souvenir','Ricordo'],
 q_all:['Merr të gjitha ({0})','Alle übernehmen ({0})','Apply all ({0})','Tout appliquer ({0})','Applica tutto ({0})'],q_allOk:['{0} përgjigje u morën në pemë','{0} Antworten übernommen','{0} answers applied','{0} réponses appliquées','{0} risposte applicate'],q_allBad:['{0} nga {1} u morën. Provo përsëri.','{0} von {1} übernommen. Bitte nochmals versuchen.','{0} of {1} applied. Please try again.','{0} sur {1} appliquées. Réessayez.','{0} di {1} applicate. Riprova.'],
 q_kidsAdd:['Shto fëmijët në pemë','Kinder eintragen','Add the children','Ajouter les enfants','Aggiungi i figli'],
 e_date:['Data nuk u kuptua. Shkruaje si 14.03.1952.','Das Datum ist nicht lesbar. Schreib es so: 14.03.1952.','The date could not be read. Write it like 14.03.1952.','La date n’est pas lisible. Écrivez-la ainsi : 14.03.1952.','La data non è leggibile. Scrivila così: 14.03.1952.'],
 askEmpty:['Për këta persona s’ka pyetje që mund të dërgohen.','Zu diesen Personen gibt es keine Fragen, die man schicken kann.','There are no questions to send about these people.','Il n’y a pas de questions à envoyer sur ces personnes.','Non ci sono domande da inviare su queste persone.']});
Object.assign(QW,{
 ln:['Cili është mbiemri i këtij personi?','Wie lautet der Nachname dieser Person?','What is this person’s surname?','Quel est le nom de famille de cette personne ?','Qual è il cognome di questa persona?'],
 nk:['A e thërrasin me ndonjë nofkë?','Hat diese Person einen Spitznamen?','Does this person have a nickname?','Cette personne a-t-elle un surnom ?','Questa persona ha un soprannome?'],
 pl:['Ku ka lindur?','Wo ist diese Person geboren?','Where was this person born?','Où cette personne est-elle née ?','Dove è nata questa persona?'],
 bd:['Cila është data e saktë e lindjes? (p.sh. 14.03.1952)','Wann genau ist diese Person geboren? (z. B. 14.03.1952)','What is the exact date of birth? (e.g. 14.03.1952)','Quelle est la date de naissance exacte ? (p. ex. 14.03.1952)','Qual è la data di nascita esatta? (es. 14.03.1952)'],
 mt:['Si quhet nëna e këtij personi?','Wie heisst die Mutter dieser Person?','What is the name of this person’s mother?','Comment s’appelle la mère de cette personne ?','Come si chiama la madre di questa persona?'],
 ft:['Si quhet babai i këtij personi?','Wie heisst der Vater dieser Person?','What is the name of this person’s father?','Comment s’appelle le père de cette personne ?','Come si chiama il padre di questa persona?'],
 sib:['Sa vëllezër e motra ka dhe si quhen?','Wie viele Geschwister hat diese Person und wie heissen sie?','How many brothers and sisters does this person have, and what are their names?','Combien de frères et sœurs a cette personne et comment s’appellent-ils ?','Quanti fratelli e sorelle ha questa persona e come si chiamano?'],
 dd:['Cila është data e saktë e vdekjes? (p.sh. 02.11.2015)','Wann genau ist diese Person gestorben? (z. B. 02.11.2015)','What is the exact date of death? (e.g. 02.11.2015)','Quelle est la date exacte du décès ? (p. ex. 02.11.2015)','Qual è la data esatta della morte? (es. 02.11.2015)'],
 bur:['Ku është varrosur?','Wo ist diese Person begraben?','Where is this person buried?','Où cette personne est-elle enterrée ?','Dove è sepolta questa persona?'],
 story:['A ke një kujtim ose ndodhi për këtë person? Shkruaje shkurt.','Hast du eine Erinnerung oder Geschichte zu dieser Person? Schreib sie kurz auf.','Do you have a memory or story about this person? Write it briefly.','Avez-vous un souvenir ou une histoire sur cette personne ? Écrivez-la brièvement.','Hai un ricordo o una storia su questa persona? Scrivila in breve.'],
 kidsUn:['Si quhen fëmijët që në pemë ende s’kanë emër?','Wie heissen die Kinder, die im Baum noch keinen Namen haben?','What are the names of the children who have no name in the tree yet?','Comment s’appellent les enfants qui n’ont pas encore de nom dans l’arbre ?','Come si chiamano i figli che nell’albero non hanno ancora un nome?'],
 kid1m:['Si quhet djali që në pemë ende s’ka emër?','Wie heisst der Sohn, der im Baum noch keinen Namen hat?','What is the name of the son who has no name in the tree yet?','Comment s’appelle le fils qui n’a pas encore de nom dans l’arbre ?','Come si chiama il figlio che nell’albero non ha ancora un nome?'],
 kid1f:['Si quhet vajza që në pemë ende s’ka emër?','Wie heisst die Tochter, die im Baum noch keinen Namen hat?','What is the name of the daughter who has no name in the tree yet?','Comment s’appelle la fille qui n’a pas encore de nom dans l’arbre ?','Come si chiama la figlia che nell’albero non ha ancora un nome?'],
 spF:['Si quhet bashkëshorti i saj?','Wie heisst ihr Ehemann?','What is her husband’s name?','Comment s’appelle son mari ?','Come si chiama suo marito?'],
 spM:['Si quhet bashkëshortja e tij?','Wie heisst seine Ehefrau?','What is his wife’s name?','Comment s’appelle sa femme ?','Come si chiama sua moglie?'],
 coF:['Si quhet babai i fëmijëve të saj?','Wie heisst der Vater ihrer Kinder?','What is the name of her children’s father?','Comment s’appelle le père de ses enfants ?','Come si chiama il padre dei suoi figli?'],
 coM:['Si quhet nëna e fëmijëve të tij?','Wie heisst die Mutter seiner Kinder?','What is the name of his children’s mother?','Comment s’appelle la mère de ses enfants ?','Come si chiama la madre dei suoi figli?']});
const KCW=[[['djalë','djem'],['vajzë','vajza'],' pa emër'],[['Sohn','Söhne'],['Tochter','Töchter'],' ohne Namen'],[['son','sons'],['daughter','daughters'],' without a name'],[['fils','fils'],['fille','filles'],' sans nom'],[['figlio','figli'],['figlia','figlie'],' senza nome']];
const kCnt=(lg,m,f)=>{const w=KCW[Math.max(0,LANGS.indexOf(lg))];const pt=(n,x)=>n?n+' '+x[n===1?0:1]:'';return [pt(m,w[0]),pt(f,w[1])].filter(Boolean).join(', ')+w[2]};
function qItemsFor(ids,ql){const TF=window.TF;const out=[];
  [...new Set(ids)].forEach(pid=>{const p=TF.P(pid);if(!p||p.hid||TF.isMinor(p)||!TF.qNeed)return;const wq=qWho(p);const sub=wq.sub?QL(ql,wq.sub[0],wq.sub[1]):'';const base={pid,who:wq.who,sub,kind:'text'};
    TF.qNeed(pid).forEach(n=>{
      if(n.k==='kids'){const un=(n.um||0)+(n.uf||0);out.push({...base,k:'kids',q:un===1?QL(ql,n.uf?'kid1f':'kid1m'):un?QL(ql,'kidsUn'):QL(ql,'kids'),cur:un>1?kCnt(ql,n.um,n.uf):''})}
      else if(n.k==='sp')out.push({...base,k:'sp',q:QL(ql,n.g==='f'?'spF':n.g==='m'?'spM':'sp'),cur:''});
      else if(n.k==='co')out.push({...base,k:'own',q:QL(ql,n.g==='f'?'coF':'coM'),cur:''})})});
  return out}
function askMulti(ids){const TF=window.TF;let ql=TF.lang;let items=qItemsFor(ids,ql);if(!items.length){TF.toast(L('askEmpty'));return}
  const MAX=QMAX;const ppl=[...new Set(items.map(x=>x.pid))];const one=ppl.length===1;const on=new Set(items.slice(0,MAX).map((_,i)=>i));
  const head=one?`<div class="aq-p">${TF.av(ppl[0],44)}<span><b>${esc(TF.fullName(TF.P(ppl[0])))}</b><small>${esc(L('askT'))}</small></span></div>`:`<p class="muted"><b>${esc(L('askMany',items.length,ppl.length))}</b><br>${esc(L('askT2'))}</p>`;
  const sm=x=>[one?'':x.who+(x.sub?' · '+x.sub:''),x.cur].filter(Boolean).join(' · ');
  const list=()=>items.map((x,i)=>`<label class="aq"><input type="checkbox" data-aqm="${i}"${on.has(i)?' checked':''}><span><b>${esc(x.q)}</b>${sm(x)?`<small>${esc(sm(x))}</small>`:''}</span></label>`).join('');
  TF.dialog({title:L('ask'),body:`${head}${items.length>MAX?`<p class="muted">${esc(L('askMax'))}</p>`:''}<div class="aqlist" id="aq_list">${list()}</div>
    <label class="f"><span>${esc(L('askTo'))}</span><input id="aq_to" type="text" maxlength="60"></label>
    <div class="f"><span>${esc(L('askLang'))}</span><div class="seg wrap" id="aq_l">${LSEL.map(l=>`<button type="button" data-aql="${l}" class="${l===ql?'on':''}">${l.toUpperCase()}</button>`).join('')}</div></div>`,
    actions:[{label:TF.t('cancel'),kind:'line'},{label:L('askGo'),icon:'chat',fn:w=>{const sel=items.filter((_,i)=>on.has(i));if(!sel.length){TF.toast(L('askNone'));return false}
      (async()=>{try{const l=await call('tf_q_create',{p_person:one?ppl[0]:'',p_to:w.querySelector('#aq_to').value.trim(),p_lang:ql,p_items:sel});qShare(l,ql);qCache(null)}catch(e){TF.toast(errText(e))}})();return true}}],
    onMount:w=>{const lst=w.querySelector('#aq_list');
      lst.addEventListener('change',e=>{const c=e.target.closest('[data-aqm]');if(!c)return;const i=+c.dataset.aqm;if(c.checked){if(on.size>=MAX){c.checked=false;TF.toast(L('askMax'));return}on.add(i)}else on.delete(i)});
      w.querySelector('#aq_l').onclick=e=>{const b=e.target.closest('[data-aql]');if(!b)return;ql=b.dataset.aql;items=qItemsFor(ids,ql);w.querySelectorAll('[data-aql]').forEach(x=>x.classList.toggle('on',x===b));lst.innerHTML=list()}}})}
window.TF_qOn=()=>!!(SESS&&SESS.role==='admin'&&V5&&!DEMO);
window.TF_qSend=(items,o)=>{if(!window.TF_qOn())return;(async()=>{try{const l=await call('tf_q_create',{p_person:'',p_to:(o&&o.to)||'',p_lang:(o&&o.lang)||'sq',p_items:items.slice(0,QMAX)});qShare(l,(o&&o.lang)||'sq');qCache(null)}catch(e){window.TF.toast(errText(e))}})()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-askm]');if(b&&window.TF_qOn()){e.preventDefault();askMulti(b.dataset.askm.split(',').filter(Boolean))}});

/* ---------- Start nach der Anmeldung ---------- */
const ALLOW={guest:['ballina','pema','anetaret','lidhja','posteri','libri','rreth','llogaria','kuizi','udhetimi'],family:['ballina','pema','anetaret','lidhja','posteri','libri','rreth','llogaria','kontribute','plotesimi','statistika','datat','kuizi','udhetimi']};
function loadScript1(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('script'))};document.body.appendChild(s)})}
async function loadScript(src){for(let i=0;;i++){try{return await loadScript1(src)}catch(e){if(i>1)throw e;await new Promise(r=>setTimeout(r,500*(i+1)))}}}
/* alle Dateien der App laden; klappt eine nicht: Hinweis statt endlos «Wird geöffnet…» */
async function loadApp(){try{for(const s of CFG.scripts)await loadScript(s);return true}catch(e){
  netPage(L3('Aplikacioni nuk u ngarkua plotësisht. Ndoshta interneti është i dobët.','Die App ist nicht ganz geladen. Vielleicht ist das Internet gerade schwach.','The app did not load completely. The internet may be weak right now.'),()=>location.reload());return false}}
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
window.TF_errText=e=>errText(e);window.TF_logout=()=>askLogout();
/* ohne Internet, aber noch angemeldet: nicht die Anmeldung zeigen */
function netPage(txt,fn){box.innerHTML=`<div class="lg-wait lg-net"><div class="lg-wm">Trungu <b>Familjar</b></div><p><b>${esc(L('netT'))}</b></p><p>${esc(txt||L('netX'))}</p><button type="button" class="lg-btn" id="lg_net">${esc(L('netRetry'))}</button></div>`;
  const go=()=>{removeEventListener('online',go);(fn||boot)()};addEventListener('online',go);box.querySelector('#lg_net').onclick=go}
/* Prüf-Link (?p=…): ohne Code, nur Ballina und Anëtarët; Korrekturen und Eindrücke gehen direkt an den Admin */
let CHK='';const L3=(a,b,c)=>((window.TF&&window.TF.lang)==='tr'&&window.TF.trX?window.TF.trX(b,a):({sq:a,de:b,en:c}[(window.TF&&window.TF.lang)||lang]||a));
const askSure=(title,txt,label)=>new Promise(res=>{TF.dialog({title,body:`<p>${TF.esc(txt)}</p>`,actions:[{label:TF.t('cancel'),kind:'line',fn:()=>{res(false)}},{label,fn:()=>{res(true)}}]})});
/* Prüf-Link: was dieses Gerät gesendet hat, und der Stand davon (Wartet, Übernommen, Nicht übernommen) */
const CMK='tf.chkMine';const chkMine=()=>{try{return JSON.parse(localStorage.getItem(CMK)||'[]')}catch(e){return[]}};
function chkMineAdd(o){const a=chkMine().filter(x=>x.id!==o.id);a.unshift(o);try{localStorage.setItem(CMK,JSON.stringify(a.slice(0,80)))}catch(e){}}
window.TF_chkMine=chkMine;window.TF_CHKST=window.TF_CHKST||{};
async function chkStatus(){const ids=chkMine().map(x=>x.id).slice(0,60);if(!ids.length)return;
  try{const r=await rpc('tf_check_status',{p_k:CHK,p_ids:ids});const m={};(r||[]).forEach(x=>{if(x&&x.id)m[x.id]=x});window.TF_CHKST=m;window.TF_CHKOK=1;window.TF&&window.TF.refresh&&window.TF.refresh()}catch(e){}}
window.TF_chkStatus=chkStatus;
async function checkBoot(k){CHK=String(k||'');box.innerHTML=`<div class="lg-wait"><div class="lg-wm">Trungu <b>Familjar</b></div><p>${esc(L('loading'))}</p></div>`;
  try{DATA=await rpc('tf_check_data',{p_k:CHK})}catch(e){box.innerHTML=shell(`<h1>${esc(L3('Lidhja për kontroll nuk është aktive','Der Prüf-Link ist nicht aktiv','The check link is not active'))}</h1><p class="lg-lead">${esc(e&&e.code==='net'?L('netX'):L3('Ndoshta ka skaduar. Pyete atë që ta dërgoi për një lidhje të re.','Vielleicht ist er abgelaufen. Frag die Person, die ihn geschickt hat, nach einem neuen.','It may have expired. Ask the person who sent it for a new one.'))}</p>`);return}
  SESS={role:'family',name:'',check:1};window.TF_CHECK=1;window.TF_CHECKED=new Set(DATA.checked||[]);
  window.TF_navAllow=v=>['ballina','anetaret'].includes(v);window.TF_dlMode='none';document.documentElement.dataset.role='check';
  if(!(await loadApp()))return;
  box.remove();window.TF_onMe=()=>{};chkStatus()}
/* Texte für Buch und «Über uns» holen; fehlen sie, kann man es später nochmals versuchen */
async function getTexts(n){for(let i=0;i<n&&!window.TF_BOOKTXT;i++){if(i)await new Promise(r=>setTimeout(r,700));try{await getTexts1()}catch(e){console.warn('assets',e)}}return !!window.TF_BOOKTXT}
async function getTexts1(){const as=await call('tf_assets_get');window.TF_FILES=window.TF_FILES||{};const bk=as.find(a=>a.name==='booktext.key'),bt=as.find(a=>a.name==='booktext.js');
    /* Buchtext: liegt verschlüsselt neben der App, der Schlüssel kommt erst nach der Anmeldung; klappt es nicht, gilt der Text vom Server */
    if(bk&&bt)try{const r=await fetch('art/book1.bin?v='+(VER||encodeURIComponent(bk.body.slice(65))));if(r.ok){const d=await r.arrayBuffer(),k=await crypto.subtle.importKey('raw',Uint8Array.from(bk.body.slice(0,64).match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['decrypt']);bt.body=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(d,0,12)},k,new Uint8Array(d,12)))}}catch(e){console.warn('book',e)}
    for(const a of as){if(a.name==='booktext.key')continue;if(a.mime==='text/javascript'){(window.TF_SRC=window.TF_SRC||{})[a.name]=a.body;await loadScript(URL.createObjectURL(new Blob([a.body],{type:'text/javascript'})))}else window.TF_FILES['art/'+a.name]=`data:${a.mime};base64,${a.body}`}}
async function boot(){
  box.innerHTML=`<div class="lg-wait"><div class="lg-wm">Trungu <b>Familjar</b></div><p>${esc(L('loading'))}</p></div>`;
  try{DATA=guestTrim(await call('tf_data'));SESS={...SESS,role:DATA.role,name:DATA.name,main:DATA.main};put(LSK,SESS)}catch(e){if(e.code==='net'&&tok()){netPage();return}if(e.code!=='session'){render(errText(e))}return}
  if(DATA.role==='admin'&&!(DATA.persons||[]).length){IMP=true;importScreen();return}IMP=false;
  /* jemand anderes auf dem gleichen Gerät: Angaben der letzten Person entfernen */
  {const w=SESS.role+'|'+(DATA.person_id||DATA.name||''),o=get('tf.who');if(o&&o!==w)wipeMe();put('tf.who',w);put('tf.exp',null)}
  window.TF_navAllow=v=>SESS.role==='admin'||(ALLOW[SESS.role]||ALLOW.guest).includes(v);
  window.TF_dlMode=SESS.role==='guest'?'none':SESS.role==='family'?'limited':'all';
  document.documentElement.dataset.role=SESS.role;
  await getTexts(2);
  if(!(await loadApp()))return;
  box.remove();extend();
  if(IMPOK&&window.TF){window.TF.toast(L('impOk',IMPOK));IMPOK=0}
  if(window.TF){const S2=window.TF.S,T=tok(),ov=get(MEK);let me=DATA.me||DATA.person_id||'',how=DATA.me_how||(me?'login':'');
    if(ov&&ov.t===T){me=ov.id||'';how='own'}S2.meGuess='';if(how==='guess'){S2.meGuess=me;me=''}
    S2.me=me;S2.meHow=how;window.TF.LS.set('me',me);if(S2.loaded)try{window.TF.renderChrome();window.TF.renderView(false)}catch(e){}}
  window.TF_onMe=id=>{put(MEK,{t:tok(),id:id||''});if(SESS.role==='admin')call('tf_me_set',{p_person:id||''}).catch(()=>{})};
  if(SESS.role==='family')reload().catch(()=>{});else if(SESS.role==='admin'){(async()=>{try{extra.kontribute=await call('tf_contrib_list');extra.pershtypje=await call('tf_fb_list');extra.loaded=1;emit('kontribute');emit('pershtypje')}catch(e){}})()}
  setInterval(()=>{if(document.visibilityState==='visible')reload().catch(()=>{})},120000);
  /* aus dem Hintergrund zurück: sofort den neusten Stand holen */document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&SESS)reload().catch(()=>{})});
}

let INST=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();INST=e;window.TF&&window.TF.S&&window.TF.S.view==='llogaria'&&window.TF.renderView(false)});
if('serviceWorker' in navigator&&location.protocol==='https:')window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
/* neue Fassung der App: höchstens alle 10 Minuten nachsehen, wenn man zurückkommt; nie von selbst neu laden */
let NVT=Date.now(),NVB=null;
async function newVer(force){if(!VER||NVB||(!force&&Date.now()-NVT<6e5))return;NVT=Date.now();
  try{const r=await fetch('index.html',{cache:'no-cache'});if(!r.ok)return;const v=((await r.text()).match(/cloud\.js\?v=(\d+)/)||[])[1];if(!v||v===VER)return;
    const show=()=>{if(NVB)return;if(document.querySelector('.dlg')){setTimeout(show,5000);return}
      const b=NVB=document.createElement('div');b.className='demobar newbar';b.setAttribute('role','status');b.innerHTML=`<span>${esc(L3('Ka një version të ri.','Es gibt eine neue Fassung.','There is a new version.'))}</span><button type="button" data-nv>${esc(L3('Ngarkoje','Jetzt laden','Load now'))}</button><button type="button" class="nvx" data-nvx aria-label="${esc(L3('Mbylle','Schliessen','Close'))}">✕</button>`;
      b.querySelector('[data-nv]').onclick=()=>location.reload();b.querySelector('[data-nvx]').onclick=()=>b.remove();document.body.appendChild(b)};show()}catch(e){}}
window.TF_newVer=newVer;
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&window.TF&&!DEMO)newVer()});
/* ---------- Konto- und Admin-Seiten ---------- */
function extend(){const TF=window.TF;if(!TF)return;const {RV,ico,toast,renderView,dialog}=TF;
  const ROLE={guest:L('r_guest'),family:L('r_family'),admin:L('r_admin')};
  /* ohne Buchtexte: Hinweis mit Knopf statt einer Seite, die nicht aufgeht */
  ['libri','rreth'].forEach(k=>{const o=RV[k],oa=RV[k+'_after'];if(!o)return;
    RV[k]=(...x)=>window.TF_BOOKTXT?o(...x):`<div class="ph"><div><h1>${esc(TF.t('nav_'+k))}</h1></div></div><div class="card"><h3>${esc(L3('Tekstet ende nuk janë këtu.','Die Texte sind noch nicht da.','The texts are not here yet.'))}</h3><p class="muted" style="margin:6px 0 14px">${esc(L3('Ndoshta interneti është i dobët.','Vielleicht ist das Internet gerade schwach.','The internet may be weak right now.'))}</p><button type="button" class="btn" data-txtre>${ico('refresh')}${esc(L('netRetry'))}</button></div>`;
    RV[k+'_after']=(v,...x)=>{const b=v&&v.querySelector('[data-txtre]');if(!b){oa&&oa(v,...x);return}
      const go=async()=>{b.disabled=true;b.textContent=L('loading');if(await getTexts(1)){if(TF.S.view===k)renderView(false)}else if(b.isConnected){b.disabled=false;b.innerHTML=ico('refresh')+esc(L('netRetry'));toast(L('e_net'),null,{err:1})}};b.onclick=go}});
  RV.llogaria=()=>`<div class="ph"><div><h1>${esc(TF.t('nav_llogaria'))}</h1></div></div>
    <div class="card acc"><div class="acc-h">${ico('llogaria')}<div><small class="muted">${esc(L('you'))}</small><b>${esc(SESS.name||'')}</b><span class="badge">${esc(ROLE[SESS.role]||'')}</span></div></div>
    <p class="muted">${esc(SESS.role==='guest'?L('guestNote'):SESS.role==='family'?L('famNote'):'')}</p>
    <div class="seg wrap" style="margin:6px 0 14px">${LSEL.map(l=>`<button data-lang="${l}" class="${TF.lang===l?'on':''}">${{sq:'Shqip',de:'Deutsch',en:'English',fr:'Français',it:'Italiano'}[l]}</button>`).join('')}</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn line" id="acc_out">${ico('logout')}${esc(L('logout'))}</button></div></div>
    ${matchMedia('(display-mode: standalone)').matches?'':`<div class="card acc" style="margin-top:16px"><h3>${esc(L('appT'))}</h3><p class="muted">${esc(/iphone|ipad|ipod/i.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)?L('appIos'):/android/i.test(navigator.userAgent)?L('appAnd'):!('ontouchstart' in window)&&!(navigator.maxTouchPoints>0)?L('appPc'):L('appAnd'))}</p>${INST?`<button class="btn" id="acc_inst">${ico('download')}${esc(L('install'))}</button>`:''}</div>`}
    ${SESS.role==='admin'&&window.TF_buildOffline?`<div class="card acc" style="margin-top:16px"><h3>${esc(L('pcT'))}</h3><p class="muted">${esc(L('pcX'))}</p><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn" id="acc_pc">${ico('download')}${esc(L('pcBtn'))}</button><span class="muted" id="acc_pcst" style="font-size:14px"></span></div></div>`:''}`;
  RV.llogaria_after=v=>{v.querySelector('#acc_out').onclick=()=>askLogout();
    v.querySelector('#acc_inst')?.addEventListener('click',async()=>{if(!INST)return;INST.prompt();try{await INST.userChoice}catch(e){}INST=null;renderView(false)});
    v.querySelector('#acc_pc')?.addEventListener('click',async e=>{const b=e.currentTarget,st=v.querySelector('#acc_pcst');b.disabled=true;
      try{const r=await window.TF_buildOffline(m=>{st.textContent=m},{full:true});st.textContent=TF.t('off_done',r.count,(r.size/1048576).toFixed(1));await TF.saveFile(r.name,new Blob([r.html],{type:'text/html'}));TF.confetti()}catch(x){console.warn(x);st.textContent=TF.t('off_fail')}b.disabled=false})};
  let tab=V5?'pertu':'log',cache={},logF='main',logHid=false;
  const TECH=['import','backup','setup','invite','admin_join','admin_remove','pass','code','access'];
  const logCat=x=>(x.who==='Claude'||TECH.includes(x.action))?'tech':x.action==='del'?'del':'main';
  /* nur Archivieren in «Für dich» ist keine Änderung der Einstellungen */const archOnly=x=>{if(x.action!=='meta'||!x.before||!x.after||typeof x.before!=='object')return false;const ks=[...new Set([...Object.keys(x.before),...Object.keys(x.after)])].filter(k=>JSON.stringify(x.before[k])!==JSON.stringify(x.after[k]));return ks.length>0&&ks.every(k=>k==='archS')};
  const logRows=()=>{const all=(cache.log||[]).filter(x=>!archOnly(x));const vis=all.filter(x=>!!x.hid===logHid);return {all,vis,list:vis.filter(x=>logF==='all'||logCat(x)===logF)}};
  const VIEWT=['kontribute','importo','cilesimet'];
  const nCount={contrib:0,acc:0,fb:0};
  const ADM=()=>[['log',L('t_log')],['kontribute',TF.t('nav_kontribute')],['acc',L('t_acc')],...(V5?[['q',L('t_q')]]:[]),['importo',TF.t('nav_importo')],['inv',L('t_inv')],['logins',L('t_logins')],['admins',L('t_admins')],['bak',L('t_bak')],['cilesimet',TF.t('nav_cilesimet')]];
  const ADMG=()=>[['pertu',L('g_pertu'),L('g_pertuX'),['pertu',...(V5?['q']:[]),'kontribute','importo'],'kontribute'],['fbg',L('g_fb'),L('g_fbX'),['fbg'],'star'],['qasja',L('g_qasja'),L('g_qasjaX'),['acc','inv','logins','admins'],'key'],['sistemi',L('g_sys'),L('g_sysX'),['cilesimet','bak','log'],'cilesimet']];
  const curK=k=>k==='kontribute'&&TF.S.ktab==='fb'?'fbg':k;
  const grpOf=k=>{k=curK(k);return ADMG().find(g=>g[3].includes(k))||ADMG()[0]};
  const subL=k=>k==='pertu'?L('t_pertu'):k==='fbg'?L('g_fb'):(ADM().find(x=>x[0]===k)||[0,k])[1];
  const gCnt=g=>g==='pertu'?(nCount.contrib||0)+(nCount.q||0)+(nCount.acc||0)+(nCount.help||0):g==='fbg'?(nCount.fb||0):g==='qasja'?(nCount.acc||0)+(nCount.help||0):0;
  const subBar=act=>{const g=grpOf(act);const ks=g[3];if(ks.length<2)return '';return `<div class="seg scroll admsub" role="tablist">${ks.map(k=>`<button data-adm="${k}" role="tab" aria-selected="${curK(act)===k}" class="${curK(act)===k?'on':''}">${esc(subL(k))}${k!=='pertu'&&admCnt(k)?`<span class="cnt n">${admCnt(k)}</span>`:''}</button>`).join('')}</div>`};
  const AD5={q:['Pyet të afërmit me një lidhje','Verwandte mit einem Link fragen','Ask relatives with a link','Interroger les proches par un lien','Chiedi ai parenti con un link'],log:['Ndryshimet e fundit në pemë','Letzte Änderungen im Baum','Latest changes in the tree','Dernières modifications','Ultime modifiche'],kontribute:['Propozime nga familja','Vorschläge der Familie','Suggestions from the family','Propositions de la famille','Proposte della famiglia'],acc:['Kërkesa për hyrje','Zugangsanfragen','Access requests','Demandes d’accès','Richieste di accesso'],importo:['Ngjit mesazhe nga WhatsApp','Nachrichten aus WhatsApp einlesen','Read messages from WhatsApp','Lire des messages WhatsApp','Leggi messaggi da WhatsApp'],inv:['Fto anëtarë të rinj','Neue Mitglieder einladen','Invite new members','Inviter de nouveaux membres','Invita nuovi membri'],logins:['Kush hyri dhe kur','Wer sich wann angemeldet hat','Who signed in and when','Qui s’est connecté et quand','Chi è entrato e quando'],admins:['Kush mund të ndihmojë','Wer mithelfen darf','Who may help','Qui peut aider','Chi può aiutare'],bak:['Kopje rezervë','Sicherungen','Backups','Sauvegardes','Backup'],cilesimet:['Emri, fshati, rregullat','Name, Dorf, Regeln','Name, village, rules','Nom, village, règles','Nome, villaggio, regole']};
  let admList=true,admLay=null;const admMob=()=>matchMedia('(max-width:760px)').matches;
  const admCnt=k=>k==='kontribute'?nCount.contrib+(nCount.fb||0):k==='acc'?nCount.acc+(nCount.help||0):k==='q'?(nCount.q||0):0;
  const admListHTML=()=>`<div class="ph"><div><h1>${esc(TF.t('nav_admini'))}</h1></div></div><div class="admlist g4">${ADMG().map(([k,l,x,ks,ic])=>`<button data-adm="${ks[0]==='fbg'?'fbg':ks[0]}" data-admopen="1"><span class="gi">${ico(ic)}</span><span><b>${esc(l)}</b><small>${esc(x)}</small></span>${gCnt(k)?`<span class="cnt">${gCnt(k)}</span>`:''}</button>`).join('')}</div>`;
  document.addEventListener('click',e=>{if(e.target.closest('[data-admlist]')){e.preventDefault();if(admLay){const f=admLay;admLay=null;f()}admList=true;renderView(false)}},true);
  const admBar0=act=>{const g=grpOf(act)[0];return `<div class="ph"><div><h1>${esc(TF.t('nav_admini'))}</h1></div></div><div class="seg admtabs" role="tablist">${ADMG().map(([k,l,x,ks])=>`<button data-adm="${ks[0]}" role="tab" aria-selected="${g===k}" class="${g===k?'on':''}">${esc(l)}${gCnt(k)?`<span class="cnt n">${gCnt(k)}</span>`:''}</button>`).join('')}</div>${subBar(act)}`};
  const admBar=act=>!admMob()?admBar0(act):admList?admListHTML():`<button class="admback" data-admlist="1">‹ ${esc(TF.t('nav_admini'))}</button><div class="ph" style="margin-top:0"><div><h1>${esc(grpOf(act)[1])}</h1></div></div>${subBar(act)}`;
  const tabScroll=v=>{const b=v&&v.querySelector('.admtabs .on');if(b&&b.parentElement.scrollWidth>b.parentElement.clientWidth)b.parentElement.scrollLeft=b.offsetLeft-b.parentElement.clientWidth/2+b.offsetWidth/2};
  window.TF_navHide=v=>SESS.role==='admin'&&VIEWT.includes(v);
  VIEWT.forEach(k=>{const o=RV[k];if(!o||o.__adm)return;const w=()=>SESS.role==='admin'?admBar(k)+(admMob()&&admList?'':`<div class="adm-sub${curK(k)==='fbg'?' fbonly':''}">${o()}</div>`):o();w.__adm=1;RV[k]=w;
    const oa=RV[k+'_after'];RV[k+'_after']=(v,...a)=>{oa&&oa(v,...a);if(SESS.role==='admin')tabScroll(v)}});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-adm]');if(!b)return;e.preventDefault();const k=b.dataset.adm;
    if(admMob()){admList=false;if(!admLay&&TF.layerOpen)admLay=TF.layerOpen('admlist',()=>{admLay=null;admList=true;renderView(false);return true})}
    if(k==='fbg'){TF.S.ktab='fb';if(TF.S.view==='kontribute')renderView(false);else TF.go('kontribute');return}if(k==='kontribute'&&TF.S.ktab==='fb')TF.S.ktab='pending';
    if(VIEWT.includes(k)){if(TF.S.view===k)renderView(false);else TF.go(k);return}tab=k;if(TF.S.view!=='admini'){TF.go('admini');return}if(tab==='inv')renderView(false);else load()});
  const fmt=d=>{try{return new Date(d).toLocaleString({sq:'sq-AL',de:'de-CH',en:'en-GB',fr:'fr-CH',it:'it-CH'}[TF.lang]||'de-CH',{dateStyle:'short',timeStyle:'short'})}catch(e){return d}};
  const pname=(x)=>{const d=x.after||x.before||{};return [d.n,d.ln].filter(Boolean).join(' ')};
  const diff=x=>{if(!x.before||!x.after)return '';const out=[];const ks=new Set([...Object.keys(x.before),...Object.keys(x.after)]);ks.forEach(k=>{if(['t','c','id'].includes(k))return;const a=x.before[k],b=x.after[k];if(JSON.stringify(a)!==JSON.stringify(b))out.push(`${k}: ${a??'–'} → ${b??'–'}`)});return out.slice(0,6).join(' · ')};
  const act=x=>x.action==='put'?(x.before?L('a_put'):L('a_new')):x.action==='del'?L('a_del'):x.action==='meta'?L('a_meta'):x.action==='undo'?L('a_undo'):((W.a_other[x.action]||[x.action])[LANGS.indexOf(TF.lang)]||x.action);
  /* Runde 5: Fragen, neuer Zugang, Notfall-Codes */
  qCache=x=>{cache.q=x};
  const qTaken=()=>get('tf.qtaken')||{};
  const qAns=(q,i)=>(q.answers||[]).find(a=>a.i===i)||null;
  const qBigP=(it,a)=>{const p=TF.P(it.pid);if(!p||!TF.qPatch||!a||a.v!=='txt')return null;const r=TF.qPatch(p,it.k,a.c,a.txt);return r&&r.p?r.p:null};
  const qApplyOk=(it,a)=>it&&it.big?!!qBigP(it,a):!!(it&&a&&(a.v==='no'||a.v==='txt')&&a.txt&&['n','by','dy','sp','res','job','ln','nk','pl','bd','dd','mt','ft'].includes(it.k)&&TF.P(it.pid));
  /* Datum aus einer Antwort lesen: 14.03.1952, 14/3/1952 oder 1952-03-14 */
  const qKidsOk=(it,a)=>!!(it&&(it.k==='kids'||it.k==='kn')&&a&&(a.v==='no'||a.v==='txt')&&a.txt&&a.c!=='n'&&TF.P(it.pid)&&TF.S.canWrite);
  const qDate=v=>{let m=v.match(/\b(\d{1,2})[.\/\- ](\d{1,2})[.\/\- ](\d{4})\b/),y,mo,d;if(m){d=+m[1];mo=+m[2];y=+m[3]}else if((m=v.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/))){y=+m[1];mo=+m[2];d=+m[3]}else return '';
    const dt=new Date(Date.UTC(y,mo-1,d));if(y<1600||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d||dt>new Date())return '';return y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0')};
  const qSt=q=>q.status==='answered'?'ans':q.status==='open'||q.status==='expired'?'open':'done';
  const qShort=it=>it.k==='own'||!W['qs_'+it.k]?it.q:L('qs_'+it.k);
  function qAdminHTML(){const list=cache.q;const head=`<p class="muted">${esc(L('askT'))}</p><button class="btn sm" id="q_new" style="margin:4px 0 14px">${ico('plus')}${esc(L('q_new'))}</button>`;
    if(!list)return head+'<p class="muted">…</p>';
    if(!list.length)return head+`<p class="muted">${esc(L('q_none'))}</p>`;
    const n={ans:0,open:0,done:0,all:list.length};list.forEach(q=>n[qSt(q)]++);
    if(!cache.qf)cache.qf=n.ans?'ans':n.open?'open':'all';const f=cache.qf;const ox=cache.qx||(cache.qx=new Set());const tk=qTaken();
    const sh=list.filter(q=>archS()['q'+q.id]!=='d'&&(f==='all'||qSt(q)===f));
    const chips=`<div class="qf" role="group">${['ans','open','done','all'].map(k=>`<button type="button" class="qf-c${k===f?' on':''}" data-qf="${k}" aria-pressed="${k===f}">${esc(L('qf_'+k))} · ${n[k]}</button>`).join('')}</div>`;
    const rows=sh.map(q=>{const st=q.status;const np=new Set(q.items.map(x=>x.pid)).size;const multi=np>1;const it0=q.items[0]||{};const opened=ox.has(q.id);
      const nAns=q.items.filter((_,i)=>{const a=qAns(q,i);return a&&a.v}).length;const isNew=st==='answered'&&!q.seen;
      const av=!multi&&it0.pid&&TF.P(it0.pid)?TF.av(it0.pid,38):`<span class="qr-n">${q.items.length}</span>`;
      const badge=isNew?`<span class="badge qa-newb">${esc(L('st_new'))}</span>`:`<span class="badge${st==='answered'?'':' ink'}">${esc(L('st_'+st))}</span>`;
      let body='';
      if(opened){const got=[],wait=[];q.items.forEach((it,i)=>{const a=qAns(q,i);(a&&a.v?got:wait).push([it,i,a])});
        const lbl=it=>esc((multi&&it.who?it.who+' · ':'')+qShort(it));
        const gRows=got.map(([it,i,a])=>{const key=q.id+':'+i;
          const val=a.v==='yes'?`<b class="qa-y">✓ ${esc(L('a_yes'))}</b>${it.cur?` <span class="qa-was">${esc(it.cur)}</span>`:''}`:a.v==='idk'?`<span class="muted">? ${esc(L('a_idk'))}</span>`:`${it.cur?`<s class="qa-old">${esc(it.cur)}</s> → `:''}<b class="qa-n">${esc(a.txt)}</b>`;
          const vOf=z=>z.v==='yes'?'✓ '+L('a_yes'):z.v==='idk'?L('a_idk'):z.txt||'';const al=(Array.isArray(a.alt)?a.alt:[]).map(z=>`${z.by||'?'}: ${vOf(z)}`);
          return `<div class="qa-i"><div><small>${lbl(it)}</small><div>${val}</div>${a.by&&String(q.name||'').includes(', ')?`<small class="muted">${esc(a.by)}</small>`:''}${al.length?`<small class="dgwarn">${esc(L3('Tjetër përgjigje – ','Andere Antwort – ','Other answer – ')+al.join(' · '))}</small>`:''}</div>${qApplyOk(it,a)?(tk[key]?`<span class="badge ink">✓ ${esc(L('q_taken'))}</span>`:`<button class="btn sm" data-qtake="${key}">${esc(L('q_take'))}</button>`):qKidsOk(it,a)?(tk[key]?`<span class="badge ink">✓ ${esc(L('q_taken'))}</span>`:`<button class="btn sm" data-qkids="${key}">${ico('child')}${esc(L('q_kidsAdd'))}</button>`):''}</div>`}).join('');
        const wRows=wait.length?`<details class="qa-w"><summary>${esc(L(got.length?'q_openN':'q_openAll',wait.length))}</summary>${wait.map(([it])=>`<div class="qa-wi">${lbl(it)}${it.cur?` <span class="qa-was">${esc(it.cur)}</span>`:''}</div>`).join('')}</details>`:'';
        const old=st==='open'&&Date.now()-Date.parse(q.at)>7*864e5;const more=st!=='done'&&st!=='revoked';
        body=`<div class="qr-b">${q.name?`<p class="qr-by">${esc(L('q_by'))} <b>${esc(q.name)}</b></p>`:''}${gRows}${wRows}${old?`<p class="muted qa-rem">${esc(L('q_remind'))}</p>`:''}
          <div class="qa-a">${(()=>{const n=q.items.filter((it,i)=>{const a=qAns(q,i);return it.big&&a&&(a.o||a.c)&&!tk[q.id+':'+i]&&qApplyOk(it,a)}).length;return n>1?`<button class="btn sm" data-qall="${q.id}">${esc(L('q_all',n))}</button>`:''})()}${!multi&&it0.pid&&TF.P(it0.pid)?`<button class="btn line sm" data-qopen="${esc(it0.pid)}">${esc(L('q_open'))}</button>`:''}${!more?`<button class="btn line sm" data-ptd="q${q.id}">${ico('trash')}${esc(L('pt_del'))}</button>`:''}${more?`<button class="btn line sm" data-qst="${q.id}:done">${esc(L('q_doneBtn'))}</button><button class="btn line sm qr-more" data-qmore="${q.id}" aria-label="${esc(L('q_more'))}" title="${esc(L('q_more'))}">${ico('more')}</button>`:''}</div></div>`}
      return `<div class="qr${isNew?' new':''}${opened?' open':''}" data-qid="${q.id}"><button type="button" class="qr-h" data-qx="${q.id}" aria-expanded="${opened}">${av}<span class="qr-t"><b>${esc(multi?L('askMany',q.items.length,np):it0.who||q.to||'')}</b><small>${esc(L('q_to'))}: ${esc(q.to||'—')} · ${esc(fmt(q.at))}</small></span><span class="qr-p">${esc(L('q_prog',nAns,q.items.length))}</span>${badge}${ico('chev','ico qr-c')}</button>${body}</div>`}).join('');
    return head+chips+(sh.length?`<div class="qadm2">${rows}</div>`:`<p class="muted">${esc(L('q_empty'))}</p>`)}
  function printCodes(codes){const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
    const d=f.contentDocument;d.open();d.write(`<!doctype html><meta charset="utf-8"><title>Trungu Familjar</title><body style="font:16px Arial,sans-serif;padding:30px"><h2>Trungu Familjar – ${esc(L('resT'))}</h2><p>${esc(SESS.name||'')} · ${esc(new Date().toLocaleDateString())}</p><ol style="font:22px monospace;line-height:1.8">${codes.map(c=>`<li>${esc(c)}</li>`).join('')}</ol><p>${esc(L('resX'))}</p></body>`);d.close();
    setTimeout(()=>{try{f.contentWindow.print()}catch(e){}setTimeout(()=>f.remove(),60000)},300)}

  /* Runde 8: Seite «Për ty» mit Archiv (Zustand im meta.archS, auf allen Geräten gleich) */
  const archS=()=>(TF.S.meta&&TF.S.meta.archS)||{};
  const archSet=async(ch,msg,undo)=>{const cur={...archS()};Object.entries(ch).forEach(([k,v])=>{if(v==null)delete cur[k];else cur[k]=v});const ks=Object.keys(cur);if(ks.length>800)ks.slice(0,ks.length-800).forEach(k=>delete cur[k]);
    const ok=await TF.saveMeta({archS:cur});if(ok===false)return;try{nRecount()}catch(e){}renderView(false);if(msg)toast(msg,undo||null,undo?{ms:8000}:undefined)};
  const ptItems=()=>{const K=window.TF_K?window.TF_K():{list:[],fb:[],fbx:{}};const out=[];const lim=Date.now()-120*864e5;
    (cache.q||[]).forEach(q=>{const st=q.status;if(st==='open'||st==='expired')return;const np=new Set(q.items.map(x=>x.pid)).size;const it0=q.items[0]||{};
      out.push({key:'q'+q.id,k:'q',id:q.id,t:Date.parse(q.answered_at||q.at)||0,done:st!=='answered',ic:'plotesimi',b:(q.name||q.to||'—'),sub:L('pt_k_q')+' · '+(np>1?L('askMany',q.items.length,np):(it0.who||''))})});
    (K.list||[]).forEach(k=>{if(k.st!=='pending'&&(+k.t||0)<lim)return;out.push({key:'k'+k.id,k:'k',id:k.id,t:+k.t||0,done:k.st!=='pending',ic:'kontribute',b:[k.n,k.ln].filter(Boolean).join(' ')||k.who||'—',sub:L('pt_k_k')+(k.who?' · '+k.who:'')})});
    (cache.acc||[]).forEach(a=>{if(a.status!=='pending'&&(Date.parse(a.at||a.created_at)||0)<lim)return;out.push({key:'a'+a.id,k:'a',id:a.id,t:Date.parse(a.at||a.created_at)||0,done:a.status!=='pending',ic:'key',b:[a.first,a.last].filter(Boolean).join(' '),sub:L('pt_k_a')+(a.father?' · '+a.father:'')})});
    (K.fb||[]).forEach(f=>{out.push({key:'f'+f.id,k:'f',id:f.id,t:+f.t||0,done:!!f.seen,ic:'star',b:(f.who||'—')+(f.stars?' · '+'★'.repeat(Math.min(5,+f.stars||0)):''),sub:L('pt_k_f')+(f.text?' · '+String(f.text).slice(0,60):'')})});
    const A=archS();out.forEach(x=>{const v=A[x.key];x.st=v==='d'?'del':v==='o'?'open':v==='a'?'arch':x.done?'arch':'open'});return out.filter(x=>x.st!=='del').sort((a,b)=>b.t-a.t)};
  function ptHTML(){const all=ptItems();const f=cache.ptf||'open';const op=all.filter(x=>x.st==='open'),ar=all.filter(x=>x.st==='arch');const sh=f==='open'?op:ar;const nDone=op.filter(x=>x.done).length;
    const card=x=>`<div class="pt-c${x.done?' done':''}" data-ptk="${esc(x.key)}"><span class="pt-k">${ico(x.ic)}</span><span class="pt-t"><b>${esc(x.b)}</b><small>${esc(x.sub)}${x.t?' · '+esc(fmt(x.t)):''}${x.done&&f==='open'?' · ✓ '+esc(L('pt_done')):''}</small></span><span class="pt-a"><button class="btn line sm" data-pts="${esc(x.key)}">${esc(L('pt_see'))}</button>${f==='open'?`<button class="btn line sm" data-pta="${esc(x.key)}">${esc(L('pt_toArch'))}</button>`:`<button class="btn line sm" data-ptb="${esc(x.key)}">${esc(L('pt_back'))}</button><button class="btn line sm" data-ptd="${esc(x.key)}" aria-label="${esc(L('pt_del'))}" title="${esc(L('pt_del'))}">${ico('trash')}</button>`}</span></div>`;
    return `<p class="muted">${esc(L('g_pertuX'))}</p><div class="pt-top">${V5?`<button class="btn sm" id="pt_ask">${ico('plus')}${esc(L('pt_ask'))}</button>`:''}<button class="btn line sm" data-adm="importo">${ico('importo')}${esc(L('pt_imp'))}</button>${TF.grpList?`<button class="btn line sm" id="pt_grp">${ico('chat')}${esc(L3('Lista për grupin','Liste für die Gruppe','List for the group'))}</button>`:''}${nDone&&f==='open'?`<button class="btn line sm" id="pt_all">${esc(L('pt_allArch'))}</button>`:''}</div>
      <div class="qf" role="group">${[['open',op.length],['arch',ar.length]].map(([k,n])=>`<button type="button" class="qf-c${k===f?' on':''}" data-ptf="${k}" aria-pressed="${k===f}">${esc(L(k==='open'?'pt_open':'pt_arch'))} · ${n}</button>`).join('')}</div>
      ${!cache.q&&!cache.acc?'<p class="muted">…</p>':sh.length?`<div class="pt-l">${sh.slice(0,150).map(card).join('')}</div>`:`<div class="empty"><h3>${esc(L(f==='open'?'pt_none':'pt_archNone'))}</h3></div>`}`}
  function ptBind(v){
    v.querySelectorAll('[data-ptd]').forEach(b=>b.onclick=async()=>{const k=b.dataset.ptd;const prev=archS()[k];TF.dialog({title:L('pt_del'),body:`<p>${esc(L('pt_delQ'))}</p>`,actions:[{label:TF.t('cancel')||'×',kind:'line'},{label:L('pt_del'),kind:'danger',fn:()=>{archSet({[k]:'d'},L('pt_del'),()=>archSet({[k]:prev??null}))}}]})});
    if(!v.querySelector('[data-ptf]'))return;
    v.querySelector('#pt_grp')?.addEventListener('click',async()=>{try{const c=await call('tf_check_get');window.TF_checkUrl=c&&c.on&&c.key?location.origin+location.pathname+'?p='+c.key:''}catch(e){}TF.grpList()});
    v.querySelector('#pt_ask')?.addEventListener('click',()=>TF.pickPerson({title:L('q_new'),onPick:pid=>{if(pid)setTimeout(()=>askQ(pid),60)}}));
    v.querySelectorAll('[data-ptf]').forEach(b=>b.onclick=()=>{cache.ptf=b.dataset.ptf;renderView(false)});
    const it=k=>ptItems().find(x=>x.key===k);
    v.querySelectorAll('[data-pts]').forEach(b=>b.onclick=()=>{const x=it(b.dataset.pts);if(!x)return;
      if(x.k==='q'){(cache.qx||(cache.qx=new Set())).add(x.id);cache.qf='all';tab='q';load()}else if(x.k==='a'){tab='acc';load()}else{TF.S.ktab=x.k==='f'?'fb':x.done?'ok':'pending';TF.go('kontribute')}});
    const markRead=x=>{if(x&&x.k==='f'&&window.TF_KfbRead)window.TF_KfbRead(x.id)};
    v.querySelectorAll('[data-pta]').forEach(b=>b.onclick=()=>{const k=b.dataset.pta;const x=it(k);const prev=archS()[k];markRead(x);archSet({[k]:x&&x.done?null:'a'},L('pt_arched'),()=>archSet({[k]:prev??null}))});
    v.querySelectorAll('[data-ptb]').forEach(b=>b.onclick=()=>{const k=b.dataset.ptb;const prev=archS()[k];archSet({[k]:'o'},L('pt_restored'),()=>archSet({[k]:prev??null}))});
    v.querySelector('#pt_all')?.addEventListener('click',()=>{const ch={};const before={};ptItems().filter(x=>x.st==='open'&&x.done).forEach(x=>{before[x.key]=archS()[x.key]??null;ch[x.key]=null});archSet(ch,L('pt_arched'),()=>archSet(before))});}

  /* Runde 8: eigene Eindrücke, Wahl später ändern */
  const fmBox=async v=>{if(!SESS||SESS.role==='admin'||!CFG.v5)return;const h=v.querySelector('.ph');if(!h||v.querySelector('#fm_box'))return;let list=[];try{list=await call('tf_fb_mine')}catch(e){return}if(!list||!list.length)return;
    const d=document.createElement('section');d.id='fm_box';d.className='card';d.style.margin='0 0 16px';
    const paint=()=>{d.innerHTML=`<h3>${esc(L('fm_t'))}</h3>${list.map(f=>`<div class="pt-c"><span class="pt-k">${ico('star')}</span><span class="pt-t"><b>${esc(String(f.text||'').slice(0,80))}</b><small>${esc(f.hold?L('fm_hold'):f.ok?L('fm_all'):L('fm_adm'))}</small></span><span class="pt-a"><button class="btn line sm" data-fmv="${esc(f.id)}" data-v="${f.ok?0:1}">${esc(L(f.ok?'fm_toAdm':'fm_toAll'))}</button></span></div>${f.reply?`<div class="fbrep"><p><b>${esc(String((TF.S.meta&&TF.S.meta.author)||'Admin').split(' ')[0])}</b> ${esc(f.reply)}</p></div>`:''}`).join('')}`;
      d.querySelectorAll('[data-fmv]').forEach(b=>b.onclick=async()=>{const ok=b.dataset.v==='1';try{await call('tf_fb_vis',{p_id:b.dataset.fmv,p_ok:ok});list=await call('tf_fb_mine');paint();toast(L('ok'))}catch(e){toast(errText(e))}})};
    paint();h.after(d)};
  {const oa=RV.kontribute_after;RV.kontribute_after=(v,...a)=>{oa&&oa(v,...a);fmBox(v)}}
  function admV5(v){ptBind(v);if(!V5)return;
    v.querySelector('#q_new')?.addEventListener('click',()=>TF.pickPerson({title:L('q_new'),onPick:pid=>{if(pid)setTimeout(()=>askQ(pid),60)}}));
    v.querySelectorAll('[data-qopen]').forEach(b=>b.onclick=()=>TF.openProfile(b.dataset.qopen));
    v.querySelectorAll('[data-qst]').forEach(b=>b.onclick=async()=>{const [id,st]=b.dataset.qst.split(':');try{await call('tf_q_set',{p_id:+id,p_status:st});cache.q=null;load()}catch(e){toast(errText(e))}});
    const qResend=async q=>{try{const l=await call('tf_q_create',{p_person:q.person_id||'',p_to:q.to||'',p_lang:q.lang||'sq',p_items:q.items});if(q.status==='open'||q.status==='expired')await call('tf_q_set',{p_id:q.id,p_status:'revoked'});qShare(l,q.lang||'sq');cache.q=null;load()}catch(e){toast(errText(e))}};
    v.querySelectorAll('[data-qall]').forEach(b=>b.onclick=async()=>{const q=(cache.q||[]).find(x=>x.id===+b.dataset.qall);if(!q)return;b.disabled=true;const tk=qTaken();const keys=[];const befs=new Map();let n=0,bad=0;
      for(let i=0;i<q.items.length;i++){const it=q.items[i],a=qAns(q,i),key=q.id+':'+i;if(!it.big||!a||!(a.o||a.c)||tk[key]||!qApplyOk(it,a))continue;const np=qBigP(it,a);if(!np)continue;if(!befs.has(it.pid))befs.set(it.pid,{...TF.P(it.pid)});
        if(await TF.put(np,true)){keys.push(key);n++}else bad++}
      keys.forEach(k=>tk[k]=1);put('tf.qtaken',tk);TF.refresh();renderView(false);
      const undo=befs.size?async()=>{for(const p of befs.values())await TF.put(p,true);const t2=qTaken();keys.forEach(k=>delete t2[k]);put('tf.qtaken',t2);TF.refresh();renderView(false)}:null;
      if(bad)toast(L('q_allBad',n,n+bad),undo,{err:1});else{TF.confetti();toast(L('q_allOk',n),undo)}});
    v.querySelectorAll('[data-qkids]').forEach(b=>b.onclick=()=>{const key=b.dataset.qkids;const [id,i]=key.split(':');const q=(cache.q||[]).find(x=>x.id===+id);const it=q&&q.items[+i];const a=q&&qAns(q,+i);if(!qKidsOk(it,a))return;
      TF.multiAdd(it.pid,{pre:TF.kidsPre(it.pid,a.txt),onDone:()=>{const tk=qTaken();tk[key]=1;put('tf.qtaken',tk);renderView(false)}})});
    v.querySelectorAll('[data-qf]').forEach(b=>b.onclick=()=>{cache.qf=b.dataset.qf;renderView(false)});
    v.querySelectorAll('[data-qx]').forEach(b=>b.onclick=()=>{const id=+b.dataset.qx;const ox=cache.qx||(cache.qx=new Set());if(ox.has(id))ox.delete(id);else{ox.add(id);const q=(cache.q||[]).find(x=>x.id===id);
      if(q&&q.status==='answered'&&!q.seen)call('tf_q_set',{p_id:id,p_status:'seen'}).then(()=>{q.seen=true;nPoll()}).catch(()=>{})}renderView(false)});
    v.querySelectorAll('[data-qmore]').forEach(b=>b.onclick=()=>{const q=(cache.q||[]).find(x=>x.id===+b.dataset.qmore);if(!q)return;
      dialog({title:L('q_more'),body:`<div class="qm-l"><button class="btn line" data-qm="re">${ico('chat')}${esc(L('q_resend'))}</button>${q.status==='open'?`<button class="btn line" data-qm="rev">${ico('x')}${esc(L('q_revoke'))}</button>`:''}</div>`,
        actions:[{label:TF.t('close'),kind:'line'}],onMount:w=>{w.querySelector('[data-qm="re"]').onclick=()=>{TF.closeDlg();qResend(q)};const r=w.querySelector('[data-qm="rev"]');if(r)r.onclick=async()=>{TF.closeDlg();try{await call('tf_q_set',{p_id:q.id,p_status:'revoked'});cache.q=null;load()}catch(e){toast(errText(e))}}}})});
    v.querySelectorAll('[data-qtake]').forEach(b=>b.onclick=async()=>{const key=b.dataset.qtake;const [id,i]=key.split(':');const q=(cache.q||[]).find(x=>x.id===+id);const it=q&&q.items[+i];const a=q&&qAns(q,+i);if(!qApplyOk(it,a))return;
      let p={...TF.P(it.pid)};const before={...p};let val=a.txt.trim();
      if(it.big){const np=qBigP(it,a);if(!np)return;p=np}else
      if(it.k==='by'||it.k==='dy'){const m=val.match(/\b(1[6-9]\d\d|20\d\d)\b/);if(!m){toast(L('e_items'));return}p[it.k]=m[1]}
      else if(it.k==='bd'||it.k==='dd'){const d=qDate(val);if(!d){toast(L('e_date'));return}p[it.k]=d;p[it.k==='bd'?'by':'dy']=d.slice(0,4)}
      else if(it.k==='n'){const w=val.split(/\s+/);if(w.length>1&&p.ln&&TF.norm(w[w.length-1])===TF.norm(p.ln))w.pop();p.n=w.join(' ')}
      else p[it.k]=val;
      if(await TF.put(p)){const tk=qTaken();tk[key]=1;put('tf.qtaken',tk);renderView(false);toast(L('q_taken'),async()=>{if(await TF.put(before)){const t2=qTaken();delete t2[key];put('tf.qtaken',t2);renderView(false)}})}});
    v.querySelectorAll('[data-acclink]').forEach(b=>b.onclick=()=>TF.pickPerson({title:L('sendLink'),onPick:async pid=>{if(!pid)return;
      try{const l=await call('tf_link_create',{p_person:pid,p_acc:b.dataset.acclink?+b.dataset.acclink:null});const url=location.origin+location.pathname+'?k='+encodeURIComponent(l);const p=TF.P(pid);const msg=L('linkMsg',p?p.n:'',url);
        dialog({title:L('linkReady'),body:`<p class="muted">${esc(L('sendLinkT'))}</p><pre class="ivtxt">${esc(msg)}</pre><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">${ico('chat')}WhatsApp</a><button class="btn line" id="lk_cp">${ico('copy')}${esc(L('copy'))}</button></div>`,
          actions:[{label:TF.t('close'),kind:'line'}],onMount:w=>{w.querySelector('#lk_cp').onclick=async()=>{try{await navigator.clipboard.writeText(msg);toast(L('copied'))}catch(e){}}}});cache.acc=null;load()}catch(e){toast(errText(e))}}}));
    const rn=v.querySelector('#ad_resn');if(rn)call('tf_rescue_info').then(r=>{rn.textContent=L('resLeft',(r&&r.left)||0)}).catch(()=>{});
    v.querySelector('#ad_resnew')?.addEventListener('click',()=>dialog({title:L('resNew'),body:`<p>${esc(L('resOld'))}</p>`,actions:[{label:TF.t('cancel'),kind:'line'},{label:L('resNew'),icon:'key',fn:()=>{(async()=>{try{const codes=await call('tf_rescue_new');const txt=codes.join('\n');
      dialog({title:L('resT'),body:`<p><b>${esc(L('resShow'))}</b></p><pre class="rescodes">${esc(txt)}</pre><p class="muted">${esc(L('resX'))}</p>`,actions:[{label:L('copy'),kind:'line',fn:()=>{navigator.clipboard.writeText(txt).then(()=>toast(L('copied'))).catch(()=>{});return false}},{label:L('print'),fn:()=>{printCodes(codes);return false}},{label:TF.t('close'),kind:'line'}]});
      const rn2=document.querySelector('#ad_resn');if(rn2)rn2.textContent=L('resLeft',codes.length)}catch(e){toast(errText(e))}})();return true}}]}))}

  async function load(){try{if(tab==='q'||tab==='pertu')cache.q=await call('tf_q_list');if(tab==='acc'||tab==='pertu')cache.acc=await call('tf_access_list');if(tab==='bak')cache.bak=await call('tf_backup_info');if(tab==='log')cache.log=await call('tf_log_list',{p_limit:400});if(tab==='logins')cache.logins=await call('tf_logins_list');if(tab==='admins'){cache.admins=await call('tf_admins_list');if(SESS.main){try{cache.inv=await call('tf_invites_list')}catch(x){cache.inv=null}}}}catch(e){toast(errText(e))}renderView(false)}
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
      body=`<p class="muted">${esc(L('accT'))}</p>${V5?`<button class="btn line sm" data-acclink="" style="margin:4px 0 12px">${ico('chat')}${esc(L('sendLink'))}</button>`:''}`+(!list?'<p class="muted">…</p>':!list.length?`<p class="muted">${esc(L('noReq'))}</p>`:`<div class="lgl">${[...pend,...done].map(a=>`<div class="lgi"><div><b>${esc([a.first,a.last].filter(Boolean).join(' '))}</b>${a.kind==='help'?` <span class="badge">${esc(L('helpBadge'))}</span>`:''} <span class="badge${a.status==='pending'?'':' ink'}">${esc(L('s_'+a.status))}</span><small>${esc(L('father'))}: ${esc(a.father)} · ${esc(fmt(a.at))}</small>${a.note?`<small class="df">${esc(a.note)}</small>`:''}${a.person_id&&TF.P(a.person_id)?`<small>→ ${esc(TF.fullName(TF.P(a.person_id)))}</small>`:''}</div>${a.status==='pending'?`<div style="display:flex;gap:8px;flex-wrap:wrap">${a.kind==='help'&&V5?`<button class="btn sm" data-acclink="${a.id}">${ico('chat')}${esc(L('sendLink'))}</button>`:`<button class="btn sm" data-acc="${a.id}">${ico('plus')}${esc(L('approve'))}</button>`}<button class="btn line sm" data-accno="${a.id}">${esc(L('reject'))}</button></div>`:''}</div>`).join('')}</div>`)}
    if(tab==='inv'){const txt=invText(invCode,invLangs);body=`<p class="muted">${esc(L('invLead'))}</p>
      <div class="card" style="margin-top:12px"><label class="f"><span>${esc(L('invCode'))}</span><input type="text" id="iv_code" autocomplete="off" value="${esc(invCode)}"></label>
      <div class="f" style="display:grid;gap:6px;margin-top:8px"><span class="muted" style="font-size:14px;font-weight:600">${esc(L('invLang'))}</span><div class="seg wrap" id="iv_l">${LSEL.map(l=>`<button data-il="${l}" class="${invLangs.includes(l)?'on':''}" aria-pressed="${invLangs.includes(l)}">${l.toUpperCase()}</button>`).join('')}</div></div>
      <pre class="ivtxt" id="iv_txt">${esc(txt)}</pre>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" id="iv_wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">${ico('chat')}WhatsApp</a><button class="btn line" id="iv_cp">${ico('copy')}${esc(L('copy'))}</button><button class="btn line" id="iv_img">${ico('download')}${esc(L('img'))}</button></div></div>`}
    if(tab==='pertu')body=ptHTML();
    if(tab==='q')body=qAdminHTML();
    if(tab==='bak'){const list=cache.bak;body=`<p class="muted">${esc(L('bakT'))}</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin:12px 0"><button class="btn" id="bk_now">${ico('refresh')}${esc(L('bakNow'))}</button><button class="btn line" id="bk_dl">${ico('download')}${esc(TF.t('c_dl'))}</button><button class="btn line" id="bk_in">${ico('upload')}${esc(TF.t('c_load'))}</button></div><h3 style="margin:18px 0 4px;font-size:17px">${esc(L3('Kopjet e natës','Nächtliche Sicherungen','Nightly backups'))}</h3>`+
      (!list?'<p class="muted">…</p>':!list.length?`<p class="muted">${esc(L('bakNone'))}</p>`:`<div class="lgl">${list.map(b=>`<div class="lgi"><div><b>${esc(fmt(b.at))}</b><small>${b.n} ${esc(TF.t('k_members'))}</small></div>${CFG.v5?`<div class="lga"><button class="btn line sm" data-bkid="${b.id}">${ico('download')}${esc(L('bakRow'))}</button></div>`:''}</div>`).join('')}</div>`)}
    if(tab==='log'){const {all,vis,list}=logRows();const cnt=k=>vis.filter(x=>k==='all'||logCat(x)===k).length;const nHid=all.filter(x=>x.hid).length;
      body=`<p class="muted">${esc(L('logT'))}</p><div class="logf"><div class="seg wrap">${[['main',L('lf_main')],['del',L('lf_del')],['tech',L('lf_tech')],['all',L('lf_all')]].map(([k,l])=>`<button data-lf="${k}" class="${logF===k?'on':''}">${esc(l)}<span class="cnt">${cache.log?cnt(k):''}</span></button>`).join('')}</div><button class="btn line sm" id="lg_hid">${ico(logHid?'chevl':'history')}${esc(logHid?L('lf_back'):L('lf_hid')+' ('+nHid+')')}</button></div>`+
      (!cache.log?`<p class="muted">…</p>`:!list.length?`<p class="muted" style="margin-top:14px">${esc(L('lf_none'))}</p>`:`<div class="lgl">${list.map(x=>`<div class="lgi${x.hid?' hid':''}"><div><b>${esc(x.who)}</b> ${esc(act(x))} <b>${esc(pname(x)||x.note||'')}</b><small>${esc(fmt(x.at))}${x.note&&x.action!=='invite'?' · '+esc(x.note):''}</small>${diff(x)?`<small class="df">${esc(diff(x))}</small>`:''}</div><div class="lga">${['put','del','meta','undo'].includes(x.action)&&!(x.action==='del'&&!x.before)?`<button class="btn line sm" data-undo="${x.id}">${ico('refresh')}${esc(L('undo'))}</button>`:''}${x.action==='del'&&SESS.main&&x.pid&&x.before&&!TF.S.P.has(x.pid)?`<button class="btn line sm danger" data-purge="${esc(x.pid)}" data-pn="${esc(pname(x)||'')}">${ico('trash')}${esc(L3('Fshije përgjithmonë','Endgültig entfernen','Remove for good'))}</button>`:''}<button class="btn line sm lgh" data-lh="${x.id}">${ico(x.hid?'history':'x')}${esc(x.hid?L('lf_show'):L('lf_hide'))}</button></div></div>`).join('')}</div>`+
      (list.length>1&&!logHid?`<button class="btn line sm" id="lg_hall" style="margin-top:12px">${ico('x')}${esc(L('lf_hall',list.length))}</button>`:''))}
    if(tab==='admins')body=`<div class="card" id="ad_push" style="margin-bottom:16px"></div>`;
    if(tab==='logins'){const list=cache.logins;body=!list?'<p class="muted">…</p>':`<div class="lgl">${list.map(x=>`<div class="lgi"><div><b>${esc(x.name||'')}</b> <span class="badge ink">${esc(ROLE[x.role]||x.role)}</span><small>${esc(fmt(x.at))}</small></div>${x.role==='family'&&x.person_id?`<div class="lga"><button class="btn line sm" data-kick="${esc(x.person_id)}" data-kn="${esc(x.name||'')}">${ico('x')}${esc(L3('Nxirre','Abmelden','Sign out'))}</button></div>`:''}</div>`).join('')}</div>`}
    if(tab==='admins'){const list=cache.admins;body+=`<div class="lgl">${(list||[]).map(a=>`<div class="lgi"><div><b>${esc(a.name)}</b>${a.main?` <span class="badge">${esc(L('mainA'))}</span>`:''}<small>${esc(fmt(a.at))}${a.by&&a.by!=='setup'?' · '+esc(a.by):''}</small></div>${SESS.main&&!a.main?`<button class="btn line sm" data-rm="${esc(a.id)}">${ico('x')}${esc(L('remove'))}</button>`:''}</div>`).join('')}${SESS.main&&Array.isArray(cache.inv)?cache.inv.map(x=>`<div class="lgi"><div><b>${esc(x.name||'')}</b> <span class="badge ink">${esc(L3('I ftuar','Eingeladen','Invited'))}</span><small>${esc(L3('Kodi vlen deri më ','Code gilt bis ','Code valid until ')+fmt(x.until))}</small></div><button class="btn line sm" data-invx="${esc(x.k)}" data-invn="${esc(x.name||'')}">${ico('x')}${esc(L3('Tërhiqe','Zurückziehen','Withdraw'))}</button></div>`).join(''):''}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">${SESS.main?`<button class="btn" id="ad_inv">${ico('plus')}${esc(L('inviteBtn'))}</button>`:''}<button class="btn line" id="ad_pass">${ico('key')}${esc(L('changePass'))}</button></div>
      ${SESS.main?`<div class="card" style="margin-top:18px"><h3>${esc(L('codeT'))}</h3><small class="muted">${esc(L('codeX'))}</small><form id="ad_code" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><input type="text" id="ad_codev" minlength="6" autocomplete="off" style="flex:1;min-width:180px" placeholder="${esc(L('newcode'))}"><button class="btn">${esc(L('setCode'))}</button>${CFG.v5?`<label class="ck" style="flex-basis:100%"><input type="checkbox" id="ad_codeout"> ${esc(L('codeOut'))}</label>`:''}</form>${CFG.v5?`<h3 style="margin-top:22px">${esc(L('gcT'))}</h3><small class="muted">${esc(L('gcX'))}</small><p class="muted" id="ad_gcst" style="margin:8px 0 0">…</p><form id="ad_gcode" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><input type="text" id="ad_gcodev" minlength="6" autocomplete="off" style="flex:1;min-width:180px" placeholder="${esc(L('gcPh'))}"><button class="btn">${esc(L('setCode'))}</button><button type="button" class="btn line" id="ad_gcdel" hidden>${esc(L('gcDel'))}</button><label class="ck" style="flex-basis:100%"><input type="checkbox" id="ad_gcout" checked> ${esc(L3('Nxirr tani edhe të gjithë mysafirët','Auch alle Gäste jetzt abmelden','Also sign out all guests now'))}</label></form>`:''}</div>`:''}
      ${V5?`<div class="card" id="ad_res" style="margin-top:18px"><h3>${esc(L('resT'))}</h3><p class="muted">${esc(L('resX'))}</p><p class="muted" id="ad_resn"></p><button class="btn line" id="ad_resnew">${ico('key')}${esc(L('resNew'))}</button></div>`:''}
      ${V5&&SESS.main?`<div class="card" id="ad_chk" style="margin-top:18px"><h3>${esc(L3('Lidhja për kontroll','Prüf-Link','Check link'))}</h3><p class="muted">${esc(L3('Familja e hap pa kod dhe sheh vetëm «Ballina» dhe «Anëtarët». Korrigjimet dhe përshtypjet vijnë drejt te «Për ty».','Die Familie öffnet ihn ohne Code und sieht nur «Ballina» und «Anëtarët». Korrekturen und Eindrücke kommen direkt zu «Für dich».','The family opens it without a code and sees only «Ballina» and «Anëtarët». Corrections and impressions come straight to «For you».'))}</p><div id="ad_chkb" class="muted">…</div></div>`:''}
      <div class="card" style="margin-top:18px"><h3>${esc(L('linkT'))}</h3><p class="muted" style="word-break:break-all">${esc(location.origin+location.pathname)}</p><a class="btn line sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Trungu Familjar: '+location.origin+location.pathname)}">${ico('chat')}${esc(L('share'))}</a></div>`}
    return admBar(tab)+(admMob()&&admList?'':body)};
  RV.admini_after=v=>{
    tabScroll(v);pushCard(v.querySelector('#ad_push'));admV5(v);
    v.querySelectorAll('[data-lf]').forEach(b=>b.onclick=()=>{logF=b.dataset.lf;renderView(false)});
    v.querySelector('#lg_hid')?.addEventListener('click',()=>{logHid=!logHid;renderView(false)});
    const hideIds=async(ids,h)=>{if(!ids.length)return;try{await call('tf_log_hide',{p_ids:ids,p_hide:h});(cache.log||[]).forEach(x=>{if(ids.includes(x.id))x.hid=h});renderView(false);toast(h?L('lf_hidok'):L('lf_showok'))}catch(e){toast(errText(e))}};
    v.querySelectorAll('[data-lh]').forEach(b=>b.onclick=()=>{const id=+b.dataset.lh;const x=(cache.log||[]).find(y=>y.id===id);hideIds([id],!(x&&x.hid))});
    v.querySelector('#lg_hall')?.addEventListener('click',()=>hideIds(logRows().list.map(x=>x.id),true));
    v.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>{tab=b.dataset.at;if(tab==='inv')renderView(false);else load()});
    if(tab==='pertu'?(!cache.q||!cache.acc)&&Date.now()-(cache.ptL||0)>20000&&(cache.ptL=Date.now()):!cache[tab]&&tab!=='inv')load();
    v.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>TF.pickPerson({title:L('approve'),onPick:async pid=>{if(!pid)return;try{await call('tf_access_decide',{p_id:+b.dataset.acc,p_ok:true,p_person:pid});toast(L('ok'));cache.acc=null;load()}catch(e){toast(errText(e))}}}));
    v.querySelectorAll('[data-accno]').forEach(b=>b.onclick=async()=>{if(!await askSure(L3('Ta refuzoj kërkesën?','Anfrage ablehnen?','Reject the request?'),L3('Kjo nuk kthehet më. Personi duhet të pyesë përsëri.','Das lässt sich nicht zurücknehmen. Die Person muss dann nochmals anfragen.','This cannot be undone. The person will have to ask again.'),L3('Refuzo','Ablehnen','Reject')))return;try{await call('tf_access_decide',{p_id:+b.dataset.accno,p_ok:false});cache.acc=null;load()}catch(e){toast(errText(e))}});
    const upd=()=>{const tx=invText(invCode,invLangs);const pre=v.querySelector('#iv_txt');if(pre)pre.textContent=tx;const wa=v.querySelector('#iv_wa');if(wa)wa.href='https://wa.me/?text='+encodeURIComponent(tx)};
    v.querySelector('#iv_code')?.addEventListener('input',e=>{invCode=e.target.value.trim();upd()});
    v.querySelectorAll('[data-il]').forEach(b=>b.onclick=()=>{const l=b.dataset.il;invLangs=invLangs.includes(l)?invLangs.filter(x=>x!==l):[...invLangs,l];if(!invLangs.length)invLangs=[l];invLangs.sort((a,c)=>LANGS.indexOf(a)-LANGS.indexOf(c));v.querySelectorAll('[data-il]').forEach(x=>{const on=invLangs.includes(x.dataset.il);x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});upd()});
    v.querySelector('#iv_cp')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(invText(invCode,invLangs));toast(L('copied'))}catch(e){toast(errText(e))}});
    v.querySelector('#iv_img')?.addEventListener('click',async()=>{const b=await invImage(invCode);await TF.saveFile('Trungu Familjar - udhezimi.png',b)});
    v.querySelector('#bk_now')?.addEventListener('click',async e=>{e.currentTarget.disabled=true;try{await call('tf_backup_now');toast(L('ok'));cache.bak=null;load()}catch(x){toast(errText(x))}});
    /* immer zuerst vergleichen; «alles ersetzen» läuft über den Server, weil nur so auch die nächtliche Sicherung ganz zurückkommt */
    v.querySelector('#bk_in')?.addEventListener('click',async()=>{const f=await pickFile();if(!f)return;let raw,d;try{raw=JSON.parse(await f.text());d=await readImport(f)}catch(x){toast(errText(x&&x.code?x:badFile()));return}
      if(raw&&raw.data&&Array.isArray(raw.data.persons))raw=raw.data;
      TF.importJSON({...raw,persons:d.persons,meta:d.meta||raw.meta},SESS.main?{replace:async()=>{try{const r=await call('tf_import',{p_data:d});toast(L('impOk',r.persons));setTimeout(()=>location.reload(),900)}catch(x){toast(errText(x),null,{err:1})}}}:null)});
    const bkGet=async id=>{try{const r=await call('tf_backup_get',id!=null&&CFG.v5?{p_id:id}:{});if(!r||!r.data)throw new Error('none');const d=new Date(r.at||Date.now());await TF.saveFile(`Trungu Familjar - kopje ${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}.json`,new Blob([JSON.stringify(r.data||{},null,1)],{type:'application/json'}))}catch(x){toast(errText(x))}};v.querySelector('#bk_dl')?.addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;try{await TF.saveFile(TF.backupName(),await TF.exportJSON(true))}catch(x){toast(errText(x))}finally{b.disabled=false}});v.querySelectorAll('[data-bkid]').forEach(b=>b.addEventListener('click',()=>bkGet(+b.dataset.bkid)));
    v.querySelectorAll('[data-undo]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await call('tf_undo',{p_log:+b.dataset.undo});await reload();toast(L('undone'));cache.log=null;load()}catch(e){toast(errText(e));b.disabled=false}});
    v.querySelectorAll('[data-invx]').forEach(b=>b.onclick=async()=>{if(!await askSure(L3('Ta tërheqësh ftesën?','Einladung zurückziehen?','Withdraw the invitation?'),L3(`Kodi për ${b.dataset.invn} nuk vlen më.`,`Der Code für ${b.dataset.invn} gilt dann nicht mehr.`,`The code for ${b.dataset.invn} will no longer work.`)))return;b.disabled=true;try{await call('tf_invite_cancel',{p_k:b.dataset.invx});toast(L3('U tërhoq.','Zurückgezogen.','Withdrawn.'));cache.inv=null;load()}catch(e){toast(errText(e));b.disabled=false}});
    v.querySelectorAll('[data-kick]').forEach(b=>b.onclick=async()=>{if(!await askSure(L3('Ta nxjerr nga aplikacioni?','Abmelden?','Sign out?'),L3(`${b.dataset.kn} del nga aplikacioni në të gjitha pajisjet. Kush e di kodin e familjes dhe është në pemë, mund të hyjë përsëri – atëherë duhet edhe një kod i ri.`,`${b.dataset.kn} wird auf allen Geräten abgemeldet. Wer den Familiencode kennt und im Baum steht, kann sich wieder anmelden – dann braucht es zusätzlich einen neuen Code.`,`${b.dataset.kn} is signed out on all devices. Anyone who knows the family code and is in the tree can sign in again – then a new code is needed too.`),L3('Nxirre','Abmelden','Sign out')))return;b.disabled=true;try{const n=await call('tf_kick',{p_person:b.dataset.kick});toast(L3(`U nxor (${n}).`,`Abgemeldet (${n}).`,`Signed out (${n}).`));cache.logins=null;load()}catch(e){toast(errText(e));b.disabled=false}});
    v.querySelectorAll('[data-purge]').forEach(b=>b.onclick=async()=>{if(!await askSure(L3('Ta fshij përgjithmonë?','Endgültig entfernen?','Remove for good?'),L3(`Të dhënat e ${b.dataset.pn} hiqen nga protokolli dhe nga kopjet rezervë në server. «Kthe» nuk punon më për këtë person. Kopjet që ke shkarkuar vetë duhet t’i fshish vetë.`,`Die Angaben von ${b.dataset.pn} verschwinden aus dem Protokoll und aus den Sicherungen auf dem Server. «Rückgängig» geht danach für diese Person nicht mehr. Sicherungen, die du selbst heruntergeladen hast, musst du selbst löschen.`,`The details of ${b.dataset.pn} are removed from the log and from the backups on the server. «Undo» no longer works for this person. Backups you downloaded yourself must be deleted by you.`),L3('Fshije përgjithmonë','Endgültig entfernen','Remove for good')))return;b.disabled=true;try{await call('tf_purge',{p_id:b.dataset.purge});toast(L3('U fshi përgjithmonë.','Endgültig entfernt.','Removed for good.'));cache.log=null;load()}catch(e){toast(errText(e));b.disabled=false}});
    v.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{if(!await askSure(L3('Ta heq administratorin?','Admin entfernen?','Remove the admin?'),L3('Personi nuk mund të ndryshojë më asgjë dhe ka nevojë për një ftesë të re.','Die Person kann danach nichts mehr ändern und braucht eine neue Einladung.','The person can no longer change anything and needs a new invitation.'),L3('Hiqe','Entfernen','Remove')))return;try{await call('tf_admin_remove',{p_id:b.dataset.rm});cache.admins=null;load()}catch(e){toast(errText(e))}});
    v.querySelector('#ad_inv')?.addEventListener('click',()=>dialog({title:L('inviteBtn'),body:`<label class="f"><span>${esc(L('aname'))}</span><input id="iv_n" type="text" maxlength="60"></label><div id="iv_out"></div>`,
      actions:[{label:TF.t('close'),kind:'line'},{label:L('go'),fn:w=>{const n=w.querySelector('#iv_n').value.trim();if(!n)return false;call('tf_admin_invite',{p_name:n}).then(c=>{w.querySelector('#iv_out').innerHTML=`<p class="muted">${esc(L('inviteT'))}</p><p class="ivc">${esc(c)}</p><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Trungu Familjar\n'+location.origin+location.pathname+'\n'+L('invcode')+': '+c)}">${ico('chat')}WhatsApp</a>`}).catch(e=>toast(errText(e)));return false}}]}));
    v.querySelector('#ad_pass')?.addEventListener('click',()=>dialog({title:L('changePass'),body:`<label class="f"><span>${esc(L('oldpass'))}</span><input id="pw_o" type="password" autocomplete="current-password"></label><label class="f"><span>${esc(L('newpass'))}</span><input id="pw_n" type="password" autocomplete="new-password" minlength="8"></label>`,
      actions:[{label:TF.t('cancel'),kind:'line'},{label:TF.t('save'),fn:w=>{call('tf_pass_change',{p_old:w.querySelector('#pw_o').value,p_new:w.querySelector('#pw_n').value}).then(()=>toast(L('ok'))).catch(e=>toast(errText(e)));return true}}]}));
    if(v.querySelector('#ad_chk')){const cb=v.querySelector('#ad_chkb');const url=k=>location.origin+location.pathname+'?p='+k;
      const draw=c=>{const on=c&&c.on&&c.key;window.TF_checkUrl=on?url(c.key):'';cb.innerHTML=on?`<p style="margin:8px 0"><span class="badge">${esc(L3('Aktive','Eingeschaltet','On'))}</span></p><p style="word-break:break-all;font-weight:600">${esc(url(c.key))}</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" id="ad_chkcp">${ico('copy')}${esc(L3('Kopjo lidhjen','Link kopieren','Copy link'))}</button><a class="btn line sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(L3('Ju lutem, kontrolloni pemën e familjes sonë. Nuk ju duhet kod: ','Bitte prüft unseren Familienbaum. Ihr braucht keinen Code: ','Please check our family tree. No code needed: ')+url(c.key))}">${ico('chat')}${esc(L3('Dërgo në WhatsApp','Per WhatsApp senden','Send by WhatsApp'))}</a><button class="btn line sm" id="ad_chknew">${ico('refresh')}${esc(L3('Lidhje e re','Neuer Link','New link'))}</button><button class="btn line sm" id="ad_chkoff">${ico('x')}${esc(L3('Fike','Ausschalten','Turn off'))}</button></div><p class="muted" style="margin-top:8px">${esc(L3('«Lidhje e re» e bën të vjetrën të pavlefshme.','«Neuer Link» macht den alten ungültig.','«New link» makes the old one stop working.'))}</p>`:`<p style="margin:8px 0"><span class="badge ink">${esc(L3('Fikur','Ausgeschaltet','Off'))}</span></p><button class="btn" id="ad_chkon">${ico('check')}${esc(L3('Ndize lidhjen për kontroll','Prüf-Link einschalten','Turn on the check link'))}</button>`;
        cb.querySelector('#ad_chkon')?.addEventListener('click',()=>set(true,false));cb.querySelector('#ad_chkoff')?.addEventListener('click',()=>set(false,false));
        cb.querySelector('#ad_chknew')?.addEventListener('click',()=>dialog({title:L3('Lidhje e re?','Neuer Link?','New link?'),body:`<p>${esc(L3('Lidhja e vjetër nuk funksionon më. Duhet ta dërgosh të renë sërish.','Der alte Link geht dann nicht mehr. Du musst den neuen wieder verschicken.','The old link will stop working. You will have to send the new one again.'))}</p>`,actions:[{label:TF.t('cancel'),kind:'line'},{label:L3('Po, lidhje e re','Ja, neuer Link','Yes, new link'),fn:()=>{set(true,true)}}]}));
        cb.querySelector('#ad_chkcp')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(url(c.key));toast(L3('U kopjua.','Kopiert.','Copied.'))}catch(e){toast(url(c.key))}})};
      const set=async(on,nw)=>{try{draw(await call('tf_check_set',{p_on:on,p_new:nw}));toast(L('ok'))}catch(x){toast(errText(x))}};
      call('tf_check_get').then(draw).catch(()=>{cb.textContent=L3('Ende jo në server.','Noch nicht auf dem Server.','Not on the server yet.')})}
    if(v.querySelector('#ad_gcode')){const gst=async()=>{try{const h=await call('tf_gcode_has');const st=v.querySelector('#ad_gcst');if(st)st.textContent=L(h?'gcOn':'gcOff');const d=v.querySelector('#ad_gcdel');if(d)d.hidden=!h}catch(x){}};gst();
      /* alter Server ohne Häkchen: Code trotzdem setzen und sagen, dass Gäste drin bleiben */
      const gset=async c=>{const out=!!v.querySelector('#ad_gcout')?.checked;try{await call('tf_gcode_set',out?{p_code:c,p_logout:true}:{p_code:c});return out}catch(x){if(!out||!/Could not find|PGRST202|404/.test(String(x&&x.code)+String(x&&x.message)))throw x;await call('tf_gcode_set',{p_code:c});return false}};
      const gok=o=>toast(o?L3('U ruajt. Të gjithë mysafirët dolën.','Gespeichert. Alle Gäste sind abgemeldet.','Saved. All guests are signed out.'):L3('U ruajt. Mysafirët që janë brenda mbeten deri në 30 ditë.','Gespeichert. Gäste, die schon drin sind, bleiben bis zu 30 Tage.','Saved. Guests already inside stay for up to 30 days.'));
      v.querySelector('#ad_gcode').addEventListener('submit',async e=>{e.preventDefault();const c=v.querySelector('#ad_gcodev').value.trim();try{const o=await gset(c);v.querySelector('#ad_gcodev').value='';gok(o);gst()}catch(x){toast(errText(x))}});
      v.querySelector('#ad_gcdel').addEventListener('click',async()=>{if(!await askSure(L3('Ta fshij kodin për mysafirët?','Code für Gäste löschen?','Delete the guest code?'),L3('Mysafirët nuk hyjnë më me këtë kod. Mund të vendosësh një të ri kur të duash.','Gäste kommen mit diesem Code nicht mehr hinein. Einen neuen kannst du jederzeit setzen.','Guests can no longer enter with this code. You can set a new one at any time.'),L3('Fshije','Löschen','Delete')))return;try{const o=await gset('');gok(o);gst()}catch(x){toast(errText(x))}})}
    v.querySelector('#ad_code')?.addEventListener('submit',async e=>{e.preventDefault();const c=v.querySelector('#ad_codev').value.trim();const out=!!v.querySelector('#ad_codeout')?.checked;try{await call('tf_code_set',CFG.v5?{p_code:c,p_logout:out}:{p_code:c});v.querySelector('#ad_codev').value='';toast(out?L('codeOutOk'):L('ok'))}catch(x){toast(errText(x))}});
  };
  /* Meldungen: Glocke + Push */
  const NOTE={items:[],now:null,seen:+(get('tf.nseen')||0),first:true};
  const nTxt=i=>L(i.k==='acc'?'n_acc':i.k==='fb'?'n_fb':i.k==='q'?'n_q':i.k==='help'?'n_help':i.sub==='bd'?'n_bd':'n_contrib');
  const nNew=()=>NOTE.items.filter(i=>Date.parse(i.at)>NOTE.seen);
  /* die rote Zahl zählt nur, was nicht im Archiv liegt */
  function nRecount(){const A=(TF.S.meta&&TF.S.meta.archS)||{},PX={contrib:'k',acc:'a',help:'a',fb:'f',q:'q'};const off=i=>['a','d'].includes(A[(PX[i.k]||'')+i.id]);
    for(const k of ['contrib','acc','fb','q','help'])nCount[k]=NOTE.items.filter(i=>i.k===k&&!off(i)).length}
  function nPaint(){const b=document.getElementById('nbtn');if(!b)return;const n=nNew().length;b.querySelector('.nb').textContent=n>9?'9+':String(n);b.classList.toggle('has',n>0);b.setAttribute('aria-label',L('n_title')+(n?' ('+n+')':''));b.title=L('n_title')}
  async function nPoll(){if(SESS.role!=='admin')return;try{const r=await call('tf_notify');const before=new Set(NOTE.items.map(i=>i.k+i.id));NOTE.items=r.items||[];NOTE.now=r.now;
    nRecount();
    const fresh=NOTE.first?[]:NOTE.items.filter(i=>!before.has(i.k+i.id)&&Date.parse(i.at)>NOTE.seen);NOTE.first=false;
    if(fresh.length){const f=fresh[0];toast(`${f.who||''} ${nTxt(f)}${f.txt&&f.k!=='fb'?': '+f.txt:''}${fresh.length>1?' (+'+(fresh.length-1)+')':''}`);try{navigator.vibrate&&navigator.vibrate([60,40,60])}catch(e){}
      if(fresh.some(i=>!['acc','help','q'].includes(i.k)))reload().catch(()=>{});if(fresh.some(i=>i.k==='acc'||i.k==='help'))cache.acc=null;if(fresh.some(i=>i.k==='q'))cache.q=null;
      if(['admini','kontribute','importo','cilesimet'].includes(TF.S.view)&&!document.querySelector('.dlg'))renderView(false)}
    nPaint()}catch(e){}}
  function nOpen(){const isNew=i=>Date.parse(i.at)>NOTE.seen;const items=NOTE.items.slice(0,40);
    dialog({title:L('n_title'),body:`<div id="n_push"></div>${!items.length?`<p class="muted" style="margin:14px 0 4px">${esc(L('n_none'))}</p>`:`<div class="nlist">${items.map(i=>`<button class="nit${isNew(i)?' new':''}" data-ngo="${i.k}">${ico(i.k==='acc'||i.k==='help'?'llogaria':i.k==='fb'?'star':i.k==='q'?'chat':'kontribute')}<span><b>${esc(i.who||'—')}</b> ${esc(nTxt(i))}${i.txt?`<small>${esc(i.txt)}</small>`:''}${i.k==='fb'&&+i.sub?`<small class="stars-s">${'★'.repeat(Math.min(5,+i.sub))}</small>`:''}<small class="muted">${esc(fmt(i.at))}</small></span></button>`).join('')}</div>`}`,
      actions:[{label:TF.t('close'),kind:'line'}],
      onMount:w=>{NOTE.seen=Math.max(Date.now(),NOTE.now?Date.parse(NOTE.now):0);put('tf.nseen',NOTE.seen);nPaint();pushCard(w.querySelector('#n_push'));
        w.querySelectorAll('[data-ngo]').forEach(b=>b.onclick=()=>{const k=b.dataset.ngo;if(k==='acc'||k==='help'){tab='acc';cache.acc=null}if(k==='q'){tab='q';cache.q=null}TF.go(['acc','help','q'].includes(k)?'admini':'kontribute')})}})}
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
    nb.onclick=nOpen;acts&&acts.insertBefore(nb,acts.querySelector('#szbtn')||acts.firstChild);document.documentElement.setAttribute('data-nb','1');nPaint();
    nPoll();setInterval(()=>{if(document.visibilityState==='visible')nPoll()},20000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')nPoll()});
    if(pushOK())curSub().then(s=>{if(s)call('tf_push_sub',{p_sub:s.toJSON(),p_ua:navigator.userAgent}).catch(()=>{})})}
  if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.tf==='go'){const h=String(d.url||'').replace(/^#/,'')||'admini';if(h==='admini'){tab='acc';cache.acc=null}TF.go(h)}});
  TF.navSync&&TF.navSync();TF.renderChrome&&TF.renderChrome();if(['admini','llogaria',...VIEWT].includes(TF.S.view))renderView(true);
}

document.addEventListener('DOMContentLoaded',()=>{document.body.appendChild(box);const sp=new URLSearchParams(location.search);
  if(V5&&sp.get('p')){checkBoot(sp.get('p'));return}
  if(V5&&sp.get('q')){qStart(sp.get('q'));return}if(V5&&sp.get('k')){linkLogin(sp.get('k'));return}
  if(tok()&&mode!=='setup')boot();else{const x=mode==='main'?get('tf.exp'):null;if(x){put('tf.exp',null);if(x.a)mode='admin';else{LG.first=x.f||'';LG.last=x.l||''}render(L('e_session'))}else render()}});
})();
document.addEventListener('click',e=>{if(e.target.closest('[data-relog2]')&&window.TF_logout)window.TF_logout()});

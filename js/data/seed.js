// Ingebouwde woordenlijsten.
//
// Formaat per regel:  frans | nederlands | alternatieven (met ;) | woordsoort | niveau | voorbeeld FR | voorbeeld NL | opmerking
// Meerdere juiste vertalingen in het tweede veld scheiden met ";".
// Kolom 3 = andere goede Franse vormen (bijv. de vrouwelijke vorm).
// Bijvoeglijke naamwoorden: "petit(e)" of "heureux/heureuse" → beide vormen worden goed gerekend.
//
// Woordsoorten: zn = zelfstandig naamwoord, ww = werkwoord, bn = bijvoeglijk naamwoord, bw = bijwoord,
//               vnw = voornaamwoord, vz = voorzetsel, vw = voegwoord, tw = telwoord, uitdr = uitdrukking
//
// LET OP bij wijzigingen:
// - Verhoog SEED_VERSION, anders zien bestaande installaties de wijziging niet.
// - Verander het Franse woord van een bestaand item liever niet: het id is daarvan afgeleid.
//   (Voortgang blijft altijd bewaard, maar het woord zou dan als nieuw worden toegevoegd.)
// - De volgorde binnen "basis" volgt globaal gangbare frequentielijsten van het Frans.
// - Intern heten de velden nog `es`/`exEs` (overgenomen uit Mi Español); daar staat het Frans in.

export const SEED_VERSION = 1;

export const LISTS = [
  { id: 'basis', name: 'Meest gebruikte woorden', start: 0 },
  { id: 'werkwoorden', name: 'Belangrijkste werkwoorden', start: 0.05 },
  { id: 'begroetingen', name: 'Begroetingen en kennismaken', start: 0 },
  { id: 'gesprekken', name: 'Dagelijkse gesprekken', start: 0.1 },
  { id: 'getallen-tijd', name: 'Getallen en tijd', start: 0.1 },
  { id: 'eten', name: 'Eten, drinken en restaurant', start: 0.2 },
  { id: 'reizen', name: 'Reizen en vervoer', start: 0.2 },
  { id: 'familie', name: 'Familie en vrienden', start: 0.25 },
  { id: 'huis', name: 'Huis en dagelijks leven', start: 0.3 },
  { id: 'winkelen', name: 'Winkelen en kleding', start: 0.35 },
  { id: 'gezondheid', name: 'Lichaam en gezondheid', start: 0.4 },
  { id: 'vrije-tijd', name: 'Vrije tijd en weer', start: 0.45 },
];

const DATA = {
  basis: `
être | zijn | | ww | A1 | Je suis néerlandais. | Ik ben Nederlander.
avoir | hebben | | ww | A1 | J'ai deux frères. | Ik heb twee broers.
de | van; uit | | vz | A1 | Je viens d'Amsterdam. | Ik kom uit Amsterdam.
et | en | | vw | A1 | du pain et du fromage | brood en kaas
à | in; naar; om | | vz | A1 | Je vais à Paris. | Ik ga naar Parijs.
ne … pas | niet | pas; ne pas | bw | A1 | Je ne sais pas. | Ik weet het niet.
non | nee | | bw | A1 | Non, merci. | Nee, dank je.
oui | ja | | bw | A1 | Oui, bien sûr. | Ja, natuurlijk.
que | dat; wat | | vw | A1 | Je pense que oui. | Ik denk van wel.
qui | wie; die | | vnw | A1 | Qui est-ce ? | Wie is dat?
dans | in | | vz | A1 | dans le train | in de trein
pour | voor; om te | | vz | A1 | C'est pour toi. | Het is voor jou.
avec | met | | vz | A1 | un café avec du lait | een koffie met melk
sur | op; over | | vz | A1 | sur la table | op tafel
par | door; per | | vz | A1 | deux fois par semaine | twee keer per week
faire | doen; maken | | ww | A1 | Qu'est-ce que tu fais ? | Wat doe je?
pouvoir | kunnen; mogen | | ww | A1 | Je peux payer par carte ? | Kan ik met de kaart betalen?
dire | zeggen | | ww | A1 | Qu'est-ce que tu dis ? | Wat zeg je?
aller | gaan | | ww | A1 | Je vais au travail en train. | Ik ga met de trein naar mijn werk.
voir | zien | | ww | A1 | On se voit demain. | We zien elkaar morgen.
vouloir | willen | | ww | A1 | Je veux un café. | Ik wil een koffie.
savoir | weten; kunnen | | ww | A1 | Je ne sais pas. | Ik weet het niet. | ook: iets kunnen (savoir nager = kunnen zwemmen)
venir | komen | | ww | A1 | Tu viens ce soir ? | Kom je vanavond?
devoir | moeten | | ww | A1 | Je dois travailler. | Ik moet werken.
prendre | nemen; pakken | | ww | A1 | Je prends le train. | Ik neem de trein.
mais | maar | | vw | A1 | C'est cher, mais bon. | Het is duur, maar goed.
ou | of | | vw | A1 | du thé ou du café ? | thee of koffie?
où | waar | | bw | A1 | Où est la gare ? | Waar is het station? | met accent: waar; zonder: of
il | hij; het | | vnw | A1 | Il est là. | Hij is er.
elle | zij; ze | | vnw | A1 | Elle habite à Lyon. | Zij woont in Lyon.
je | ik | | vnw | A1 | Je suis fatigué. | Ik ben moe.
tu | jij; je | | vnw | A1 | Tu es où ? | Waar ben je?
nous | wij; we | | vnw | A1 | Nous partons demain. | We vertrekken morgen.
vous | jullie; u | | vnw | A1 | Vous êtes prêts ? | Zijn jullie klaar?
ils | zij; ze | elles | vnw | A1 | Ils arrivent. | Ze komen eraan. | elles = alleen vrouwen
on | men; we | | vnw | A1 | On y va ? | Zullen we gaan? | in spreektaal vaak 'we'
ce | dit; deze | cet; cette | vnw | A1 | ce train | deze trein
mon | mijn | ma; mes | vnw | A1 | mon ami | mijn vriend
ton | jouw; je | ta; tes | vnw | A1 | ton téléphone | jouw telefoon
son | zijn; haar | sa; ses | vnw | A1 | sa voiture | zijn auto; haar auto
tout | alles; helemaal | toute; tous; toutes | vnw | A1 | C'est tout. | Dat is alles.
plus | meer | | bw | A1 | encore plus | nog meer
très | erg; heel; zeer | | bw | A1 | Très bien. | Heel goed.
bien | goed | | bw | A1 | Ça va bien. | Het gaat goed.
aussi | ook | | bw | A1 | Moi aussi. | Ik ook.
comme | zoals; als | | vw | A1 | comme d'habitude | zoals gewoonlijk
si | als; of | | vw | A1 | Si tu veux. | Als je wilt.
quand | wanneer; toen | | bw | A1 | Quand est-ce que tu arrives ? | Wanneer kom je aan?
déjà | al | | bw | A1 | J'ai déjà mangé. | Ik heb al gegeten.
encore | nog; weer | | bw | A1 | encore une fois | nog een keer
toujours | altijd; nog steeds | | bw | A1 | Il est toujours en retard. | Hij is altijd te laat.
jamais | nooit | | bw | A1 | Je ne bois jamais de café. | Ik drink nooit koffie.
maintenant | nu | | bw | A1 | Pas maintenant. | Nu niet.
ici | hier | | bw | A1 | J'habite ici. | Ik woon hier.
là | daar; er | | bw | A1 | Je suis là. | Ik ben er.
parce que | omdat; want | | vw | A1 | Je suis en retard parce que le train ne roule pas. | Ik ben te laat omdat de trein niet rijdt.
pourquoi | waarom | | bw | A1 | Pourquoi pas ? | Waarom niet?
comment | hoe | | bw | A1 | Comment ça va ? | Hoe gaat het?
quoi | wat | | vnw | A1 | Quoi de neuf ? | Hoe is het, nog nieuws?
sans | zonder | | vz | A1 | café sans sucre | koffie zonder suiker
chez | bij | | vz | A1 | chez moi | bij mij thuis
après | na; daarna | | vz | A1 | après le travail | na het werk
avant | voor; vroeger | | vz | A1 | avant le dîner | voor het avondeten
entre | tussen | | vz | A1 | entre Amsterdam et Rotterdam | tussen Amsterdam en Rotterdam
depuis | sinds; al | | vz | A2 | J'apprends le français depuis un mois. | Ik leer al een maand Frans.
jusqu'à | tot | | vz | A1 | jusqu'à demain | tot morgen
peu | weinig | | bw | A1 | un peu | een beetje
beaucoup | veel | | bw | A1 | Merci beaucoup. | Heel erg bedankt.
trop | te; te veel | | bw | A1 | C'est trop cher. | Het is te duur.
assez | genoeg; vrij | | bw | A2 | J'ai assez mangé. | Ik heb genoeg gegeten.
vraiment | echt; werkelijk | | bw | A1 | C'est vraiment bon. | Het is echt lekker.
peut-être | misschien | | bw | A1 | Peut-être demain. | Misschien morgen.
alors | dan; dus | | bw | A1 | Alors, on y va ? | Nou, zullen we gaan?
donc | dus | | vw | A2 | Je pense, donc je suis. | Ik denk, dus ik ben.
il y a | er is; er zijn; geleden | | ww | A1 | Il y a un problème. | Er is een probleem. | il y a deux jours = twee dagen geleden
c'est | het is; dat is | | uitdr | A1 | C'est bon ! | Het is lekker!
la chose | het ding; de zaak | | zn | A1 | une chose importante | iets belangrijks
la fois | de keer | | zn | A1 | la première fois | de eerste keer
le temps | de tijd; het weer | | zn | A1 | Je n'ai pas le temps. | Ik heb geen tijd.
la vie | het leven | | zn | A1 | C'est la vie. | Zo is het leven.
le jour | de dag | | zn | A1 | tous les jours | elke dag
l'an | het jaar | l'année | zn | A1 | J'ai trente ans. | Ik ben dertig jaar. | mannelijk; l'année (v) = het jaar als tijdsduur
le monde | de wereld; de mensen | | zn | A1 | tout le monde | iedereen
l'homme | de man; de mens | | zn | A1 | un homme sympa | een aardige man | mannelijk
la femme | de vrouw | | zn | A1 | ma femme | mijn vrouw
l'enfant | het kind | | zn | A1 | Ils ont deux enfants. | Ze hebben twee kinderen. | mannelijk of vrouwelijk
le pays | het land | | zn | A1 | Les Pays-Bas sont un petit pays. | Nederland is een klein land.
la ville | de stad | | zn | A1 | en ville | in de stad
la maison | het huis | | zn | A1 | à la maison | thuis
le travail | het werk | | zn | A1 | Je vais au travail. | Ik ga naar mijn werk.
la main | de hand | | zn | A1 | Lave-toi les mains. | Was je handen.
le moment | het moment | | zn | A1 | un moment, s'il vous plaît | een moment, alstublieft
l'eau | het water | | zn | A1 | un verre d'eau | een glas water | vrouwelijk
le nom | de naam | | zn | A1 | Quel est ton nom ? | Wat is je naam?
la question | de vraag | | zn | A1 | J'ai une question. | Ik heb een vraag.
le problème | het probleem | | zn | A1 | Pas de problème. | Geen probleem.
l'idée | het idee | | zn | A1 | Bonne idée ! | Goed idee! | vrouwelijk
la place | de plaats; het plein | | zn | A2 | Il n'y a plus de place. | Er is geen plek meer.
le côté | de kant | | zn | A2 | à côté de | naast
bon/bonne | goed; lekker | | bn | A1 | C'est très bon. | Het is heel lekker.
grand(e) | groot; lang | | bn | A1 | une grande ville | een grote stad
petit(e) | klein | | bn | A1 | un petit café | een kleine koffie
nouveau/nouvelle | nieuw | nouvel | bn | A1 | un nouveau travail | een nieuwe baan
beau/belle | mooi | bel | bn | A1 | Il fait beau. | Het is mooi weer.
autre | ander | | bn | A1 | une autre fois | een andere keer
même | zelfde; zelfs | | bn | A2 | en même temps | tegelijkertijd
premier/première | eerste | | bn | A1 | le premier train | de eerste trein
dernier/dernière | laatste; vorige | | bn | A1 | la semaine dernière | vorige week
vieux/vieille | oud | vieil | bn | A1 | une vieille maison | een oud huis
jeune | jong | | bn | A1 | Elle est jeune. | Zij is jong.
important(e) | belangrijk | | bn | A1 | C'est important. | Het is belangrijk.
vrai(e) | waar; echt | | bn | A1 | C'est vrai ? | Echt waar?
facile | makkelijk | | bn | A1 | Ce n'est pas facile. | Het is niet makkelijk.
difficile | moeilijk | | bn | A1 | Le français est difficile. | Frans is moeilijk.
mettre | zetten; leggen; aantrekken | | ww | A1 | Mets ton manteau. | Trek je jas aan.
parler | spreken; praten | | ww | A1 | Je parle un peu français. | Ik spreek een beetje Frans.
donner | geven | | ww | A1 | Donne-moi la clé. | Geef me de sleutel.
trouver | vinden | | ww | A1 | Je ne trouve pas mes clés. | Ik kan mijn sleutels niet vinden.
passer | langsgaan; voorbijgaan; doorbrengen | | ww | A2 | Je passe chez toi ce soir. | Ik kom vanavond bij je langs.
aimer | houden van; leuk vinden | | ww | A1 | J'aime le chocolat. | Ik hou van chocola.
croire | geloven | | ww | A2 | Je crois que oui. | Ik geloof van wel.
penser | denken | | ww | A1 | Qu'est-ce que tu en penses ? | Wat vind jij ervan?
connaître | kennen | | ww | A1 | Tu connais Paris ? | Ken je Parijs?
comprendre | begrijpen | | ww | A1 | Je ne comprends pas. | Ik begrijp het niet.
partir | vertrekken; weggaan | | ww | A1 | Le train part à huit heures. | De trein vertrekt om acht uur.
arriver | aankomen; gebeuren | | ww | A1 | J'arrive ! | Ik kom eraan!
rester | blijven | | ww | A1 | Je reste à la maison. | Ik blijf thuis.
attendre | wachten | | ww | A1 | J'attends le bus. | Ik wacht op de bus.
demander | vragen | | ww | A1 | Je peux te demander quelque chose ? | Mag ik je iets vragen?
chercher | zoeken; halen | | ww | A1 | Je cherche la gare. | Ik zoek het station.
`,
  werkwoorden: `
habiter | wonen | | ww | A1 | J'habite à Amsterdam. | Ik woon in Amsterdam.
travailler | werken | | ww | A1 | Je travaille à Rotterdam. | Ik werk in Rotterdam.
manger | eten | | ww | A1 | On mange ensemble ? | Zullen we samen eten?
boire | drinken | | ww | A1 | Tu veux boire quelque chose ? | Wil je iets drinken?
dormir | slapen | | ww | A1 | J'ai mal dormi. | Ik heb slecht geslapen.
lire | lezen | | ww | A1 | Je lis dans le train. | Ik lees in de trein.
écrire | schrijven | | ww | A1 | J'écris un message. | Ik schrijf een bericht.
écouter | luisteren | | ww | A1 | J'écoute de la musique. | Ik luister naar muziek.
entendre | horen | | ww | A1 | Je ne t'entends pas. | Ik hoor je niet.
regarder | kijken; bekijken | | ww | A1 | On regarde un film ? | Zullen we een film kijken?
ouvrir | openen; opendoen | | ww | A1 | Tu peux ouvrir la fenêtre ? | Kun je het raam opendoen?
fermer | sluiten; dichtdoen | | ww | A1 | Le magasin ferme à vingt heures. | De winkel sluit om acht uur 's avonds.
acheter | kopen | | ww | A1 | Je dois acheter du pain. | Ik moet brood kopen.
payer | betalen | | ww | A1 | Je peux payer par carte ? | Kan ik met de kaart betalen?
apprendre | leren | | ww | A1 | J'apprends le français. | Ik leer Frans.
commencer | beginnen | | ww | A1 | Le film commence à vingt heures. | De film begint om acht uur.
finir | eindigen; afmaken | terminer | ww | A1 | Je finis à cinq heures. | Ik ben om vijf uur klaar.
sortir | uitgaan; naar buiten gaan | | ww | A1 | On sort ce soir ? | Gaan we vanavond uit?
entrer | binnenkomen; naar binnen gaan | | ww | A1 | Entrez ! | Kom binnen!
rentrer | naar huis gaan; terugkomen | | ww | A1 | Je rentre tard ce soir. | Ik kom vanavond laat thuis.
revenir | terugkomen | | ww | A2 | Je reviens tout de suite. | Ik kom zo terug.
tenir | vasthouden | | ww | A2 | Tiens ! | Alsjeblieft! / Hier!
appeler | bellen; roepen | | ww | A1 | Je t'appelle ce soir. | Ik bel je vanavond.
s'appeler | heten | | ww | A1 | Je m'appelle Sophie. | Ik heet Sophie.
aider | helpen | | ww | A1 | Je peux vous aider ? | Kan ik u helpen?
jouer | spelen | | ww | A1 | Les enfants jouent dehors. | De kinderen spelen buiten.
vivre | leven; wonen | | ww | A2 | Ils vivent ensemble. | Ze wonen samen.
essayer | proberen; passen | | ww | A1 | Je peux essayer ? | Mag ik het passen?
oublier | vergeten | | ww | A1 | J'ai oublié mon téléphone. | Ik ben mijn telefoon vergeten.
perdre | verliezen; kwijtraken | | ww | A1 | J'ai perdu mes clés. | Ik ben mijn sleutels kwijt.
gagner | winnen; verdienen | | ww | A1 | Qui a gagné ? | Wie heeft er gewonnen?
changer | veranderen; wisselen | | ww | A2 | Je dois changer de train. | Ik moet overstappen.
montrer | laten zien | | ww | A1 | Tu peux me montrer ? | Kun je het me laten zien?
porter | dragen | | ww | A1 | Elle porte une robe rouge. | Ze draagt een rode jurk.
laisser | laten; achterlaten | | ww | A2 | Laisse-moi tranquille. | Laat me met rust.
envoyer | sturen; versturen | | ww | A1 | Je t'envoie un message. | Ik stuur je een berichtje.
recevoir | ontvangen; krijgen | | ww | A2 | J'ai reçu ton message. | Ik heb je bericht ontvangen.
répondre | antwoorden | | ww | A1 | Il ne répond pas. | Hij neemt niet op.
choisir | kiezen | | ww | A1 | Tu as choisi ? | Heb je gekozen?
utiliser | gebruiken | | ww | A2 | Je peux utiliser ton chargeur ? | Mag ik je oplader gebruiken?
préférer | liever hebben; de voorkeur geven aan | | ww | A1 | Je préfère le thé. | Ik heb liever thee.
se lever | opstaan | | ww | A1 | Je me lève à sept heures. | Ik sta om zeven uur op.
se coucher | naar bed gaan | | ww | A1 | Je me couche tard. | Ik ga laat naar bed.
s'habiller | zich aankleden | | ww | A2 | Je m'habille vite. | Ik kleed me snel aan.
se dépêcher | opschieten; zich haasten | | ww | A2 | Dépêche-toi ! | Schiet op!
se reposer | uitrusten | | ww | A2 | Je me repose un peu. | Ik rust even uit.
marcher | lopen; werken (apparaat) | | ww | A1 | Ça ne marche pas. | Het werkt niet.
courir | rennen; hardlopen | | ww | A1 | Je cours le dimanche. | Ik ga op zondag hardlopen.
conduire | rijden (auto) | | ww | A2 | Tu sais conduire ? | Kun je autorijden?
voyager | reizen | | ww | A1 | J'aime voyager. | Ik hou van reizen.
cuisiner | koken | | ww | A1 | Il cuisine très bien. | Hij kookt heel goed.
nettoyer | schoonmaken | | ww | A2 | Je nettoie la cuisine. | Ik maak de keuken schoon.
expliquer | uitleggen | | ww | A2 | Tu peux m'expliquer ? | Kun je het me uitleggen?
oser | durven | | ww | B1 | Je n'ose pas. | Ik durf niet.
espérer | hopen | | ww | A2 | J'espère que oui. | Ik hoop van wel.
se souvenir de | zich herinneren | | ww | B1 | Tu te souviens de lui ? | Weet je hem nog?
`,
  begroetingen: `
bonjour | goedemorgen; goedendag; hallo | | uitdr | A1 | Bonjour madame ! | Goedendag mevrouw! | de hele dag tot ongeveer 18:00 uur
bonsoir | goedenavond | | uitdr | A1 | | |
bonne nuit | welterusten; goedenacht | | uitdr | A1 | | |
salut | hoi; doei | | tsw | A1 | Salut, ça va ? | Hoi, hoe gaat het? | informeel: zowel hallo als doei
au revoir | tot ziens; dag | | uitdr | A1 | | |
à bientôt | tot gauw | | uitdr | A1 | | |
à demain | tot morgen | | uitdr | A1 | | |
à plus tard | tot later; tot straks | à plus | uitdr | A1 | | | informeel ook: à plus (A+)
bonne journée | fijne dag | | uitdr | A1 | | |
bonne soirée | fijne avond | | uitdr | A1 | | |
bon week-end | fijn weekend | | uitdr | A1 | | |
ça va | hoe gaat het; het gaat goed | | uitdr | A1 | Ça va ? – Ça va, et toi ? | Hoe gaat het? – Goed, en met jou?
comment allez-vous | hoe gaat het met u | | uitdr | A1 | | | beleefd
très bien, merci | heel goed, dank je | | uitdr | A1 | | |
et toi | en jij; en met jou | et vous | uitdr | A1 | | |
merci | dank je; bedankt | | tsw | A1 | Merci beaucoup ! | Heel erg bedankt!
de rien | graag gedaan | | uitdr | A1 | | |
s'il te plaît | alsjeblieft | | uitdr | A1 | | | tegen iemand die je tutoyeert
s'il vous plaît | alstublieft | | uitdr | A1 | | | beleefd of tegen meerdere mensen
excusez-moi | pardon; excuseer me | excuse-moi | uitdr | A1 | | |
pardon | sorry; pardon | | tsw | A1 | | |
désolé(e) | sorry; het spijt me | | bn | A1 | Je suis désolée. | Het spijt me.
enchanté(e) | aangenaam | | uitdr | A1 | | | bij kennismaken
je m'appelle | ik heet | | uitdr | A1 | Je m'appelle Lucas. | Ik heet Lucas.
comment tu t'appelles | hoe heet je | comment vous appelez-vous | uitdr | A1 | | |
je viens des Pays-Bas | ik kom uit Nederland | | uitdr | A1 | | |
néerlandais(e) | Nederlands; Nederlander | | bn | A1 | Je suis néerlandaise. | Ik ben Nederlandse.
monsieur | meneer | | zn | A1 | Bonjour monsieur. | Goedendag meneer.
madame | mevrouw | | zn | A1 | Merci madame. | Dank u, mevrouw.
bienvenue | welkom | | tsw | A1 | Bienvenue chez nous ! | Welkom bij ons!
`,
  gesprekken: `
je ne comprends pas | ik begrijp het niet | | uitdr | A1 | | |
plus lentement, s'il vous plaît | langzamer alstublieft | | uitdr | A1 | | |
vous pouvez répéter | kunt u dat herhalen | tu peux répéter | uitdr | A1 | Vous pouvez répéter, s'il vous plaît ? | Kunt u dat herhalen, alstublieft?
qu'est-ce que ça veut dire | wat betekent dat | | uitdr | A1 | | |
comment on dit | hoe zeg je | | uitdr | A1 | Comment on dit « fiets » en français ? | Hoe zeg je 'fiets' in het Frans?
je parle un peu français | ik spreek een beetje Frans | | uitdr | A1 | | |
d'accord | oké; goed; akkoord | | uitdr | A1 | | |
bien sûr | natuurlijk; uiteraard | | uitdr | A1 | | |
pas de problème | geen probleem | | uitdr | A1 | | |
ce n'est pas grave | geeft niet; het is niet erg | | uitdr | A1 | | |
je ne sais pas | ik weet het niet | | uitdr | A1 | | |
je pense que oui | ik denk van wel | | uitdr | A2 | | |
je pense que non | ik denk van niet | | uitdr | A2 | | |
j'ai besoin de | ik heb nodig | | uitdr | A1 | J'ai besoin d'aide. | Ik heb hulp nodig.
j'ai envie de | ik heb zin in | | uitdr | A1 | J'ai envie d'une glace. | Ik heb zin in een ijsje.
il faut | het moet; je moet | | uitdr | A2 | Il faut partir. | We moeten gaan.
ça dépend | dat hangt ervan af | | uitdr | A2 | | |
ça me plaît | dat vind ik leuk; dat bevalt me | | uitdr | A2 | | |
c'est génial | het is geweldig | | uitdr | A1 | | |
c'est dommage | wat jammer | | uitdr | A2 | | |
quelle heure est-il | hoe laat is het | | uitdr | A1 | | |
combien | hoeveel | | bw | A1 | C'est combien ? | Hoeveel kost het?
quel/quelle | welk; welke | quels; quelles | vnw | A1 | Quel train ? | Welke trein?
qu'est-ce que | wat | | vnw | A1 | Qu'est-ce que tu veux ? | Wat wil je?
vas-y | ga je gang; kom op | allez-y | uitdr | A2 | | |
attends | wacht even | attendez | uitdr | A1 | | |
au secours | help | | uitdr | A1 | | |
félicitations | gefeliciteerd | | tsw | A2 | | |
joyeux anniversaire | gefeliciteerd met je verjaardag | bon anniversaire | uitdr | A1 | | |
bon appétit | eet smakelijk | | uitdr | A1 | | |
santé | proost | à la vôtre; à la tienne | tsw | A1 | | |
bonne chance | succes; veel geluk | | uitdr | A1 | | |
`,
  'getallen-tijd': `
zéro | nul | | tw | A1 | | |
un | een | une | tw | A1 | | |
deux | twee | | tw | A1 | | |
trois | drie | | tw | A1 | | |
quatre | vier | | tw | A1 | | |
cinq | vijf | | tw | A1 | | |
six | zes | | tw | A1 | | |
sept | zeven | | tw | A1 | | |
huit | acht | | tw | A1 | | |
neuf | negen | | tw | A1 | | |
dix | tien | | tw | A1 | | |
onze | elf | | tw | A1 | | |
douze | twaalf | | tw | A1 | | |
treize | dertien | | tw | A1 | | |
quatorze | veertien | | tw | A1 | | |
quinze | vijftien | | tw | A1 | | |
seize | zestien | | tw | A1 | | |
dix-sept | zeventien | | tw | A1 | | |
dix-huit | achttien | | tw | A1 | | |
dix-neuf | negentien | | tw | A1 | | |
vingt | twintig | | tw | A1 | | |
trente | dertig | | tw | A1 | | |
quarante | veertig | | tw | A1 | | |
cinquante | vijftig | | tw | A1 | | |
soixante | zestig | | tw | A1 | | |
soixante-dix | zeventig | | tw | A1 | | | letterlijk: zestig-tien
quatre-vingts | tachtig | | tw | A1 | | | letterlijk: vier-twintig
quatre-vingt-dix | negentig | | tw | A1 | | |
cent | honderd | | tw | A1 | | |
mille | duizend | | tw | A1 | | |
lundi | maandag | | zn | A1 | lundi matin | maandagochtend | dagen en maanden zonder hoofdletter
mardi | dinsdag | | zn | A1 | | |
mercredi | woensdag | | zn | A1 | | |
jeudi | donderdag | | zn | A1 | | |
vendredi | vrijdag | | zn | A1 | | |
samedi | zaterdag | | zn | A1 | | |
dimanche | zondag | | zn | A1 | | |
janvier | januari | | zn | A1 | | |
février | februari | | zn | A1 | | |
mars | maart | | zn | A1 | | |
avril | april | | zn | A1 | | |
mai | mei | | zn | A1 | | |
juin | juni | | zn | A1 | | |
juillet | juli | | zn | A1 | | |
août | augustus | | zn | A1 | | |
septembre | september | | zn | A1 | | |
octobre | oktober | | zn | A1 | | |
novembre | november | | zn | A1 | | |
décembre | december | | zn | A1 | | |
aujourd'hui | vandaag | | bw | A1 | Aujourd'hui je travaille à la maison. | Vandaag werk ik thuis.
demain | morgen | | bw | A1 | À demain ! | Tot morgen!
hier | gisteren | | bw | A1 | Hier il a plu. | Gisteren regende het. | let op: hier = gisteren, niet 'hier'
le matin | de ochtend | | zn | A1 | ce matin | vanochtend
l'après-midi | de middag | | zn | A1 | cet après-midi | vanmiddag | mannelijk of vrouwelijk
le soir | de avond | | zn | A1 | ce soir | vanavond
la nuit | de nacht | | zn | A1 | cette nuit | vannacht
la semaine | de week | | zn | A1 | la semaine prochaine | volgende week
le mois | de maand | | zn | A1 | le mois dernier | vorige maand
l'heure | het uur; de tijd | | zn | A1 | À quelle heure ? | Hoe laat? | vrouwelijk
la minute | de minuut | | zn | A1 | dans cinq minutes | over vijf minuten
le week-end | het weekend | | zn | A1 | ce week-end | dit weekend
tôt | vroeg | | bw | A1 | Je me lève tôt. | Ik sta vroeg op.
tard | laat | | bw | A1 | Il est tard. | Het is laat.
en retard | te laat | | uitdr | A1 | Le train est en retard. | De trein heeft vertraging.
et demie | half (… uur) | | uitdr | A1 | huit heures et demie | half negen | let op: het Frans telt vanaf het vorige hele uur
et quart | kwart over | | uitdr | A1 | trois heures et quart | kwart over drie
moins le quart | kwart voor | | uitdr | A1 | quatre heures moins le quart | kwart voor vier
midi | twaalf uur 's middags | | zn | A1 | à midi | om twaalf uur
minuit | middernacht | | zn | A1 | à minuit | om middernacht
`,
  eten: `
le repas | de maaltijd | | zn | A1 | | |
le petit-déjeuner | het ontbijt | | zn | A1 | | |
le déjeuner | de lunch | | zn | A1 | | |
le dîner | het avondeten | | zn | A1 | | |
le restaurant | het restaurant | | zn | A1 | | |
la carte | de menukaart; de kaart | | zn | A1 | La carte, s'il vous plaît. | De kaart, alstublieft.
le menu | het menu (vaste prijs) | | zn | A1 | | | menu = vast menu; carte = menukaart
l'addition | de rekening | | zn | A1 | L'addition, s'il vous plaît. | Mag ik de rekening?
le serveur | de ober | la serveuse | zn | A1 | | |
la table | de tafel | | zn | A1 | une table pour deux | een tafel voor twee
je voudrais | ik wil graag | | uitdr | A1 | Je voudrais un café. | Ik wil graag een koffie.
le pain | het brood | | zn | A1 | | |
la baguette | het stokbrood | | zn | A1 | | |
le croissant | de croissant | | zn | A1 | | |
le fromage | de kaas | | zn | A1 | | |
le beurre | de boter | | zn | A1 | | |
l'œuf | het ei | | zn | A1 | | | mannelijk
la viande | het vlees | | zn | A1 | | |
le poulet | de kip | | zn | A1 | | |
le poisson | de vis | | zn | A1 | | |
les légumes | de groenten | le légume | zn | A1 | | |
les fruits | het fruit | le fruit | zn | A1 | | |
la pomme | de appel | | zn | A1 | | |
la pomme de terre | de aardappel | | zn | A1 | | |
les frites | de friet; de patat | | zn | A1 | | |
la salade | de salade; de sla | | zn | A1 | | |
la soupe | de soep | | zn | A1 | | |
le riz | de rijst | | zn | A1 | | |
les pâtes | de pasta | | zn | A1 | | |
le sucre | de suiker | | zn | A1 | | |
le sel | het zout | | zn | A1 | | |
le gâteau | de taart; het gebak | | zn | A1 | | |
le dessert | het toetje; het dessert | | zn | A1 | | |
la glace | het ijs; het ijsje | | zn | A1 | | |
le café | de koffie; het café | | zn | A1 | | |
le thé | de thee | | zn | A1 | | |
le lait | de melk | | zn | A1 | | |
le jus d'orange | het sinaasappelsap | | zn | A1 | | |
le vin | de wijn | | zn | A1 | un verre de vin rouge | een glas rode wijn
la bière | het bier | | zn | A1 | | |
l'eau gazeuse | het bruisend water; spa rood | | zn | A1 | | | vrouwelijk
la bouteille | de fles | | zn | A1 | | |
le verre | het glas | | zn | A1 | | |
la tasse | het kopje | | zn | A1 | | |
l'assiette | het bord | | zn | A1 | | | vrouwelijk
le couteau | het mes | | zn | A1 | | |
la fourchette | de vork | | zn | A1 | | |
la cuillère | de lepel | | zn | A1 | | |
délicieux/délicieuse | heerlijk | | bn | A1 | C'est délicieux ! | Het is heerlijk!
avoir faim | honger hebben | | uitdr | A1 | J'ai faim. | Ik heb honger.
avoir soif | dorst hebben | | uitdr | A1 | J'ai soif. | Ik heb dorst.
végétarien(ne) | vegetarisch | | bn | A1 | Je suis végétarienne. | Ik ben vegetariër.
`,
  reizen: `
le train | de trein | | zn | A1 | Je prends le train. | Ik neem de trein.
la gare | het station | | zn | A1 | la gare centrale | het centraal station
le quai | het perron | la voie | zn | A2 | Le train part de quel quai ? | Van welk perron vertrekt de trein?
le billet | het kaartje; het biljet | | zn | A1 | un billet aller-retour | een retourtje
l'aller simple | de enkele reis | | zn | A2 | | | mannelijk
l'aller-retour | het retourtje | | zn | A2 | | | mannelijk
le bus | de bus | | zn | A1 | | |
le métro | de metro | | zn | A1 | | |
le tram | de tram | | zn | A1 | | |
la voiture | de auto | | zn | A1 | | |
le vélo | de fiets | | zn | A1 | Je vais au travail à vélo. | Ik fiets naar mijn werk.
l'avion | het vliegtuig | | zn | A1 | | | mannelijk
l'aéroport | het vliegveld | | zn | A1 | | | mannelijk
le vol | de vlucht | | zn | A2 | | |
la valise | de koffer | | zn | A1 | | |
le passeport | het paspoort | | zn | A1 | | |
l'hôtel | het hotel | | zn | A1 | | | mannelijk
la chambre | de kamer; de slaapkamer | | zn | A1 | une chambre pour deux personnes | een tweepersoonskamer
la réservation | de reservering | | zn | A2 | | |
le départ | het vertrek | | zn | A1 | | |
l'arrivée | de aankomst | | zn | A1 | | | vrouwelijk
la sortie | de uitgang | | zn | A1 | | |
l'entrée | de ingang | | zn | A1 | | | vrouwelijk
la rue | de straat | | zn | A1 | | |
le plan | de plattegrond; het plan | | zn | A1 | | |
à gauche | links; naar links | | bw | A1 | Tournez à gauche. | Ga linksaf.
à droite | rechts; naar rechts | | bw | A1 | | |
tout droit | rechtdoor | | bw | A1 | | |
près | dichtbij | | bw | A1 | C'est près d'ici ? | Is het hier dichtbij?
loin | ver | | bw | A1 | C'est loin ? | Is het ver?
la plage | het strand | | zn | A1 | | |
la mer | de zee | | zn | A1 | | |
la montagne | de berg; de bergen | | zn | A1 | | |
les vacances | de vakantie | | zn | A1 | Bonnes vacances ! | Fijne vakantie!
le musée | het museum | | zn | A1 | | |
visiter | bezoeken; bezichtigen | | ww | A1 | On visite le musée ? | Gaan we naar het museum?
`,
  familie: `
la famille | het gezin; de familie | | zn | A1 | | |
le père | de vader | | zn | A1 | | |
la mère | de moeder | | zn | A1 | | |
les parents | de ouders | | zn | A1 | | |
le frère | de broer | | zn | A1 | | |
la sœur | de zus | | zn | A1 | | |
le fils | de zoon | | zn | A1 | | | de s wordt uitgesproken
la fille | de dochter; het meisje | | zn | A1 | | |
le garçon | de jongen | | zn | A1 | | |
le grand-père | de opa; de grootvader | | zn | A1 | | |
la grand-mère | de oma; de grootmoeder | | zn | A1 | | |
l'oncle | de oom | | zn | A1 | | | mannelijk
la tante | de tante | | zn | A1 | | |
le cousin | de neef | la cousine | zn | A1 | | | cousine = nicht (kind van oom/tante)
le mari | de man; de echtgenoot | | zn | A1 | | |
le copain | de vriend | | zn | A1 | | | informeel; ook: vriendje
la copine | de vriendin | | zn | A1 | | | informeel; ook: vriendinnetje
l'ami | de vriend | l'amie | zn | A1 | | | amie = vriendin
le petit ami | het vriendje | | zn | A2 | | |
la petite amie | het vriendinnetje | | zn | A2 | | |
le bébé | de baby | | zn | A1 | | |
le collègue | de collega | la collègue | zn | A1 | | |
le voisin | de buurman | la voisine | zn | A1 | | | voisine = buurvrouw
les gens | de mensen | | zn | A1 | | |
marié(e) | getrouwd | | bn | A1 | Ils sont mariés. | Ze zijn getrouwd.
`,
  huis: `
l'appartement | het appartement | | zn | A1 | | | mannelijk
la cuisine | de keuken; het koken | | zn | A1 | | |
la salle de bains | de badkamer | | zn | A1 | | |
les toilettes | de wc | | zn | A1 | Où sont les toilettes ? | Waar is de wc?
le salon | de woonkamer | | zn | A1 | | |
le lit | het bed | | zn | A1 | | |
la porte | de deur | | zn | A1 | | |
la fenêtre | het raam | | zn | A1 | | |
la clé | de sleutel | | zn | A1 | | |
le jardin | de tuin | | zn | A1 | | |
l'escalier | de trap | | zn | A2 | | | mannelijk
la chaise | de stoel | | zn | A1 | | |
le canapé | de bank (om op te zitten) | | zn | A1 | | |
la lampe | de lamp | | zn | A1 | | |
le frigo | de koelkast | | zn | A1 | | |
la douche | de douche | | zn | A1 | | |
le téléphone | de telefoon | | zn | A1 | | |
le portable | de mobiel | | zn | A1 | | |
l'ordinateur | de computer | | zn | A1 | | | mannelijk
le livre | het boek | | zn | A1 | | |
le sac | de tas | | zn | A1 | | |
l'argent | het geld | | zn | A1 | | | mannelijk
le chat | de kat | | zn | A1 | | |
le chien | de hond | | zn | A1 | | |
les courses | de boodschappen | | zn | A1 | faire les courses | boodschappen doen
le ménage | het huishouden | | zn | A2 | faire le ménage | schoonmaken
la lessive | de was | | zn | A2 | faire la lessive | de was doen
propre | schoon | | bn | A1 | | |
sale | vies | | bn | A1 | | |
confortable | comfortabel; gezellig | | bn | A2 | | |
`,
  winkelen: `
le magasin | de winkel | | zn | A1 | | |
le supermarché | de supermarkt | | zn | A1 | | |
la boulangerie | de bakkerij; de bakker | | zn | A1 | | |
le marché | de markt | | zn | A1 | | |
la pharmacie | de apotheek | | zn | A1 | | |
le prix | de prijs | | zn | A1 | | |
cher/chère | duur | | bn | A1 | C'est trop cher. | Het is te duur.
pas cher | goedkoop | bon marché | bn | A1 | | |
les soldes | de uitverkoop | | zn | A2 | | |
la carte bancaire | de bankpas | la carte bleue | zn | A1 | | |
la caisse | de kassa | | zn | A1 | | |
le sac en plastique | het plastic tasje | | zn | A2 | | |
c'est combien | hoeveel kost het | | uitdr | A1 | | |
les vêtements | de kleren; de kleding | | zn | A1 | | |
la taille | de maat | | zn | A1 | Quelle taille ? | Welke maat?
la chemise | het overhemd | | zn | A1 | | |
le t-shirt | het T-shirt | | zn | A1 | | |
le pantalon | de broek | | zn | A1 | | |
la jupe | de rok | | zn | A1 | | |
la robe | de jurk | | zn | A1 | | |
le pull | de trui | | zn | A1 | | |
le manteau | de jas | | zn | A1 | | |
les chaussures | de schoenen | la chaussure | zn | A1 | | |
les chaussettes | de sokken | | zn | A1 | | |
le chapeau | de hoed | | zn | A1 | | |
les lunettes | de bril | | zn | A1 | | |
rouge | rood | | bn | A1 | | |
bleu(e) | blauw | | bn | A1 | | |
vert(e) | groen | | bn | A1 | | |
jaune | geel | | bn | A1 | | |
noir(e) | zwart | | bn | A1 | | |
blanc/blanche | wit | | bn | A1 | | |
gris(e) | grijs | | bn | A1 | | |
rose | roze | | bn | A1 | | |
marron | bruin | | bn | A1 | | | verandert niet in het vrouwelijk
`,
  gezondheid: `
le corps | het lichaam | | zn | A1 | | |
la tête | het hoofd | | zn | A1 | J'ai mal à la tête. | Ik heb hoofdpijn.
les yeux | de ogen | l'œil | zn | A1 | | | enkelvoud: l'œil (het oog)
le nez | de neus | | zn | A1 | | |
la bouche | de mond | | zn | A1 | | |
l'oreille | het oor | | zn | A1 | | | vrouwelijk
les cheveux | het haar | | zn | A1 | | | altijd meervoud
le bras | de arm | | zn | A1 | | |
la jambe | het been | | zn | A1 | | |
le pied | de voet | | zn | A1 | | |
le dos | de rug | | zn | A1 | J'ai mal au dos. | Ik heb rugpijn.
le ventre | de buik | | zn | A1 | | |
le cœur | het hart | | zn | A1 | | |
le médecin | de dokter; de arts | le docteur | zn | A1 | | |
l'hôpital | het ziekenhuis | | zn | A1 | | | mannelijk
le médicament | het medicijn | | zn | A1 | | |
malade | ziek | | bn | A1 | Je suis malade. | Ik ben ziek.
fatigué(e) | moe | | bn | A1 | Je suis fatiguée. | Ik ben moe.
avoir mal à | pijn hebben aan | | uitdr | A1 | J'ai mal aux pieds. | Mijn voeten doen pijn.
la grippe | de griep | | zn | A2 | | |
le rhume | de verkoudheid | | zn | A2 | J'ai un rhume. | Ik ben verkouden.
la fièvre | de koorts | | zn | A2 | | |
en forme | fit | | uitdr | A2 | Je suis en forme. | Ik voel me fit.
heureux/heureuse | blij; gelukkig | | bn | A1 | Je suis heureuse. | Ik ben blij.
triste | verdrietig | | bn | A1 | | |
content(e) | blij; tevreden | | bn | A1 | | |
stressé(e) | gestrest | | bn | A2 | | |
`,
  'vrije-tijd': `
le temps libre | de vrije tijd | | zn | A2 | | |
le film | de film | | zn | A1 | | |
le cinéma | de bioscoop | | zn | A1 | | |
la musique | de muziek | | zn | A1 | | |
le concert | het concert | | zn | A1 | | |
la chanson | het liedje | | zn | A1 | | |
la fête | het feest | | zn | A1 | | |
le sport | de sport | | zn | A1 | Je fais du sport. | Ik sport.
la salle de sport | de sportschool | | zn | A2 | | |
nager | zwemmen | | ww | A1 | | |
danser | dansen | | ww | A1 | | |
chanter | zingen | | ww | A1 | | |
se promener | wandelen | | ww | A2 | On se promène ? | Zullen we gaan wandelen?
la promenade | de wandeling | | zn | A2 | | |
le jeu | het spel | | zn | A1 | | |
le parc | het park | | zn | A1 | | |
la photo | de foto | | zn | A1 | | |
il fait beau | het is mooi weer | | uitdr | A1 | | |
il fait chaud | het is warm | | uitdr | A1 | | |
il fait froid | het is koud | | uitdr | A1 | | |
il pleut | het regent | | uitdr | A1 | | |
il neige | het sneeuwt | | uitdr | A1 | | |
le soleil | de zon | | zn | A1 | | |
la pluie | de regen | | zn | A1 | | |
le vent | de wind | | zn | A1 | | |
le nuage | de wolk | | zn | A1 | | |
le printemps | de lente | | zn | A1 | | |
l'été | de zomer | | zn | A1 | | | mannelijk
l'automne | de herfst | | zn | A1 | | | mannelijk
l'hiver | de winter | | zn | A1 | | | mannelijk
`,
};

/** Vertaalt de compacte tekst hierboven naar woordobjecten (met stabiele id's). */
export function parseSeed() {
  const slug = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const byId = new Map();
  for (const list of LISTS) {
    const lines = (DATA[list.id] || '').split('\n').map((l) => l.trim()).filter(Boolean);
    lines.forEach((line, i) => {
      const [es, nl, alt, pos, level, exEs, exNl, notes] = line.split('|').map((s) => (s || '').trim());
      if (!es || !nl) return;
      const rank = list.start + i / Math.max(lines.length, 1);
      let id = 'b-' + slug(es);
      const same = byId.get(id);
      if (same && same.nl !== nl) id += '-2';
      const lists = [list.id];
      if (pos === 'ww' && list.id === 'basis') lists.push('werkwoorden');
      const existing = byId.get(id);
      if (existing) {
        existing.lists = [...new Set([...existing.lists, ...lists])];
        existing.rank = Math.min(existing.rank, rank);
        return;
      }
      const altEs = [];
      const altNl = [];
      // Alternatieven: Spaanse alternatieven (synoniemen) staan in kolom 3.
      for (const a of (alt || '').split(';').map((s) => s.trim()).filter(Boolean)) altEs.push(a);
      byId.set(id, { id, es, nl, alt: altNl, altEs, pos, level, exEs, exNl, notes, lists, rank });
    });
  }
  return [...byId.values()];
}

# Family-fitness-2027

Family Fitness Challenge 2027

[Open de Family Fitness-app](https://joostnico.github.io/Family-fitness-2027/)

## Samen beginnen

1. Open je persoonlijke activatielink. Kies een weergavenaam en een wachtwoord van minimaal twaalf tekens. Bewaar de inlognaam die daarna verschijnt in je wachtwoordmanager. De vier oorspronkelijke familieleden kunnen in elke volgorde beginnen.
2. Open **Instellingen**. Kies je niveau en tijdzone. Met **Extra grote tekst** vergroot je de interface. Kies bij revalidatie **Eigen programma van de fysiotherapeut** om je afgesproken activiteit of rustdag te registreren.
3. De kalender begint op 10 december 2026 met een ronde van drie dagen: muurzit, push-ups en herstel. Deze ronde herhaalt zich tot en met 31 december. Op 1 januari 2027 begint de plankchallenge. Je kunt het jaar vooraf bekijken. Vanaf de gekozen dag kun je één keer per persoon en groep je dagdoel afvinken en je herhalingen of actieve seconden vastleggen. De sessietijd in minuten is optioneel. De timer kun je direct gebruiken. Via **Oefeningen** vind je illustraties en links naar Engelstalige instructievideo’s per beweging.
4. Via **Feed → Bericht plaatsen → Foto toevoegen** kun je een foto kiezen of de camera openen. Je bericht en eventuele foto zijn zichtbaar voor de leden van de actieve groep. **Album** verzamelt de foto’s van die groep.

## Kracht en spieruithoudingsvermogen

In het jaaroverzicht staan de oefeningen voor Beginner, Gemiddeld en Gevorderd naast elkaar. Bij een vast maandtotaal verdeelt de kalender de herhalingen of actieve seconden over de dagen van de maand, met zondag als hersteldag. Je kunt korte sets combineren en op elke dag extra rust registreren. Bij een oefening zonder genoemd maandtotaal kies je de hoeveelheid zelf. De adventchallenge herhaalt van 1 tot en met 24 december de eerdere bewegingen op je eigen niveau. De resterende dagen staan als herstel gepland.

## Op je telefoon installeren

- **iPhone**. Open de app in Safari. Kies **Deel → Zet op beginscherm → Voeg toe**. Open de app via het nieuwe icoon en log zo nodig opnieuw in. Voor pushmeldingen is iOS 16.4 of hoger nodig. [WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- **Android**. Open de app in Chrome. Kies **⋮ → App installeren** of **Toevoegen aan startscherm**. Open daarna de geïnstalleerde app.
- Kies op elk gewenst toestel **Instellingen → Meldingen aanzetten** en geef het toestel toestemming. Andere groepsleden met meldingen aan ontvangen een bericht wanneer iemand het dagdoel voor de eigen lokale datum afrondt. De wachtrij wordt per minuut gecontroleerd. Bezorging hangt ook af van het toestel en de pushdienst.

## Groepen en voortgang

Een beheerder kan onder **Instellingen → Nieuw familielid uitnodigen** een persoonlijke link maken. Een nieuwe deelnemer kiest daarmee een eigen wachtwoord. Voor iemand met een bestaand account is er **Code voor bestaand account**. Deze nieuwe uitnodigingen zijn zeven dagen geldig. De vier oorspronkelijke privékoppelingen staan uitsluitend bij de beheerder.

Een persoonlijke reeks telt opeenvolgende lokale kalenderdagen met een registratie. Voor de groepsreeks is één deelnemer per dag genoeg. Een hersteldag telt mee met nul minuten. **Familie** toont het aantal verschillende dagen, het totale aantal afvinkingen en de minuten voor de groep en de ingelogde deelnemer. Daggrenzen volgen de ingestelde IANA-tijdzone met zomer- en wintertijd. De kalender ondersteunt schrikkeljaren en gebruikt het maandprogramma opnieuw in latere jaren.

## Beheer en publicatie

GitHub Pages publiceert de map `web/`. Supabase levert Auth, PostgreSQL met Row Level Security, Realtime, privéopslag en de twee Edge Functions voor activering en Web Push. De VAPID-sleutels blijven bewaard in Vault. Foto’s worden op het toestel opnieuw gecodeerd en verkleind tot maximaal 1440 pixels aan de langste zijde. De bucket accepteert JPEG tot 2 MiB. Foto-URL’s worden voor tien minuten ondertekend. De offlinecache bevat de interface en oefenillustraties.

**Configure Supabase** past nieuwe SQL-migraties toe en controleert toegangsrechten, bucket, publicatie en pushconfiguratie. **Publish Family Fitness** voert de programmatests uit en publiceert de site. **Verify live family features** controleert de groepsfuncties met tijdelijke testaccounts en ruimt de testgegevens op. Voor het dagelijks gebruik van de app is het tijdelijke beheertoken overbodig. Voor een latere migratie of beheertest stel je opnieuw een geldig repository-secret `SUPABASE_ACCESS_TOKEN` in.

Bij verlies van een wachtwoord voor een account met activatielink helpt de Supabase-projectbeheerder met accountherstel. De aparte registratie met een eigen e-mailadres gebruikt de maildienst van het project. De standaardmaildienst beperkt de ontvangers. [Supabase over e-mailbezorging](https://supabase.com/docs/guides/auth/auth-smtp)

De twaalf maandthema’s, drie niveaus en taalteksten van de oefeningen staan in `web/program.mjs`. De webapp gebruikt de meegeleverde Supabase-client 2.95.3. Het volume aan foto’s en het gebruik van Supabase bepalen hoeveel ruimte en dataverkeer het gezin verbruikt. [Supabase-gebruik en quota](https://supabase.com/docs/guides/platform/billing-on-supabase)


<script setup lang="ts">
import appConfig from '~/appConfig.json'

const company = appConfig.companyData

const processors = [
  { name: 'Netlify, Inc. (SAD)', role: 'smještaj (hosting) internetske stranice i poslužiteljski zapisi' },
  { name: 'Aiven Oy (Finska)', role: 'baza podataka u kojoj se čuvaju narudžbe i podaci članova American Cluba' },
  { name: 'Cloudinary Ltd. (SAD/Izrael)', role: 'pohrana fotografija računa predanih u American Clubu i slika proizvoda' },
  { name: 'Zoho Corporation B.V. (Nizozemska)', role: 'poslužitelj elektroničke pošte (potvrde narudžbi, kontakt)' },
  { name: 'Stripe Payments Europe Ltd. (Irska)', role: 'obrada plaćanja karticom' },
  { name: 'BOX NOW (Hrvatska)', role: 'dostava u paketomate, ako odaberete tu dostavu' },
  { name: 'HP – Hrvatska pošta d.d. (Hrvatska)', role: 'dostava poštom na adresu, ako odaberete tu dostavu' }
]
</script>

<template>
  <AppLegalPage
    title="Zaštita privatnosti"
    description="Kako American Food Store Zadar prikuplja, koristi i štiti vaše osobne podatke (GDPR)."
    path="/zastita-privatnosti"
    updated="6. prosinca 2026."
  >
    <p>
      Ova izjava objašnjava koje osobne podatke prikupljamo kada koristite
      internetsku stranicu {{ appConfig.url }} i webshop, zašto ih
      prikupljamo, koliko ih dugo čuvamo i koja su vaša prava. Podatke
      obrađujemo u skladu s Općom uredbom o zaštiti podataka (EU) 2016/679
      (GDPR) i Zakonom o provedbi Opće uredbe o zaštiti podataka.
    </p>

    <h2>1. Voditelj obrade</h2>
    <p>
      {{ company.title }}, {{ company.addressLine1 }} ({{ company.addressLine2 }},
      {{ company.addressLine3 }}), {{ company.postalCode }} Zadar, Hrvatska ·
      OIB {{ company.OIB }} · email
      <a :href="`mailto:${company.email}`">{{ company.email }}</a> · telefon
      {{ company.telephone }}.
    </p>

    <h2>2. Koje podatke prikupljamo i zašto</h2>
    <h3>Narudžbe u webshopu</h3>
    <p>
      Kada naručite, prikupljamo ime i prezime, email adresu, broj mobitela,
      adresu, mjesto, poštanski broj, državu, napomenu uz narudžbu (ako je
      upišete) te podatke o narudžbi: proizvode, iznos, način dostave i način
      plaćanja. Ove podatke koristimo za izvršenje narudžbe, dostavu, slanje
      potvrde i komunikaciju u vezi s narudžbom te za rješavanje reklamacija.
    </p>
    <p>
      Pravna osnova je izvršenje ugovora (čl. 6. st. 1. t. (b) GDPR-a) te
      ispunjavanje zakonskih obveza iz računovodstvenih i poreznih propisa
      (čl. 6. st. 1. t. (c)). Bez ovih podataka narudžbu ne možemo izvršiti.
    </p>

    <h3>Plaćanje karticom</h3>
    <p>
      Podatke o kartici upisujete izravno na stranici tvrtke Stripe; mi ih ne
      vidimo i ne pohranjujemo. Stripeu prosljeđujemo email, ime i prezime te
      sadržaj i iznos narudžbe, a od Stripea dobivamo samo potvrdu je li
      plaćanje uspjelo.
    </p>

    <h3>Kontakt obrazac i email</h3>
    <p>
      Kada nam pošaljete poruku, prikupljamo ime, email adresu i sadržaj
      poruke kako bismo vam odgovorili. Pravna osnova je naš legitimni
      interes da odgovorimo na upit, odnosno radnje prije sklapanja ugovora
      (čl. 6. st. 1. t. (f) i (b)).
    </p>

    <h3>Program vjernosti American Club</h3>
    <p>
      Kada se učlanite u American Club, obrađujemo ime i prezime, email adresu,
      lozinku (spremljenu isključivo u kriptiranom obliku), po želji broj
      mobitela i datum rođenja, fotografije računa koje predate (s podacima
      koji su na njima vidljivi: iznos, datum, artikli i fiskalni kodovi) te
      povijest bodova, nagrada i kupona, uključujući koji je djelatnik i kada
      potvrdio kupon. Te podatke koristimo za vođenje vašeg članstva:
      dodjelu i trošenje bodova, sprječavanje zlouporabe (npr. dvostruke
      predaje istog računa) i prikaz obavijesti u aplikaciji.
    </p>
    <p>
      Pravna osnova je izvršenje ugovora, odnosno pravila programa koja
      prihvaćate pri učlanjenju (čl. 6. st. 1. t. (b) GDPR-a). Datum rođenja
      nije obavezan i koristimo ga samo za rođendanski poklon. Emailom vam
      šaljemo obavijesti o akcijama i novim proizvodima samo ako ste na to
      pristali (privola, čl. 6. st. 1. t. (a)); privolu možete povući u
      svakom trenutku u svom profilu, bez utjecaja na članstvo.
    </p>

    <h3>Tehnički podaci</h3>
    <p>
      Pri posjetu stranici poslužitelj bilježi tehničke podatke, poput IP
      adrese, vrste preglednika i vremena pristupa, radi sigurnosti i
      ispravnog rada stranice (legitimni interes, čl. 6. st. 1. t. (f)). Ne
      koristimo analitičke ni marketinške alate za praćenje posjetitelja. O
      kolačićima više pročitajte u
      <NuxtLink to="/kolacici">Politici kolačića</NuxtLink>.
    </p>

    <p>
      Promotivne poruke šaljemo samo članovima American Cluba koji su na to
      pristali. Vaše podatke ne prodajemo i ne donosimo odluke o vama isključivo automatiziranom obradom ni
      izradom profila.
    </p>

    <h2>3. Kome prosljeđujemo podatke</h2>
    <p>
      Podatke ne prodajemo niti ih ustupamo u marketinške svrhe. Kako bi
      webshop radio, podaci se obrađuju kod sljedećih pružatelja usluga, samo
      u opsegu potrebnom za njihovu uslugu:
    </p>
    <ul>
      <li v-for="processor in processors" :key="processor.name">
        <strong>{{ processor.name }}</strong> – {{ processor.role }}
      </li>
    </ul>
    <p>
      Podatke možemo dati i nadležnim tijelima kada nas na to obvezuje zakon.
      Kod pružatelja sa sjedištem izvan Europskog gospodarskog prostora
      (Netlify i Cloudinary) prijenos se temelji na odluci Europske komisije o
      primjerenosti (EU–US Data Privacy Framework) ili na standardnim
      ugovornim klauzulama.
    </p>

    <h2>4. Koliko dugo čuvamo podatke</h2>
    <ul>
      <li>
        <strong>Narudžbe:</strong> dok traju rokovi za reklamacije i
        ostvarivanje prava iz ugovora, a podatke s računa i drugih
        knjigovodstvenih isprava onoliko koliko propisuju računovodstveni i
        porezni propisi (u pravilu 11 godina).
      </li>
      <li>
        <strong>Upiti putem kontakt obrasca ili emaila:</strong> dok je
        potrebno za odgovor i daljnju komunikaciju, a najdulje 12 mjeseci od
        zadnje poruke, osim ako upit preraste u narudžbu ili reklamaciju.
      </li>
      <li>
        <strong>Članstvo u American Clubu:</strong> dok ste član. Kada
        izbrišete članstvo, odmah brišemo vaše ime, email, mobitel i datum
        rođenja; zapisi o bodovima i iskorištenim kuponima ostaju bez
        podataka koji vas identificiraju. Fotografije računa čuvamoonoliko koliko je potrebno za provjeru bodova i rješavanje prigovora;na zahtjev ih brišemo i prije.
      </li>
      <li>
        <strong>Poslužiteljski zapisi:</strong> onoliko dugo koliko ih čuva
        pružatelj smještaja, u pravilu nekoliko tjedana.
      </li>
    </ul>

    <h2>5. Vaša prava</h2>
    <p>U vezi sa svojim osobnim podacima imate pravo:</p>
    <ul>
      <li>na pristup podacima i dobivanje njihove kopije,</li>
      <li>na ispravak netočnih podataka,</li>
      <li>na brisanje podataka („pravo na zaborav”), osim kada ih moramo čuvati po zakonu,</li>
      <li>na ograničenje obrade,</li>
      <li>na prenosivost podataka,</li>
      <li>na prigovor obradi koja se temelji na legitimnom interesu.</li>
    </ul>
    <p>
      Zahtjev možete poslati na
      <a :href="`mailto:${company.email}`">{{ company.email }}</a> ili
      predati osobno u trgovini. Odgovorit ćemo najkasnije u roku od mjesec
      dana. Ako smatrate da vaše podatke obrađujemo protivno propisima, možete
      podnijeti prigovor Agenciji za zaštitu osobnih podataka (AZOP),
      Selska cesta 136, 10000 Zagreb,
      <a href="https://azop.hr" target="_blank" rel="noopener">azop.hr</a>.
    </p>

    <h2>6. Sigurnost</h2>
    <p>
      Stranica radi isključivo preko šifrirane veze (HTTPS), pristup
      podacima o narudžbama imaju samo ovlaštene osobe uz lozinku, a
      podatke o kartici ne pohranjujemo. Unatoč tome, nijedan prijenos podataka
      internetom nije potpuno siguran; ako primijetimo povredu osobnih
      podataka, postupit ćemo kako propisuje GDPR.
    </p>

    <h2>7. Izmjene</h2>
    <p>
      Ovu izjavu ažuriramo kada se promijeni način na koji obrađujemo podatke.
      Datum posljednje izmjene naveden je na dnu stranice.
    </p>
  </AppLegalPage>
</template>

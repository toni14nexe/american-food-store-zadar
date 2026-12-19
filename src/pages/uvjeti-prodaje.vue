<script setup lang="ts">
import appConfig from '~/appConfig.json'

const company = appConfig.companyData
</script>

<template>
  <AppLegalPage
    title="Uvjeti prodaje"
    description="Uvjeti kupnje u webshopu American Food Store Zadar: plaćanje, cijene, dostava, povrat i reklamacije."
    path="/uvjeti-prodaje"
  >
    <p>
      Ovi uvjeti prodaje odnose se na kupnju proizvoda putem internetske
      trgovine <strong>{{ appConfig.title }}</strong>. Prodavatelj je
      {{ company.title }}, {{ company.addressLine1 }} ({{ company.addressLine2 }},
      {{ company.addressLine3 }}), OIB {{ company.OIB }}. Slanjem narudžbe
      kupac potvrđuje da je upoznat s ovim uvjetima i da ih prihvaća.
    </p>

    <h2>1. Narudžba</h2>
    <p>
      Narudžba se izvršava odabirom proizvoda, unosom podataka za dostavu te
      odabirom načina dostave i plaćanja. Nakon zaprimanja narudžbe kupac na
      navedenu email adresu dobiva potvrdu s pregledom naručenih proizvoda.
    </p>

    <h2>2. Način plaćanja</h2>
    <p>
      Online plaćanje vrši se karticama (Visa, Mastercard, Maestro i dr.) putem
      <strong>Stripe</strong> platforme, sigurnog sustava za elektronička
      plaćanja. Sve transakcije obavljaju se preko šifrirane veze, a
      <strong>{{ appConfig.title }}</strong> ne pohranjuje podatke o karticama
      kupaca.
    </p>
    <p>
      Ako je odabrano osobno preuzimanje u trgovini, narudžbu je moguće platiti
      i pouzećem prilikom preuzimanja.
    </p>

    <h2>3. Cijene</h2>
    <p>
      Sve cijene izražene su u eurima (EUR) i uključuju PDV, osim ako nije
      drugačije navedeno. Uz cijenu proizvoda prikazuje se i sidrena cijena u
      skladu s važećim propisima. Prodavatelj zadržava pravo promjene cijena, a
      za kupca su obvezujuće cijene važeće u trenutku slanja narudžbe.
    </p>

    <h2>4. Dostava i preuzimanje</h2>
    <ul>
      <li>
        <strong>BoxNow paketomat</strong> – dostava u odabrani paketomat na
        području Republike Hrvatske. Cijena dostave prikazuje se prije potvrde
        narudžbe; za narudžbe s vrijednošću proizvoda od
        {{ FREE_SHIPPING_FROM }} € ili više dostava je besplatna.
      </li>
      <li>
        <strong>Dostava poštom</strong> – dostava na adresu kupca na području
        Republike Hrvatske, uz plaćanje isključivo karticom. Cijena dostave
        prikazuje se prije potvrde narudžbe; za narudžbe s vrijednošću proizvoda
        od {{ FREE_SHIPPING_FROM }} € ili više dostava je besplatna.
      </li>
      <li>
        <strong>Besplatna lokalna dostava – Zadar i okolica</strong> – besplatna
        dostava na adresu za poštanske brojeve 23000 (Zadar, Crno, Babindub,
        Murvica, Briševo), 23205 (Bibinje), 23206 (Sukošan) i 23231 (Kožino).
      </li>
      <li>
        <strong>Osobno preuzimanje</strong> – besplatno, u trgovini
        {{ company.addressLine2 }}, {{ company.addressLine3 }},
        {{ company.addressLine1 }}.
      </li>
    </ul>
    <p>
      O statusu narudžbe i rokovima dostave kupca obavještavamo putem emaila ili
      telefona.
    </p>

    <h2>5. Jednostrani raskid ugovora i povrat</h2>
    <p>
      Kupac ima pravo na jednostrani raskid ugovora sklopljenog na daljinu u
      roku i pod uvjetima propisanima Zakonom o zaštiti potrošača. Pravo na
      raskid ne odnosi se na proizvode koji su podložni brzom kvarenju te na
      zapečaćene prehrambene proizvode koji su nakon otvaranja neprikladni za
      vraćanje iz zdravstvenih ili higijenskih razloga.
    </p>
    <p>
      Za raskid ugovora kupac nam se treba javiti na
      <a :href="`mailto:${company.email}`">{{ company.email }}</a> ili
      {{ company.telephone }}.
    </p>

    <h2>6. Reklamacije</h2>
    <p>
      Ako je proizvod oštećen, neispravan ili ne odgovara narudžbi, kupac može
      podnijeti pisani prigovor na
      <a :href="`mailto:${company.email}`">{{ company.email }}</a> ili na adresu
      trgovine. Na prigovor odgovaramo pisanim putem u roku od 15 dana od dana
      zaprimanja.
    </p>

    <h2>7. Zaštita podataka</h2>
    <p>
      Osobne podatke kupaca koristimo isključivo za obradu i isporuku narudžbe,
      u skladu s
      <NuxtLink to="/zastita-privatnosti">politikom zaštite privatnosti</NuxtLink>.
      Podaci o plaćanju obrađuju se isključivo unutar Stripe sustava.
    </p>

    <h2>8. Promjene uvjeta</h2>
    <p>
      Prodavatelj zadržava pravo izmjene ovih uvjeta. Izmjene stupaju na snagu
      objavom na ovoj stranici, a na narudžbu se primjenjuju uvjeti važeći u
      trenutku njezina slanja.
    </p>

    <h2>9. Kontakt</h2>
    <ul>
      <li>Email: <a :href="`mailto:${company.email}`">{{ company.email }}</a></li>
      <li>Telefon: <a :href="`tel:${company.telephone.replace(/\s/g, '')}`">{{ company.telephone }}</a></li>
    </ul>
  </AppLegalPage>
</template>

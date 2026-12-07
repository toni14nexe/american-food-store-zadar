<script setup lang="ts">
import appConfig from '~/appConfig.json'

const company = appConfig.companyData

const storage = [
  {
    name: 'cookie_agreement',
    type: 'Kolačić (nužni)',
    purpose: 'Pamti da ste zatvorili obavijest o kolačićima, kako se ne bi prikazivala pri svakom posjetu.',
    duration: '12 mjeseci'
  },
  {
    name: 'cart',
    type: 'Lokalna pohrana preglednika (nužna)',
    purpose: 'Čuva sadržaj košarice dok pregledavate trgovinu. Ne šalje se nama dok ne pošaljete narudžbu.',
    duration: 'Dok ne ispraznite košaricu ili obrišete podatke preglednika'
  },
  {
    name: 'bearer_token, role',
    type: 'Kolačići (nužni)',
    purpose: 'Prijava u American Club i u sučelje za zaposlenike. Postavljaju se tek kada se prijavite.',
    duration: '30 dana (prijava ostaje aktivna do odjave)'
  },
  {
    name: 'club-install-dismissed',
    type: 'Lokalna pohrana preglednika (nužna)',
    purpose: 'Pamti jeste li zatvorili ponudu za dodavanje American Cluba na početni zaslon.',
    duration: 'Dok ne obrišete podatke preglednika'
  }
]
</script>

<template>
  <AppLegalPage
    title="Politika kolačića"
    description="Koje kolačiće koristi American Food Store Zadar i kako njima upravljati."
    path="/kolacici"
    updated="6. prosinca 2026."
  >
    <p>
      Kolačići su male tekstualne datoteke koje internetska stranica sprema u
      vaš preglednik. Slično tome, lokalna pohrana preglednika (localStorage)
      omogućuje stranici da na vašem uređaju zapamti određene podatke. Ova
      politika objašnjava što od toga koristi internetska stranica
      {{ appConfig.url }}, čiji je vlasnik {{ company.title }}, OIB
      {{ company.OIB }}.
    </p>

    <h2>Koristimo samo nužne kolačiće</h2>
    <p>
      Ne koristimo analitičke, marketinške ni oglašivačke kolačiće i ne
      pratimo vaše kretanje po stranici. Koristimo samo ono što je nužno da
      bi trgovina radila, zbog čega za to, u skladu sa Zakonom o elektroničkim
      komunikacijama, nije potreban vaš pristanak:
    </p>

    <div class="my-6 space-y-3 sm:hidden">
      <dl v-for="item in storage" :key="item.name" class="rounded-xl bg-white p-4 text-sm ring ring-default">
        <dt class="font-mono text-xs font-semibold text-highlighted">{{ item.name }}</dt>
        <dd class="mt-1 text-muted">{{ item.type }} · {{ item.duration }}</dd>
        <dd class="mt-2">{{ item.purpose }}</dd>
      </dl>
    </div>

    <div class="my-6 hidden overflow-x-auto rounded-xl ring ring-default sm:block">
      <table class="w-full text-left text-sm">
        <thead class="bg-muted text-highlighted">
          <tr>
            <th class="p-3 font-semibold">Naziv</th>
            <th class="p-3 font-semibold">Vrsta</th>
            <th class="p-3 font-semibold">Svrha</th>
            <th class="p-3 font-semibold">Trajanje</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default bg-white">
          <tr v-for="item in storage" :key="item.name" class="align-top">
            <td class="p-3 font-mono text-xs">{{ item.name }}</td>
            <td class="p-3">{{ item.type }}</td>
            <td class="p-3">{{ item.purpose }}</td>
            <td class="p-3">{{ item.duration }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2>Usluge trećih strana</h2>
    <ul>
      <li>
        <strong>Google Maps</strong> – karta s lokacijom trgovine na naslovnici
        i stranici Kontakt ne učitava se automatski. Tek kada kliknete
        „Prikaži kartu”, preglednik se povezuje s Googleom, koji pritom može
        postaviti vlastite kolačiće prema
        <a href="https://policies.google.com/privacy?hl=hr" target="_blank" rel="noopener">Googleovoj politici privatnosti</a>.
      </li>
      <li>
        <strong>Stripe</strong> – kod plaćanja karticom preusmjeravamo vas na
        stranicu za plaćanje tvrtke Stripe. Kolačiće na toj stranici postavlja
        Stripe, prema
        <a href="https://stripe.com/hr/legal/cookies-policy" target="_blank" rel="noopener">Stripeovoj politici kolačića</a>,
        radi sigurnosti plaćanja i sprječavanja prijevara.
      </li>
    </ul>
    <p>
      Fontove i slike proizvoda poslužujemo bez kolačića za praćenje.
    </p>

    <h2>Kako upravljati kolačićima</h2>
    <p>
      Kolačiće i lokalnu pohranu možete u svakom trenutku pregledati i
      obrisati u postavkama svog preglednika, a možete i blokirati njihovo
      spremanje. Ako blokirate nužne kolačiće i lokalnu pohranu, košarica neće
      pamtiti odabrane proizvode.
    </p>

    <h2>Izmjene i kontakt</h2>
    <p>
      Ako počnemo koristiti nove kolačiće, ažurirat ćemo ovu stranicu, a za
      kolačiće koji nisu nužni prethodno ćemo zatražiti vaš pristanak. Za
      pitanja nam pišite na
      <a :href="`mailto:${company.email}`">{{ company.email }}</a>. Više o
      obradi osobnih podataka pročitajte u
      <NuxtLink to="/zastita-privatnosti">Zaštiti privatnosti</NuxtLink>.
    </p>
  </AppLegalPage>
</template>

<script setup lang="ts">
import appConfig from '~/appConfig.json'
</script>

<template>
  <AppLegalPage
    title="Sigurnost online plaćanja"
    description="Kako je zaštićeno kartično plaćanje putem Stripe sustava u webshopu American Food Store Zadar."
    path="/online-placanje"
  >
      <h2>Izjava o sigurnosti online plaćanja</h2>
      
      <p>
        <strong>{{ appConfig.title }}</strong> koristi
        <strong>Stripe</strong> servis za internet naplatu — napredni sustav za
        siguran prihvat platnih kartica putem interneta.
      </p>
      <p>
        Stripe je globalno priznato i certificirano rješenje za online naplatu
        koje omogućuje sigurno i brzo plaćanje kreditnim i debitnim karticama
        (Visa, MasterCard, Maestro i dr.), bez izravnog pristupa ili pohrane
        podataka o vašoj kartici na našim poslužiteljima.
      </p>
      <h2>Zaštita podataka</h2>
      <p>
        Stripe sustav osigurava potpunu tajnost vaših kartičnih i osobnih
        podataka od trenutka kada ih unesete u sigurni Stripe platni formular.
        Plaćanje se odvija putem šifrirane veze između vašeg preglednika i
        poslužitelja Stripe sustava koristeći SSL (Secure Socket Layer)
        tehnologiju najviše razine sigurnosti.
      </p>
      <p>
        <strong>{{ appConfig.title }}</strong> nikada ne dolazi u kontakt s
        cjelovitim podacima o vašoj platnoj kartici. Svi osjetljivi podaci
        obrađuju se isključivo unutar Stripe sustava, koji je certificiran prema
        najvišim sigurnosnim standardima industrije platnih kartica —
        <strong>PCI DSS Level 1</strong>.
      </p>
      <h2>Šifriranje i sigurnosni standardi</h2>
      <p>
        Stripe koristi napredne metode šifriranja i sigurnosne protokole kako bi
        spriječio bilo kakav neovlašten pristup podacima. Svi preneseni podaci
        šifrirani su putem SSL protokola i dodatno zaštićeni višeslojnim
        sustavima zaštite.
      </p>
      <p>
        Stripe također podržava autentifikaciju putem 3-D Secure sustava, koji
        dodatno potvrđuje identitet korisnika pomoću jednokratnih kodova ili
        autentifikacijskih tokena izdanih od strane banke korisnika.
      </p>
      <h2>Privatnost i sigurnost korisnika</h2>
      <p>
        <strong>{{ appConfig.title }}</strong> i <strong>Stripe</strong> sve
        prikupljene informacije smatraju povjerljivima te ih koriste isključivo
        u svrhu izvršenja transakcije. Više o tome kako obrađujemo osobne podatke
        pročitajte u <NuxtLink to="/zastita-privatnosti">Zaštiti privatnosti</NuxtLink>.
      </p>
      <p>
        Ni <strong>{{ appConfig.title }}</strong> ni njegovi zaposlenici nemaju
        pristup niti mogu vidjeti podatke o vašoj platnoj kartici. Podaci o
        plaćanju ne pohranjuju se na našim poslužiteljima niti su dostupni
        neovlaštenim osobama.
      </p>
      <h2>Šifrirana veza (HTTPS)</h2>
      <p>
        Sve stranice unutar <strong>{{ appConfig.title }}</strong> sustava koje
        zahtijevaju unos osobnih podataka dostupne su isključivo preko šifrirane
        veze (HTTPS, protokol TLS), tako da podaci koje šaljete nisu čitljivi
        trećim osobama tijekom prijenosa.
      </p>
      <h2>Transparentnost i odgovornost</h2>
      <p>
        Obrada plaćanja odvija se isključivo u sustavu i tehničkoj te zakonskoj
        odgovornosti Stripe-a.
        <strong>{{ appConfig.title }}</strong> dobiva samo obavijest o statusu
        transakcije — potvrdu o uspjehu ili odbijanju plaćanja — bez ikakvih
        podataka o samoj kartici.
      </p>
      <p>
        Stripe redovito prolazi nezavisne sigurnosne audite, održava stroge
        kontrole pristupa, provodi nadzor i sprječava sigurnosne ranjivosti,
        čime osigurava maksimalnu razinu zaštite korisnika.
      </p>
      <h2>Kontakt</h2>
      <p>
        Za sva pitanja ili dodatne informacije o sigurnosti online plaćanja
        možete nas kontaktirati putem e-mail adrese
        <a :href="`mailto:${appConfig.companyData.email}`">{{
          appConfig.companyData.email
        }}</a
        >.
      </p>
  </AppLegalPage>
</template>

<script setup lang="ts">
import appConfig from '~/appConfig.json'

const company = appConfig.companyData
const { data } = await useFetch('/api/club/settings', { key: 'club-settings' })
const s = computed(() => data.value ?? { signupBonus: 100, pointsPerEuro: 10, pointsValidMonths: 12, birthdayBonus: 100, couponValidDays: 30, receiptMaxAgeDays: 14 })
</script>

<template>
  <AppLegalPage
    title="Pravila programa American Club"
    description="Pravila programa vjernosti American Club trgovine American Food Store Zadar: skupljanje i trajanje bodova, nagrade, kuponi i zaštita podataka."
    path="/club/pravila"
    updated="6. prosinca 2026."
  >
    <h2>1. Organizator</h2>
    <p>
      Program vjernosti American Club (u daljnjem tekstu: Program) organizira {{ company.title }},
      OIB {{ company.OIB }} (u daljnjem tekstu: Organizator), za kupce trgovine American Food Store
      Zadar. Sudjelovanje je besplatno i dobrovoljno.
    </p>

    <h2>2. Članstvo</h2>
    <ul>
      <li>Član može postati svaka fizička osoba s navršenih 16 godina koja se registrira na stranici {{ appConfig.url }}/club i potvrdi svoju email adresu.</li>
      <li>Svaka osoba može imati samo jedan račun. Račun je osoban i nije prenosiv.</li>
      <li>Nakon potvrde email adrese član dobiva <strong>{{ s.signupBonus }} bodova</strong> dobrodošlice.</li>
    </ul>

    <h2>3. Skupljanje bodova</h2>
    <ul>
      <li>Za svaki euro potrošen u fizičkoj trgovini American Food Store Zadar član dobiva <strong>{{ s.pointsPerEuro }} bodova</strong> (iznos se zaokružuje na niže na cijeli broj bodova).</li>
      <li>Bodove član ostvaruje predajom fotografije fiskalnog računa u aplikaciji, najkasnije <strong>{{ s.receiptMaxAgeDays }} dana</strong> od kupnje. Bodovi se dodjeljuju nakon što Organizator provjeri račun.</li>
      <li>Za kupnju u webshopu plaćenu karticom bodovi se dodjeljuju automatski (bez dostave), ako je član pri naručivanju prijavljen u American Club.</li>
      <li>Svaki račun može se predati samo jednom. Računi drugih trgovina, oštećeni, nečitljivi ili prepravljeni računi ne priznaju se.</li>
      <li>Za vrijeme akcija član može dobiti višestruke ili dodatne bodove, prema uvjetima pojedine akcije objavljene u aplikaciji. Kod istodobnog važenja više akcija s množiteljem primjenjuje se najveći množitelj.</li>
      <li v-if="s.birthdayBonus">Član koji je unio datum rođenja dobiva <strong>{{ s.birthdayBonus }} bodova</strong> za rođendan, jednom godišnje.</li>
      <li>Kod povrata robe ili storniranja računa Organizator oduzima pripadajuće bodove.</li>
    </ul>

    <h2>4. Trajanje bodova</h2>
    <p>
      Bodovi vrijede <strong>{{ s.pointsValidMonths }} mjeseci</strong> od dana dodjele, nakon čega
      automatski istječu. Kod iskorištavanja nagrada najprije se troše bodovi koji najranije ističu.
      Bodovi nemaju novčanu vrijednost, ne mogu se zamijeniti za gotovinu niti prenijeti drugom članu.
    </p>

    <h2>5. Nagrade i kuponi</h2>
    <ul>
      <li>Popis nagrada i broj bodova potreban za svaku nagradu objavljeni su u aplikaciji. Organizator može mijenjati katalog nagrada, uz prethodnu objavu u aplikaciji.</li>
      <li>Odabirom nagrade član dobiva jednokratni QR kupon, a potrebni bodovi rezerviraju se. Kupon vrijedi <strong>{{ s.couponValidDays }} dana</strong>; dok nije iskorišten, član ga može otkazati i bodovi mu se vraćaju.</li>
      <li>Kupon se iskorištava u trgovini: djelatnik skenira QR kod, a bodovi se tada oduzimaju. Iskorišteni kupon ne može se ponovno upotrijebiti.</li>
      <li>Nagrade su dostupne dok traju zalihe. Ako odabrana nagrada nije dostupna, član može odabrati drugu ili otkazati kupon.</li>
    </ul>

    <h2>6. Zlouporaba</h2>
    <p>
      U slučaju zlouporabe Programa (npr. predaje tuđih ili lažnih računa, višestrukih računa
      iste osobe) Organizator može poništiti nepravilno stečene bodove i isključiti člana iz
      Programa.
    </p>

    <h2>7. Prestanak članstva i Programa</h2>
    <p>
      Član može u svakom trenutku izbrisati svoje članstvo u profilu aplikacije; neiskorišteni
      bodovi i kuponi tada se poništavaju. Organizator može izmijeniti ova pravila ili okončati
      Program uz objavu najmanje 30 dana unaprijed; do okončanja članovi mogu iskoristiti
      skupljene bodove.
    </p>

    <h2>8. Osobni podaci</h2>
    <p>
      Za potrebe Programa obrađujemo podatke iz registracije, fotografije predanih računa,
      povijest bodova i kupona te, ako ih unesete, datum rođenja i privolu za obavijesti. Detalji
      su u <NuxtLink to="/zastita-privatnosti">Zaštiti privatnosti</NuxtLink>.
    </p>

    <h2>9. Kontakt</h2>
    <p>
      Pitanja o Programu pošaljite na <a :href="`mailto:${company.email}`">{{ company.email }}</a>
      ili ih postavite u trgovini.
    </p>
  </AppLegalPage>
</template>

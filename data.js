// Fixed trip content for the web app. Same facts as the iOS app (AgadirTrip/TripData.swift).
// UI text is Turkish on purpose. The booking reference is NOT stored here: the user types it in the app
// (it stays in the phone's local storage only).

const TRIP = {
  departure: "2026-12-16T10:10:00Z",   // Morocco and the UK are both on GMT in December 2026
  returnFlight: "2026-12-23T14:55:00Z",
  homeArrival: "2026-12-23T18:50:00Z",
  lat: 30.42, lng: -9.60,
  jet2Phone: "+441138870350", jet2PhoneText: "+44 113 887 0350",
  hotelPhone: "+212529080116", hotelPhoneText: "+212 529 080 116",
  hotelMaps: "https://maps.apple.com/?q=Amadil%20Ocean%20Club%20Agadir",
  // Card to show a taxi driver. Address from booking sites: Chemin des Dunes, Secteur Touristique, Agadir 80000.
  hotelCard: {
    fr: "Hôtel Amadil Ocean Club",
    ar: "فندق أماديل أوشن كلوب",
    addrFr: "Chemin des Dunes, Secteur Touristique, Agadir",
    addrAr: "طريق الكثبان، المنطقة السياحية، أكادير",
    meterFr: "Le compteur, s'il vous plaît",
    meterAr: "شغّل العداد من فضلك",
  },
  offlineMapTip: "İnternetsiz harita için gitmeden önce evde Wi-Fi'de indir: Haritalar → sağ üstte profil resmin → Çevrimdışı Haritalar → Yeni Harita İndir → Agadir bölgesini seç (iOS 17 ve sonrası).",
};

const INFO = {
  flights: [
    ["Gidiş", "Çar 16 Ara · LS1129\nBirmingham 10:10 → Agadir 13:55"],
    ["Dönüş", "Çar 23 Ara · LS1130\nAgadir 14:55 → Birmingham 18:50"],
    ["Bagaj", "Kişi başı 22 kg valiz + 10 kg kabin"],
    ["Birmingham", "08:10'da havalimanında ol. Jet2 masaları Zone A.\nTelefondaki biniş kartı yeterli."],
    ["Agadir dönüş", "Jet2 masası 11:55'te açılır, 13:55'te kapanır.\nKAĞIT biniş kartı götür: pasaport kontrolünde karta damga basılır.\nİki güvenlik kontrolü var."],
    ["Jet2 7/24", TRIP.jet2PhoneText, { tel: TRIP.jet2Phone }],
  ],
  hotel: [
    ["Otel", "Amadil Ocean Club, 4*, her şey dahil\nChemin des Dunes, Agadir"],
    ["Harita", "Apple Haritalar'da aç", { url: TRIP.hotelMaps }],
    ["Telefon", TRIP.hotelPhoneText, { tel: TRIP.hotelPhone }],
    ["Saatler", "Check-in 14:00'ten sonra · Çıkış 12:30'a kadar"],
    ["Oda", "Standart oda, havuz manzaralı. Deniz manzarası için resepsiyona sor."],
    ["Turist vergisi", "Otelde, yaklaşık £20 (nakit dirhem)"],
    ["Helal", "Halalbooking: tüm yemekler helal. Barlarda alkol var. Emin olmadığın yemeği sor."],
    ["Havuz", "Tesettür mayosu serbest (Halalbooking yorumları). Havuzlar karma."],
  ],
  transfer: [
    ["Varış", "Bagaj ve gümrükten sonra salonun ortasına git. Kırmızı üniformalı Jet2 görevlisi otobüs numarasını verir (Jet2 uygulamasında ve SMS ile de gelir)."],
    ["Yol", "Havalimanı otele yaklaşık 20 km. Otobüs birkaç otele uğrar, 45–75 dk."],
    ["Dönüş", "Alınış saati Jet2 uygulamasında çıkar. Aralık 30 dk: 5 dk önce yerinde ol, sonuna kadar bekle."],
    ["Otobüs gelmezse", TRIP.jet2PhoneText, { tel: TRIP.jet2Phone }],
  ],
  emergency: [
    ["Ambulans / İtfaiye", "150", { tel: "150" }],
    ["Polis", "190", { tel: "190" }],
    ["Jandarma", "177", { tel: "177" }],
    ["İngiliz Büyükelçiliği (Rabat)", "+212 537 633 333", { tel: "+212537633333" }],
    ["FCDO Londra (7/24)", "+44 20 7008 5000", { tel: "+442070085000" }],
    ["Jet2 (7/24)", TRIP.jet2PhoneText, { tel: TRIP.jet2Phone }],
    ["Otel", TRIP.hotelPhoneText, { tel: TRIP.hotelPhone }],
    ["Sigorta", "Poliçe numarası ve acil telefonu Belgeler bölümüne ekleyin."],
  ],
  health: [
    ["İlaçlar", "Hepsi kabin çantasında, iki katı, ikiye bölünmüş."],
    ["Büfe", "Tatlı ve şekerli içeceklere dikkat. Nane çayı genelde çok şekerli: \"sans sucre\" (şekersiz) iste."],
    ["Su", "Şişe su iç, musluk suyu içme."],
    ["Sigorta", "GHIC Fas'ta geçmez. Tek güvence seyahat sigortası."],
  ],
  phone: [
    ["giffgaff", "Fas pakete dahil değil, MB başına ~£5. İki telefonda da giffgaff hattında Veri Dolaşımı KAPALI."],
    ["e-SIM", "Ayarlar → Hücresel: Hücresel Veri = e-SIM. e-SIM hattında Veri Dolaşımı AÇIK. İndiğinde uçak modunu kapat."],
    ["Diğer telefon", "e-SIM'li telefondan Kişisel Erişim Noktası ile bağlan. Otelde Wi-Fi."],
    ["Yerel SIM (yedek)", "Havalimanında, 50–200 dirhem, nakit dirhem ve pasaport ister."],
    ["Saat", "Fas ile İngiltere aynı saatte (GMT)."],
    ["Priz", "Avrupa tipi iki yuvarlak pim (C/E), 220 V. Adaptör gerekir."],
  ],
  rules: [
    ["Pasaport", "Girişte damga basıldığından emin ol. Vize yok."],
    ["Sıvılar (BHX)", "Şişe başına en fazla 100 ml. Poşet gerekmez, çantadan çıkarılmaz."],
    ["İlaç", "100 ml'den büyük sıvı ilaç olur: reçete veya doktor mektubu gerekir."],
    ["Powerbank", "Sadece kabin çantasında."],
    ["Dirhem", "Fas'a en fazla 2.000 dirhem girer/çıkar. Kalanı dönmeden harca."],
  ],
  marrakech: [
    ["Gün", "Pazartesi 21 Aralık (pazartesi yoksa Perşembe 17)."],
    ["Tur", "Ortak rehberli tur, otelden alınış (bölge \"Agadir\" olmalı). Kişi başı ~$30–68."],
    ["Saat", "07:00–07:30 çıkış, 12–14 saat. Yol tek yön 2,5–3 saat."],
    ["Ek ücret", "Majorelle, Bahia Sarayı girişleri ve öğle yemeği genelde dahil değil: nakit dirhem."],
    ["Yanına al", "Şeker, su, atıştırmalık, ilaç, rahat ayakkabı, pasaport fotokopisi."],
    ["Görülecekler", "Jemaa el-Fna meydanı, Koutoubia Camii, çarşılar (souk), Majorelle Bahçesi, Bahia Sarayı. Tur programına göre değişir."],
    ["Dikkat", "Rehberden ayrılma. \"Yol kapalı, gel göstereyim\" diyen sahte rehberlere, zorla kına yapanlara ve fotoğraf için hayvan gösterip para isteyenlere \"La, shukran\" de, yürü."],
    ["Alışveriş", "İlk fiyatın yarısından başla. Tur dükkânlarında fiyat genelde yüksek."],
    ["Kaybolursan", "Rehberin ve tur firmasının telefonunu sabah telefona kaydet. Buluşma yerinin fotoğrafını çek."],
  ],
  getAround: [
    ["Yürüyerek", "Otelin önündeki sahil yolu (Corniche) marinaya ve şehir merkezine çıkar. Gündüz yürümek en ucuzu ve kaybolmazsın: deniz hep yanında."],
    ["Petit taxi (turuncu)", "Şehir içi, en fazla 3 kişi. TAKSİMETRE ZORUNLU. Binmeden \"Compteur, s'il vous plaît\" de. Açmazsa in, başka taksiye bin."],
    ["Fiyat", "Şehir içi kısa yol ~10–20 dh (merkez, marina). Souk El Had ~15–30 dh. Gece (20:00/22:00 sonrası) taksimetre %50 fazla yazar, bu yasal."],
    ["Kazıklanmamak için", "Otel kapısındaki taksiler \"kişi başı\" fiyat söyleyebilir: kabul etme, taksimetre iste ya da yola çıkıp başka taksi çevir. Küçük para taşı."],
    ["inDrive (uygulama)", "Agadir'de çalışıyor. Fiyatı uygulamada önceden anlaşırsın, genelde taksiden %20–40 ucuz. Havalimanından alamaz. Evde Wi-Fi'de kur, telefon numaranla kaydol."],
    ["Uber", "Temmuz 2026'da Agadir'e geldiği yazılıyor, kesin değil: uygulamayı açınca araç çıkıyorsa kullan."],
    ["Grand taxi (beyaz)", "Şehir dışı, taksimetre yok. Fiyatı BİNMEDEN tüm araç için anlaş."],
    ["Otele dönüş", "Taksiciye \"Hôtel Amadil, Chemin des Dunes\" de ya da otel kartının fotoğrafını göster (Belgeler'e ekle)."],
    ["Otobüs", "Agadir'de yeni hızlı otobüs (Amalway Trambus) var; Souk El Had ve Kuş Vadisi'ne uğruyor. Hat ve ücret için resepsiyona sor."],
  ],
  tips: [
    ["Oda temizliği", "Günde 10–20 dh, ya da sonda toplu 100–150 dh"],
    ["Valiz taşıyan", "Valiz başına 10–20 dh"],
    ["Garson / barmen", "Zorunlu değil, ara sıra 10–20 dh"],
    ["Jet2 şoförü", "Zorunlu değil, valizler için ikimize 10–20 dh"],
    ["Restoran", "Hesabın %10'u (servis dahilse gerekmez)"],
    ["Sade lokanta", "Kişi başı 5–10 dh"],
    ["Kafe", "2–5 dh"],
    ["Bir hafta", "Toplam ~300–400 dh"],
  ],
  cards: [
    ["Monzo", "30 günde £200 ücretsiz nakit, sonra %3. Kartla ödeme ücretsiz."],
    ["Revolut", "Ayda 5 çekim veya £200 ücretsiz, sonra %2 (en az £1)."],
    ["ATM ücreti", "Fas ATM'si çekim başına 22–50 dh alır: az sayıda, büyük tutar çek."],
    ["EN ÖNEMLİ", "ATM veya kart makinesi \"GBP mi MAD mı?\" sorarsa HER ZAMAN MAD seç."],
    ["Kartları ayrı taşı", "Biri sende, biri eşinde. Kaybolursa uygulamadan dondur."],
    ["Nakit", "Bir hafta için 2.000–3.000 dh yeter."],
  ],
};

const PHRASES = [
  ["Selam", "السلام عليكم", "Esselamu aleyküm"],
  ["Teşekkürler", "Shukran / Merci", "Şukran / Mersi"],
  ["Lütfen", "Afak / S'il vous plaît", "Afak / Sil vu ple"],
  ["Hayır, teşekkürler", "La, shukran", "La şukran"],
  ["Ne kadar?", "Bshhal? / Combien ?", "Bişhal? / Kombiyen?"],
  ["Çok pahalı", "Ghali bzaf", "Gali bezaf"],
  ["Hesap lütfen", "L'addition, s'il vous plaît", "Ladisyon sil vu ple"],
  ["Şekersiz", "Sans sucre / Bla sukkar", "San sükr / Bla sukkar"],
  ["Helal mi?", "Wach halal?", "Vaş helal?"],
  ["Domuz eti var mı?", "Il y a du porc ?", "İlya dü por?"],
  ["Nerede?", "Fin? / Où est … ?", "Fin? / U e …?"],
  ["Tuvalet", "Les toilettes", "Le tualet"],
  ["Doktor", "Un médecin / Tbib", "Ön medsen / Tbib"],
  ["Eczane", "Pharmacie", "Farmasi"],
  ["Yardım edin!", "Au secours !", "O sökur!"],
  ["Güle güle", "Bslama", "Beslama"],
];

const TAXI_PHRASES = [
  ["Taksimetreyi açın lütfen", "Compteur, s'il vous plaît", "Kontör sil vu ple"],
  ["Otel Amadil'e", "À l'hôtel Amadil, Chemin des Dunes", "A lotel Amadil, Şömen de Dün"],
  ["Souk El Had'a", "Souk El Had, s'il vous plaît", "Suk el Had sil vu ple"],
  ["Marinaya", "La Marina, s'il vous plaît", "La Marina sil vu ple"],
  ["Teleferiğe", "Le téléphérique d'Agadir Oufella", "Lö telefarik dagadir ufella"],
  ["Burada durun", "Arrêtez ici", "Arete isi"],
];

const PLACES = [
  ["🏨", "Otel: Amadil Ocean Club", "Chemin des Dunes", "Amadil Ocean Club, Agadir"],
  ["🚶", "Sahil yolu (Corniche) ve plaj", "Otelin önü. Akşam yürüyüşü.", "Corniche d'Agadir"],
  ["⛵", "Agadir Marina", "Kafe, restoran, yürüyüş. Sahil yolundan yürünür.", "Marina d'Agadir"],
  ["🧺", "Souk El Had", "Büyük çarşı. PAZARTESİ KAPALI. ~09:00–18:00/20:00. Pazarlık yap.", "Souk El Had, Agadir"],
  ["🚡", "Teleferik (Agadir Oufella)", "Her gün 10:00–22:00. Gidiş-dönüş ~100–140 dh. Alt istasyon Tildi köprüsü yakını.", "Téléphérique Agadir Oufella"],
  ["🏰", "Agadir Oufella Kalesi", "Kale girişi 90 dh (yabancı), 10:00–19:00. Şehir ve deniz manzarası.", "Kasbah Agadir Oufella"],
  ["🌿", "Portekiz Bahçesi (Jardin d'Olhão)", "Ücretsiz. Pazartesi kapalı; bir kaynak 14:00–18:00 diyor.", "Jardin de Olhão, Agadir"],
  ["🦜", "Kuş Vadisi (Vallée des Oiseaux)", "Küçük hayvanat bahçesi, merkezde. Ücretsiz ya da 10–20 dh.", "Vallée des Oiseaux, Agadir"],
  ["🏘️", "Medina Polizzi (Coco Polizzi)", "Şehrin güneyinde, eski medina tarzı köy. Taksiyle gidilir: fiyatı önceden anlaş.", "Medina Polizzi, Agadir"],
  ["🕌", "Mohammed V Camii", "Şehir merkezindeki büyük cami. Cuma namazı için resepsiyona da sor.", "Mosquée Mohammed V, Agadir"],
  ["✈️", "Agadir Havalimanı", "Al Massira, otele ~20 km.", "Agadir Al Massira Airport"],
];

const RATES = [[5, "kafe bahşişi"], [10, "oda bahşişi"], [20, "kısa taksi"], [50, ""], [90, "kale girişi"],
  [100, ""], [140, "teleferik"], [200, ""], [500, ""], [1000, ""], [2000, "çekim / sınır"]];

const CHECKLIST = [
  ["pre", "🏠", "Gitmeden önce", [
    ["pre.wallet", "Biniş kartları telefonda (Wallet)"],
    ["pre.print", "Dönüş biniş kartları kağıda basıldı (2)"],
    ["pre.ins", "Sigorta belgesi telefonda ve kağıtta"],
    ["pre.pass", "Pasaportlar, fotoğrafları çekildi"],
    ["pre.leave", "İzin onaylandı"],
    ["pre.meds", "İlaçlar + 1 hafta fazlası"],
    ["pre.letter", "Doktor mektubu ve ilaç listesi"],
    ["pre.cards", "Monzo ve Revolut kartları, PIN'ler"],
    ["pre.revolut", "Revolut'a sterlin yüklendi"],
    ["pre.esim", "e-SIM alındı ve kuruldu"],
    ["pre.roam", "giffgaff veri dolaşımı kapalı"],
    ["pre.airport", "Havalimanı ulaşımı ayarlandı"],
    ["pre.tour", "Marakeş turu alındı (Pzt 21)"],
    ["pre.docs", "Belgeler bu uygulamaya eklendi"],
    ["pre.map", "Agadir haritası çevrimdışı indirildi"],
    ["pre.indrive", "inDrive kuruldu, kayıt yapıldı"],
  ]],
  ["cabin", "🎒", "Kabin çantası", [
    ["cabin.docs", "Pasaport, biniş kartı, sigorta, Jet2 belgesi"],
    ["cabin.meds", "Tüm ilaçlar, ikiye bölündü"],
    ["cabin.cool", "Soğutma kılıfı"],
    ["cabin.sugar", "Şeker tableti, atıştırmalık"],
    ["cabin.glasses", "Gözlükler"],
    ["cabin.phone", "Telefon, şarj kablosu, powerbank"],
    ["cabin.cardigan", "Hırka"],
    ["cabin.liquids", "Sıvılar en fazla 100 ml"],
    ["cabin.cash", "Biraz nakit sterlin"],
  ]],
  ["case", "🧳", "Ana valiz", [
    ["case.clothes", "Hafif giysiler"],
    ["case.coat", "Mont veya polar (gece 8–9°C)"],
    ["case.shoes", "Yürüyüş ayakkabısı, terlik"],
    ["case.sun", "Şapka, güneş kremi"],
    ["case.swim", "Mayo"],
    ["case.mat", "Seccade"],
    ["case.adapter", "2 priz adaptörü (Avrupa)"],
    ["case.firstaid", "İlk yardım: ağrı kesici, ishal, yara bandı"],
    ["case.care", "Tıraş ve bakım"],
    ["case.weight", "Valiz en fazla 22 kg"],
  ]],
  ["eve", "🌙", "Önceki akşam", [
    ["eve.time", "Uçuş saati kontrol edildi"],
    ["eve.bag", "Kabin çantası kontrol edildi"],
    ["eve.charge", "Telefonlar şarjda"],
    ["eve.alarm", "Alarm: 08:10 havalimanında (Zone A)"],
  ]],
  ["fly", "🛫", "Uçuş günü 16 Ara", [
    ["fly.bag", "Bagaj teslim edildi"],
    ["fly.water", "Uçakta su, bacak hareketi"],
    ["fly.stamp", "Pasaporta giriş damgası"],
    ["fly.rep", "Jet2 görevlisi: otobüs numarası"],
    ["fly.atm", "ATM'den dirhem (MAD seç)"],
    ["fly.esim", "e-SIM açıldı"],
    ["fly.hotel", "Otel: check-in, kasa, minibar"],
  ]],
  ["stay", "☀️", "Tatilde", [
    ["stay.water", "Şişe su"],
    ["stay.tips", "Bahşiş için küçük dirhem"],
    ["stay.tour", "Pzt 21 Marakeş turu"],
    ["stay.pickup", "Dönüş alınış saati (Jet2 uygulaması)"],
  ]],
  ["back", "🛬", "Dönüş 23 Ara", [
    ["back.checkout", "Otel çıkışı 12:30'a kadar"],
    ["back.tax", "Turist vergisi ödendi"],
    ["back.paper", "Kağıt biniş kartları ve pasaportlar"],
    ["back.pickup", "Alınış yerinde 5 dk önce"],
    ["back.dirham", "Kalan dirhem harcandı"],
    ["back.desk", "Jet2 masası 11:55 – 13:55"],
  ]],
];

const PLAN = [
  ["2026-12-15", "Salı 15 Aralık", "Hazırlık", [
    ["Akşam", "🧳", "Valizler hazır, tartıldı. Kabin çantası kontrol."],
    ["Akşam", "🌙", "İstersen Twilight: valizleri Birmingham'a bir akşam önce bırak."],
    ["Gece", "⏰", "Telefonlar şarjda, alarm kuruldu."],
  ]],
  ["2026-12-16", "Çarşamba 16 Aralık", "Uçuş günü", [
    ["08:10", "🏢", "Birmingham Havalimanı, Jet2 masaları Zone A."],
    ["10:10", "🛫", "LS1129 kalkış."],
    ["13:55", "🛬", "Agadir'e iniş. Pasaporta giriş damgası."],
    ["", "🧑‍✈️", "Salonun ortasında kırmızı üniformalı Jet2 görevlisi: otobüs numarası."],
    ["", "💵", "ATM'den dirhem (MAD seç). e-SIM aç."],
    ["~15:30", "🛏️", "Otel check-in. Kasa, minibar."],
  ]],
  ["2026-12-17", "Perşembe 17 Aralık", "Dinlenme", [
    ["", "🏖️", "Otel, havuz, plaj. Akşam sahil yolunda yürüyüş."],
    ["", "🚌", "Pazartesi Marakeş turu yoksa yedek gün bugün."],
  ]],
  ["2026-12-18", "Cuma 18 Aralık", "Cuma", [
    ["Öğle", "🕌", "Cuma namazı: en yakın camiyi resepsiyona sor."],
    ["", "🏖️", "Öğleden sonra otel ve plaj."],
  ]],
  ["2026-12-19", "Cumartesi 19 Aralık", "Çarşı", [
    ["", "🧺", "Souk El Had (pazartesi kapalı). Pazarlık yap, küçük dirhem götür."],
  ]],
  ["2026-12-20", "Pazar 20 Aralık", "Agadir Oufella", [
    ["", "🚡", "Teleferikle tepedeki kaleye (10:00–22:00). Gün batımı güzel."],
    ["Akşam", "🛏️", "Erken yat: yarın sabah erken tur."],
  ]],
  ["2026-12-21", "Pazartesi 21 Aralık", "Marakeş turu", [
    ["07:00", "🚌", "Otelden alınış (tur saatine bak)."],
    ["", "🎒", "Yanına: şeker, su, atıştırmalık, ilaç, nakit dirhem, pasaport fotokopisi."],
    ["Gece", "🌙", "Otele dönüş, 12–14 saat sürer."],
  ]],
  ["2026-12-22", "Salı 22 Aralık", "Son gün", [
    ["", "📱", "Dinlenme. Jet2 uygulamasında dönüş alınış saatine bak."],
    ["", "💵", "Kalan dirhemi harca, bahşişleri ver, valizi hazırla."],
  ]],
  ["2026-12-23", "Çarşamba 23 Aralık", "Dönüş", [
    ["12:30", "🚪", "Otel çıkışı en geç. Turist vergisi ödendi mi?"],
    ["", "🚌", "Alınış yerinde 5 dk önce. Kağıt biniş kartları elde."],
    ["11:55", "🏢", "Jet2 masası açılır (13:55'te kapanır). Pasaport kontrolünde damga."],
    ["14:55", "🛫", "LS1130 kalkış."],
    ["18:50", "🏠", "Birmingham'a varış."],
  ]],
  ["2026-12-24", "Perşembe 24 Aralık", "İş", [
    ["", "💼", "1,5 saat iş + 6 saat TOL. İşe tam dönüş 4 Ocak."],
  ]],
];

const DOC_KINDS = [
  ["boarding", "✈️", "Biniş kartı"],
  ["passport", "🛂", "Pasaport"],
  ["prescription", "💊", "Reçete / ilaç"],
  ["booking", "📄", "Rezervasyon"],
  ["insurance", "🛡️", "Sigorta"],
  ["other", "📎", "Diğer"],
];

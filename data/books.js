'use strict';
/**
 * Тексты ниже — оригинальные читательские путеводители, написанные для этого проекта.
 * Это НЕ тексты самих произведений. Свой легальный текст кладите в content/<slug>.json.
 *
 * chapters: [заголовок, ...абзацы] на латинице; кириллица генерируется в seed.js.
 */
const OL = (isbn) => `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`;

function guide({ about, themes, questions }) {
  return [
    ['Asar haqida', ...about],
    ['Mavzular va qahramonlar', ...themes],
    ['Mutolaa uchun savollar', 'O‘qish davomida yoki kitobni yopgandan so‘ng quyidagi savollar ustida o‘ylab ko‘ring. Javoblaringizni daftarga yozib borsangiz, asar xotirangizda uzoqroq qoladi.', ...questions]
  ];
}

const book = (b) => ({ ...b, chapters: guide(b) });

module.exports = [
  book({
    slug: 'choliqushi', title: 'Choliqushi', titleCyr: 'Чолиқуши',
    author: 'Rashod Nuri Guntekin', authorCyr: 'Рашод Нури Гунтекин', authorRu: 'Решат Нури Гюнтекин Reşat Nuri Güntekin',
    genre: 'Роман о любви',
    description: 'Sho‘x va mag‘rur Farida o‘z yo‘lini o‘zi tanlab, chekka maktablarda muallimalik qiladi.',
    about: [
      'Turk adibi Rashod Nuri Guntekinning bu romani XX asrning yigirmanchi yillarida yaratilgan. U turk adabiyotidagi eng sevimli asarlardan biri hisoblanadi va o‘zbek o‘quvchilari orasida ham keng tanilgan.',
      'Asar markazida Farida ismli qiz turadi. Sho‘xligi va daraxtlarga chiqishni yaxshi ko‘rgani uchun unga Choliqushi degan laqab berishadi. Hikoyaning katta qismi uning kundaligi tarzida bayon qilinadi.'
    ],
    themes: [
      'Farida ko‘ngli qattiq og‘rigach, uydan chiqib ketadi va Anadoluning olis joylarida o‘qituvchilik qiladi. Shu yo‘l orqali muallif ta’lim, qashshoqlik va jamiyatdagi g‘iybat kabi masalalarni ko‘rsatadi.',
      'Sevgi va g‘urur o‘rtasidagi kurash romanning asosiy ipi. Farida bilan Komron munosabati kechirim va ishonch qanchalik qiyin ekanini o‘ylatadi.'
    ],
    questions: ['Faridaning g‘ururi unga qachon yordam beradi, qachon xalaqit qiladi?', 'Kundalik shakli qahramonni yaqinroq his qilishga qanday yordam beradi?']
  }),
  book({
    slug: 'ikki-eshik-orasi', title: 'Ikki eshik orasi', titleCyr: 'Икки эшик ораси',
    author: 'O‘tkir Hoshimov', authorCyr: 'Ўткир Ҳошимов', authorRu: 'Уткир Хашимов',
    genre: 'Семейная сага',
    description: 'Urush va undan keyingi yillarda bir necha oila boshidan kechirgan taqdirlar.',
    about: [
      'O‘tkir Hoshimovning yirik romanlaridan biri. Voqealar Ikkinchi jahon urushi davri va undan keyingi yillarda kechadi.',
      'Hikoya bir necha qahramon tilidan navbatma-navbat olib boriladi. Shu sababli bitta voqeani turli ko‘z bilan ko‘rish imkoni paydo bo‘ladi.'
    ],
    themes: [
      'Romanning nomi inson umrini ikki eshik, ya’ni tug‘ilish va o‘lim orasidagi yo‘l sifatida tushunishga undaydi.',
      'Sadoqat, mehnat, urush keltirgan judolik va oddiy odamlarning bardoshi asarning bosh mavzulari. Muallif katta tarixni bir mahalla hayoti orqali ko‘rsatadi.'
    ],
    questions: ['Qaysi hikoyachining qarashi sizga yaqinroq va nega?', 'Urush frontdan uzoqdagi odamlar hayotini qanday o‘zgartiradi?']
  }),
  book({
    slug: 'otkan-kunlar', title: 'O‘tkan kunlar', titleCyr: 'Ўткан кунлар',
    author: 'Abdulla Qodiriy', authorCyr: 'Абдулла Қодирий', authorRu: 'Абдулла Кадыри',
    genre: 'Исторический роман',
    description: 'Otabek va Kumush muhabbati hamda XIX asr Turkistonidagi notinch zamon.',
    about: [
      'Abdulla Qodiriyning bu asari o‘zbek adabiyotidagi birinchi roman sifatida e’tirof etiladi. U XX asrning yigirmanchi yillarida yozilgan.',
      'Voqealar XIX asrda, xonliklar davrida, asosan Toshkent va Marg‘ilonda bo‘lib o‘tadi.'
    ],
    themes: [
      'Otabek va Kumushning sevgisi oilaviy odatlar, hasad va siyosiy nizolar sinovidan o‘tadi.',
      'Muallif shaxsiy fojia orqali yurtdagi tarqoqlik va o‘zaro urushlarning zararini ko‘rsatadi. Yusufbek hoji obrazi aql va mas’uliyat timsoli sifatida ajralib turadi.'
    ],
    questions: ['Otabek qaysi qarorlarida erkin, qaysilarida odatga bo‘ysungan?', 'Tarixiy sharoit qahramonlar taqdiriga qanchalik ta’sir qiladi?']
  }),
  book({
    slug: 'mehrobdan-chayon', title: 'Mehrobdan chayon', titleCyr: 'Меҳробдан чаён',
    author: 'Abdulla Qodiriy', authorCyr: 'Абдулла Қодирий', authorRu: 'Абдулла Кадыри',
    genre: 'Исторический роман',
    description: 'Xudoyorxon saroyida Anvar va Ra’noning muhabbati va adolat uchun kurash.',
    about: [
      'Qodiriyning ikkinchi tarixiy romani. Voqealar Qo‘qon xonligida, Xudoyorxon hukmronligi davrida kechadi.',
      'Bosh qahramon Anvar o‘qimishli va halol yigit bo‘lib, saroyda xizmat qiladi.'
    ],
    themes: [
      'Nomdagi chayon muqaddas joyga yashiringan yovuzlikni eslatadi: ishonchli ko‘ringan odam ham zarar yetkazishi mumkin.',
      'Anvar va Ra’noning sadoqati saroydagi fitna va zo‘ravonlikka qarshi qo‘yiladi. Ilm, vijdon va hokimiyat munosabati asarda muhim o‘rin tutadi.'
    ],
    questions: ['Anvarning eng katta kuchi nimada?', 'Asar nomini yana qanday talqin qilish mumkin?']
  }),
  book({
    slug: 'dunyoning-ishlari', title: 'Dunyoning ishlari', titleCyr: 'Дунёнинг ишлари',
    author: 'O‘tkir Hoshimov', authorCyr: 'Ўткир Ҳошимов', authorRu: 'Уткир Хашимов',
    genre: 'Повесть',
    description: 'Ona mehri haqida samimiy hikoyalardan tuzilgan qissa.',
    about: [
      'Bu qissa muallifning onasi haqidagi xotiralari asosida yaratilgan hikoyalardan tashkil topgan.',
      'Har bir bo‘lak alohida o‘qiladi, ammo birgalikda bir ayolning yorqin siymosini hosil qiladi.'
    ],
    themes: [
      'Ona mehri, qo‘shnichilik, mehnat va oddiy turmushdagi kichik voqealar asarning asosini tashkil etadi.',
      'Muallif baland gaplarsiz, hayotiy lavhalar orqali farzandning kech anglanadigan minnatdorligini ifodalaydi.'
    ],
    questions: ['Qaysi oilaviy xotirangiz bunday hikoyaga aylanishi mumkin?', 'Kichik voqealar inson fe’lini qanday ochib beradi?']
  }),
  book({
    slug: 'urushning-songgi-qurboni', title: 'Urushning so‘nggi qurboni', titleCyr: 'Урушнинг сўнгги қурбони',
    author: 'O‘tkir Hoshimov', authorCyr: 'Ўткир Ҳошимов', authorRu: 'Уткир Хашимов',
    genre: 'Рассказ',
    description: 'Urushning jangdan uzoqda ham davom etadigan og‘ir izlari haqida hikoya.',
    about: [
      'O‘tkir Hoshimovning urush mavzusidagi hikoyasi. Unda jang maydoni emas, front ortidagi hayot diqqat markazida bo‘ladi.',
      'Ixcham hajmdagi asar oddiy odamlar boshiga tushgan ochlik va mashaqqatni ko‘rsatadi.'
    ],
    themes: [
      'Urush qurbonlari faqat askarlar emasligi hikoyaning asosiy fikri.',
      'Onalik, muhtojlik va vijdon azobi mavzulari o‘quvchini hukm chiqarishga shoshilmaslikka undaydi.'
    ],
    questions: ['Hikoya nomidagi so‘nggi qurbon kim va nima uchun?', 'Og‘ir sharoitda qilingan xatoga qanday baho berish kerak?']
  }),
  book({
    slug: 'sarob', title: 'Sarob', titleCyr: 'Сароб',
    author: 'Abdulla Qahhor', authorCyr: 'Абдулла Қаҳҳор', authorRu: 'Абдулла Каххар',
    genre: 'Психологический роман',
    description: 'Yosh Saidiyning o‘z orzulari va davr ziddiyatlari orasida adashishi.',
    about: [
      'Abdulla Qahhorning o‘ttizinchi yillarda yozilgan romani. Unda yigirmanchi yillar ziyolilari hayoti tasvirlanadi.',
      'Bosh qahramon Saidiy iqtidorli, ammo ikkilanuvchan yigit.'
    ],
    themes: [
      'Sarob uzoqdan haqiqatdek ko‘rinadigan, yaqinlashganda yo‘qoladigan manzara. Qahramonning shuhrat va baxt haqidagi tasavvurlari ham shunga o‘xshaydi.',
      'Muallif insonning ichki kechinmalarini sinchiklab kuzatadi. Asarni o‘qiyotganda u yaratilgan davr mafkurasi ta’sirini ham hisobga olish foydali.'
    ],
    questions: ['Saidiyning xatosi qayerdan boshlanadi?', 'Sizningcha, orzu qachon sarobga aylanadi?']
  }),
  book({
    slug: 'kecha-va-kunduz', title: 'Kecha va kunduz', titleCyr: 'Кеча ва кундуз',
    author: 'Cho‘lpon', authorCyr: 'Чўлпон', authorRu: 'Чулпан',
    genre: 'Социальный роман',
    description: 'Mustamlaka davridagi Turkiston, Zebining taqdiri va jamiyat illatlari.',
    about: [
      'Shoir va adib Cho‘lponning romani 1936-yilda nashr etilgan. Ikki kitobdan iborat bo‘lishi mo‘ljallangan asarning bizgacha birinchi qismi, ya’ni Kecha yetib kelgan.',
      'Voqealar XX asr boshida, mustamlaka davridagi Turkistonda kechadi.'
    ],
    themes: [
      'Yosh va sho‘x Zebining taqdiri orqali ayol huquqsizligi, ko‘pxotinlilik va amaldorlar o‘zboshimchaligi fosh etiladi.',
      'Miryoqub obrazi o‘zgarayotgan jamiyatdagi ziddiyatli odamni ko‘rsatadi. Tabiat tasvirlari qahramonlar kayfiyati bilan uyg‘unlashadi.'
    ],
    questions: ['Zebining o‘rnida tanlov imkoni bormidi?', 'Bahor tasviri asarda qanday vazifa bajaradi?']
  }),
  book({
    slug: 'shaytanat', title: 'Shaytanat', titleCyr: 'Шайтанат',
    author: 'Tohir Malik', authorCyr: 'Тоҳир Малик', authorRu: 'Тахир Малик',
    genre: 'Криминальный роман',
    description: 'Jinoyat olami, uning qonunlari va inson vijdoni haqida ko‘p qismli qissa.',
    about: [
      'Tohir Malikning bir necha kitobdan iborat asari. U o‘tgan asrning to‘qsoninchi yillarida katta shuhrat qozongan.',
      'Markaziy obrazlardan biri jinoyat olamida nufuzga ega Asadbekdir.'
    ],
    themes: [
      'Muallif jinoyat olamini maqtash uchun emas, uning insonni va oilani qanday yemirishini ko‘rsatish uchun tasvirlaydi.',
      'Pul, hokimiyat, qasos va tavba mavzulari bir-biri bilan chambarchas bog‘lanadi.'
    ],
    questions: ['Kuch va obro‘ Asadbekka nimalarni bermaydi?', 'Asar nomi qaysi ma’noni anglatadi?']
  }),
  book({
    slug: 'yulduzli-tunlar', title: 'Yulduzli tunlar', titleCyr: 'Юлдузли тунлар',
    author: 'Pirimqul Qodirov', authorCyr: 'Пиримқул Қодиров', authorRu: 'Пиримкул Кадыров',
    genre: 'Исторический роман',
    description: 'Zahiriddin Muhammad Boburning shoh va shoir sifatidagi murakkab hayoti.',
    about: [
      'Pirimqul Qodirovning Bobur hayotiga bag‘ishlangan tarixiy romani o‘tgan asrning yetmishinchi yillarida yaratilgan.',
      'Asar Movarounnahrdagi taxt kurashlaridan Hindistondagi yangi davlatgacha bo‘lgan yo‘lni qamrab oladi.'
    ],
    themes: [
      'Bobur siymosida sarkarda, hukmdor va nozik did sohibi bo‘lgan shoir birlashadi.',
      'Vatan sog‘inchi, hokimiyat mas’uliyati va ijodning tasalli berishi romanning muhim mavzulari. Badiiy asar tarixiy manbalarni to‘ldiradi, ammo ularning o‘rnini bosmaydi.'
    ],
    questions: ['Boburda shoh va shoir qachon bir-biriga zid keladi?', 'Vatandan uzoqlik uning dunyoqarashiga qanday ta’sir qiladi?']
  }),
  book({
    slug: 'alkimyogar', title: 'Alkimyogar', titleCyr: 'Алкимёгар',
    author: 'Paulo Koelo', authorCyr: 'Пауло Коэльо', authorRu: 'Пауло Коэльо Paulo Coelho Alchemist',
    genre: 'Философская притча', coverUrl: OL('9780062315007'),
    description: 'Cho‘pon yigit Santyagoning orzu va xazina izlab qilgan safari.',
    about: [
      'Braziliyalik yozuvchi Paulo Koelo bu asarini 1988-yilda nashr ettirgan. U ko‘plab tillarga tarjima qilingan.',
      'Andalusiyalik cho‘pon Santyago takrorlanayotgan tushi tufayli Misr ehromlari tomon yo‘lga chiqadi.'
    ],
    themes: [
      'Orzuga intilish, belgilarni sezish va qo‘rquvni yengish asarning asosiy mavzulari.',
      'Safar davomida uchragan odamlar yigitga turli saboq beradi. Hikoya masal shaklida bo‘lib, har bir o‘quvchi undan o‘z xulosasini chiqaradi.'
    ],
    questions: ['Siz uchun xazina nima?', 'Safarning o‘zi manzildan muhimroq bo‘lishi mumkinmi?']
  }),
  book({
    slug: '1984', title: '1984', titleCyr: '1984',
    author: 'Jorj Oruell', authorCyr: 'Жорж Оруэлл', authorRu: 'Джордж Оруэлл George Orwell',
    genre: 'Антиутопия', coverUrl: OL('9780451524935'),
    description: 'Har qadam kuzatiladigan jamiyatda erkin fikr uchun urinish.',
    about: [
      'Ingliz yozuvchisi Jorj Oruellning antiutopik romani 1949-yilda chop etilgan.',
      'Qahramon Uinston Smit haqiqatni qayta yozish bilan shug‘ullanadigan vazirlikda ishlaydi va tizimga shubha qila boshlaydi.'
    ],
    themes: [
      'Ommaviy kuzatuv, tashviqot va tarixni soxtalashtirish asarning markazida turadi.',
      'Yangi til g‘oyasi so‘zlar kamaysa, fikrlash doirasi ham torayishini ko‘rsatadi. Katta og‘a obrazi nazoratning ramziga aylangan.'
    ],
    questions: ['Til fikrga qanchalik ta’sir qiladi?', 'Bugungi texnologiyalar asar ogohlantirishlarini qanday yangilaydi?']
  }),
  book({
    slug: 'kichkina-shahzoda', title: 'Kichkina shahzoda', titleCyr: 'Кичкина шаҳзода',
    author: 'Antuan de Sent-Ekzyuperi', authorCyr: 'Антуан де Сент-Экзюпери', authorRu: 'Антуан де Сент-Экзюпери Little Prince Petit Prince',
    genre: 'Сказка', coverUrl: OL('9780156012195'),
    description: 'Cho‘lda uchrashgan uchuvchi va boshqa sayyoradan kelgan bola haqida ertak.',
    about: [
      'Fransuz yozuvchisi va uchuvchisi Sent-Ekzyuperining bu ertagi 1943-yilda nashr etilgan.',
      'Cho‘lga qo‘nishga majbur bo‘lgan uchuvchi kichik sayyoradan kelgan bolakay bilan tanishadi.'
    ],
    themes: [
      'Atirgul va tulki bilan bog‘liq voqealar do‘stlik, mehr va mas’uliyat haqida so‘zlaydi.',
      'Muallif kattalarning raqamlarga o‘ralashib, eng muhim narsalarni ko‘rmay qolishini muloyim kinoya bilan ko‘rsatadi.'
    ],
    questions: ['Kimnidir o‘zingizga o‘rgatish qanday mas’uliyat yuklaydi?', 'Bolalikdagi qaysi qarashingizni yo‘qotgingiz kelmaydi?']
  }),
  book({
    slug: 'jinoyat-va-jazo', title: 'Jinoyat va jazo', titleCyr: 'Жиноят ва жазо',
    author: 'Fyodor Dostoyevskiy', authorCyr: 'Фёдор Достоевский', authorRu: 'Фёдор Достоевский Dostoevsky',
    genre: 'Психологический роман', coverUrl: OL('9780143058144'),
    description: 'Raskolnikov qilgan jinoyati va vijdon azobi bilan yuzma-yuz keladi.',
    about: [
      'Rus yozuvchisi Fyodor Dostoyevskiyning romani 1866-yilda e’lon qilingan.',
      'Qashshoqlikda yashayotgan sobiq talaba Raskolnikov xavfli nazariyaga berilib, og‘ir jinoyatga qo‘l uradi.'
    ],
    themes: [
      'Asarda jazodan ham oldin boshlanadigan ichki azob tahlil qilinadi.',
      'Sonya obrazi rahm-shafqat va umidni, tergovchi Porfiriy bilan suhbatlar esa aqliy kurashni ifodalaydi.'
    ],
    questions: ['Maqsad vositani oqlay oladimi?', 'Raskolnikovni o‘zgarishga nima undaydi?']
  })
];

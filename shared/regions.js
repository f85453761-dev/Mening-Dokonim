// O'zbekiston viloyatlari va ularning tuman/shaharlari.
// Sayt (tanlash ro'yxatlari) va server (buyurtmani tekshirish) bir xil ro'yxatni ishlatadi.
export const REGIONS = {
  'Toshkent shahri': [
    'Bektemir tumani', 'Chilonzor tumani', 'Mirobod tumani', "Mirzo Ulug'bek tumani", 'Olmazor tumani',
    'Sergeli tumani', 'Shayxontohur tumani', 'Uchtepa tumani', 'Yakkasaroy tumani', 'Yangihayot tumani',
    'Yashnobod tumani', 'Yunusobod tumani',
  ],
  'Toshkent viloyati': [
    'Angren shahri', 'Bekobod shahri', 'Chirchiq shahri', 'Nurafshon shahri', 'Ohangaron shahri', 'Olmaliq shahri',
    "Yangiyo'l shahri", 'Bekobod tumani', "Bo'ka tumani", "Bo'stonliq tumani", 'Chinoz tumani', 'Ohangaron tumani',
    "Oqqo'rg'on tumani", "O'rtachirchiq tumani", 'Parkent tumani', 'Piskent tumani', 'Qibray tumani',
    'Quyichirchiq tumani', 'Toshkent tumani', "Yangiyo'l tumani", 'Yuqorichirchiq tumani', 'Zangiota tumani',
  ],
  Andijon: [
    'Andijon shahri', 'Xonobod shahri', 'Andijon tumani', 'Asaka tumani', 'Baliqchi tumani', "Bo'ston tumani",
    'Buloqboshi tumani', 'Izboskan tumani', 'Jalaquduq tumani', 'Marhamat tumani', "Oltinko'l tumani",
    'Paxtaobod tumani', "Qo'rg'ontepa tumani", 'Shahrixon tumani', "Ulug'nor tumani", "Xo'jaobod tumani",
  ],
  Buxoro: [
    'Buxoro shahri', 'Kogon shahri', 'Buxoro tumani', "G'ijduvon tumani", 'Jondor tumani', 'Kogon tumani',
    'Olot tumani', 'Peshku tumani', "Qorako'l tumani", 'Qorovulbozor tumani', 'Romitan tumani', 'Shofirkon tumani',
    'Vobkent tumani',
  ],
  "Farg'ona": [
    "Farg'ona shahri", "Marg'ilon shahri", "Qo'qon shahri", 'Quvasoy shahri', 'Beshariq tumani', "Bog'dod tumani",
    'Buvayda tumani', "Dang'ara tumani", "Farg'ona tumani", 'Furqat tumani', 'Oltiariq tumani', "Qo'shtepa tumani",
    'Quva tumani', 'Rishton tumani', "So'x tumani", 'Toshloq tumani', "Uchko'prik tumani", "O'zbekiston tumani",
    'Yozyovon tumani',
  ],
  Jizzax: [
    'Jizzax shahri', 'Arnasoy tumani', 'Baxmal tumani', "Do'stlik tumani", 'Forish tumani', "G'allaorol tumani",
    "Mirzacho'l tumani", 'Paxtakor tumani', 'Sharof Rashidov tumani', 'Yangiobod tumani', 'Zafarobod tumani',
    'Zarbdor tumani', 'Zomin tumani',
  ],
  Xorazm: [
    'Urganch shahri', 'Xiva shahri', "Bog'ot tumani", 'Gurlan tumani', 'Hazorasp tumani', 'Xiva tumani',
    'Xonqa tumani', "Qo'shko'pir tumani", 'Shovot tumani', "Tuproqqal'a tumani", 'Urganch tumani',
    'Yangiariq tumani', 'Yangibozor tumani',
  ],
  Namangan: [
    'Namangan shahri', 'Chortoq tumani', 'Chust tumani', 'Davlatobod tumani', 'Kosonsoy tumani', 'Mingbuloq tumani',
    'Namangan tumani', 'Norin tumani', 'Pop tumani', "To'raqo'rg'on tumani", "Uchqo'rg'on tumani", 'Uychi tumani',
    "Yangiqo'rg'on tumani",
  ],
  Navoiy: [
    'Navoiy shahri', 'Zarafshon shahri', "G'ozg'on shahri", 'Karmana tumani', 'Konimex tumani', 'Navbahor tumani',
    'Nurota tumani', 'Qiziltepa tumani', 'Tomdi tumani', 'Uchquduq tumani', 'Xatirchi tumani',
  ],
  Qashqadaryo: [
    'Qarshi shahri', 'Shahrisabz shahri', 'Chiroqchi tumani', 'Dehqonobod tumani', "G'uzor tumani", 'Kasbi tumani',
    'Kitob tumani', 'Koson tumani', "Ko'kdala tumani", 'Mirishkor tumani', 'Muborak tumani', 'Nishon tumani',
    'Qamashi tumani', 'Qarshi tumani', 'Shahrisabz tumani', "Yakkabog' tumani",
  ],
  "Qoraqalpog'iston": [
    'Nukus shahri', 'Taxiatosh shahri', 'Amudaryo tumani', 'Beruniy tumani', "Bo'zatov tumani", 'Chimboy tumani',
    "Ellikqal'a tumani", 'Kegeyli tumani', "Mo'ynoq tumani", 'Nukus tumani', "Qanliko'l tumani", "Qo'ng'irot tumani",
    "Qorao'zak tumani", 'Shumanay tumani', "Taxtako'pir tumani", "To'rtko'l tumani", "Xo'jayli tumani",
  ],
  Samarqand: [
    'Samarqand shahri', "Kattaqo'rg'on shahri", "Bulung'ur tumani", 'Ishtixon tumani', 'Jomboy tumani',
    "Kattaqo'rg'on tumani", 'Narpay tumani', 'Nurobod tumani', 'Oqdaryo tumani', 'Pastdarg\'om tumani',
    'Paxtachi tumani', 'Payariq tumani', "Qo'shrabot tumani", 'Samarqand tumani', 'Toyloq tumani', 'Urgut tumani',
  ],
  Sirdaryo: [
    'Guliston shahri', 'Shirin shahri', 'Yangiyer shahri', 'Boyovut tumani', 'Guliston tumani', 'Mirzaobod tumani',
    'Oqoltin tumani', 'Sardoba tumani', 'Sayxunobod tumani', 'Sirdaryo tumani', 'Xovos tumani',
  ],
  Surxondaryo: [
    'Termiz shahri', 'Angor tumani', 'Bandixon tumani', 'Boysun tumani', 'Denov tumani', "Jarqo'rg'on tumani",
    'Muzrabot tumani', 'Oltinsoy tumani', 'Qiziriq tumani', "Qumqo'rg'on tumani", 'Sariosiyo tumani',
    'Sherobod tumani', "Sho'rchi tumani", 'Termiz tumani', 'Uzun tumani',
  ],
}

export const REGION_NAMES = Object.keys(REGIONS)

// Ko'cha va uy raqamidan bitta manzil satri: "Navoiy ko'chasi, 12-uy, 5-xonadon"
export function composeAddress({ street = '', house = '', apartment = '' }) {
  return [street.trim(), house.trim() && `${house.trim()}-uy`, apartment.trim() && `${apartment.trim()}-xonadon`]
    .filter(Boolean)
    .join(', ')
}

// Manzil qismlarini tekshirish. Natija: { maydon: xato kodi }
export function validateAddressParts({ region, city, street = '', house = '', apartment = '' }) {
  const e = {}
  if (!REGIONS[region]) e.region = 'required'
  if (!REGIONS[region]?.includes(city)) e.city = 'required'
  // Ko'cha nomida kamida 3 ta harf bo'lishi kerak ("aaa", "123" kabi tasodifiy matn o'tmaydi)
  const letters = (street.match(/\p{L}/gu) || []).length
  if (letters < 3 || street.trim().length > 120) e.street = 'street'
  // Uy raqami: 12, 12a, 12/3, 12-1
  if (!/^\d{1,4}[\p{L}]?([/-]\d{1,4})?$/u.test(house.trim())) e.house = 'house'
  if (apartment.trim() && !/^\d{1,4}[\p{L}]?$/u.test(apartment.trim())) e.apartment = 'apartment'
  return e
}

// Nomlarni solishtirish uchun soddalashtirish: kichik harf, tutuq belgilarsiz, "tumani/shahri/viloyati"siz
export function normalizePlace(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[ʻʼ'‘’`´]/g, '')
    .replace(/\b(tumani|tuman|shahri|shahar|viloyati|viloyat|respublikasi|region|district|city|rayon|oblast|область|район|город)\b/g, '')
    .replace(/[^\p{L}\d]+/gu, ' ')
    .trim()
}

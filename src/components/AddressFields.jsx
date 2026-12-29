import { useState } from 'react'
import { Field } from './Common'
import { useSettings } from '../context/SettingsContext'
import { REGIONS, REGION_NAMES, composeAddress, validateAddressParts, normalizePlace } from '../../shared/regions'

// Manzil bloki: viloyat → tuman/shahar (ro'yxatdan), ko'cha, uy, xonadon + "Joylashuvimni aniqlash".
// Ro'yxatdan o'tish, buyurtma va profil sahifalari shu bitta komponentni ishlatadi.
// value: { region, city, street, house, apartment }, onChange(yangiQiymat)

// Inglizcha/ruscha nomlar → bizning viloyat nomlari (joylashuv xizmati turli tilda qaytarishi mumkin)
const REGION_ALIASES = {
  andijan: 'Andijon', andijon: 'Andijon', bukhara: 'Buxoro', buxoro: 'Buxoro', fergana: "Farg'ona", fargona: "Farg'ona",
  jizzakh: 'Jizzax', jizzax: 'Jizzax', khorezm: 'Xorazm', xorazm: 'Xorazm', namangan: 'Namangan', navoi: 'Navoiy',
  navoiy: 'Navoiy', kashkadarya: 'Qashqadaryo', qashqadaryo: 'Qashqadaryo', karakalpakstan: "Qoraqalpog'iston",
  qoraqalpogiston: "Qoraqalpog'iston", samarkand: 'Samarqand', samarqand: 'Samarqand', syrdarya: 'Sirdaryo',
  sirdaryo: 'Sirdaryo', surkhandarya: 'Surxondaryo', surxondaryo: 'Surxondaryo',
}

// Joylashuv xizmati ko'chani turli nomdagi maydonlarda qaytaradi — aniqrog'idan umumiyroqqa qarab olamiz
const STREET_KEYS = ['road', 'pedestrian', 'footway', 'square', 'residential', 'neighbourhood', 'quarter', 'locality', 'hamlet', 'village', 'suburb']

// Xalqaro viloyat kodlari (ISO 3166-2:UZ) — joylashuv xizmati ularni nomdan ko'ra ishonchliroq beradi
const ISO_REGIONS = {
  'UZ-TK': 'Toshkent shahri', 'UZ-TO': 'Toshkent viloyati', 'UZ-AN': 'Andijon', 'UZ-BU': 'Buxoro', 'UZ-FA': "Farg'ona",
  'UZ-JI': 'Jizzax', 'UZ-XO': 'Xorazm', 'UZ-NG': 'Namangan', 'UZ-NW': 'Navoiy', 'UZ-QA': 'Qashqadaryo',
  'UZ-QR': "Qoraqalpog'iston", 'UZ-SA': 'Samarqand', 'UZ-SI': 'Sirdaryo', 'UZ-SU': 'Surxondaryo',
}

function matchRegionName(state) {
  const raw = String(state || '').toLowerCase()
  const n = normalizePlace(state)
  if (!n) return ''
  if (n.startsWith('toshkent') || n.startsWith('tashkent')) {
    return /viloyat|region|oblast|област/.test(raw) ? 'Toshkent viloyati' : 'Toshkent shahri'
  }
  const key = Object.keys(REGION_ALIASES).find((k) => n.replace(/\s/g, '').startsWith(k))
  return key ? REGION_ALIASES[key] : ''
}

// Joylashuv xizmati javobidan viloyatni topamiz: 1) xalqaro kod, 2) viloyat nomi, 3) tuman nomi bo'yicha qidiruv
function matchRegion(a) {
  if (ISO_REGIONS[a['ISO3166-2-lvl4']]) return ISO_REGIONS[a['ISO3166-2-lvl4']]
  const byName = matchRegionName(a.state)
  if (byName) return byName
  for (const region of REGION_NAMES) if (matchDistrict(region, a)) return region
  return matchRegionName(a.city)
}

// Joylashuv xizmati bergan nomlardan bizning ro'yxatdagi tuman/shaharni topamiz
function matchDistrict(region, a) {
  const list = REGIONS[region] || []
  const tries = [
    [a.city_district, 'tumani'], [a.district, 'tumani'], [a.county, 'tumani'], [a.city, 'shahri'], [a.town, 'shahri'],
    [a.suburb, 'tumani'],
  ]
  for (const [name, prefer] of tries) {
    const n = normalizePlace(name)
    if (!n) continue
    const hits = list.filter((d) => {
      const dn = normalizePlace(d)
      return dn === n || dn.startsWith(n) || n.startsWith(dn)
    })
    if (hits.length) return hits.find((d) => d.endsWith(prefer)) || hits[0]
  }
  return ''
}

// Xato kodlarini matnga aylantiramiz. Natija: { region, city, street, house, apartment } xatolari
export function validateAddress(value, t) {
  const codes = validateAddressParts(value)
  const text = { required: t('err.required'), street: t('addr.errStreet'), house: t('addr.errHouse'), apartment: t('addr.errApartment') }
  return Object.fromEntries(Object.entries(codes).map(([k, c]) => [k, text[c]]))
}

// Eski formatdagi manzilni ("Navoiy ko'chasi 12") yangi maydonlarga bo'lamiz
export function addressFromUser(u = {}) {
  const region = REGIONS[u.region] ? u.region : ''
  const city = REGIONS[region]?.includes(u.city) ? u.city : ''
  if (u.street !== undefined) return { region, city, street: u.street, house: u.house || '', apartment: u.apartment || '' }
  return { region, city, street: u.address || '', house: '', apartment: '' }
}

// Saqlash/yuborish uchun: alohida maydonlar + bitta "address" satri
export const addressToSave = (v) => ({ ...v, address: composeAddress(v) })

function AddressFields({ value, onChange, errors = {} }) {
  const { t, notify } = useSettings()
  const [locating, setLocating] = useState(false)
  const set = (k) => (e) => {
    const next = { ...value, [k]: e.target.value }
    if (k === 'region') next.city = '' // viloyat almashsa, tuman qaytadan tanlanadi
    onChange(next)
  }

  const locate = () => {
    if (!navigator.geolocation) return notify(t('addr.noGeo'), 'error')
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=uz&lat=${coords.latitude.toFixed(6)}&lon=${coords.longitude.toFixed(6)}`
          const data = await (await fetch(url)).json()
          const a = data.address || {}
          if (a.country_code && a.country_code !== 'uz') {
            notify(t('addr.notUz'), 'error')
            return
          }
          const region = matchRegion(a)
          if (!region) {
            notify(t('addr.partial'), 'error')
            return
          }
          const city = matchDistrict(region, a)
          // Topilgan qiymatlar eski yozilganlarning o'rniga qo'yiladi; topilmagani bo'sh qoladi — foydalanuvchi to'ldiradi
          onChange({
            ...value,
            region,
            city,
            street: STREET_KEYS.map((k) => a[k]).find(Boolean) || '',
            house: (a.house_number || '').split(/[;,]/)[0].trim(),
          })
          notify(city && a.house_number ? t('addr.found') : t('addr.partial'), city && a.house_number ? 'success' : 'error')
        } catch {
          notify(t('addr.failed'), 'error')
        } finally {
          setLocating(false)
        }
      },
      () => {
        setLocating(false)
        notify(t('addr.denied'), 'error')
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    )
  }

  return (
    <>
      <div className="span-2 locate-row">
        <button type="button" className="btn outline" onClick={locate} disabled={locating}>
          📍 {locating ? t('addr.locating') : t('addr.locate')}
        </button>
        <span className="muted small">{t('addr.locateHint')}</span>
      </div>
      <Field label={t('form.region')} error={errors.region}>
        <select value={value.region} onChange={set('region')} autoComplete="address-level1">
          <option value="">{t('form.choose')}</option>
          {REGION_NAMES.map((r) => <option key={r}>{r}</option>)}
        </select>
      </Field>
      <Field label={t('addr.district')} error={errors.city}>
        <select value={value.city} onChange={set('city')} disabled={!value.region} autoComplete="address-level2">
          <option value="">{value.region ? t('form.choose') : t('addr.chooseRegionFirst')}</option>
          {(REGIONS[value.region] || []).map((d) => <option key={d}>{d}</option>)}
        </select>
      </Field>
      <div className="span-2">
        <Field label={t('addr.street')} error={errors.street}>
          <input value={value.street} onChange={set('street')} placeholder={t('addr.streetPh')} autoComplete="address-line1" maxLength={120} />
        </Field>
      </div>
      <Field label={t('addr.house')} error={errors.house}>
        <input value={value.house} onChange={set('house')} placeholder="12" inputMode="text" maxLength={10} />
      </Field>
      <Field label={t('addr.apartment')} error={errors.apartment}>
        <input value={value.apartment} onChange={set('apartment')} placeholder={t('addr.optional')} inputMode="numeric" maxLength={5} />
      </Field>
    </>
  )
}

export default AddressFields

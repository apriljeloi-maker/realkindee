import stature from './stature.json'

export const categories = ['Vegetables & Fruits', 'Protein', 'Carbohydrates', 'Dairy', 'Healthy Fats'] as const
export type Food = { id: string; name: string; brand: string; category: typeof categories[number]; kcal: string; serving: string; expiry: string }
export const emptyFood: Food = { id: '', name: '', brand: '', category: categories[0], kcal: '', serving: '', expiry: '' }
export const emptyProfile = { name: '', birth: '', sex: '', height: '', weight: '', activity: '', goal: '', likes: '', dislikes: '', allergies: [] as string[], otherAllergies: '' }
export type Profile = typeof emptyProfile
export const foodGroups = ['ข้าวและแป้ง', 'ผัก', 'ผลไม้', 'โปรตีน', 'ไขมัน']
export const allergens = [
  ['milk', 'นม', 'dairy', 'lactose', 'cheese', 'yogurt', 'whey', 'casein', 'butter', 'ชีส', 'โยเกิร์ต', 'เนย'],
  ['egg', 'ไข่'], ['wheat', 'ข้าวสาลี', 'gluten', 'กลูเตน', 'oats', 'ข้าวโอ๊ต'],
  ['soy', 'ถั่วเหลือง', 'เต้าหู้', 'tofu'], ['peanut', 'ถั่วลิสง'], ['tree nut', 'ถั่วเปลือกแข็ง', 'almond', 'cashew', 'อัลมอนด์', 'เม็ดมะม่วงหิมพานต์'],
  ['fish', 'ปลา'], ['shellfish', 'กุ้งและหอย', 'shrimp', 'crab', 'lobster', 'กุ้ง', 'หอย', 'ปู'], ['sesame', 'งา'],
]
export const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const parseDay = (key: string) => new Date(`${key}T12:00:00`)
export function shift(d: Date, days: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, 12)
}
const dayNumber = (key: string) => Date.parse(`${key}T00:00:00Z`) / 86400000
export const daysLeft = (expiry: string, base: string) => expiry ? dayNumber(expiry) - dayNumber(base) : Infinity
export const dateLabel = (key: string) => key ? parseDay(key).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }) : 'ยังไม่ระบุ'
export function status(days: number) {
  if (!Number.isFinite(days)) return { text: 'ยังไม่ระบุวัน', skin: 'bg-stone-200 text-stone-800', group: 'unknown' }
  if (days < 0) return { text: `หมดอายุ ${-days} วัน`, skin: 'bg-stone-700 text-white', group: 'expired' }
  if (days <= 2) return { text: days ? `เหลือ ${days} วัน` : 'หมดอายุวันนี้', skin: 'bg-[#ffd2c5] text-[#7e251c]', group: 'soon' }
  if (days <= 5) return { text: `เหลือ ${days} วัน`, skin: 'bg-[#ffe497] text-[#57400d]', group: 'check' }
  return { text: `เหลือ ${days} วัน`, skin: 'bg-[#dceecf] text-[#225333]', group: 'good' }
}
export const produce = [
  ['banana', 'กล้วยหอม', 0, '89', '100 กรัม', 1, ''],
  ['oats', 'ข้าวโอ๊ต', 2, '150', '40 กรัม', 22, ''],
  ['chicken', 'อกไก่', 1, '165', '100 กรัม', 2, ''],
  ['broccoli', 'บรอกโคลี', 0, '34', '100 กรัม', 3, ''],
  ['carrots', 'แครอต', 0, '41', '100 กรัม', 8, ''],
  ['rice', 'ข้าวกล้อง', 2, '110', '100 กรัม', 12, ''],
  ['milk', 'นมสด', 3, '122', '200 มล.', 5, ''],
  ['oil', 'น้ำมันมะกอก', 4, '40', '1 ช้อนชา', 40, ''],
  ['berries', 'เบอร์รีรวม', 0, '50', '100 กรัม', 7, ''],
  ['eggs', 'ไข่ไก่', 1, '72', '1 ฟอง', -1, ''],
] as const
export function samples(): Food[] {
  return produce.map(([id, name, category, kcal, serving, day, brand]) => ({ id, name, category: categories[category], kcal, serving, expiry: dateKey(shift(new Date(), day)), brand }))
}
const terms = {
  banana: ['กล้วย', 'banana'], oats: ['ข้าวโอ๊ต', 'oat'], chicken: ['ไก่', 'chicken'],
  broccoli: ['บรอกโคลี', 'บร็อกโคลี', 'broccoli'], carrots: ['แครอท', 'แครอต', 'carrot'],
  rice: ['ข้าวกล้อง', 'ข้าวสวย', 'rice'], oil: ['น้ำมันมะกอก', 'olive oil'], berries: ['เบอร์รี', 'berry', 'berries'],
}
export const meals = ['Breakfast', 'Lunch', 'Dinner'] as const
export type Recipe = { id: string; meal: typeof meals[number]; title: string; en: string; keys: (keyof typeof terms)[]; ingredients: string[]; steps: string[]; kcal: number; min: number; tags: string[]; image?: string }
export const recipes: Recipe[] = [
  { id: 'oats', meal: 'Breakfast', title: 'โอ๊ตมีลกล้วยหอม', en: 'Banana oat bowl', keys: ['banana', 'oats', 'berries'], ingredients: ['ข้าวโอ๊ต 40 กรัม', 'กล้วยหอม 1 ลูก', 'เบอร์รีรวม ½ ถ้วย', 'น้ำเปล่า 200 มล.'], steps: ['ต้มข้าวโอ๊ตกับน้ำไฟอ่อน 5–7 นาที คนจนเนียน', 'หั่นกล้วยเป็นแว่น ล้างเบอร์รี แล้วจัดลงบนโอ๊ตมีล'], kcal: 290, min: 10, tags: ['wheat', 'oats', 'banana', 'berries'], image: 'meal-oats.webp' },
  { id: 'banana', meal: 'Breakfast', title: 'กล้วยหอมกับเบอร์รี', en: 'Banana & berry bowl', keys: ['banana', 'berries'], ingredients: ['กล้วยหอม 1 ลูก', 'เบอร์รีรวม ½ ถ้วย'], steps: ['ล้างเบอร์รี ปอกและหั่นกล้วย', 'จัดใส่ชามพร้อมรับประทาน'], kcal: 150, min: 5, tags: ['banana', 'berries'] },
  { id: 'chicken', meal: 'Lunch', title: 'ข้าวไก่ย่างกับผัก', en: 'Grilled chicken & greens', keys: ['chicken', 'broccoli', 'rice', 'carrots', 'oil'], ingredients: ['อกไก่ 120 กรัม', 'ข้าวกล้องสุก 1 ถ้วย', 'บรอกโคลีและแครอต 1 ถ้วย', 'น้ำมันมะกอก 1 ช้อนชา', 'เกลือเล็กน้อย'], steps: ['ย่างไก่กับน้ำมันจนถึงอุณหภูมิด้านใน 74 °C แล้วพักและหั่น', 'ลวกผักจนสุกตามชอบ จัดใส่ชามพร้อมข้าวและไก่'], kcal: 430, min: 25, tags: ['chicken', 'broccoli', 'rice', 'carrot', 'olive oil', 'salt'], image: 'meal-chicken.webp' },
  { id: 'veg', meal: 'Lunch', title: 'ข้าวกล้องผักลวก', en: 'Brown rice & greens', keys: ['broccoli', 'rice', 'carrots'], ingredients: ['ข้าวกล้องสุก 1 ถ้วย', 'บรอกโคลี ½ ถ้วย', 'แครอต ½ ถ้วย'], steps: ['ล้างและหั่นผัก', 'ลวกผักแล้วเสิร์ฟกับข้าวกล้องอุ่น ๆ'], kcal: 270, min: 15, tags: ['broccoli', 'rice', 'carrot'] },
  { id: 'rice', meal: 'Dinner', title: 'ข้าวผัดผักสามสี', en: 'Garden vegetable fried rice', keys: ['rice', 'broccoli', 'carrots', 'oil'], ingredients: ['ข้าวกล้องสุก 1 ถ้วย', 'บรอกโคลี ½ ถ้วย', 'แครอต ½ ถ้วย', 'น้ำมันมะกอก 1 ช้อนชา', 'เกลือเล็กน้อย'], steps: ['หั่นผักแล้วผัดในน้ำมันจนผักนุ่ม', 'ใส่ข้าวกล้อง ผัดจนร้อนทั่ว แล้วปรุงด้วยเกลือ'], kcal: 310, min: 20, tags: ['rice', 'broccoli', 'carrot', 'olive oil', 'salt'], image: 'meal-rice.webp' },
  { id: 'soup', meal: 'Dinner', title: 'ซุปแครอตบรอกโคลี', en: 'Carrot & broccoli soup', keys: ['carrots', 'broccoli'], ingredients: ['แครอต 1 ถ้วย', 'บรอกโคลี 1 ถ้วย', 'น้ำเปล่า 2 ถ้วย', 'เกลือเล็กน้อย'], steps: ['ล้างและหั่นผัก', 'ต้มแครอตและบรอกโคลีในน้ำจนสุกนุ่ม ปรุงรสก่อนเสิร์ฟ'], kcal: 100, min: 20, tags: ['carrot', 'broccoli', 'salt'] },
]
const normalize = (value: string) => value.trim().toLocaleLowerCase()
const tokens = (value: string) => value.split(/[,;、\n]+/).map(normalize).filter(Boolean)
export function recommend(food: Food[], profile: Profile, base: string) {
  const other = tokens(profile.otherAllergies)
  const blocked = new Set(profile.allergies)
  const unknown = other.filter(token => {
    const group = allergens.find(aliases => aliases.includes(token))
    if (group) { blocked.add(group[0]); return false }
    return !Object.values(terms).some(aliases => aliases.includes(token)) && !['salt', 'เกลือ'].includes(token)
  })
  const matches = (text: string, query: string) => normalize(text).includes(query)
  return meals.map(meal => {
    if (unknown.length) return { meal, pick: undefined }
    const candidates = recipes.filter(r => r.meal === meal
      && !r.tags.some(tag => blocked.has(tag))
      && !other.some(token => r.ingredients.some(i => matches(i, token)) || r.tags.some(tag => matches(tag, token)) || r.keys.some(key => terms[key].includes(token)))
      && !tokens(profile.dislikes).some(token => [r.title, r.en, ...r.ingredients].some(item => matches(item, token))))
      .flatMap(recipe => {
        const available = recipe.keys.map(key => food.filter(item => item.expiry && daysLeft(item.expiry, base) >= 0
          && terms[key].some(term => matches(item.name, term))
          && !allergens.some(aliases => blocked.has(aliases[0]) && aliases.some(alias => matches(item.name, alias)))
          && !other.some(token => matches(item.name, token))).sort((a, b) => a.expiry.localeCompare(b.expiry))[0])
        if (available.some(item => !item)) return []
        const earliest = available.slice().sort((a, b) => a.expiry.localeCompare(b.expiry))[0]
        const liked = tokens(profile.likes).some(token => [recipe.title, recipe.en, ...recipe.ingredients].some(item => matches(item, token)))
        return [{ recipe, earliest, days: daysLeft(earliest.expiry, base), liked }]
      }).sort((a, b) => a.days - b.days || Number(b.liked) - Number(a.liked))
    return { meal, pick: candidates[0] }
  })
}

export function growth(profile: Profile, today: string) {
  if (!profile.birth || profile.birth > today) return null
  const birth = parseDay(profile.birth), date = parseDay(today)
  const whole = (date.getFullYear() - birth.getFullYear()) * 12 + date.getMonth() - birth.getMonth()
  const months = whole + (date.getDate() - birth.getDate()) / 31
  const age = Math.floor(months / 12), teen = months >= 120 && months < 240
  const rows = profile.sex === 'female' ? stature['2'] : profile.sex === 'male' ? stature['1'] : []
  let band = ''
  if (teen && rows.length && Number(profile.height) > 0) {
    const index = rows.findIndex(row => row[0] >= months)
    if (index > 0) {
      const lo = rows[index - 1], hi = rows[index]
      const points = hi.slice(1).map((p, i) => lo[i + 1] + (p - lo[i + 1]) * (months - lo[0]) / (hi[0] - lo[0]))
      const height = Number(profile.height)
      band = ['ต่ำกว่า P5', 'P5–P25', 'P25–P50', 'P50–P75', 'P75–P95', 'สูงกว่า P95'][points.findIndex(p => height <= p) < 0 ? 5 : points.findIndex(p => height <= p)]
    }
  }
  return { age, teen, band }
}

export function parseLabel(text: string): Partial<Food> {
  const clean = text.replace(/[๐-๙]/g, digit => String('๐๑๒๓๔๕๖๗๘๙'.indexOf(digit)))
  const name = clean.match(/(?:product(?: name)?|ชื่อ(?:อาหาร|สินค้า))\s*[:：]\s*([^\n]+)/i)?.[1]?.trim()
  const brand = clean.match(/(?:brand|ยี่ห้อ|ตรา)\s*[:：]\s*([^\n]+)/i)?.[1]?.trim()
  const kcal = (clean.match(/(\d+(?:\.\d+)?)\s*(?:kcal|กิโลแคลอรี)/i) || clean.match(/(?:calories|พลังงาน)\s*[:：]?\s*(\d+(?:\.\d+)?)/i))?.[1]
  const serving = clean.match(/(?:serving size|หนึ่งหน่วยบริโภค|ขนาดหน่วยบริโภค)\s*[:：]?\s*([^\n]+)/i)?.[1]?.trim()
  const date = clean.match(/(?:\bexp(?:iry|ires)?\b|หมดอายุ|use by)\s*[:：.]?\s*(\d{1,4})[./-](\d{1,2})[./-](\d{2,4})/i)
  let expiry: string | undefined
  if (date) {
    const iso = date[1].length === 4
    let year = Number(iso ? date[1] : date[3]), month = Number(date[2]), day = Number(iso ? date[3] : date[1])
    if (year > 2400) year -= 543
    else if (year < 100) year += 2000
    const candidate = new Date(year, month - 1, day, 12)
    if (candidate.getDate() === day && candidate.getMonth() === month - 1) expiry = dateKey(candidate)
  }
  const label = normalize((clean.match(/(?:type|category|ประเภท)\s*[:：]\s*([^\n]+)/i)?.[1] ?? '') + ' ' + (name ?? ''))
  const category = [/vegetable|fruit|ผัก|ผลไม้/, /protein|chicken|fish|ไก่|ปลา|โปรตีน/, /carbohydrate|rice|oat|ข้าว|แป้ง/, /dairy|milk|yogurt|นม|โยเกิร์ต/, /fat|oil|ไขมัน|น้ำมัน/].findIndex(pattern => pattern.test(label))
  return { ...(name && { name }), ...(brand && { brand }), ...(kcal && { kcal }), ...(serving && { serving }), ...(expiry && { expiry }), ...(category >= 0 && { category: categories[category] }) }
}

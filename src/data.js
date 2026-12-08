// Everything here comes from @rscollection_mumbai's own Instagram posts.
export const brand = {
  name: 'RS Collection',
  handle: 'rscollection_mumbai',
  instagram: 'https://www.instagram.com/rscollection_mumbai/',
  founder: 'Rohit Senekar',
  founderHandle: 'rohit_senekar',
  tagline: 'We give value for your money',
  styles: ['Streetwear', 'Old Money', 'Daily Casuals'],
  hours: 'Open every day · 11am – 11pm',
  phone: '8850186408',
  whatsapp: 'https://wa.me/918850186408',
  map: 'https://maps.google.com/?cid=5328341558116404973',
  followers: '17K+',
  posts: '1,575',
  years: '7',
}

const ig = (code) => `https://www.instagram.com/rscollection_mumbai/reel/${code}/`
const img = (code) => `${import.meta.env.BASE_URL}img/${code}.jpg`

export const categories = ['All', 'Tops', 'Shirts', 'Bottoms', 'Winter', 'Festive']

export const products = [
  { code: 'Dgmcf2vtRRZ', name: 'Zip Through Hoodies', cat: 'Winter', sizes: 'S · M · L · XL', tag: 'New drop' },
  { code: 'Df66UvVN3Wz', name: 'Winter Shacket', cat: 'Winter', sizes: 'S to 6XL', price: '₹800', tag: 'Bestseller' },
  { code: 'DgIBRGPzI5f', name: 'Oversized Solid Tees', cat: 'Tops', sizes: 'S · M · L · XL' },
  { code: 'DeJbf1_tYIu', name: 'Heavy GSM Baggy Sweatpants', cat: 'Bottoms', sizes: '26 to 44', price: '₹650', offer: '2 for ₹1200' },
  { code: 'DfCIQlnRJeP', name: 'Imported Boxy Fit Shirts', cat: 'Shirts', sizes: 'M · L · XL' },
  { code: 'DfRW5rgRjBq', name: 'Whisker Wash Denims', cat: 'Bottoms', sizes: '28 to 36' },
  { code: 'DejZDtjt0sv', name: '240 GSM Oversized Tees', cat: 'Tops', sizes: 'S · M · L · XL' },
  { code: 'DdJW3fatSlJ', name: 'Cotton Linen Shirts', cat: 'Shirts', sizes: 'S to 4XL' },
  { code: 'Dfbi52Qt00E', name: 'Short Kurtas', cat: 'Festive', sizes: 'M · L · XL', tag: 'Festive' },
  { code: 'DeeK-2ON2mn', name: 'Rugby Polo Shirts', cat: 'Tops', sizes: 'S · M · L · XL' },
  { code: 'De9Kh4HNEmp', name: 'Waffle Tees', cat: 'Tops', sizes: 'S · M · L · XL' },
  { code: 'DdjCMLmzdVw', name: 'NFL Style Jerseys', cat: 'Tops', sizes: 'S to XXL' },
  { code: 'DdqgHNwttPw', name: 'Full Sleeve Ringer Tees', cat: 'Tops', sizes: 'S to XXL', tag: 'Unisex' },
  { code: 'Dc23ABrTCFq', name: 'Straight Fit Washed Denims', cat: 'Bottoms', sizes: '28 to 36' },
  { code: 'DcORfIitFpI', name: 'Skater Fit Jeans', cat: 'Bottoms', sizes: '26 to 38' },
  { code: 'DcnUt3AtEaW', name: 'Baseball Style Polos', cat: 'Tops', sizes: 'S · M · L · XL' },
  { code: 'DcitQ54t8Gh', name: 'Henley Tees', cat: 'Tops', sizes: 'S · M · L · XL' },
  { code: 'DcbFz3otLMg', name: 'Oversized Fit Polos', cat: 'Tops', sizes: 'S · M · L · XL' },
].map((p) => ({ ...p, img: img(p.code), link: ig(p.code) }))

export const lookbook = [
  'Dd0vfnMjSGp', 'DdoFDg5jU3w', 'Derzss8kaoH', 'Dc-ihKbjXIA',
  'DclvoTuDbwa', 'Dc0jvEvjb6N', 'DdEQtUdDJhO', 'DcdqRKRjfKY',
].map((c) => ({ code: c, img: img(c), link: `https://www.instagram.com/rscollection_mumbai/p/${c}/` }))

export const reels = [
  { code: 'DbSzuJutPQx', title: 'Welcome to RS Collection' },
  { code: 'DeRXDFMt8mK', title: 'Seven years of the store' },
  { code: 'Dfr9LPoRi5p', title: 'The Diwali drop sold out' },
  { code: 'Dgmcf2vtRRZ', title: 'Zip hoodies are in' },
  { code: 'Df66UvVN3Wz', title: 'Winter shackets' },
  { code: 'DeJbf1_tYIu', title: 'Baggy sweatpants' },
].map((r) => ({ ...r, img: img(r.code), link: ig(r.code) }))

export const policies = [
  { k: 'Delivery', v: 'All over India 🇮🇳' },
  { k: 'Exchange', v: '7 days, no returns' },
  { k: 'Payment', v: 'Prepaid only, no COD' },
  { k: 'Shipping', v: 'Charged extra' },
]

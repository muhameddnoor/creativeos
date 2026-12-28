import { CatalogProduct, StorefrontConfig } from '../types/oms';

export const DEFAULT_STORE_CONFIG: StorefrontConfig = {
  "whatsappNumber": "201027078745",
  "instapayPhone": "01027078745",
  "instapayPayUrl": "https://ipn.eg/",
  "vodafoneCashNumber": "01027078745",
  "depositPercent": 0,
  "costPerUnit": 600,
  "retailPrice": 950,
  "freeShippingThreshold": 1740,
  "defaultShippingFee": 85,
  "bundleDeals": {
    "2": {
      "price": 1740,
      "save": 160,
      "perItem": 870,
      "freeShip": true,
      "labelEn": "DUO PACK · 2 CREWNECKS + FREE SHIP",
      "labelAr": "باكدج 2 كرونيك + شحن مجاني"
    },
    "3": {
      "price": 2500,
      "save": 350,
      "perItem": 833,
      "freeShip": true,
      "labelEn": "TRIO BOX · 3 CREWNECKS",
      "labelAr": "باكدج 3 كرونيك + شحن مجاني"
    },
    "4": {
      "price": 3200,
      "save": 600,
      "perItem": 800,
      "freeShip": true,
      "labelEn": "SQUAD PACK · 4 CREWNECKS",
      "labelAr": "باكدج 4 كرونيك + شحن مجاني"
    }
  },
  "governorates": [
    {
      "id": "cairo",
      "nameEn": "Cairo",
      "nameAr": "القاهرة",
      "fee": 70
    },
    {
      "id": "giza",
      "nameEn": "Giza",
      "nameAr": "الجيزة",
      "fee": 70
    },
    {
      "id": "qalyubia",
      "nameEn": "Qalyubia",
      "nameAr": "القليوبية",
      "fee": 80
    },
    {
      "id": "alex",
      "nameEn": "Alexandria",
      "nameAr": "الإسكندرية",
      "fee": 85
    },
    {
      "id": "dakahlia",
      "nameEn": "Dakahlia (Mansoura)",
      "nameAr": "الدقهلية",
      "fee": 90
    },
    {
      "id": "sharqia",
      "nameEn": "Sharqia (Zagazig)",
      "nameAr": "الشرقية",
      "fee": 90
    },
    {
      "id": "gharbia",
      "nameEn": "Gharbia (Tanta)",
      "nameAr": "الغربية",
      "fee": 90
    },
    {
      "id": "menoufia",
      "nameEn": "Menoufia",
      "nameAr": "المنوفية",
      "fee": 90
    },
    {
      "id": "beheira",
      "nameEn": "Beheira (Damanhour)",
      "nameAr": "البحيرة",
      "fee": 95
    },
    {
      "id": "kafrelsheikh",
      "nameEn": "Kafr El Sheikh",
      "nameAr": "كفر الشيخ",
      "fee": 95
    },
    {
      "id": "damietta",
      "nameEn": "Damietta",
      "nameAr": "دمياط",
      "fee": 95
    },
    {
      "id": "portsaid",
      "nameEn": "Port Said",
      "nameAr": "بورسعيد",
      "fee": 95
    },
    {
      "id": "ismailia",
      "nameEn": "Ismailia",
      "nameAr": "الإسماعيلية",
      "fee": 95
    },
    {
      "id": "suez",
      "nameEn": "Suez",
      "nameAr": "السويس",
      "fee": 95
    },
    {
      "id": "fayoum",
      "nameEn": "Fayoum",
      "nameAr": "الفيوم",
      "fee": 100
    },
    {
      "id": "benisuef",
      "nameEn": "Beni Suef",
      "nameAr": "بني سويف",
      "fee": 100
    },
    {
      "id": "minya",
      "nameEn": "Minya",
      "nameAr": "المنيا",
      "fee": 110
    },
    {
      "id": "asyut",
      "nameEn": "Asyut",
      "nameAr": "أسيوط",
      "fee": 110
    },
    {
      "id": "sohag",
      "nameEn": "Sohag",
      "nameAr": "سوهاج",
      "fee": 110
    },
    {
      "id": "qena",
      "nameEn": "Qena",
      "nameAr": "قنا",
      "fee": 120
    },
    {
      "id": "luxor",
      "nameEn": "Luxor",
      "nameAr": "الأقصر",
      "fee": 120
    },
    {
      "id": "aswan",
      "nameEn": "Aswan",
      "nameAr": "أسوان",
      "fee": 120
    },
    {
      "id": "redsea",
      "nameEn": "Red Sea (Hurghada)",
      "nameAr": "البحر الأحمر",
      "fee": 125
    },
    {
      "id": "matrouh",
      "nameEn": "Matrouh",
      "nameAr": "مطروح",
      "fee": 125
    },
    {
      "id": "southsinai",
      "nameEn": "South Sinai (Sharm)",
      "nameAr": "جنوب سيناء",
      "fee": 130
    },
    {
      "id": "northsinai",
      "nameEn": "North Sinai",
      "nameAr": "شمال سيناء",
      "fee": 130
    },
    {
      "id": "newvalley",
      "nameEn": "New Valley",
      "nameAr": "الوادي الجديد",
      "fee": 135
    }
  ]
};

export const DEFAULT_CATALOG: CatalogProduct[] = [
  {
    "id": "creative-39-melting-creative",
    "sku": "CR-39-BLK",
    "nameEn": "Melting Creative (#39)",
    "nameAr": "Melting Creative (#39)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "front-back",
      "graphic"
    ],
    "badgeEn": "BACK PRINT",
    "badgeAr": "طباعة خلفية",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Grey and dark grey",
    "printAr": "Grey and dark grey",
    "frontImg": "assets/products/cr-39-front.webp",
    "backImg": "assets/products/cr-39-back.webp",
    "descEn": "Oversized washed black sweatshirt featuring a distressed melting grey CREATIVE logo on the front and expanded melting CREATIVE back graphic. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt featuring a distressed melting grey CREATIVE logo on the front and expanded melting CREATIVE back graphic. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 1,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-40-project-self-destruction",
    "sku": "CR-40-BLK",
    "nameEn": "Project Self Destruction (#40)",
    "nameAr": "Project Self Destruction (#40)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "front-back",
      "graphic"
    ],
    "badgeEn": "BACK PRINT",
    "badgeAr": "طباعة خلفية",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White and dark grey",
    "printAr": "White and dark grey",
    "frontImg": "assets/products/cr-40-front.webp",
    "backImg": "assets/products/cr-40-back.webp",
    "descEn": "Oversized washed black sweatshirt with PROJECT SELF DESTRUCTION silhouettes on the front, 'I Mess My Self' script on the back, and sleeve graphics. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with PROJECT SELF DESTRUCTION silhouettes on the front, 'I Mess My Self' script on the back, and sleeve graphics. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 2,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-08-creative-racing-01",
    "sku": "CR-08-BLK",
    "nameEn": "Creative Racing 01 (#8)",
    "nameAr": "Creative Racing 01 (#8)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "front-back",
      "graphic"
    ],
    "badgeEn": "BACK PRINT",
    "badgeAr": "طباعة خلفية",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Multicolor (white, red, yellow, blue)",
    "printAr": "Multicolor (white, red, yellow, blue)",
    "frontImg": "assets/products/cr-08-front.webp",
    "backImg": "assets/products/cr-08-back.webp",
    "descEn": "Oversized black racing crewneck featuring CREATIVE RACING front artwork, bold 01 & Creative Dreams back graphic, and sponsor-style sleeve patches. 100% Cotton, made in Egypt.",
    "descAr": "Oversized black racing crewneck featuring CREATIVE RACING front artwork, bold 01 & Creative Dreams back graphic, and sponsor-style sleeve patches. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 3,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-11-marwan-pablo",
    "sku": "CR-11-BLK",
    "nameEn": "Marwan Pablo Edition (#11)",
    "nameAr": "Marwan Pablo Edition (#11)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "front-back",
      "graphic"
    ],
    "badgeEn": "BACK PRINT",
    "badgeAr": "طباعة خلفية",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White and red",
    "printAr": "White and red",
    "frontImg": "assets/products/cr-11-front.webp",
    "backImg": "assets/products/cr-11-back.webp",
    "descEn": "Oversized black sweatshirt with minimalist Marwan Pablo chest lettering, Arabic lyric patch, red sleeve print, and full lyric collage back graphic. 100% Cotton, made in Egypt.",
    "descAr": "Oversized black sweatshirt with minimalist Marwan Pablo chest lettering, Arabic lyric patch, red sleeve print, and full lyric collage back graphic. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 4,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-13-abyusif-xx",
    "sku": "CR-13-BLK",
    "nameEn": "Abyusif XX (#13)",
    "nameAr": "Abyusif XX (#13)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "front-back",
      "graphic",
      "minimal"
    ],
    "badgeEn": "BACK PRINT",
    "badgeAr": "طباعة خلفية",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White",
    "printAr": "White",
    "frontImg": "assets/products/cr-13-front.webp",
    "backImg": "assets/products/cr-13-back.webp",
    "descEn": "Oversized black sweatshirt with sketched XX and Abyusif chest lettering, bold sleeve detail, and full handwritten Arabic lyric back print. 100% Cotton, made in Egypt.",
    "descAr": "Oversized black sweatshirt with sketched XX and Abyusif chest lettering, bold sleeve detail, and full handwritten Arabic lyric back print. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 5,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-18-tribal-spine",
    "sku": "CR-18-BLK",
    "nameEn": "Tribal Spine (#18)",
    "nameAr": "Tribal Spine (#18)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "front-back",
      "graphic"
    ],
    "badgeEn": "BACK PRINT",
    "badgeAr": "طباعة خلفية",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White and red",
    "printAr": "White and red",
    "frontImg": "assets/products/cr-18-front.webp",
    "backImg": "assets/products/cr-18-back.webp",
    "descEn": "Oversized black sweatshirt with symmetrical white tribal flames on the front and sleeves, red crosshair chest logo, and full white skeletal spine back print. 100% Cotton, made in Egypt.",
    "descAr": "Oversized black sweatshirt with symmetrical white tribal flames on the front and sleeves, red crosshair chest logo, and full white skeletal spine back print. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 6,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-25-become-who-you-were-meant-to-be",
    "sku": "CR-25-BLK",
    "nameEn": "Become Who You Were Meant To Be (#25)",
    "nameAr": "Become Who You Were Meant To Be (#25)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "front-back",
      "graphic"
    ],
    "badgeEn": "BACK PRINT",
    "badgeAr": "طباعة خلفية",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Red and dark grey",
    "printAr": "Red and dark grey",
    "frontImg": "assets/products/cr-25-front.webp",
    "backImg": "assets/products/cr-25-back.webp",
    "descEn": "Oversized washed black sweatshirt with atmospheric silhouette prints and bold red typography front & back ('BECOME WHO YOU WERE MEANT TO BE'). 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with atmospheric silhouette prints and bold red typography front & back ('BECOME WHO YOU WERE MEANT TO BE'). 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 7,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-33-rooted-in-chaos",
    "sku": "CR-33-BLK",
    "nameEn": "Rooted in Chaos (#33)",
    "nameAr": "Rooted in Chaos (#33)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "front-back",
      "graphic"
    ],
    "badgeEn": "BACK PRINT",
    "badgeAr": "طباعة خلفية",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White and red",
    "printAr": "White and red",
    "frontImg": "assets/products/cr-33-front.webp",
    "backImg": "assets/products/cr-33-back.webp",
    "descEn": "Oversized washed black sweatshirt with white halftone face front, masked figure & red crosshair 'RECORDINGS...' back print, and tribal sleeve graphics. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with white halftone face front, masked figure & red crosshair 'RECORDINGS...' back print, and tribal sleeve graphics. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 8,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-28-creative-18-jersey",
    "sku": "CR-28-WHT",
    "nameEn": "Creative 18 Jersey (#28)",
    "nameAr": "Creative 18 Jersey (#28)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "2 COLORS",
    "badgeAr": "لونين",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Red, black, and white",
    "printAr": "Red, black, and white",
    "frontImg": "assets/products/cr-28-white.webp",
    "backImg": null,
    "descEn": "Oversized varsity-style crewneck with bold red 18 chest graphic, CREATIVE crest, shoulder stripes, and sleeve stars. Available in White & Black. 100% Cotton, made in Egypt.",
    "descAr": "Oversized varsity-style crewneck with bold red 18 chest graphic, CREATIVE crest, shoulder stripes, and sleeve stars. Available in White & Black. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 9,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-01-poet-or-madman",
    "sku": "CR-01-BLK",
    "nameEn": "Poet or Madman (#1)",
    "nameAr": "Poet or Madman (#1)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Off-white and grey",
    "printAr": "Off-white and grey",
    "frontImg": "assets/products/cr-01-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt with handwritten poetic typography and distressed monochrome photo collage prints. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with handwritten poetic typography and distressed monochrome photo collage prints. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 10,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-02-carte-castle",
    "sku": "CR-02-BLK",
    "nameEn": "Carte Castle (#2)",
    "nameAr": "Carte Castle (#2)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Grey and off-white",
    "printAr": "Grey and off-white",
    "frontImg": "assets/products/cr-02-front.webp",
    "backImg": null,
    "descEn": "Oversized black sweatshirt featuring distressed 'Carte' calligraphy, vintage cursive script, and gothic castle artwork across the front and sleeve. 100% Cotton, made in Egypt.",
    "descAr": "Oversized black sweatshirt featuring distressed 'Carte' calligraphy, vintage cursive script, and gothic castle artwork across the front and sleeve. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 11,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-03-only-be-revealed",
    "sku": "CR-03-BLK",
    "nameEn": "Only Be Revealed (#3)",
    "nameAr": "Only Be Revealed (#3)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Red, white, and grey",
    "printAr": "Red, white, and grey",
    "frontImg": "assets/products/cr-03-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt with distressed flag graphic, bold lettering, 18+ emblem, bill artwork, and red sleeve stripes. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with distressed flag graphic, bold lettering, 18+ emblem, bill artwork, and red sleeve stripes. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 12,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-04-being-human-tribal",
    "sku": "CR-04-BLK",
    "nameEn": "Being Human Tribal (#4)",
    "nameAr": "Being Human Tribal (#4)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Silver-grey and white",
    "printAr": "Silver-grey and white",
    "frontImg": "assets/products/cr-04-front.webp",
    "backImg": null,
    "descEn": "Oversized black sweatshirt featuring an intricate silver-grey gothic tribal cross layered with cursive reflections across front and sleeves. 100% Cotton, made in Egypt.",
    "descAr": "Oversized black sweatshirt featuring an intricate silver-grey gothic tribal cross layered with cursive reflections across front and sleeves. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 13,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-05-red-spider-web",
    "sku": "CR-05-BLK",
    "nameEn": "Red Spider Web (#5)",
    "nameAr": "Red Spider Web (#5)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic",
      "minimal"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Red",
    "printAr": "Red",
    "frontImg": "assets/products/cr-05-front.webp",
    "backImg": null,
    "descEn": "Oversized black sweatshirt with a bold crimson spider and web centerpiece mirrored across both sleeves. 100% Cotton, made in Egypt.",
    "descAr": "Oversized black sweatshirt with a bold crimson spider and web centerpiece mirrored across both sleeves. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 14,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-06-exiled-crown",
    "sku": "CR-06-BLK",
    "nameEn": "Exiled — The Crown Died First (#6)",
    "nameAr": "Exiled — The Crown Died First (#6)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Red and white",
    "printAr": "Red and white",
    "frontImg": "assets/products/cr-06-front.webp",
    "backImg": null,
    "descEn": "Oversized black sweatshirt with sharp red EXILED metal lettering, dark knight artwork, 'THE CROWN DIED FIRST' text, and red sleeve sigils. 100% Cotton, made in Egypt.",
    "descAr": "Oversized black sweatshirt with sharp red EXILED metal lettering, dark knight artwork, 'THE CROWN DIED FIRST' text, and red sleeve sigils. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 15,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-07-lips-collage",
    "sku": "CR-07-WHT",
    "nameEn": "Lips Collage (#7)",
    "nameAr": "Lips Collage (#7)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "WHITE",
    "badgeAr": "أبيض",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Black",
    "printAr": "Black",
    "frontImg": "assets/products/cr-07-front.webp",
    "backImg": null,
    "descEn": "Oversized white sweatshirt featuring high-contrast black halftone lips collage across the chest and both sleeves. 100% Cotton, made in Egypt.",
    "descAr": "Oversized white sweatshirt featuring high-contrast black halftone lips collage across the chest and both sleeves. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 16,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-09-el-bard-arabic",
    "sku": "CR-09-BLK",
    "nameEn": "El Bard Arabic Lyric (#9)",
    "nameAr": "El Bard Arabic Lyric (#9)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic",
      "minimal"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Off-white",
    "printAr": "Off-white",
    "frontImg": "assets/products/cr-09-front.webp",
    "backImg": null,
    "descEn": "Oversized black sweatshirt with minimalist Arabic handwritten lyric print across the chest and sketchy smiley detail on the sleeve. 100% Cotton, made in Egypt.",
    "descAr": "Oversized black sweatshirt with minimalist Arabic handwritten lyric print across the chest and sketchy smiley detail on the sleeve. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 17,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-10-mousv-collage",
    "sku": "CR-10-BLK",
    "nameEn": "Mousv Arabic Collage (#10)",
    "nameAr": "Mousv Arabic Collage (#10)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White, grey, and yellow accents",
    "printAr": "White, grey, and yellow accents",
    "frontImg": "assets/products/cr-10-front.webp",
    "backImg": null,
    "descEn": "Oversized black sweatshirt packed with Arabic handwritten lyrics, newspaper collage prints, sketched smileys, and central artwork patch. 100% Cotton, made in Egypt.",
    "descAr": "Oversized black sweatshirt packed with Arabic handwritten lyrics, newspaper collage prints, sketched smileys, and central artwork patch. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 18,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-15-united-states-army",
    "sku": "CR-15-BLK",
    "nameEn": "United States Army (#15)",
    "nameAr": "United States Army (#15)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White, red, and navy",
    "printAr": "White, red, and navy",
    "frontImg": "assets/products/cr-15-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt with distressed eagle seal emblem, barbed-wire flag print, and flame CREATIVE sleeve prints. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with distressed eagle seal emblem, barbed-wire flag print, and flame CREATIVE sleeve prints. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 19,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-16-too-late-now",
    "sku": "CR-16-BLK",
    "nameEn": "Too Late Now (#16)",
    "nameAr": "Too Late Now (#16)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Yellow",
    "printAr": "Yellow",
    "frontImg": "assets/products/cr-16-front.webp",
    "backImg": null,
    "descEn": "Oversized black sweatshirt with bold yellow multilingual statement typography, star rows, and swirling calligraphy down both sleeves. 100% Cotton, made in Egypt.",
    "descAr": "Oversized black sweatshirt with bold yellow multilingual statement typography, star rows, and swirling calligraphy down both sleeves. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 20,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-17-american-dumpster",
    "sku": "CR-17-BLK",
    "nameEn": "American Dumpster Racing (#17)",
    "nameAr": "American Dumpster Racing (#17)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Multicolor",
    "printAr": "Multicolor",
    "frontImg": "assets/products/cr-17-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black racing-inspired sweatshirt packed with parody sponsor patches and distressed white flames on the sleeve. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black racing-inspired sweatshirt packed with parody sponsor patches and distressed white flames on the sleeve. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 21,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-20-halftone-echo-face",
    "sku": "CR-20-BLK",
    "nameEn": "Halftone Echo Face (#20)",
    "nameAr": "Halftone Echo Face (#20)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic",
      "minimal"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Grey",
    "printAr": "Grey",
    "frontImg": "assets/products/cr-20-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt featuring a bold blurred double-exposure grey halftone face across the front. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt featuring a bold blurred double-exposure grey halftone face across the front. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 22,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-21-darkness-silhouettes",
    "sku": "CR-21-BLK",
    "nameEn": "Darkness Silhouettes (#21)",
    "nameAr": "Darkness Silhouettes (#21)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White",
    "printAr": "White",
    "frontImg": "assets/products/cr-21-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt with halftone DARKNESS chest lettering and glowing white silhouettes wrapping the hem and cuffs. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with halftone DARKNESS chest lettering and glowing white silhouettes wrapping the hem and cuffs. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 23,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-22-deep-shark",
    "sku": "CR-22-BLK",
    "nameEn": "Deep Shark (#22)",
    "nameAr": "Deep Shark (#22)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Grey",
    "printAr": "Grey",
    "frontImg": "assets/products/cr-22-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt featuring a distressed grey roaring shark front graphic with flowing gothic script down both sleeves. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt featuring a distressed grey roaring shark front graphic with flowing gothic script down both sleeves. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 24,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-23-life-is-full-of-misery",
    "sku": "CR-23-BLK",
    "nameEn": "Life Is Full of Misery (#23)",
    "nameAr": "Life Is Full of Misery (#23)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White and off-white",
    "printAr": "White and off-white",
    "frontImg": "assets/products/cr-23-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt featuring a distressed halftone face, sharp MISERY lettering, and subtle statement typography. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt featuring a distressed halftone face, sharp MISERY lettering, and subtle statement typography. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 25,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-24-bad-face",
    "sku": "CR-24-BLK",
    "nameEn": "BAD Distressed Face (#24)",
    "nameAr": "BAD Distressed Face (#24)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Grey and dark grey",
    "printAr": "Grey and dark grey",
    "frontImg": "assets/products/cr-24-front.webp",
    "backImg": null,
    "descEn": "Oversized black sweatshirt with massive distressed grey close-up face graphic and 'BAD' lettering across the fingers. 100% Cotton, made in Egypt.",
    "descAr": "Oversized black sweatshirt with massive distressed grey close-up face graphic and 'BAD' lettering across the fingers. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 26,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-27-gothic-landscape",
    "sku": "CR-27-BLK",
    "nameEn": "Gothic Landscape (#27)",
    "nameAr": "Gothic Landscape (#27)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White and dark grey",
    "printAr": "White and dark grey",
    "frontImg": "assets/products/cr-27-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt featuring a distressed mountain landscape with white gothic CREATIVE lettering and tribal sleeves. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt featuring a distressed mountain landscape with white gothic CREATIVE lettering and tribal sleeves. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 27,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-30-fall-into-the-shadows",
    "sku": "CR-30-BLK",
    "nameEn": "Fall Into the Shadows (#30)",
    "nameAr": "Fall Into the Shadows (#30)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White and grey",
    "printAr": "White and grey",
    "frontImg": "assets/products/cr-30-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt with halftone cloud graphics across the lower front and cuffs, plus 'FALL INTO THE SHADOWS' chest print. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with halftone cloud graphics across the lower front and cuffs, plus 'FALL INTO THE SHADOWS' chest print. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 28,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-31-human-reality",
    "sku": "CR-31-BLK",
    "nameEn": "Human Reality (#31)",
    "nameAr": "Human Reality (#31)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic",
      "minimal"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Red",
    "printAr": "Red",
    "frontImg": "assets/products/cr-31-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt with distressed red typography across the chest and flowing red calligraphy on both sleeves. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with distressed red typography across the chest and flowing red calligraphy on both sleeves. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 29,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-32-masked-rebel",
    "sku": "CR-32-BLK",
    "nameEn": "Masked Rebel (#32)",
    "nameAr": "Masked Rebel (#32)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White and red",
    "printAr": "White and red",
    "frontImg": "assets/products/cr-32-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt with high-contrast halftone masked figure, distressed red circled 'R', and sleeve print details. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with high-contrast halftone masked figure, distressed red circled 'R', and sleeve print details. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 30,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-34-faded-vision",
    "sku": "CR-34-BLK",
    "nameEn": "Faded Vision (#34)",
    "nameAr": "Faded Vision (#34)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White and red",
    "printAr": "White and red",
    "frontImg": "assets/products/cr-34-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt with white halftone portrait, red crosshair target over the eye, and circled 'R' emblem. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with white halftone portrait, red crosshair target over the eye, and circled 'R' emblem. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 31,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-36-system-active",
    "sku": "CR-36-BLK",
    "nameEn": "System Active (#36)",
    "nameAr": "System Active (#36)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White",
    "printAr": "White",
    "frontImg": "assets/products/cr-36-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt with white halftone portrait, cyberpunk terminal data logs, and 'STATUS MODE ACTIVE 001' text. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with white halftone portrait, cyberpunk terminal data logs, and 'STATUS MODE ACTIVE 001' text. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 32,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-37-creative-studios-purple",
    "sku": "CR-37-BLK",
    "nameEn": "Creative Studios Purple (#37)",
    "nameAr": "Creative Studios Purple (#37)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "Purple and white",
    "printAr": "Purple and white",
    "frontImg": "assets/products/cr-37-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt featuring bold purple halftone portrait layered with white 'CREATIVE STUDIOS' typography. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt featuring bold purple halftone portrait layered with white 'CREATIVE STUDIOS' typography. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 33,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-38-girl-is-a-gun",
    "sku": "CR-38-BLK",
    "nameEn": "Girl Is a Gun (#38)",
    "nameAr": "Girl Is a Gun (#38)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic",
      "minimal"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White",
    "printAr": "White",
    "frontImg": "assets/products/cr-38-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt with distressed white 'girl is a gun' graphic on the chest and repeating prints down both sleeves. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt with distressed white 'girl is a gun' graphic on the chest and repeating prints down both sleeves. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 34,
    "isNew": true,
    "active": true
  },
  {
    "id": "creative-41-no-more-talk",
    "sku": "CR-41-BLK",
    "nameEn": "No More Talk Let's Fight (#41)",
    "nameAr": "No More Talk Let's Fight (#41)",
    "price": 950,
    "compareAt": null,
    "cost": 600,
    "category": [
      "graphic",
      "minimal"
    ],
    "badgeEn": "NEW IN",
    "badgeAr": "جديد",
    "badgeType": "default",
    "gsm": "100% Cotton · Oversized",
    "fitEn": "Oversized Unisex",
    "fitAr": "أوفرسايز للجنسين",
    "printEn": "White and grey",
    "printAr": "White and grey",
    "frontImg": "assets/products/cr-41-front.webp",
    "backImg": null,
    "descEn": "Oversized washed black sweatshirt featuring bold stacked echo typography: 'NO MORE TALK / LET'S FIGHT'. 100% Cotton, made in Egypt.",
    "descAr": "Oversized washed black sweatshirt featuring bold stacked echo typography: 'NO MORE TALK / LET'S FIGHT'. 100% Cotton, made in Egypt.",
    "stock": {
      "M": 1,
      "L": 1,
      "XL": 1,
      "2XL": 1
    },
    "featured": 35,
    "isNew": true,
    "active": true
  }
];

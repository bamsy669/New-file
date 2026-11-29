function imageUrl(filePath) {
  const parts = filePath.split('/')
  const fileName = encodeURIComponent(parts.pop())
  return `https://thumb.wikimedia.org/wikipedia/commons/thumb/${parts.join('/')}/${fileName}/1280px-${fileName}`
}

function model(name, years, generation, body, engine, powertrains, drivetrain, price, image, article) {
  return {
    name,
    years,
    generation,
    body,
    engine,
    powertrains,
    drivetrain,
    price,
    image: imageUrl(image),
    article: `https://en.wikipedia.org/wiki/${article}`,
  }
}

export const vehicleBrands = [
  {
    slug: 'toyota',
    name: 'Toyota',
    founded: 1937,
    country: 'JP',
    article: 'https://en.wikipedia.org/wiki/Toyota',
    summary: {
      ky: '1937-жылы Японияда негизделген Toyota дүйнөлүк автоөндүрүшчүлөрдүн бири. Марка кеңири моделдери, гибрид технологиялары жана массалык өндүрүшү менен белгилүү.',
      ru: 'Основанная в Японии в 1937 году Toyota стала одним из крупнейших автопроизводителей. Марка известна широкой линейкой моделей, гибридными технологиями и массовым производством.',
      en: 'Founded in Japan in 1937, Toyota is one of the world’s largest automakers, known for broad model ranges, hybrid technology, and high-volume production.',
    },
    models: [
      model('Toyota Camry', '1982-', 'XV70 / XV80', 'sedan', '2.0-3.5 L', ['petrol', 'hybrid'], 'FWD / AWD', [800000, 5000000], 'a/ac/2018_Toyota_Camry_(ASV70R)_Ascent_sedan_(2018-08-27)_01.jpg', 'Toyota_Camry'),
      model('Toyota RAV4', '1994-', 'XA50', 'suv', '2.0-2.5 L', ['petrol', 'hybrid'], 'FWD / AWD', [900000, 5500000], '2/2d/2024_Toyota_RAV4_Prime_XSE_Premium_in_Silver_Sky_with_Midnight_Black_roof,_front_left.jpg', 'Toyota_RAV4'),
    ],
  },
  {
    slug: 'hyundai',
    name: 'Hyundai',
    founded: 1967,
    country: 'KR',
    article: 'https://en.wikipedia.org/wiki/Hyundai_Motor_Company',
    summary: {
      ky: 'Hyundai Motor Company 1967-жылы Түштүк Кореяда негизделген. Компания седандардан тартып кроссоверлерге жана электр унааларына чейин ар түрдүү моделдерди чыгарат.',
      ru: 'Hyundai Motor Company основана в Южной Корее в 1967 году. Компания выпускает широкий ряд автомобилей: от седанов и кроссоверов до электромобилей.',
      en: 'Hyundai Motor Company was founded in South Korea in 1967. Its range spans sedans, crossovers, and electric vehicles.',
    },
    models: [
      model('Hyundai Sonata', '1985-', 'DN8', 'sedan', '1.6-2.5 L', ['petrol', 'hybrid'], 'FWD', [500000, 3800000], '1/1d/2024_Hyundai_Sonata_SEL,_front_right.jpg', 'Hyundai_Sonata'),
      model('Hyundai Tucson', '2004-', 'NX4', 'suv', '1.6-2.5 L', ['petrol', 'hybrid', 'diesel'], 'FWD / AWD', [650000, 4500000], '6/61/Hyundai_Tucson_1.6_T-GDI_PHEV_Prime_(IV)_–_f_05072025.jpg', 'Hyundai_Tucson'),
    ],
  },
  {
    slug: 'kia',
    name: 'Kia',
    founded: 1944,
    country: 'KR',
    article: 'https://en.wikipedia.org/wiki/Kia',
    summary: {
      ky: 'Kia 1944-жылы Кореяда негизделип, бүгүн Hyundai Motor Group курамында иштейт. Компания ар түрдүү класстагы жеңил автоунааларды жана кроссоверлерди чыгарат.',
      ru: 'Kia была основана в Корее в 1944 году и сегодня входит в Hyundai Motor Group. Компания производит легковые автомобили и кроссоверы разных классов.',
      en: 'Kia was founded in Korea in 1944 and is now part of Hyundai Motor Group. It produces passenger cars and crossovers across several segments.',
    },
    models: [
      model('Kia K5', '2019-', 'DL3', 'sedan', '1.6-2.5 L', ['petrol', 'hybrid'], 'FWD', [900000, 4200000], 'f/ff/2022_Kia_K5_GT-Line_in_Pacific_Blue,_Front_Left,_09-05-2022.jpg', 'Kia_K5'),
      model('Kia Sportage', '1993-', 'NQ5', 'suv', '1.6-2.5 L', ['petrol', 'hybrid', 'diesel'], 'FWD / AWD', [650000, 4300000], '5/5d/2025_Kia_Sportage_S_front_only.jpg', 'Kia_Sportage'),
    ],
  },
  {
    slug: 'chevrolet',
    name: 'Chevrolet',
    founded: 1911,
    country: 'US',
    article: 'https://en.wikipedia.org/wiki/Chevrolet',
    summary: {
      ky: 'Chevrolet 1911-жылы АКШда негизделген жана General Motors тобуна кирет. Бренд жеңил унаалар, жүк ташуучу машиналар жана жол тандабастар менен белгилүү.',
      ru: 'Chevrolet основана в США в 1911 году и входит в General Motors. Марка выпускает легковые автомобили, пикапы и внедорожники.',
      en: 'Chevrolet was founded in the United States in 1911 and is part of General Motors. Its range includes passenger cars, pickups, and SUVs.',
    },
    models: [
      model('Chevrolet Malibu', '1964-2025', 'IX (2016-2025)', 'sedan', '1.5-2.0 L', ['petrol'], 'FWD', [650000, 3200000], '1/1a/Chevrolet_Malibu_LT_(IX,_Facelift)_–_f_02112024.jpg', 'Chevrolet_Malibu'),
      model('Chevrolet Equinox', '2004-', 'III / IV', 'suv', '1.5-2.0 L', ['petrol'], 'FWD / AWD', [700000, 4200000], '1/10/Chevrolet_Equinox_LT_(III,_Facelift)_–_f_05102022.jpg', 'Chevrolet_Equinox'),
    ],
  },
  {
    slug: 'nissan',
    name: 'Nissan',
    founded: 1933,
    country: 'JP',
    article: 'https://en.wikipedia.org/wiki/Nissan',
    summary: {
      ky: 'Nissan Motor Company 1933-жылы Японияда түзүлгөн. Өндүрүүчү дүйнөлүк рынокко седандарды, жол тандабастарды жана электр унааларын сунуштайт.',
      ru: 'Nissan Motor Company основана в Японии в 1933 году. Производитель предлагает на мировом рынке седаны, внедорожники и электромобили.',
      en: 'Nissan Motor Company was established in Japan in 1933. The manufacturer offers sedans, SUVs, and electric vehicles in markets around the world.',
    },
    models: [
      model('Nissan Altima', '1992-', 'L34', 'sedan', '2.0-2.5 L', ['petrol'], 'FWD / AWD', [500000, 3500000], '5/59/2024_Nissan_Altima_SR,_front_left,_05-05-2025.jpg', 'Nissan_Altima'),
      model('Nissan X-Trail', '2000-', 'T33', 'suv', '1.5-2.5 L', ['petrol', 'hybrid'], 'FWD / AWD', [650000, 4300000], '3/35/Nissan_X-Trail_(T33)_1X7A7179.jpg', 'Nissan_X-Trail'),
    ],
  },
  {
    slug: 'mercedes-benz',
    name: 'Mercedes-Benz',
    founded: 1926,
    country: 'DE',
    article: 'https://en.wikipedia.org/wiki/Mercedes-Benz',
    summary: {
      ky: 'Mercedes-Benz — Германияда негизделген премиум автоунаа өндүрүүчүсү. Марка коопсуздукка, инженердик чечимдерге жана люкс класстагы унааларга басым жасайт.',
      ru: 'Mercedes-Benz — немецкий производитель автомобилей премиум-класса. Марка известна вниманием к безопасности, инженерным решениям и комфорту.',
      en: 'Mercedes-Benz is a German premium automaker known for its focus on safety, engineering, and luxury vehicles.',
    },
    models: [
      model('Mercedes-Benz E-Class', '1993-', 'W214', 'sedan', '2.0-3.0 L', ['petrol', 'diesel', 'hybrid'], 'RWD / AWD', [700000, 9000000], 'f/fd/Mercedes-Benz_W214_1X7A1841.jpg', 'Mercedes-Benz_E-Class'),
      model('Mercedes-Benz GLC', '2015-', 'X254', 'suv', '2.0-3.0 L', ['petrol', 'diesel', 'hybrid'], 'AWD', [2500000, 12000000], '2/2c/Mercedes-Benz_X254_1X7A6343.jpg', 'Mercedes-Benz_GLC'),
    ],
  },
  {
    slug: 'bmw',
    name: 'BMW',
    founded: 1916,
    country: 'DE',
    article: 'https://en.wikipedia.org/wiki/BMW',
    summary: {
      ky: 'BMW 1916-жылы Германияда негизделген. Компания спорттук мүнөздөгү седандарды, купелерди жана SAV/SUV класстагы унааларды чыгарат.',
      ru: 'BMW основана в Германии в 1916 году. Компания выпускает седаны, купе и автомобили класса SAV/SUV с акцентом на динамику.',
      en: 'BMW was founded in Germany in 1916. The company builds sedans, coupes, and SAV/SUV vehicles with an emphasis on driving dynamics.',
    },
    models: [
      model('BMW 3 Series', '1975-', 'G20', 'sedan', '2.0-3.0 L', ['petrol', 'diesel', 'hybrid'], 'RWD / AWD', [600000, 7500000], '9/91/BMW_G20_(2022)_IMG_7316_(2).jpg', 'BMW_3_Series'),
      model('BMW X5', '1999-', 'G05', 'suv', '3.0-4.4 L', ['petrol', 'diesel', 'hybrid'], 'AWD', [1500000, 13000000], 'f/f1/2019_BMW_X5_M50d_Automatic_3.0.jpg', 'BMW_X5'),
    ],
  },
  {
    slug: 'volkswagen',
    name: 'Volkswagen',
    founded: 1937,
    country: 'DE',
    article: 'https://en.wikipedia.org/wiki/Volkswagen',
    summary: {
      ky: 'Volkswagen Германияда 1937-жылы түзүлгөн. Анын моделдери күнүмдүк колдонууга ылайыкталган компактуу унаалардан тартып үй-бүлөлүк кроссоверлерге чейин жетет.',
      ru: 'Volkswagen основана в Германии в 1937 году. Линейка марки включает компактные автомобили для повседневных поездок и семейные кроссоверы.',
      en: 'Volkswagen was founded in Germany in 1937. Its range spans compact everyday cars and family-oriented crossovers.',
    },
    models: [
      model('Volkswagen Golf', '1974-', 'Mk8', 'hatchback', '1.0-2.0 L', ['petrol', 'diesel', 'hybrid'], 'FWD / AWD', [350000, 4200000], '8/8a/2020_Volkswagen_Golf_Style_1.5_Front.jpg', 'Volkswagen_Golf'),
      model('Volkswagen Tiguan', '2007-', 'III', 'suv', '1.5-2.0 L', ['petrol', 'diesel'], 'FWD / AWD', [850000, 6500000], 'e/ef/Volkswagen_Tiguan_III_IMG_8823_(cropped).jpg', 'Volkswagen_Tiguan'),
    ],
  },
  {
    slug: 'lexus',
    name: 'Lexus',
    founded: 1989,
    country: 'JP',
    article: 'https://en.wikipedia.org/wiki/Lexus',
    summary: {
      ky: 'Lexus 1989-жылы Toyota Motor Corporation тарабынан премиум марка катары чыгарылган. Ал комфортко, тынч салонго жана жогорку сапаттагы жабдууга багытталган.',
      ru: 'Lexus создана Toyota Motor Corporation в 1989 году как премиальный бренд. Марка ориентируется на комфорт, тихий салон и богатое оснащение.',
      en: 'Lexus was launched by Toyota Motor Corporation in 1989 as a premium marque, emphasizing comfort, quiet cabins, and refined equipment.',
    },
    models: [
      model('Lexus ES', '1989-', 'XV70 / XV80', 'sedan', '2.0-3.5 L', ['petrol', 'hybrid'], 'FWD', [1200000, 8500000], '7/7c/Lexus_ES_350_(GSZ10)_IMG_4332.jpg', 'Lexus_ES'),
      model('Lexus RX', '1998-', 'AL30', 'suv', '2.4-3.5 L', ['petrol', 'hybrid'], 'AWD', [1200000, 12500000], 'a/af/Lexus_RX_500h_F_SPORT+_(V)_–_f_14072024.jpg', 'Lexus_RX'),
    ],
  },
  {
    slug: 'honda',
    name: 'Honda',
    founded: 1948,
    country: 'JP',
    article: 'https://en.wikipedia.org/wiki/Honda',
    summary: {
      ky: 'Honda 1948-жылы Японияда негизделген. Компания автоунаалар менен катар мотоцикл жана кыймылдаткычтарды да чыгарат; анын моделдери ар түрдүү рыноктордо сатылат.',
      ru: 'Honda основана в Японии в 1948 году. Помимо автомобилей компания производит мотоциклы и двигатели; её модели продаются на многих рынках.',
      en: 'Honda was founded in Japan in 1948. Alongside cars, the company manufactures motorcycles and engines, with models sold in many markets.',
    },
    models: [
      model('Honda Civic', '1972-', 'XI', 'sedanHatchback', '1.5-2.0 L', ['petrol', 'hybrid'], 'FWD', [450000, 4500000], '1/1a/Honda_Civic_e-HEV_Sport_(XI)_–_f_30062024.jpg', 'Honda_Civic'),
      model('Honda CR-V', '1995-', 'VI', 'suv', '1.5-2.0 L', ['petrol', 'hybrid'], 'FWD / AWD', [650000, 5500000], '1/1b/Honda_CR-V_e-HEV_Elegance_AWD_(VI)_–_f_14072024.jpg', 'Honda_CR-V'),
    ],
  },
  {
    slug: 'mitsubishi',
    name: 'Mitsubishi',
    founded: 1970,
    country: 'JP',
    article: 'https://en.wikipedia.org/wiki/Mitsubishi_Motors',
    summary: {
      ky: 'Mitsubishi Motors өз алдынча автоунаа компаниясы катары 1970-жылы Японияда түзүлгөн. Марка кроссоверлер, жол тандабастар жана көп жылдык ралли мурасы менен белгилүү.',
      ru: 'Mitsubishi Motors была выделена в отдельную автомобильную компанию в Японии в 1970 году. Марка известна кроссоверами, внедорожниками и наследием ралли.',
      en: 'Mitsubishi Motors became a separate automaker in Japan in 1970. The marque is known for crossovers, SUVs, and a long rally heritage.',
    },
    models: [
      model('Mitsubishi Outlander', '2001-', 'IV', 'suv', '2.0-2.4 L', ['petrol', 'hybrid'], 'FWD / AWD', [550000, 5000000], '1/1a/2022_Mitsubishi_Outlander_SE_Launch_Edition_(United_States)_front_view_04.png', 'Mitsubishi_Outlander'),
      model('Mitsubishi Lancer', '1973-2017', 'X (2007-2017)', 'sedan', '1.5-2.0 L', ['petrol'], 'FWD / AWD', [300000, 2300000], '2/20/2012_Mitsubishi_Lancer_SE_sedan_--_02-04-2012_2.jpg', 'Mitsubishi_Lancer'),
    ],
  },
  {
    slug: 'subaru',
    name: 'Subaru',
    founded: 1953,
    country: 'JP',
    article: 'https://en.wikipedia.org/wiki/Subaru',
    summary: {
      ky: 'Subaru 1953-жылы Японияда түзүлгөн. Компаниянын көп моделдери симметриялуу толук жетеги жана горизонталдуу каршы кыймылдаткычы менен айырмаланат.',
      ru: 'Subaru основана в Японии в 1953 году. Многие модели марки отличаются симметричным полным приводом и оппозитными двигателями.',
      en: 'Subaru was founded in Japan in 1953. Many of its vehicles are distinguished by symmetrical all-wheel drive and horizontally opposed engines.',
    },
    models: [
      model('Subaru Forester', '1997-', 'SL', 'suv', '2.0-2.5 L', ['petrol', 'hybrid'], 'AWD', [700000, 5500000], '4/48/Subaru_Forester_(SL)_e-BOXER_DSC_8811.jpg', 'Subaru_Forester'),
      model('Subaru Impreza', '1992-', 'VI', 'hatchback', '2.0-2.5 L', ['petrol'], 'AWD', [450000, 4000000], 'c/c8/2024_Subaru_Impreza_Base,_front_right,_03-02-2024.jpg', 'Subaru_Impreza'),
    ],
  },
].map(brand => ({
  ...brand,
  logo: brand.name.toUpperCase(),
  models: brand.models.map(car => ({ ...car, price: [...car.price] })),
}))

export function getVehicleBrand(slug) {
  return vehicleBrands.find(brand => brand.slug === slug)
}

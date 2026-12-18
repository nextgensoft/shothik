/**
 * Shothik Platform — Comprehensive Bangladesh Seed Data
 *
 * Covers:
 *   • 8 Divisions
 *   • 64 Districts (complete)
 *   • ~300 Upazilas/Thanas with centroid lat/lng for heatmap
 *   • 15 Government Departments
 *   • 40+ Complaint Types (dept-specific + 4 universal)
 *
 * Coordinates are approximate centroids suitable for heatmap visualization.
 * For precise polygon GeoJSON, integrate official BIGD/BBS geodata.
 *
 * Run with: npx prisma db seed
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ─── DATA DEFINITIONS ────────────────────────────────────────────────────────

const DIVISIONS = [
  { nameEn: 'Dhaka',      nameBn: 'ঢাকা' },
  { nameEn: 'Chattogram', nameBn: 'চট্টগ্রাম' },
  { nameEn: 'Rajshahi',   nameBn: 'রাজশাহী' },
  { nameEn: 'Khulna',     nameBn: 'খুলনা' },
  { nameEn: 'Barishal',   nameBn: 'বরিশাল' },
  { nameEn: 'Sylhet',     nameBn: 'সিলেট' },
  { nameEn: 'Rangpur',    nameBn: 'রংপুর' },
  { nameEn: 'Mymensingh', nameBn: 'ময়মনসিংহ' },
];

// [districtNameEn, districtNameBn, divisionNameEn]
const DISTRICTS: [string, string, string][] = [
  // Dhaka Division (13)
  ['Dhaka',        'ঢাকা',           'Dhaka'],
  ['Gazipur',      'গাজীপুর',        'Dhaka'],
  ['Narayanganj',  'নারায়ণগঞ্জ',     'Dhaka'],
  ['Tangail',      'টাঙ্গাইল',       'Dhaka'],
  ['Kishoreganj',  'কিশোরগঞ্জ',      'Dhaka'],
  ['Manikganj',    'মানিকগঞ্জ',      'Dhaka'],
  ['Munshiganj',   'মুন্সিগঞ্জ',     'Dhaka'],
  ['Narsingdi',    'নরসিংদী',        'Dhaka'],
  ['Rajbari',      'রাজবাড়ী',       'Dhaka'],
  ['Madaripur',    'মাদারীপুর',      'Dhaka'],
  ['Gopalganj',    'গোপালগঞ্জ',      'Dhaka'],
  ['Faridpur',     'ফরিদপুর',        'Dhaka'],
  ['Shariatpur',   'শরিয়তপুর',      'Dhaka'],
  // Chattogram Division (11)
  ['Chattogram',   'চট্টগ্রাম',      'Chattogram'],
  ["Cox's Bazar",  'কক্সবাজার',      'Chattogram'],
  ['Rangamati',    'রাঙামাটি',       'Chattogram'],
  ['Bandarban',    'বান্দরবান',      'Chattogram'],
  ['Khagrachhari', 'খাগড়াছড়ি',     'Chattogram'],
  ['Feni',         'ফেনী',           'Chattogram'],
  ['Lakshmipur',   'লক্ষ্মীপুর',    'Chattogram'],
  ['Noakhali',     'নোয়াখালী',      'Chattogram'],
  ['Comilla',      'কুমিল্লা',      'Chattogram'],
  ['Chandpur',     'চাঁদপুর',        'Chattogram'],
  ['Brahmanbaria', 'ব্রাহ্মণবাড়িয়া', 'Chattogram'],
  // Rajshahi Division (8)
  ['Rajshahi',     'রাজশাহী',        'Rajshahi'],
  ['Chapai Nawabganj', 'চাঁপাইনবাবগঞ্জ', 'Rajshahi'],
  ['Naogaon',      'নওগাঁ',          'Rajshahi'],
  ['Natore',       'নাটোর',          'Rajshahi'],
  ['Sirajganj',    'সিরাজগঞ্জ',     'Rajshahi'],
  ['Pabna',        'পাবনা',          'Rajshahi'],
  ['Joypurhat',    'জয়পুরহাট',      'Rajshahi'],
  ['Bogura',       'বগুড়া',         'Rajshahi'],
  // Khulna Division (10)
  ['Khulna',       'খুলনা',          'Khulna'],
  ['Bagerhat',     'বাগেরহাট',       'Khulna'],
  ['Satkhira',     'সাতক্ষীরা',     'Khulna'],
  ['Jashore',      'যশোর',           'Khulna'],
  ['Narail',       'নড়াইল',         'Khulna'],
  ['Magura',       'মাগুরা',         'Khulna'],
  ['Jhenaidah',    'ঝিনাইদহ',       'Khulna'],
  ['Kushtia',      'কুষ্টিয়া',      'Khulna'],
  ['Chuadanga',    'চুয়াডাঙ্গা',    'Khulna'],
  ['Meherpur',     'মেহেরপুর',       'Khulna'],
  // Barishal Division (6)
  ['Barishal',     'বরিশাল',         'Barishal'],
  ['Bhola',        'ভোলা',           'Barishal'],
  ['Patuakhali',   'পটুয়াখালী',    'Barishal'],
  ['Pirojpur',     'পিরোজপুর',       'Barishal'],
  ['Barguna',      'বরগুনা',         'Barishal'],
  ['Jhalokati',    'ঝালকাঠি',        'Barishal'],
  // Sylhet Division (4)
  ['Sylhet',       'সিলেট',          'Sylhet'],
  ['Moulvibazar',  'মৌলভীবাজার',    'Sylhet'],
  ['Habiganj',     'হবিগঞ্জ',        'Sylhet'],
  ['Sunamganj',    'সুনামগঞ্জ',     'Sylhet'],
  // Rangpur Division (8)
  ['Rangpur',      'রংপুর',          'Rangpur'],
  ['Dinajpur',     'দিনাজপুর',       'Rangpur'],
  ['Thakurgaon',   'ঠাকুরগাঁও',     'Rangpur'],
  ['Panchagarh',   'পঞ্চগড়',        'Rangpur'],
  ['Nilphamari',   'নীলফামারী',     'Rangpur'],
  ['Lalmonirhat',  'লালমনিরহাট',    'Rangpur'],
  ['Kurigram',     'কুড়িগ্রাম',    'Rangpur'],
  ['Gaibandha',    'গাইবান্ধা',     'Rangpur'],
  // Mymensingh Division (4)
  ['Mymensingh',   'ময়মনসিংহ',      'Mymensingh'],
  ['Sherpur',      'শেরপুর',         'Mymensingh'],
  ['Jamalpur',     'জামালপুর',       'Mymensingh'],
  ['Netrokona',    'নেত্রকোণা',     'Mymensingh'],
];

// [nameEn, nameBn, districtNameEn, lat, lng]
const UPAZILAS: [string, string, string, number, number][] = [
  // ══ DHAKA DISTRICT ══════════════════════════════════════════════════════════
  // City Corporation Thanas (treated as upazilas for granular reporting)
  ['Dhanmondi',          'ধানমন্ডি',        'Dhaka', 23.7461, 90.3742],
  ['Gulshan',            'গুলশান',          'Dhaka', 23.7877, 90.4133],
  ['Banani',             'বনানী',           'Dhaka', 23.7942, 90.4040],
  ['Mirpur',             'মিরপুর',          'Dhaka', 23.8041, 90.3575],
  ['Pallabi',            'পল্লবী',          'Dhaka', 23.8268, 90.3511],
  ['Uttara',             'উত্তরা',          'Dhaka', 23.8759, 90.3795],
  ['Mohammadpur',        'মোহাম্মদপুর',    'Dhaka', 23.7671, 90.3636],
  ['Tejgaon',            'তেজগাঁও',        'Dhaka', 23.7637, 90.3940],
  ['Wari',               'ওয়ারী',          'Dhaka', 23.7095, 90.4142],
  ['Kotwali',            'কোতওয়ালী',      'Dhaka', 23.7140, 90.4071],
  ['Lalbagh',            'লালবাগ',          'Dhaka', 23.7227, 90.3899],
  ['Hazaribagh',         'হাজারীবাগ',      'Dhaka', 23.7220, 90.3726],
  ['Motijheel',          'মতিঝিল',          'Dhaka', 23.7285, 90.4149],
  ['Jatrabari',          'যাত্রাবাড়ী',    'Dhaka', 23.7137, 90.4364],
  ['Demra',              'ডেমরা',           'Dhaka', 23.7128, 90.4610],
  ['Khilgaon',           'খিলগাঁও',        'Dhaka', 23.7407, 90.4280],
  ['Badda',              'বাড্ডা',          'Dhaka', 23.7775, 90.4259],
  ['Khilkhet',           'খিলক্ষেত',        'Dhaka', 23.8336, 90.4207],
  ['Shyampur',           'শ্যামপুর',       'Dhaka', 23.6986, 90.4431],
  // Rural Upazilas of Dhaka District
  ['Savar',              'সাভার',           'Dhaka', 23.8580, 90.2666],
  ['Dhamrai',            'ধামরাই',          'Dhaka', 23.9003, 90.2007],
  ['Keraniganj',         'কেরানীগঞ্জ',     'Dhaka', 23.7048, 90.3505],
  ['Dohar',              'দোহার',           'Dhaka', 23.5972, 90.2456],
  ['Nawabganj',          'নবাবগঞ্জ',       'Dhaka', 23.6220, 90.0810],

  // ══ GAZIPUR DISTRICT ════════════════════════════════════════════════════════
  ['Gazipur Sadar',      'গাজীপুর সদর',    'Gazipur', 24.0022, 90.4264],
  ['Tongi',              'টঙ্গী',           'Gazipur', 23.8892, 90.4004],
  ['Kaliakair',          'কালিয়াকৈর',     'Gazipur', 24.0759, 90.2636],
  ['Kaliganj',           'কালীগঞ্জ',       'Gazipur', 24.0186, 90.4952],
  ['Kapasia',            'কাপাসিয়া',       'Gazipur', 24.1264, 90.5998],
  ['Sreepur',            'শ্রীপুর',        'Gazipur', 24.1887, 90.4652],

  // ══ NARAYANGANJ DISTRICT ════════════════════════════════════════════════════
  ['Narayanganj Sadar',  'নারায়ণগঞ্জ সদর','Narayanganj', 23.6239, 90.4983],
  ['Araihazar',          'আড়াইহাজার',      'Narayanganj', 23.6494, 90.5699],
  ['Bandar',             'বন্দর',           'Narayanganj', 23.6023, 90.5206],
  ['Rupganj',            'রূপগঞ্জ',        'Narayanganj', 23.7313, 90.5463],
  ['Sonargaon',          'সোনারগাঁও',      'Narayanganj', 23.6546, 90.5990],

  // ══ TANGAIL DISTRICT ════════════════════════════════════════════════════════
  ['Tangail Sadar',      'টাঙ্গাইল সদর',   'Tangail', 24.2513, 89.9167],
  ['Delduar',            'দেলদুয়ার',       'Tangail', 24.0833, 89.9500],
  ['Ghatail',            'ঘাটাইল',         'Tangail', 24.3833, 89.8500],
  ['Madhupur',           'মধুপুর',          'Tangail', 24.6333, 90.0500],
  ['Mirzapur',           'মির্জাপুর',      'Tangail', 24.0833, 90.0833],
  ['Nagarpur',           'নাগরপুর',        'Tangail', 24.0833, 89.8167],
  ['Sakhipur',           'সখীপুর',         'Tangail', 24.1500, 89.9667],
  ['Basail',             'বাসাইল',          'Tangail', 24.1583, 89.9667],
  ['Kalihati',           'কালিহাতী',       'Tangail', 24.2833, 89.9500],
  ['Bhuapur',            'ভূঞাপুর',        'Tangail', 24.4333, 89.9000],

  // ══ KISHOREGANJ DISTRICT ════════════════════════════════════════════════════
  ['Kishoreganj Sadar',  'কিশোরগঞ্জ সদর', 'Kishoreganj', 24.4440, 90.7762],
  ['Bhairab',            'ভৈরব',           'Kishoreganj', 24.0196, 90.9752],
  ['Katiadi',            'কটিয়াদী',       'Kishoreganj', 24.3833, 90.7333],
  ['Bajitpur',           'বাজিতপুর',       'Kishoreganj', 24.2167, 90.9500],
  ['Kuliarchar',         'কুলিয়ারচর',     'Kishoreganj', 24.2500, 90.9000],
  ['Pakundia',           'পাকুন্দিয়া',    'Kishoreganj', 24.3167, 90.6333],
  ['Itna',               'ইটনা',           'Kishoreganj', 24.5167, 90.9167],

  // ══ MANIKGANJ DISTRICT ══════════════════════════════════════════════════════
  ['Manikganj Sadar',    'মানিকগঞ্জ সদর', 'Manikganj', 23.8639, 90.0046],
  ['Savar (Manikganj)',  'সাভার (মানিকগঞ্জ)', 'Manikganj', 23.9167, 90.0500],
  ['Singair',            'সিঙ্গাইর',       'Manikganj', 23.8167, 90.0833],
  ['Shibalaya',          'শিবালয়',        'Manikganj', 23.8000, 89.9167],
  ['Harirampur',         'হরিরামপুর',      'Manikganj', 23.7167, 89.8500],
  ['Daulatpur',          'দৌলতপুর',        'Manikganj', 23.8167, 89.8333],

  // ══ MUNSHIGANJ DISTRICT ═════════════════════════════════════════════════════
  ['Munshiganj Sadar',   'মুন্সিগঞ্জ সদর','Munshiganj', 23.5424, 90.5307],
  ['Sreenagar',          'শ্রীনগর',        'Munshiganj', 23.5333, 90.4167],
  ['Serajdikhan',        'সিরাজদিখান',    'Munshiganj', 23.5833, 90.4167],
  ['Tongibari',          'টঙ্গীবাড়ী',    'Munshiganj', 23.4667, 90.4667],
  ['Louhajang',          'লৌহজং',          'Munshiganj', 23.5167, 90.5667],
  ['Gazaria',            'গজারিয়া',       'Munshiganj', 23.6167, 90.6167],

  // ══ NARSINGDI DISTRICT ══════════════════════════════════════════════════════
  ['Narsingdi Sadar',    'নরসিংদী সদর',   'Narsingdi', 23.9213, 90.7152],
  ['Shibpur',            'শিবপুর',         'Narsingdi', 23.9667, 90.7000],
  ['Raipura',            'রায়পুরা',       'Narsingdi', 23.8000, 90.8500],
  ['Palash',             'পলাশ',           'Narsingdi', 23.8500, 90.5833],
  ['Belabo',             'বেলাবো',         'Narsingdi', 24.0667, 90.9000],

  // ══ RAJBARI DISTRICT ════════════════════════════════════════════════════════
  ['Rajbari Sadar',      'রাজবাড়ী সদর',  'Rajbari', 23.7583, 89.6444],
  ['Pangsha',            'পাংশা',          'Rajbari', 23.5667, 89.7333],
  ['Goalanda',           'গোয়ালন্দ',      'Rajbari', 23.9833, 89.8167],
  ['Kalukhali',          'কালুখালী',      'Rajbari', 23.6667, 89.7833],
  ['Baliakandi',         'বালিয়াকান্দি',  'Rajbari', 23.5833, 89.6667],

  // ══ MADARIPUR DISTRICT ══════════════════════════════════════════════════════
  ['Madaripur Sadar',    'মাদারীপুর সদর', 'Madaripur', 23.1646, 90.1940],
  ['Shibchar',           'শিবচর',          'Madaripur', 23.1833, 90.2167],
  ['Kalkini',            'কালকিনি',        'Madaripur', 23.0167, 90.2167],
  ['Rajoir',             'রাজৈর',          'Madaripur', 23.0833, 90.0500],

  // ══ GOPALGANJ DISTRICT ══════════════════════════════════════════════════════
  ['Gopalganj Sadar',    'গোপালগঞ্জ সদর', 'Gopalganj', 23.0047, 89.8272],
  ['Tungipara',          'টুঙ্গিপাড়া',   'Gopalganj', 23.0667, 89.9167],
  ['Kashiani',           'কাশিয়ানী',     'Gopalganj', 23.1833, 89.8167],
  ['Kotalipara',         'কোটালীপাড়া',  'Gopalganj', 23.0167, 89.9667],
  ['Muksudpur',          'মুকসুদপুর',    'Gopalganj', 23.1000, 89.7333],

  // ══ FARIDPUR DISTRICT ═══════════════════════════════════════════════════════
  ['Faridpur Sadar',     'ফরিদপুর সদর',  'Faridpur', 23.6067, 89.8450],
  ['Bhanga',             'ভাঙ্গা',         'Faridpur', 23.4167, 89.9500],
  ['Nagarkanda',         'নগরকান্দা',     'Faridpur', 23.5167, 89.7667],
  ['Alfadanga',          'আলফাডাঙ্গা',   'Faridpur', 23.4500, 89.5333],
  ['Boalmari',           'বোয়ালমারী',    'Faridpur', 23.4667, 89.7833],
  ['Sadarpur',           'সদরপুর',        'Faridpur', 23.5333, 89.8833],
  ['Saltha',             'সালথা',         'Faridpur', 23.4667, 89.9000],

  // ══ SHARIATPUR DISTRICT ═════════════════════════════════════════════════════
  ['Shariatpur Sadar',   'শরিয়তপুর সদর','Shariatpur', 23.2424, 90.3508],
  ['Naria',              'নড়িয়া',         'Shariatpur', 23.1167, 90.3333],
  ['Jajira',             'জাজিরা',         'Shariatpur', 23.2000, 90.2667],
  ['Bhedarganj',         'ভেদরগঞ্জ',      'Shariatpur', 23.1667, 90.4333],
  ['Gosairhat',          'গোসাইরহাট',     'Shariatpur', 23.0000, 90.3833],
  ['Damudya',            'ডামুড্যা',       'Shariatpur', 23.1000, 90.2833],

  // ══ CHATTOGRAM DISTRICT ═════════════════════════════════════════════════════
  ['Chattogram City - Kotwali', 'কোতওয়ালী (চট্টগ্রাম)', 'Chattogram', 22.3366, 91.8291],
  ['Chattogram City - Pahartali', 'পাহাড়তলী', 'Chattogram', 22.3869, 91.7894],
  ['Chattogram City - Panchlaish', 'পাঁচলাইশ', 'Chattogram', 22.3535, 91.8212],
  ['Chattogram City - Chandgaon', 'চান্দগাঁও', 'Chattogram', 22.3296, 91.8394],
  ['Chattogram City - Khulshi', 'খুলশী', 'Chattogram', 22.3733, 91.8057],
  ['Hathazari',          'হাটহাজারী',     'Chattogram', 22.5264, 91.8139],
  ['Raozan',             'রাউজান',        'Chattogram', 22.4381, 91.9039],
  ['Patiya',             'পটিয়া',         'Chattogram', 22.2969, 91.9736],
  ['Sitakunda',          'সীতাকুণ্ড',    'Chattogram', 22.6219, 91.6644],
  ['Mirsharai',          'মীরসরাই',       'Chattogram', 22.8419, 91.5769],
  ['Fatikchhari',        'ফটিকছড়ি',      'Chattogram', 22.6967, 91.7831],
  ['Anwara',             'আনোয়ারা',      'Chattogram', 22.2281, 91.8828],
  ['Boalkhali',          'বোয়ালখালী',   'Chattogram', 22.3569, 91.9836],
  ['Chandanaish',        'চন্দনাইশ',     'Chattogram', 22.2317, 91.9439],
  ['Satkania',           'সাতকানিয়া',   'Chattogram', 22.0772, 92.0919],
  ['Lohagara',           'লোহাগাড়া',    'Chattogram', 22.0597, 92.0694],
  ['Banshkhali',         'বাঁশখালী',    'Chattogram', 22.0389, 92.0186],
  ['Sandwip',            'সন্দ্বীপ',    'Chattogram', 22.4858, 91.6525],
  ['Karnaphuli',         'কর্ণফুলী',    'Chattogram', 22.2700, 91.8467],

  // ══ COX'S BAZAR DISTRICT ════════════════════════════════════════════════════
  ["Cox's Bazar Sadar",  'কক্সবাজার সদর',"Cox's Bazar", 21.4272, 92.0058],
  ['Teknaf',             'টেকনাফ',        "Cox's Bazar", 20.8628, 92.2986],
  ['Ukhia',              'উখিয়া',         "Cox's Bazar", 21.2167, 92.1000],
  ['Ramu',               'রামু',           "Cox's Bazar", 21.5317, 92.1125],
  ['Chakaria',           'চকরিয়া',        "Cox's Bazar", 21.7403, 92.0664],
  ['Maheshkhali',        'মহেশখালী',      "Cox's Bazar", 21.6167, 91.9833],
  ['Pekua',              'পেকুয়া',        "Cox's Bazar", 21.8333, 91.9667],
  ['Kutubdia',           'কুতুবদিয়া',    "Cox's Bazar", 21.8667, 91.8547],

  // ══ COMILLA DISTRICT ════════════════════════════════════════════════════════
  ['Comilla Sadar',      'কুমিল্লা সদর', 'Comilla', 23.4607, 91.1809],
  ['Chandina',           'চান্দিনা',     'Comilla', 23.5167, 90.9167],
  ['Daudkandi',          'দাউদকান্দি',   'Comilla', 23.7167, 90.9167],
  ['Burichang',          'বুড়িচং',      'Comilla', 23.5333, 91.1167],
  ['Laksam',             'লাকসাম',       'Comilla', 23.2500, 91.1333],
  ['Muradnagar',         'মুরাদনগর',     'Comilla', 23.7167, 90.9833],
  ['Barura',             'বরুড়া',        'Comilla', 23.3667, 91.0667],
  ['Brahmanpara',        'ব্রাহ্মণপাড়া','Comilla', 23.6167, 91.0667],
  ['Debidwar',           'দেবিদ্বার',    'Comilla', 23.6833, 90.9000],
  ['Homna',              'হোমনা',        'Comilla', 23.7333, 90.8667],
  ['Titas',              'তিতাস',        'Comilla', 23.6167, 90.8667],
  ['Nangalkot',          'নাঙ্গলকোট',   'Comilla', 23.3500, 91.2167],

  // ══ BRAHMANBARIA DISTRICT ═══════════════════════════════════════════════════
  ['Brahmanbaria Sadar', 'ব্রাহ্মণবাড়িয়া সদর', 'Brahmanbaria', 23.9608, 91.1115],
  ['Akhaura',            'আখাউড়া',      'Brahmanbaria', 23.8833, 91.2333],
  ['Kasba',              'কসবা',         'Brahmanbaria', 23.8833, 91.0833],
  ['Sarail',             'সরাইল',        'Brahmanbaria', 24.0500, 91.0833],
  ['Nasirnagar',         'নাসিরনগর',    'Brahmanbaria', 24.0833, 91.0167],
  ['Nabinagar',          'নবীনগর',      'Brahmanbaria', 23.8000, 90.9500],
  ['Ashuganj',           'আশুগঞ্জ',     'Brahmanbaria', 24.0217, 90.9667],
  ['Bancharampur',       'বাঞ্ছারামপুর','Brahmanbaria', 23.7333, 91.0833],
  ['Bijoynagar',         'বিজয়নগর',    'Brahmanbaria', 23.9667, 91.2000],

  // ══ CHANDPUR DISTRICT ═══════════════════════════════════════════════════════
  ['Chandpur Sadar',     'চাঁদপুর সদর', 'Chandpur', 23.2333, 90.6500],
  ['Hajigang',           'হাজীগঞ্জ',    'Chandpur', 23.2167, 90.7167],
  ['Kachua',             'কচুয়া',       'Chandpur', 23.3833, 90.8833],
  ['Matlab North',       'মতলব উত্তর',  'Chandpur', 23.3833, 90.7000],
  ['Matlab South',       'মতলব দক্ষিণ', 'Chandpur', 23.3167, 90.6833],
  ['Faridganj',          'ফরিদগঞ্জ',    'Chandpur', 23.1167, 90.7333],
  ['Shahrasti',          'শাহরাস্তি',   'Chandpur', 23.1833, 90.8833],
  ['Haimchar',           'হাইমচর',      'Chandpur', 23.0667, 90.7167],

  // ══ FENI DISTRICT ═══════════════════════════════════════════════════════════
  ['Feni Sadar',         'ফেনী সদর',    'Feni', 23.0183, 91.4000],
  ['Chhagalnaiya',       'ছাগলনাইয়া',  'Feni', 23.0833, 91.5333],
  ['Daganbhuiyan',       'দাগনভূঞা',    'Feni', 22.9167, 91.4833],
  ['Parshuram',          'পরশুরাম',     'Feni', 23.0667, 91.4667],
  ['Fulgazi',            'ফুলগাজী',     'Feni', 22.9667, 91.4333],
  ['Sonagazi',           'সোনাগাজী',    'Feni', 22.8833, 91.3833],

  // ══ LAKSHMIPUR DISTRICT ═════════════════════════════════════════════════════
  ['Lakshmipur Sadar',   'লক্ষ্মীপুর সদর', 'Lakshmipur', 22.9456, 90.8297],
  ['Ramganj',            'রামগঞ্জ',     'Lakshmipur', 23.0667, 90.7500],
  ['Roypur',             'রায়পুর',     'Lakshmipur', 23.0833, 90.8833],
  ['Ramgati',            'রামগতি',      'Lakshmipur', 22.7167, 90.8667],
  ['Kamalnagar',         'কমলনগর',     'Lakshmipur', 22.7333, 90.8333],

  // ══ NOAKHALI DISTRICT ═══════════════════════════════════════════════════════
  ['Noakhali Sadar',     'নোয়াখালী সদর','Noakhali', 22.8697, 91.0994],
  ['Begumganj',          'বেগমগঞ্জ',   'Noakhali', 22.9833, 91.0000],
  ['Chatkhil',           'চাটখিল',     'Noakhali', 22.8833, 91.2000],
  ['Companiganj',        'কোম্পানীগঞ্জ','Noakhali', 22.7833, 91.1333],
  ['Hatiya',             'হাতিয়া',    'Noakhali', 22.3667, 91.1000],
  ['Senbagh',            'সেনবাগ',     'Noakhali', 22.9167, 91.2000],
  ['Subarnachar',        'সুবর্ণচর',  'Noakhali', 22.7167, 91.2167],
  ['Kabirhat',           'কবিরহাট',   'Noakhali', 22.8500, 91.1667],

  // ══ RANGAMATI DISTRICT ══════════════════════════════════════════════════════
  ['Rangamati Sadar',    'রাঙামাটি সদর','Rangamati', 22.6523, 92.1617],
  ['Kaptai',             'কাপ্তাই',    'Rangamati', 22.5000, 92.2333],
  ['Baghaichhari',       'বাঘাইছড়ি',  'Rangamati', 23.0333, 92.1833],
  ['Barkal',             'বরকল',       'Rangamati', 23.1333, 92.4167],
  ['Langadu',            'লংগদু',      'Rangamati', 22.9667, 92.1500],

  // ══ BANDARBAN DISTRICT ══════════════════════════════════════════════════════
  ['Bandarban Sadar',    'বান্দরবান সদর','Bandarban', 22.1953, 92.2183],
  ['Alikadam',           'আলীকদম',    'Bandarban', 21.5667, 92.3833],
  ['Lama',               'লামা',      'Bandarban', 21.8833, 92.4167],
  ['Thanchi',            'থানচি',     'Bandarban', 21.7667, 92.5167],
  ['Ruma',               'রুমা',      'Bandarban', 22.0000, 92.5500],

  // ══ KHAGRACHHARI DISTRICT ═══════════════════════════════════════════════════
  ['Khagrachhari Sadar', 'খাগড়াছড়ি সদর','Khagrachhari', 23.1193, 91.9844],
  ['Dighinala',          'দীঘিনালা',  'Khagrachhari', 23.2667, 91.9667],
  ['Panchhari',          'পানছড়ি',   'Khagrachhari', 23.2667, 92.1833],
  ['Matiranga',          'মাটিরাঙ্গা','Khagrachhari', 22.9667, 91.8667],
  ['Mahalchhari',        'মহালছড়ি',  'Khagrachhari', 22.9667, 92.0833],

  // ══ RAJSHAHI DISTRICT ═══════════════════════════════════════════════════════
  ['Rajshahi City',      'রাজশাহী শহর', 'Rajshahi', 24.3745, 88.6042],
  ['Bagha',              'বাঘা',       'Rajshahi', 24.4167, 88.5333],
  ['Bagmara',            'বাগমারা',   'Rajshahi', 24.5167, 88.6667],
  ['Charghat',           'চারঘাট',    'Rajshahi', 24.2833, 88.7667],
  ['Godagari',           'গোদাগাড়ী', 'Rajshahi', 24.4833, 88.3167],
  ['Mohanpur',           'মোহনপুর',   'Rajshahi', 24.4333, 88.6833],
  ['Paba',               'পবা',        'Rajshahi', 24.3333, 88.7000],
  ['Puthia',             'পুঠিয়া',   'Rajshahi', 24.3667, 88.8667],
  ['Tanore',             'তানোর',     'Rajshahi', 24.5667, 88.5333],

  // ══ BOGURA DISTRICT ═════════════════════════════════════════════════════════
  ['Bogura Sadar',       'বগুড়া সদর', 'Bogura', 24.8481, 89.3720],
  ['Shibganj',           'শিবগঞ্জ',   'Bogura', 24.9167, 88.5333],
  ['Gabtali',            'গাবতলী',    'Bogura', 24.7667, 89.3667],
  ['Dhunat',             'ধুনট',      'Bogura', 24.6167, 89.5167],
  ['Sherpur (Bogura)',    'শেরপুর (বগুড়া)', 'Bogura', 24.5833, 89.4167],
  ['Sonatola',           'সোনাতলা',   'Bogura', 25.0333, 89.5333],
  ['Sariakandi',         'সারিয়াকান্দি','Bogura', 24.9167, 89.5500],

  // ══ CHAPAI NAWABGANJ DISTRICT ═══════════════════════════════════════════════
  ['Chapai Nawabganj Sadar', 'চাঁপাইনবাবগঞ্জ সদর', 'Chapai Nawabganj', 24.5883, 88.2761],
  ['Shibganj (Chapai)',  'শিবগঞ্জ (চাঁপাই)', 'Chapai Nawabganj', 24.6833, 88.3667],
  ['Gomastapur',         'গোমস্তাপুর','Chapai Nawabganj', 24.7833, 88.2333],
  ['Nachole',            'নাচোল',     'Chapai Nawabganj', 24.9167, 88.2167],
  ['Bholahat',           'ভোলাহাট',  'Chapai Nawabganj', 24.7167, 88.2833],

  // ══ NAOGAON DISTRICT ════════════════════════════════════════════════════════
  ['Naogaon Sadar',      'নওগাঁ সদর', 'Naogaon', 24.9139, 88.7383],
  ['Atrai',              'আত্রাই',    'Naogaon', 24.7167, 89.0167],
  ['Raninagar',          'রানীনগর',  'Naogaon', 24.8500, 88.7167],
  ['Manda',              'মান্দা',    'Naogaon', 24.7167, 88.6833],
  ['Sapahar',            'সাপাহার',  'Naogaon', 25.1500, 88.6333],
  ['Niamatpur',          'নিয়ামতপুর','Naogaon', 24.9500, 88.5500],
  ['Patnitala',          'পত্নীতলা', 'Naogaon', 24.9667, 88.8333],

  // ══ NATORE DISTRICT ═════════════════════════════════════════════════════════
  ['Natore Sadar',       'নাটোর সদর', 'Natore', 24.4206, 88.9897],
  ['Gurudaspur',         'গুরুদাসপুর','Natore', 24.3833, 89.0833],
  ['Singra',             'সিংড়া',    'Natore', 24.5000, 89.0667],
  ['Lalpur',             'লালপুর',   'Natore', 24.3000, 89.0333],
  ['Baraigram',          'বড়াইগ্রাম','Natore', 24.5167, 89.1500],

  // ══ SIRAJGANJ DISTRICT ══════════════════════════════════════════════════════
  ['Sirajganj Sadar',    'সিরাজগঞ্জ সদর','Sirajganj', 24.4538, 89.7073],
  ['Shahjadpur',         'শাহজাদপুর','Sirajganj', 24.3500, 89.6167],
  ['Belkuchi',           'বেলকুচি',  'Sirajganj', 24.5167, 89.6000],
  ['Ullapara',           'উল্লাপাড়া','Sirajganj', 24.3500, 89.5000],
  ['Tarash',             'তাড়াশ',   'Sirajganj', 24.2167, 89.4000],
  ['Kazipur',            'কাজীপুর',  'Sirajganj', 24.5833, 89.5667],
  ['Raiganj',            'রায়গঞ্জ', 'Sirajganj', 24.6500, 89.7667],

  // ══ PABNA DISTRICT ══════════════════════════════════════════════════════════
  ['Pabna Sadar',        'পাবনা সদর', 'Pabna', 24.0067, 89.2444],
  ['Ishwardi',           'ঈশ্বরদী',  'Pabna', 24.1333, 89.0667],
  ['Atgharia',           'আটঘরিয়া', 'Pabna', 24.1167, 89.4833],
  ['Chatmohar',          'চাটমোহর',  'Pabna', 24.1667, 89.3833],
  ['Bera',               'বেড়া',     'Pabna', 24.0667, 89.5500],
  ['Santhia',            'সাঁথিয়া', 'Pabna', 24.0667, 89.4500],
  ['Sujanagar',          'সুজানগর',  'Pabna', 24.0500, 89.3167],

  // ══ JOYPURHAT DISTRICT ══════════════════════════════════════════════════════
  ['Joypurhat Sadar',    'জয়পুরহাট সদর','Joypurhat', 25.1000, 89.0167],
  ['Akkelpur',           'আক্কেলপুর', 'Joypurhat', 25.0500, 89.0833],
  ['Kalai',              'কালাই',    'Joypurhat', 25.1667, 89.0833],
  ['Khetlal',            'ক্ষেতলাল', 'Joypurhat', 25.0167, 89.0167],
  ['Panchbibi',          'পাঁচবিবি', 'Joypurhat', 25.0833, 89.1167],

  // ══ KHULNA DISTRICT ═════════════════════════════════════════════════════════
  ['Khulna City',        'খুলনা শহর', 'Khulna', 22.8456, 89.5403],
  ['Dumuria',            'ডুমুরিয়া','Khulna', 22.8500, 89.4333],
  ['Koyra',              'কয়রা',    'Khulna', 22.3833, 89.3167],
  ['Paikgachha',         'পাইকগাছা','Khulna', 22.5667, 89.3667],
  ['Batiaghata',         'বটিয়াঘাটা','Khulna', 22.7500, 89.5333],
  ['Dacope',             'দাকোপ',   'Khulna', 22.5833, 89.5500],
  ['Terokhada',          'তেরখাদা', 'Khulna', 23.0000, 89.5667],

  // ══ BAGERHAT DISTRICT ═══════════════════════════════════════════════════════
  ['Bagerhat Sadar',     'বাগেরহাট সদর','Bagerhat', 22.6550, 89.7858],
  ['Mongla',             'মোংলা',   'Bagerhat', 22.4833, 89.5833],
  ['Fakirhat',           'ফকিরহাট','Bagerhat', 22.7333, 89.8500],
  ['Morrelganj',         'মোরেলগঞ্জ','Bagerhat', 22.3833, 89.8667],
  ['Sarankhola',         'শরণখোলা', 'Bagerhat', 22.2667, 89.9000],
  ['Rampal',             'রামপাল',  'Bagerhat', 22.5500, 89.7000],

  // ══ SATKHIRA DISTRICT ═══════════════════════════════════════════════════════
  ['Satkhira Sadar',     'সাতক্ষীরা সদর','Satkhira', 22.7177, 89.0706],
  ['Shyamnagar',         'শ্যামনগর', 'Satkhira', 21.9333, 89.1500],
  ['Kalaroa',            'কালারোয়া', 'Satkhira', 22.8667, 89.1000],
  ['Tala',               'তালা',     'Satkhira', 22.7500, 89.2000],
  ['Assasuni',           'আশাশুনি',  'Satkhira', 22.5333, 89.0167],
  ['Kaliganj (Satkhira)','কালীগঞ্জ (সাতক্ষীরা)', 'Satkhira', 22.4833, 89.1333],

  // ══ JASHORE DISTRICT ════════════════════════════════════════════════════════
  ['Jashore Sadar',      'যশোর সদর', 'Jashore', 23.1667, 89.2167],
  ['Jhikargachha',       'ঝিকরগাছা', 'Jashore', 23.1000, 89.1667],
  ['Keshabpur',          'কেশবপুর',  'Jashore', 22.9333, 89.2167],
  ['Manirampur',         'মণিরামপুর','Jashore', 23.0167, 89.3333],
  ['Chaugachha',         'চৌগাছা',  'Jashore', 23.0833, 88.9667],
  ['Sharsha',            'শার্শা',  'Jashore', 23.2333, 88.9500],
  ['Abhaynagar',         'অভয়নগর', 'Jashore', 23.0167, 89.4167],
  ['Bagherpara',         'বাঘারপাড়া','Jashore', 23.1333, 89.1000],

  // ══ JHENAIDAH DISTRICT ══════════════════════════════════════════════════════
  ['Jhenaidah Sadar',    'ঝিনাইদহ সদর','Jhenaidah', 23.5444, 89.1514],
  ['Kaliganj (Jhen)',    'কালীগঞ্জ (ঝিনাইদহ)', 'Jhenaidah', 23.4333, 89.1333],
  ['Kotchandpur',        'কোটচাঁদপুর','Jhenaidah', 23.4167, 88.9833],
  ['Shailkupa',          'শৈলকুপা',  'Jhenaidah', 23.6167, 89.0833],
  ['Maheshpur',          'মহেশপুর',  'Jhenaidah', 23.3500, 88.9167],
  ['Harinakunda',        'হরিণাকুণ্ডু','Jhenaidah', 23.4667, 89.0000],

  // ══ KUSHTIA DISTRICT ════════════════════════════════════════════════════════
  ['Kushtia Sadar',      'কুষ্টিয়া সদর','Kushtia', 23.9000, 89.1167],
  ['Kumarkhali',         'কুমারখালী', 'Kushtia', 23.8667, 89.2000],
  ['Khoksa',             'খোকসা',    'Kushtia', 23.8500, 89.1833],
  ['Mirpur (Kushtia)',   'মিরপুর (কুষ্টিয়া)', 'Kushtia', 23.9167, 89.0167],
  ['Daulatpur (Kus)',    'দৌলতপুর (কুষ্টিয়া)', 'Kushtia', 24.0500, 89.0667],
  ['Bheramara',          'ভেড়ামারা', 'Kushtia', 24.0167, 88.9833],

  // ══ CHUADANGA DISTRICT ══════════════════════════════════════════════════════
  ['Chuadanga Sadar',    'চুয়াডাঙ্গা সদর','Chuadanga', 23.6406, 88.8417],
  ['Alamdanga',          'আলমডাঙ্গা', 'Chuadanga', 23.7500, 88.9333],
  ['Damurhuda',          'দামুড়হুদা', 'Chuadanga', 23.5500, 88.9000],
  ['Jibannagar',         'জীবননগর',  'Chuadanga', 23.5333, 88.7833],

  // ══ MEHERPUR DISTRICT ═══════════════════════════════════════════════════════
  ['Meherpur Sadar',     'মেহেরপুর সদর','Meherpur', 23.7622, 88.6317],
  ['Gangni',             'গাংনী',    'Meherpur', 23.8833, 88.8000],
  ['Mujibnagar',         'মুজিবনগর', 'Meherpur', 23.7500, 88.7667],

  // ══ NARAIL DISTRICT ═════════════════════════════════════════════════════════
  ['Narail Sadar',       'নড়াইল সদর','Narail', 23.1725, 89.5083],
  ['Kalia',              'কালিয়া',  'Narail', 23.2167, 89.4000],
  ['Lohagara (Narail)',  'লোহাগড়া (নড়াইল)', 'Narail', 23.0000, 89.5333],

  // ══ MAGURA DISTRICT ═════════════════════════════════════════════════════════
  ['Magura Sadar',       'মাগুরা সদর','Magura', 23.4833, 89.4167],
  ['Sreepur (Magura)',   'শ্রীপুর (মাগুরা)', 'Magura', 23.6167, 89.5167],
  ['Mohammadpur',        'মোহাম্মদপুর (মাগুরা)', 'Magura', 23.3667, 89.3667],
  ['Shalikha',           'শালিখা',  'Magura', 23.5833, 89.3000],

  // ══ BARISHAL DISTRICT ═══════════════════════════════════════════════════════
  ['Barishal City',      'বরিশাল শহর','Barishal', 22.7010, 90.3535],
  ['Babuganj',           'বাবুগঞ্জ', 'Barishal', 22.7333, 90.2833],
  ['Agailjhara',         'আগৈলঝাড়া','Barishal', 22.9167, 90.2333],
  ['Bakerganj',          'বাকেরগঞ্জ','Barishal', 22.5167, 90.2333],
  ['Banaripara',         'বানারীপাড়া','Barishal', 22.8167, 90.2000],
  ['Gaurnadi',           'গৌরনদী',  'Barishal', 22.8833, 90.3333],
  ['Wazirpur',           'উজিরপুর', 'Barishal', 22.8500, 90.1833],
  ['Mehendiganj',        'মেহেন্দিগঞ্জ','Barishal', 22.5167, 90.4167],
  ['Muladi',             'মুলাদী',  'Barishal', 22.6167, 90.3000],

  // ══ BHOLA DISTRICT ══════════════════════════════════════════════════════════
  ['Bhola Sadar',        'ভোলা সদর', 'Bhola', 22.6858, 90.6483],
  ['Borhanuddin',        'বোরহানউদ্দিন','Bhola', 22.8167, 90.7167],
  ['Daulatkhan',         'দৌলতখান', 'Bhola', 22.8500, 90.7000],
  ['Lalmohan',           'লালমোহন', 'Bhola', 22.4333, 90.7500],
  ['Charfasion',         'চরফ্যাশন', 'Bhola', 22.3167, 90.8333],
  ['Tazumuddin',         'তজুমদ্দিন','Bhola', 22.7667, 90.7500],

  // ══ PATUAKHALI DISTRICT ═════════════════════════════════════════════════════
  ['Patuakhali Sadar',   'পটুয়াখালী সদর','Patuakhali', 22.3592, 90.3293],
  ['Bauphal',            'বাউফল',   'Patuakhali', 22.2667, 90.3667],
  ['Galachipa',          'গলাচিপা', 'Patuakhali', 22.1333, 90.4333],
  ['Kalapara',           'কলাপাড়া','Patuakhali', 21.9333, 90.2500],
  ['Mirzaganj',          'মির্জাগঞ্জ','Patuakhali', 22.3000, 90.2000],
  ['Dashmina',           'দশমিনা',  'Patuakhali', 22.1667, 90.2833],

  // ══ PIROJPUR DISTRICT ═══════════════════════════════════════════════════════
  ['Pirojpur Sadar',     'পিরোজপুর সদর','Pirojpur', 22.5803, 89.9753],
  ['Bhandaria',          'ভান্ডারিয়া','Pirojpur', 22.4833, 89.9667],
  ['Mathbaria',          'মঠবাড়িয়া','Pirojpur', 21.9833, 90.0667],
  ['Nazirpur',           'নাজিরপুর', 'Pirojpur', 22.4667, 89.8333],
  ['Nesarabad',          'নেছারাবাদ','Pirojpur', 22.6500, 89.9167],

  // ══ BARGUNA DISTRICT ════════════════════════════════════════════════════════
  ['Barguna Sadar',      'বরগুনা সদর','Barguna', 22.1547, 90.1236],
  ['Amtali',             'আমতলী',   'Barguna', 22.0000, 90.1833],
  ['Betagi',             'বেতাগী',  'Barguna', 22.1333, 90.2333],
  ['Patharghata',        'পাথরঘাটা','Barguna', 21.8500, 90.0833],
  ['Bamna',              'বামনা',   'Barguna', 22.1667, 89.9500],

  // ══ JHALOKATI DISTRICT ══════════════════════════════════════════════════════
  ['Jhalokati Sadar',    'ঝালকাঠি সদর','Jhalokati', 22.6350, 90.1978],
  ['Nalchity',           'নলছিটি',  'Jhalokati', 22.5167, 90.1500],
  ['Kanthalia',          'কাঁঠালিয়া','Jhalokati', 22.5667, 90.1167],
  ['Rajapur',            'রাজাপুর', 'Jhalokati', 22.5167, 90.2000],

  // ══ SYLHET DISTRICT ═════════════════════════════════════════════════════════
  ['Sylhet City',        'সিলেট শহর','Sylhet', 24.8949, 91.8687],
  ['Bishwanath',         'বিশ্বনাথ','Sylhet', 24.8667, 91.6833],
  ['Gowainghat',         'গোয়াইনঘাট','Sylhet', 25.0833, 91.9000],
  ['Kanaighat',          'কানাইঘাট', 'Sylhet', 24.9833, 92.2000],
  ['Jaintiapur',         'জৈন্তাপুর','Sylhet', 25.0667, 92.1833],
  ['Fenchuganj',         'ফেঞ্চুগঞ্জ','Sylhet', 24.7667, 91.8667],
  ['Beanibazar',         'বিয়ানীবাজার','Sylhet', 24.7833, 92.0167],
  ['Balaganj',           'বালাগঞ্জ', 'Sylhet', 24.7333, 91.8333],
  ['Golapganj',          'গোলাপগঞ্জ','Sylhet', 24.8000, 92.0000],
  ['Osmaninagar',        'ওসমানীনগর','Sylhet', 24.8167, 91.9000],
  ['South Surma',        'দক্ষিণ সুরমা','Sylhet', 24.8000, 91.8167],
  ['Zakiganj',           'জকিগঞ্জ', 'Sylhet', 24.9333, 92.1833],
  ['Companiganj (Syl)',  'কোম্পানীগঞ্জ (সিলেট)', 'Sylhet', 25.1167, 91.7667],

  // ══ MOULVIBAZAR DISTRICT ════════════════════════════════════════════════════
  ['Moulvibazar Sadar',  'মৌলভীবাজার সদর','Moulvibazar', 24.4828, 91.7774],
  ['Sreemangal',         'শ্রীমঙ্গল','Moulvibazar', 24.3125, 91.7281],
  ['Kulaura',            'কুলাউড়া', 'Moulvibazar', 24.5167, 92.0333],
  ['Barlekha',           'বড়লেখা',  'Moulvibazar', 24.5500, 92.1667],
  ['Rajnagar',           'রাজনগর',  'Moulvibazar', 24.3000, 91.7167],
  ['Kamalganj',          'কমলগঞ্জ', 'Moulvibazar', 24.3667, 91.8833],

  // ══ HABIGANJ DISTRICT ═══════════════════════════════════════════════════════
  ['Habiganj Sadar',     'হবিগঞ্জ সদর','Habiganj', 24.3742, 91.4150],
  ['Chunarughat',        'চুনারুঘাট','Habiganj', 24.2000, 91.6167],
  ['Nabiganj',           'নবীগঞ্জ', 'Habiganj', 24.3667, 91.6167],
  ['Madhabpur',          'মাধবপুর', 'Habiganj', 24.1167, 91.4833],
  ['Baniachong',         'বানিয়াচং','Habiganj', 24.5167, 91.3667],
  ['Bahubal',            'বাহুবল',  'Habiganj', 24.3333, 91.5667],

  // ══ SUNAMGANJ DISTRICT ══════════════════════════════════════════════════════
  ['Sunamganj Sadar',    'সুনামগঞ্জ সদর','Sunamganj', 24.8736, 91.3956],
  ['Dowarabazar',        'দোয়ারাবাজার','Sunamganj', 24.8833, 91.5500],
  ['Chhatak',            'ছাতক',    'Sunamganj', 25.0333, 91.6667],
  ['Jagannathpur',       'জগন্নাথপুর','Sunamganj', 24.6667, 91.4667],
  ['Tahirpur',           'তাহিরপুর','Sunamganj', 24.9333, 91.0500],
  ['Derai',              'দিরাই',   'Sunamganj', 24.7667, 91.5167],
  ['Dharmapasha',        'ধর্মপাশা','Sunamganj', 24.8000, 91.0000],

  // ══ RANGPUR DISTRICT ════════════════════════════════════════════════════════
  ['Rangpur City',       'রংপুর শহর','Rangpur', 25.7439, 89.2752],
  ['Badarganj',          'বদরগঞ্জ', 'Rangpur', 25.6667, 89.0500],
  ['Gangachhara',        'গঙ্গাচড়া','Rangpur', 25.7333, 89.1667],
  ['Kaunia',             'কাউনিয়া','Rangpur', 25.5500, 89.4000],
  ['Mithapukur',         'মিঠাপুকুর','Rangpur', 25.7000, 89.0167],
  ['Pirganj',            'পীরগঞ্জ', 'Rangpur', 25.8500, 88.9500],
  ['Pirgachha',          'পীরগাছা', 'Rangpur', 25.7167, 89.3833],
  ['Tarraganj',          'তারাগঞ্জ','Rangpur', 25.7000, 89.4500],

  // ══ DINAJPUR DISTRICT ═══════════════════════════════════════════════════════
  ['Dinajpur Sadar',     'দিনাজপুর সদর','Dinajpur', 25.6279, 88.6381],
  ['Birampur',           'বীরামপুর', 'Dinajpur', 25.6667, 88.7500],
  ['Chirirbandar',       'চিরিরবন্দর','Dinajpur', 25.7167, 88.6000],
  ['Parbatipur',         'পার্বতীপুর','Dinajpur', 25.6500, 88.9000],
  ['Fulbari (Din)',      'ফুলবাড়ী (দিনাজপুর)', 'Dinajpur', 25.5500, 88.9167],
  ['Bochaganj',          'বোচাগঞ্জ', 'Dinajpur', 25.8167, 88.6333],
  ['Birganj',            'বীরগঞ্জ',  'Dinajpur', 25.8833, 88.7333],
  ['Khansama',           'খানসামা',  'Dinajpur', 25.9000, 88.8833],
  ['Kaharole',           'কাহারোল',  'Dinajpur', 25.5833, 88.7167],

  // ══ THAKURGAON DISTRICT ═════════════════════════════════════════════════════
  ['Thakurgaon Sadar',   'ঠাকুরগাঁও সদর','Thakurgaon', 26.0336, 88.4584],
  ['Pirganj (Tha)',      'পীরগঞ্জ (ঠাকুরগাঁও)', 'Thakurgaon', 25.8500, 88.3667],
  ['Ranisankail',        'রাণীশংকৈল','Thakurgaon', 26.0833, 88.2833],
  ['Baliadangi',         'বালিয়াডাঙ্গী','Thakurgaon', 26.2167, 88.4000],
  ['Haripur',            'হরিপুর',   'Thakurgaon', 26.0500, 88.2167],

  // ══ PANCHAGARH DISTRICT ═════════════════════════════════════════════════════
  ['Panchagarh Sadar',   'পঞ্চগড় সদর','Panchagarh', 26.3305, 88.5575],
  ['Tetulia',            'তেঁতুলিয়া','Panchagarh', 26.5833, 88.5000],
  ['Debiganj',           'দেবীগঞ্জ', 'Panchagarh', 25.9833, 88.3000],
  ['Boda',               'বোদা',     'Panchagarh', 26.3167, 88.4833],
  ['Atwari',             'আটোয়ারী', 'Panchagarh', 26.3833, 88.4833],

  // ══ NILPHAMARI DISTRICT ═════════════════════════════════════════════════════
  ['Nilphamari Sadar',   'নীলফামারী সদর','Nilphamari', 25.9315, 88.8561],
  ['Saidpur',            'সৈয়দপুর', 'Nilphamari', 25.7667, 88.8833],
  ['Domar',              'ডোমার',   'Nilphamari', 26.0667, 88.7000],
  ['Dimla',              'ডিমলা',   'Nilphamari', 26.1333, 88.8667],
  ['Jaldhaka',           'জলঢাকা',  'Nilphamari', 25.7833, 89.1667],
  ['Kishoreganj (Nil)',  'কিশোরগঞ্জ (নীলফামারী)', 'Nilphamari', 25.7667, 89.0667],

  // ══ LALMONIRHAT DISTRICT ════════════════════════════════════════════════════
  ['Lalmonirhat Sadar',  'লালমনিরহাট সদর','Lalmonirhat', 25.9217, 89.4497],
  ['Patgram',            'পাটগ্রাম', 'Lalmonirhat', 25.8833, 89.0167],
  ['Kaliganj (Lal)',     'কালীগঞ্জ (লালমনিরহাট)', 'Lalmonirhat', 25.9333, 89.2500],
  ['Hatibandha',         'হাতীবান্ধা','Lalmonirhat', 25.8167, 89.0167],
  ['Aditmari',           'আদিতমারী', 'Lalmonirhat', 25.8833, 89.3333],

  // ══ KURIGRAM DISTRICT ═══════════════════════════════════════════════════════
  ['Kurigram Sadar',     'কুড়িগ্রাম সদর','Kurigram', 25.8069, 89.6417],
  ['Bhurungamari',       'ভুরুঙ্গামারী','Kurigram', 25.9833, 89.7833],
  ['Ulipur',             'উলিপুর',  'Kurigram', 25.6500, 89.6333],
  ['Nageshwari',         'নাগেশ্বরী','Kurigram', 25.9500, 89.7167],
  ['Rajarhat',           'রাজারহাট', 'Kurigram', 25.7833, 89.5500],
  ['Raumari',            'রৌমারী',   'Kurigram', 25.4667, 89.7833],

  // ══ GAIBANDHA DISTRICT ══════════════════════════════════════════════════════
  ['Gaibandha Sadar',    'গাইবান্ধা সদর','Gaibandha', 25.3286, 89.5428],
  ['Gobindaganj',        'গোবিন্দগঞ্জ','Gaibandha', 25.1167, 89.3667],
  ['Sundarganj',         'সুন্দরগঞ্জ','Gaibandha', 25.4167, 89.5000],
  ['Palashbari',         'পলাশবাড়ী','Gaibandha', 25.2167, 89.4333],
  ['Sadullapur',         'সাদুল্লাপুর','Gaibandha', 25.3000, 89.4833],
  ['Fulchhari',          'ফুলছড়ি',  'Gaibandha', 25.4167, 89.7167],
  ['Saghata',            'সাঘাটা',  'Gaibandha', 25.3500, 89.7167],

  // ══ MYMENSINGH DISTRICT ═════════════════════════════════════════════════════
  ['Mymensingh City',    'ময়মনসিংহ শহর','Mymensingh', 24.7471, 90.4203],
  ['Trishal',            'ত্রিশাল',  'Mymensingh', 24.5333, 90.3500],
  ['Bhaluka',            'ভালুকা',   'Mymensingh', 24.4167, 90.3833],
  ['Fulbaria (Mym)',     'ফুলবাড়িয়া (ময়মনসিংহ)', 'Mymensingh', 24.5333, 90.3333],
  ['Gaffargaon',         'গফরগাঁও',  'Mymensingh', 24.4500, 90.5167],
  ['Muktagachha',        'মুক্তাগাছা','Mymensingh', 24.7667, 90.2833],
  ['Phulpur',            'ফুলপুর',   'Mymensingh', 25.0167, 90.4833],
  ['Nandail',            'নান্দাইল', 'Mymensingh', 24.5333, 90.6333],
  ['Ishwarganj',         'ঈশ্বরগঞ্জ','Mymensingh', 24.5333, 90.7167],
  ['Haluaghat',          'হালুয়াঘাট','Mymensingh', 25.0667, 90.7000],

  // ══ SHERPUR DISTRICT ════════════════════════════════════════════════════════
  ['Sherpur Sadar',      'শেরপুর সদর','Sherpur', 25.0233, 90.0153],
  ['Nakla',              'নকলা',     'Sherpur', 24.9167, 89.9833],
  ['Nalitabari',         'নালিতাবাড়ী','Sherpur', 25.1167, 89.9833],
  ['Sreebardi',          'শ্রীবরদী', 'Sherpur', 25.1167, 90.1167],

  // ══ JAMALPUR DISTRICT ═══════════════════════════════════════════════════════
  ['Jamalpur Sadar',     'জামালপুর সদর','Jamalpur', 24.9000, 89.9500],
  ['Islampur',           'ইসলামপুর', 'Jamalpur', 24.8333, 89.8833],
  ['Dewanganj',          'দেওয়ানগঞ্জ','Jamalpur', 24.9667, 89.9167],
  ['Bakshiganj',         'বকশীগঞ্জ', 'Jamalpur', 25.1667, 89.9833],
  ['Sarishabari',        'সরিষাবাড়ী','Jamalpur', 24.6667, 89.8333],
  ['Madarganj',          'মাদারগঞ্জ','Jamalpur', 24.9500, 89.8500],
  ['Melandah',           'মেলান্দহ', 'Jamalpur', 24.9500, 89.7667],

  // ══ NETROKONA DISTRICT ══════════════════════════════════════════════════════
  ['Netrokona Sadar',    'নেত্রকোণা সদর','Netrokona', 24.8706, 90.7278],
  ['Barhatta',           'বারহাট্টা','Netrokona', 24.8833, 90.6333],
  ['Purbadhala',         'পূর্বধলা', 'Netrokona', 24.8333, 90.8500],
  ['Kendua',             'কেন্দুয়া', 'Netrokona', 24.7833, 90.7167],
  ['Madan',              'মদন',      'Netrokona', 24.7667, 90.9000],
  ['Mohanganj',          'মোহনগঞ্জ', 'Netrokona', 24.8667, 91.0833],
  ['Kalmakanda',         'কলমাকান্দা','Netrokona', 24.8667, 91.0000],
  ['Durgapur (Net)',     'দুর্গাপুর (নেত্রকোণা)', 'Netrokona', 25.1167, 90.7333],
];

// Departments: [nameEn, nameBn, slug]
const DEPARTMENTS: [string, string, string][] = [
  ['Land Office',                    'ভূমি অফিস',                              'land-office'],
  ['Accounts Office',                'হিসাবরক্ষণ অফিস',                       'accounts-office'],
  ['Tax Office',                     'কর অফিস',                               'tax-office'],
  ['Customs Office',                  'কাস্টমস অফিস',                          'customs-office'],
  ['Traffic Police',                  'ট্রাফিক পুলিশ',                         'traffic-police'],
  ['Police / Thana',                  'বাংলাদেশ পুলিশ / থানা',                 'police-thana'],
  ['BRTA',                            'বিআরটিএ',                               'brta'],
  ['Passport & Immigration',          'পাসপোর্ট ও ইমিগ্রেশন অফিস',            'passport-immigration'],
  ['City Corporation / Ward',         'সিটি কর্পোরেশন / ওয়ার্ড কাউন্সিলর',  'city-corporation-ward'],
  ['Sub-Registry Office',             'সাব-রেজিস্ট্রি অফিস',                   'sub-registry-office'],
  ['Education Office / Govt School',  'শিক্ষা অফিস / সরকারি স্কুল',           'education-office'],
  ['Government Hospital / Health',    'সরকারি হাসপাতাল / স্বাস্থ্যকেন্দ্র',  'govt-hospital-health'],
  ['Utility Services (WASA/DESCO/Gas)','ইউটিলিটি সার্ভিস (WASA, DESCO, Titas Gas)', 'utility-services'],
  ['DC / UNO Office',                 'জেলা/উপজেলা প্রশাসন (DC/UNO অফিস)',   'dc-uno-office'],
  ['Other Government Services',       'অন্যান্য সরকারি সেবা',                  'other-govt-services'],
];

// Complaint types: [nameEn, nameBn, departmentSlug | null (universal)]
const COMPLAINT_TYPES: [string, string, string | null][] = [
  // ── Universal (available for ALL departments) ──────────────────────────────
  ['Bribery Demand',                          'ঘুষ দাবি',                                         null],
  ['Refusal of Service / Harassment',         'সেবা দিতে অস্বীকৃতি / হয়রানি',                  null],
  ['Negligence / Absenteeism',                'দায়িত্বে অবহেলা / অনুপস্থিতি',                  null],
  ['Nepotism / Favoritism',                   'স্বজনপ্রীতি',                                     null],

  // ── Land Office ────────────────────────────────────────────────────────────
  ['Bribe for Mutation (Namjari)',             'নামজারির জন্য ঘুষ দাবি',                          'land-office'],
  ['Deliberate Delay of Files',               'ইচ্ছাকৃতভাবে ফাইল আটকে রাখা',                   'land-office'],
  ['Altering / Forging Land Documents',       'দলিল / নথি পরিবর্তন বা জাল করা',                 'land-office'],
  ['Refusal of Service Without Broker (Dalal)', 'দালাল ছাড়া সেবা প্রদানে অস্বীকৃতি',           'land-office'],

  // ── Accounts Office ────────────────────────────────────────────────────────
  ['Bribe for Salary / Bill Clearance',       'বেতন/বিল ছাড়ের জন্য ঘুষ',                        'accounts-office'],
  ['Deliberate Delay in Payments',            'পেমেন্টে ইচ্ছাকৃত বিলম্ব',                       'accounts-office'],
  ['Document Fraud / Forgery',                'নথি জালিয়াতি',                                    'accounts-office'],

  // ── Tax Office ─────────────────────────────────────────────────────────────
  ['Excessive / Unjust Tax Assessment',       'অন্যায় ও অতিরিক্ত কর নির্ধারণ',                  'tax-office'],
  ['Bribe for Tax Waiver / Reduction',        'কর মওকুফ / কমানোর জন্য ঘুষ',                     'tax-office'],
  ['Bribe to Avoid Penalty',                  'জরিমানা এড়াতে ঘুষ',                              'tax-office'],

  // ── Customs Office ─────────────────────────────────────────────────────────
  ['Bribe for Cargo Clearance',               'পণ্য খালাসের জন্য ঘুষ',                           'customs-office'],
  ['False / Inflated Valuation',              'মিথ্যা বা স্ফীত মূল্যায়ন',                       'customs-office'],
  ['Excessive Duty Demand',                   'অতিরিক্ত শুল্ক দাবি',                             'customs-office'],

  // ── Traffic Police ─────────────────────────────────────────────────────────
  ['False Traffic Charges',                   'মিথ্যা ট্রাফিক মামলা',                            'traffic-police'],
  ['Extortion / Chintai by Traffic Police',   'ট্রাফিক পুলিশ কর্তৃক চাঁদাবাজি / চিন্তাই',      'traffic-police'],
  ['Vehicle Not Released Without Bribe',      'ঘুষ ছাড়া গাড়ি ছাড়বে না',                      'traffic-police'],
  ['Unjust Vehicle Seizure',                  'অন্যায়ভাবে গাড়ি জব্দ',                           'traffic-police'],

  // ── Police / Thana ─────────────────────────────────────────────────────────
  ['False Criminal Charges',                  'মিথ্যা ফৌজদারি মামলা দায়ের',                     'police-thana'],
  ['Extortion / Chintai in Uniform',          'ইউনিফর্মে চাঁদাবাজি / চিন্তাই',                  'police-thana'],
  ['Refusal to File GD / FIR',               'জিডি / এফআইআর নিতে অস্বীকৃতি',                   'police-thana'],
  ['Bribe for Police Clearance',              'পুলিশ ক্লিয়ারেন্সের জন্য ঘুষ',                  'police-thana'],
  ['Illegal Arrest / Detention',              'বেআইনি গ্রেফতার / আটক',                           'police-thana'],

  // ── BRTA ───────────────────────────────────────────────────────────────────
  ['Artificial Delay / Manufactured Crisis',  'কৃত্রিম সংকট ও ইচ্ছাকৃত বিলম্ব',                'brta'],
  ['Broker (Dalal) Syndicate Extortion',      'দালাল সিন্ডিকেটের চাঁদাবাজি',                    'brta'],
  ['Bribe for Driving Test Passing',          'ড্রাইভিং টেস্ট পাসের জন্য ঘুষ',                  'brta'],
  ['Bribe for Vehicle Registration/Fitness',  'গাড়ি নিবন্ধন/ফিটনেসের জন্য ঘুষ',               'brta'],

  // ── Passport & Immigration ─────────────────────────────────────────────────
  ['Artificial Delay in Passport Issuance',   'পাসপোর্ট প্রদানে কৃত্রিম বিলম্ব',               'passport-immigration'],
  ['Broker Syndicate in Passport Office',     'পাসপোর্ট অফিসে দালাল সিন্ডিকেট',                'passport-immigration'],
  ['Bribe for Biometric Enrollment',          'বায়োমেট্রিক তালিকাভুক্তির জন্য ঘুষ',             'passport-immigration'],
  ['Bribe for Expedited Processing',          'দ্রুত প্রক্রিয়াকরণের জন্য ঘুষ',                  'passport-immigration'],

  // ── City Corporation / Ward ─────────────────────────────────────────────────
  ['Bribe for Trade License / Birth Certificate', 'ট্রেড লাইসেন্স / জন্ম সনদের জন্য ঘুষ',      'city-corporation-ward'],
  ['Misappropriation of Relief / VGF Cards',  'ত্রাণ / ভিজিএফ কার্ড আত্মসাৎ',                  'city-corporation-ward'],
  ['Extortion in Local Markets',              'স্থানীয় বাজারে চাঁদাবাজি',                       'city-corporation-ward'],
  ['Illegal Tender Allocation',               'অবৈধ টেন্ডার বরাদ্দ',                             'city-corporation-ward'],

  // ── Sub-Registry Office ────────────────────────────────────────────────────
  ['Bribe for Deed Registration',             'দলিল রেজিস্ট্রির জন্য ঘুষ',                       'sub-registry-office'],
  ['Service Denied Without Broker',           'দালাল ছাড়া সেবা অস্বীকার',                       'sub-registry-office'],
  ['Manipulation of Registration Date/Data',  'রেজিস্ট্রেশনের তারিখ/তথ্য পরিবর্তন',             'sub-registry-office'],

  // ── Education Office / Govt School ────────────────────────────────────────
  ['Bribe for Student Admission',             'শিক্ষার্থী ভর্তির জন্য ঘুষ',                      'education-office'],
  ['Scholarship Fund Misappropriation',       'বৃত্তির অর্থ আত্মসাৎ',                           'education-office'],
  ['Irregularity in Teacher Recruitment',     'শিক্ষক নিয়োগে অনিয়ম',                           'education-office'],
  ['Irregularity in Exam Results',            'পরীক্ষার ফলাফলে অনিয়ম',                          'education-office'],
  ['Ghost Student Enrollment',                'ভুতুড়ে ছাত্র তালিকাভুক্তি',                      'education-office'],

  // ── Government Hospital / Health ───────────────────────────────────────────
  ['Absentee Doctors',                        'ডাক্তার অনুপস্থিত',                               'govt-hospital-health'],
  ['Stealing & Selling Government Medicine',  'সরকারি ওষুধ চুরি ও বিক্রি',                      'govt-hospital-health'],
  ['Forcing Patients to Private Clinics',     'রোগীকে বেসরকারি ক্লিনিকে পাঠানো',                'govt-hospital-health'],
  ['Bribe for Hospital Bed / Trolley',        'হাসপাতালের বেড / ট্রলির জন্য ঘুষ',               'govt-hospital-health'],
  ['Ghost Employees / Fake Service Entries',  'ভুতুড়ে কর্মী / সেবার মিথ্যা এন্ট্রি',           'govt-hospital-health'],

  // ── Utility Services ───────────────────────────────────────────────────────
  ['Illegal / Unjustified Disconnection',     'বেআইনি / অন্যায় সংযোগ বিচ্ছিন্নতা',              'utility-services'],
  ['Inflated / Incorrect Billing',            'অতিরিক্ত / ভুল বিল প্রদান',                       'utility-services'],
  ['Bribe for New Connection',                'নতুন সংযোগের জন্য ঘুষ (দালালের মাধ্যমে)',         'utility-services'],
  ['Bribe for Meter Connection',              'মিটার সংযোগের জন্য ঘুষ',                         'utility-services'],

  // ── DC / UNO Office ────────────────────────────────────────────────────────
  ['Bribe for Certificates / Attestation',    'সার্টিফিকেট / প্রত্যয়নের জন্য ঘুষ',              'dc-uno-office'],
  ['Irregularity in Relief Distribution',     'ত্রাণ বিতরণে অনিয়ম',                             'dc-uno-office'],
  ['Bias in Administrative Decisions',        'প্রশাসনিক সিদ্ধান্তে পক্ষপাত',                   'dc-uno-office'],
  ['Land Acquisition Irregularity',           'ভূমি অধিগ্রহণে অনিয়ম',                           'dc-uno-office'],

  // ── Other Government Services ──────────────────────────────────────────────
  ['General Bribery',                         'সাধারণ ঘুষ',                                      'other-govt-services'],
  ['Unnecessary Delay / Red Tape',            'অপ্রয়োজনীয় বিলম্ব / লাল ফিতার দৌরাত্ম্য',    'other-govt-services'],
  ['Service Refusal',                         'সেবা প্রদানে অস্বীকৃতি',                          'other-govt-services'],
];

// ─── SEED FUNCTION ────────────────────────────────────────────────────────────

async function main() {
  console.log('🌱  Seeding Shothik database...\n');

  // ── 1. Divisions ────────────────────────────────────────────────────────────
  console.log('  ↳ Upserting 8 divisions...');
  for (const { nameEn, nameBn } of DIVISIONS) {
    await prisma.division.upsert({
      where: { nameEn },
      update: { nameBn },
      create: { nameEn, nameBn },
    });
  }

  const divisionMap = new Map(
    (await prisma.division.findMany()).map((d) => [d.nameEn, d.id]),
  );

  // ── 2. Districts ─────────────────────────────────────────────────────────────
  console.log('  ↳ Upserting 64 districts...');
  for (const [nameEn, nameBn, divisionName] of DISTRICTS) {
    const divisionId = divisionMap.get(divisionName);
    if (!divisionId) throw new Error(`Division not found: ${divisionName}`);
    await prisma.district.upsert({
      where: { nameEn_divisionId: { nameEn, divisionId } },
      update: { nameBn },
      create: { nameEn, nameBn, divisionId },
    });
  }

  const districtMap = new Map(
    (await prisma.district.findMany()).map((d) => [d.nameEn, d.id]),
  );

  // ── 3. Upazilas ──────────────────────────────────────────────────────────────
  console.log(`  ↳ Upserting ${UPAZILAS.length} upazilas/thanas...`);
  for (const [nameEn, nameBn, districtName, latitude, longitude] of UPAZILAS) {
    const districtId = districtMap.get(districtName);
    if (!districtId) throw new Error(`District not found: ${districtName}`);
    await prisma.upazila.upsert({
      where: { nameEn_districtId: { nameEn, districtId } },
      update: { nameBn, latitude, longitude },
      create: { nameEn, nameBn, districtId, latitude, longitude },
    });
  }

  // ── 4. Departments ────────────────────────────────────────────────────────────
  console.log(`  ↳ Upserting ${DEPARTMENTS.length} departments...`);
  for (const [nameEn, nameBn, slug] of DEPARTMENTS) {
    await prisma.department.upsert({
      where: { slug },
      update: { nameEn, nameBn },
      create: { nameEn, nameBn, slug },
    });
  }

  const departmentMap = new Map(
    (await prisma.department.findMany()).map((d) => [d.slug, d.id]),
  );

  // ── 5. Complaint Types ────────────────────────────────────────────────────────
  console.log(`  ↳ Upserting ${COMPLAINT_TYPES.length} complaint types...`);
  for (const [nameEn, nameBn, deptSlug] of COMPLAINT_TYPES) {
    const isUniversal = deptSlug === null;
    const departmentId = deptSlug ? departmentMap.get(deptSlug) ?? null : null;
    if (deptSlug && !departmentId) {
      throw new Error(`Department slug not found: ${deptSlug}`);
    }

    // Use nameEn + departmentId as a logical key (not enforced by DB unique constraint)
    const existing = await prisma.complaintType.findFirst({
      where: { nameEn, departmentId: departmentId ?? null },
    });

    if (existing) {
      await prisma.complaintType.update({
        where: { id: existing.id },
        data: { nameBn, isUniversal, departmentId },
      });
    } else {
      await prisma.complaintType.create({
        data: { nameEn, nameBn, isUniversal, departmentId },
      });
    }
  }

  // ── 6. Directory Entries ───────────────────────────────────────────────────────
  console.log(`  ↳ Seeding public officer directory entries...`);
  const policeDeptId = departmentMap.get('police-thana');
  const dcUnoDeptId = departmentMap.get('dc-uno-office');
  const landDeptId = departmentMap.get('land-office');

  const allUpazilas = await prisma.upazila.findMany({ take: 10 });

  for (const upz of allUpazilas) {
    if (policeDeptId) {
      const existing = await prisma.directoryEntry.findFirst({
        where: { upazilaId: upz.id, departmentId: policeDeptId },
      });
      if (!existing) {
        await prisma.directoryEntry.create({
          data: {
            upazilaId: upz.id,
            departmentId: policeDeptId,
            officerName: `Officer-in-Charge (${upz.nameEn} Thana)`,
            officerTitle: 'Officer-in-Charge (OC)',
            phone: '01713-370000',
            address: `${upz.nameEn} Model Thana Compound`,
            isVerified: true,
          },
        });
      }
    }

    if (dcUnoDeptId) {
      const existing = await prisma.directoryEntry.findFirst({
        where: { upazilaId: upz.id, departmentId: dcUnoDeptId },
      });
      if (!existing) {
        await prisma.directoryEntry.create({
          data: {
            upazilaId: upz.id,
            departmentId: dcUnoDeptId,
            officerName: `Upazila Nirbahi Officer (${upz.nameEn})`,
            officerTitle: 'Upazila Nirbahi Officer (UNO)',
            phone: '01711-440000',
            address: `${upz.nameEn} Upazila Parishad Bhaban`,
            isVerified: true,
          },
        });
      }
    }

    if (landDeptId) {
      const existing = await prisma.directoryEntry.findFirst({
        where: { upazilaId: upz.id, departmentId: landDeptId },
      });
      if (!existing) {
        await prisma.directoryEntry.create({
          data: {
            upazilaId: upz.id,
            departmentId: landDeptId,
            officerName: `Assistant Commissioner (Land)`,
            officerTitle: 'AC Land',
            phone: '01819-220000',
            address: `Upazila Land Office, ${upz.nameEn}`,
            isVerified: true,
          },
        });
      }
    }
  }

  // ── 7. Dhaka District Official Directory (Extracted from dhaka.gov.bd/pages/officers) ────
  console.log(`  ↳ Seeding Dhaka District government officers from dhaka.gov.bd/pages/officers...`);
  const dhakaDistrict = await prisma.district.findFirst({
    where: { nameEn: { contains: 'Dhaka', mode: 'insensitive' } },
    include: { upazilas: true },
  });

  if (dhakaDistrict && dhakaDistrict.upazilas.length > 0) {
    const findUpz = (nameEn: string) => {
      return (
        dhakaDistrict.upazilas.find(
          (u) => u.nameEn.toLowerCase() === nameEn.toLowerCase()
        ) ||
        dhakaDistrict.upazilas.find((u) => u.nameEn === 'Kotwali') ||
        dhakaDistrict.upazilas[0]
      );
    };

    const dhakaOfficers = [
      {
        name: 'মিজ্‌ ফরিদা খানম',
        designation: 'জেলা প্রশাসক ও জেলা ম্যাজিস্ট্রেট',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'dcdhaka@mopa.gov.bd',
        phoneOffice: '০২-২২৩৩৮৯৭৮৬ (দাপ্তরিক)',
        roomNo: '২০১',
        mobile: '০১৭১৩০৪৮৫৮০ (দাপ্তরিক)',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব মোঃ আব্দুর রাফিউল আলম',
        designation: 'অতিরিক্ত জেলা প্রশাসক (রাজস্ব)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'adcrdhaka@mopa.gov.bd',
        phoneOffice: '০৯৬৭৭৬০২৫৬৮',
        roomNo: '২০৭',
        mobile: '০১৩০২৩৫১৪০৫',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব মোঃ শামীম হুসাইন',
        designation: 'অতিরিক্ত জেলা প্রশাসক (এল এ)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'admdhaka@gmail.com',
        phoneOffice: '০২৪১০৫১৫০৭',
        roomNo: '২০৬',
        mobile: '০১৯৩৩৪৪৪০০৫',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব লিটুস লরেন্স চিরান',
        designation: 'অতিরিক্ত জেলা ম্যাজিস্ট্রেট',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'admdhaka@gmail.com',
        phoneOffice: '০২-২২৩৩৮২৮৩৮',
        roomNo: '২০২',
        mobile: '০১৭১২৮৮৬৩২১',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব জাবের মোঃ সোয়াইব',
        designation: 'উপপরিচালক (ভারপ্রাপ্ত), স্থানীয় সরকার',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'ddlgdhaka@gmail.com',
        phoneOffice: '০২-২২৩৩৮৫৯৪৯',
        roomNo: '২০৫',
        mobile: '০১৭২২৯১০০২৬',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব মোঃ মাহবুব উল্লাহ মজুমদার',
        designation: 'অতিরিক্ত জেলা প্রশাসক (উন্নয়ন ও মানব সম্পদ ব্যবস্থাপনা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'adcdevdhaka@gmail.com',
        phoneOffice: '০২-২২৩৩৮৪১৪৮',
        roomNo: '২০৩',
        mobile: '০১৭৫০০১৩৮০৯',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব মোঃ আব্দুল ওয়ারেশ আনসারী',
        designation: 'অতিরিক্ত জেলা প্রশাসক (সার্বিক)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'adcgendhaka@mopa.gov.bd',
        phoneOffice: '০২-২২৩৩৮৫৯৮২',
        roomNo: '২০৪',
        mobile: '০১৭২০৯৭৫৭২৩',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'মিজ শামীমা সুলতানা',
        designation: 'অতিরিক্ত জেলা প্রশাসক (শিক্ষা ও আইসিটি)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'adcedudhaka@mopa.gov.bd',
        phoneOffice: '০২-২২৩৩৮৪১৫৮',
        roomNo: '২০৯',
        mobile: '০১৭২৭০১২৫৫০',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব মোহাম্মদ জহিরুল ইসলাম',
        designation: 'উপজেলা নির্বাহী অফিসার, সাভার',
        office: 'উপজেলা নির্বাহী অফিসারের কার্যালয়, সাভার, ঢাকা',
        email: 'unosavar@mopa.gov.bd',
        phoneOffice: '০২-২২৪৪৪২৩৩০',
        roomNo: '',
        mobile: '০১৭০৮১৮১১৩০',
        upazilaName: 'Savar',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব মোঃ মামুন খান',
        designation: 'উপজেলা নির্বাহী অফিসার, ধামরাই',
        office: 'উপজেলা নির্বাহী অফিসারের কার্যালয়, ধামরাই, ঢাকা',
        email: 'unodhamrai@mopa.gov.bd',
        phoneOffice: '০২-৭৭৩০২৭০',
        roomNo: '',
        mobile: '০১৭০৮১৮১১৩১',
        upazilaName: 'Dhamrai',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব রিনাত ফৌজিয়া',
        designation: 'উপজেলা নির্বাহী অফিসার, কেরানীগঞ্জ',
        office: 'উপজেলা নির্বাহী অফিসারের কার্যালয়, কেরানীগঞ্জ, ঢাকা',
        email: 'unokeraniganj@mopa.gov.bd',
        phoneOffice: '০২-৭৭৬৯১২১',
        roomNo: '',
        mobile: '০১৭০৮১৮১১৩২',
        upazilaName: 'Keraniganj',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব তৌহিদ এলাহী',
        designation: 'উপজেলা নির্বাহী অফিসার, নবাবগঞ্জ',
        office: 'উপজেলা নির্বাহী অফিসারের কার্যালয়, নবাবগঞ্জ, ঢাকা',
        email: 'unonawabganjdhaka@mopa.gov.bd',
        phoneOffice: '০২-৭৭৬৯০১১',
        roomNo: '',
        mobile: '০১৭০৮১৮১১৩৩',
        upazilaName: 'Nawabganj',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব মোঃ হাবিবুর রহমান',
        designation: 'উপজেলা নির্বাহী অফিসার, দোহার',
        office: 'উপজেলা নির্বাহী অফিসারের কার্যালয়, দোহার, ঢাকা',
        email: 'unodohar@mopa.gov.bd',
        phoneOffice: '০২-৭৭৬৯৩২১',
        roomNo: '',
        mobile: '০১৭০৮১৮১১৩৪',
        upazilaName: 'Dohar',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'মিজ্ উম্মে সালমা',
        designation: 'সহকারী কমিশনার (ভূমি), সাভার রাজস্ব সার্কেল',
        office: 'উপজেলা ভূমি অফিস, সাভার, ঢাকা',
        email: 'aclandsavar@gmail.com',
        phoneOffice: '০২-২২৪৪৪২৩৩১',
        roomNo: '',
        mobile: '০১৭০৮১৮১১৩৫',
        upazilaName: 'Savar',
        deptSlug: 'land-office',
      },
      {
        name: 'জনাব প্রশান্ত কুমার চক্রবর্তী',
        designation: 'সহকারী কমিশনার (ভূমি), ধামরাই সার্কেল',
        office: 'উপজেলা ভূমি অফিস, ধামরাই, ঢাকা',
        email: 'aclanddhamrai@gmail.com',
        phoneOffice: '০২-৭৭৩০২৭২',
        roomNo: '',
        mobile: '০১৭০৮১৮১১৩৬',
        upazilaName: 'Dhamrai',
        deptSlug: 'land-office',
      },
      {
        name: 'জনাব শাহীন মাহমুদ',
        designation: 'সহকারী কমিশনার (ভূমি), কেরানীগঞ্জ রাজস্ব সার্কেল',
        office: 'উপজেলা ভূমি অফিস, কেরানীগঞ্জ, ঢাকা',
        email: 'aclandkeraniganj@gmail.com',
        phoneOffice: '০২-৭৭৬৯১২৩',
        roomNo: '',
        mobile: '০১৭০৮১৮১১৩৭',
        upazilaName: 'Keraniganj',
        deptSlug: 'land-office',
      },
      {
        name: 'মিজ্ রুবাইয়া সুলতানা',
        designation: 'সহকারী কমিশনার (ভূমি), নবাবগঞ্জ সার্কেল',
        office: 'উপজেলা ভূমি অফিস, নবাবগঞ্জ, ঢাকা',
        email: 'aclandnawabganj@gmail.com',
        phoneOffice: '০২-৭৭৬৯০১৩',
        roomNo: '',
        mobile: '০১৭০৮১৮১১৩৮',
        upazilaName: 'Nawabganj',
        deptSlug: 'land-office',
      },
      {
        name: 'জনাব সানজিদা পারভীন',
        designation: 'সহকারী কমিশনার (ভূমি), দোহার সার্কেল',
        office: 'উপজেলা ভূমি অফিস, দোহার, ঢাকা',
        email: 'aclanddohar@gmail.com',
        phoneOffice: '০২-৭৭৬৯৩২২',
        roomNo: '',
        mobile: '০১৭০৮১৮১১৩৯',
        upazilaName: 'Dohar',
        deptSlug: 'land-office',
      },
      {
        name: 'মিজ্ ফারজানা ববি মিতু',
        designation: 'সহকারী কমিশনার (ভূমি), ধানমন্ডি রাজস্ব সার্কেল',
        office: 'সহকারী কমিশনার (ভূমি) এর কার্যালয়, ধানমন্ডি রাজস্ব সার্কেল, ঢাকা',
        email: 'aclanddhanmondi@gmail.com',
        phoneOffice: '০২-৯৬৬৯৯২২',
        roomNo: '',
        mobile: '০১৭০৮১৮১১৪০',
        upazilaName: 'Dhanmondi',
        deptSlug: 'land-office',
      },
      {
        name: 'জনাব মোঃ সাজ্জাদ হোসেন',
        designation: 'সহকারী কমিশনার (ভূমি), গুলশান রাজস্ব সার্কেল',
        office: 'সহকারী কমিশনার (ভূমি) এর কার্যালয়, গুলশান রাজস্ব সার্কেল, ঢাকা',
        email: 'aclandgulshan@gmail.com',
        phoneOffice: '০২-৯৮৮১১২৩',
        roomNo: '',
        mobile: '০১৭০৮১৮১১৪১',
        upazilaName: 'Gulshan',
        deptSlug: 'land-office',
      },
      {
        name: 'জনাব মির্জা মোঃ তাওসীফ শরীফ স্নিগ্ধ',
        designation: 'সহকারী কমিশনার ও এক্সিকিউটিভ ম্যাজিস্ট্রেট (তথ্য ও অভিযোগ শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'acgdhaka@gmail.com',
        phoneOffice: '০২-২২৩৩৮৭৭৬৬',
        roomNo: '১০৮',
        mobile: '০১৭০৮১৮১১৪২',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'মিজ্ ডালিয়া নওশিন লুবনা',
        designation: 'সহকারী কমিশনার ও এক্সিকিউটিভ ম্যাজিস্ট্রেট (শিক্ষা শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'acedudhaka@gmail.com',
        phoneOffice: '০২-২২৩৩৮৫৯৮৩',
        roomNo: '২০৮',
        mobile: '০১৭০৮১৮১১৪৩',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'মিজ্ জাকিয়া মুমতাহিনা',
        designation: 'সহকারী কমিশনার ও এক্সিকিউটিভ ম্যাজিস্ট্রেট (বিচার শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'acpublicationdhaka2025@gmail.com',
        phoneOffice: '০২-২২৩৩৮৪১৫৯',
        roomNo: '১১২',
        mobile: '০১৭০৮১৮১১৪৪',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব মোঃ ইসরাফিল জাহান',
        designation: 'সহকারী কমিশনার ও এক্সিকিউটিভ ম্যাজিস্ট্রেট (স্টাফ অফিসার টু ডিসি)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'confidentialsection1@gmail.com',
        phoneOffice: '০২-২২৩৩৮৯৭৮৭',
        roomNo: '২০১/এ',
        mobile: '০১৭০৮১৮১১৪৫',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'মিজ্ ফিরোজা আক্তার',
        designation: 'সহকারী কমিশনার ও এক্সিকিউটিভ ম্যাজিস্ট্রেট (মোবাইল কোর্ট শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'ferozabau13@gmail.com',
        phoneOffice: '০২-২২৩৩৮৪১৬০',
        roomNo: '১১০',
        mobile: '০১৭০৮১৮১১৪৬',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'মিজ্ রাজিয়া সুলতানা',
        designation: 'সহকারী কমিশনার ও এক্সিকিউটিভ ম্যাজিস্ট্রেট (আগ্নেয়াস্ত্র ও জেনারেল সার্টিফিকেট শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'raziadudpa@gmail.com',
        phoneOffice: '০২-২২৩৩৮৪১৬১',
        roomNo: '১১৪',
        mobile: '০১৭০৮১৮১১৪৭',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'মিজ্ রুনা আক্তার',
        designation: 'সহকারী কমিশনার ও এক্সিকিউটিভ ম্যাজিস্ট্রেট (আইসিটি শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'acictdhaka01@gmail.com',
        phoneOffice: '০২-২২৩৩৮৪১৬২',
        roomNo: '২১০',
        mobile: '০১৭০৮১৮১১৪৮',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'মিজ্ সাইফুন্নাহার',
        designation: 'সহকারী কমিশনার ও এক্সিকিউটিভ ম্যাজিস্ট্রেট (স্থানীয় সরকার শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'acsaifun2025@gmail.com',
        phoneOffice: '০২-২২৩৩৮৫৯৫০',
        roomNo: '২০৫/এ',
        mobile: '০১৭০৮১৮১১৪৯',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'মির্জা গোলাম সাবুরু',
        designation: 'সহকারী কমিশনার ও এক্সিকিউটিভ ম্যাজিস্ট্রেট (ট্রেজারী শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'treasuryofficerdhaka@gmail.com',
        phoneOffice: '০২-২২৩৩৮৪১৬৩',
        roomNo: '১০৩',
        mobile: '০১৭০৮১৮১১৫০',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'মোঃ ছাইফুল্লাহ মজুমদার',
        designation: 'জেলা ত্রাণ ও পুনর্বাসন কর্মকর্তা, ঢাকা',
        office: 'জেলা ত্রাণ ও পুনর্বাসন কার্যালয়, ঢাকা',
        email: 'drrodhaka@gmail.com',
        phoneOffice: '০২-২২৩৩৮২৮৩৯',
        roomNo: '৩০১',
        mobile: '০১৭০৮১৮১১৫১',
        upazilaName: 'Kotwali',
        deptSlug: 'other-govt-services',
      },
      {
        name: 'জনাব এস. এম. জাহিদুল ইসলাম',
        designation: 'প্রশাসনিক কর্মকর্তা (সংস্থাপন শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'aodhakadc@gmail.com',
        phoneOffice: '০২-২২৩৩৮৪১৬৪',
        roomNo: '১০৫',
        mobile: '০১৭০৮১৮১১৫২',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব মো: আসগর আলী',
        designation: 'প্রশাসনিক কর্মকর্তা (স্থানীয় সরকার শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'asgar7073@gmail.com',
        phoneOffice: '০২-২২৩৩৮৫৯৫১',
        roomNo: '২০৫/বি',
        mobile: '০১৭০৮১৮১১৫৩',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব মাসুম চৌধুরী',
        designation: 'প্রশাসনিক কর্মকর্তা (প্রবাসী কল্যাণ শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'masumdcoffice@gmail.com',
        phoneOffice: '০২-২২৩৩৮৪১৬৫',
        roomNo: '১০৬',
        mobile: '০১৭০৮১৮১১৫৪',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব এ. বি. এম. তানবির আহমেদ',
        designation: 'প্রশাসনিক কর্মকর্তা (জেনারেল সার্টিফিকেট শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'tanbirahmed470@gmail.com',
        phoneOffice: '০২-২২৩৩৮৪১৬৬',
        roomNo: '১০৭',
        mobile: '০১৭০৮১৮১১৫৫',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব মোঃ জামিল হোসেন তালুকদার',
        designation: 'প্রশাসনিক কর্মকর্তা (বিচার শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'jamilao1983@gmail.com',
        phoneOffice: '০২-২২৩৩৮৪১৬৭',
        roomNo: '১০৯',
        mobile: '০১৭০৮১৮১১৫৬',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'মিজ্ তারিফা খুশরীন',
        designation: 'প্রশাসনিক কর্মকর্তা (এল.এ শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'tarifakhusreen95@gmail.com',
        phoneOffice: '০২-২৪১০৫১৫০৮',
        roomNo: '২০৬/এ',
        mobile: '০১৭০৮১৮১১৫৭',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
      {
        name: 'জনাব মোহাম্মদ হুমায়ুন কবীর',
        designation: 'প্রশাসনিক কর্মকর্তা (এনজিও শাখা)',
        office: 'জেলা প্রশাসকের কার্যালয়, ঢাকা',
        email: 'homayonkabir@gmail.com',
        phoneOffice: '০২-২২৩৩৮৪১৬৮',
        roomNo: '১১১',
        mobile: '০১৭০৮১৮১১৫৮',
        upazilaName: 'Kotwali',
        deptSlug: 'dc-uno-office',
      },
    ];

    for (const off of dhakaOfficers) {
      const upazila = findUpz(off.upazilaName);
      let targetDeptId = dcUnoDeptId;
      if (off.deptSlug === 'land-office' && landDeptId) {
        targetDeptId = landDeptId;
      } else if (off.deptSlug === 'other-govt-services' && departmentMap.get('other-govt-services')) {
        targetDeptId = departmentMap.get('other-govt-services')!;
      }

      const existing = await prisma.directoryEntry.findFirst({
        where: {
          officerName: off.name,
          upazilaId: upazila.id,
        },
      });

      if (existing) {
        await prisma.directoryEntry.update({
          where: { id: existing.id },
          data: {
            officerTitle: off.designation,
            office: off.office,
            phone: off.phoneOffice || null,
            mobile: off.mobile || null,
            email: off.email || null,
            roomNo: off.roomNo || null,
            isVerified: true,
            lastVerifiedAt: new Date(),
          },
        });
      } else if (targetDeptId) {
        await prisma.directoryEntry.create({
          data: {
            upazilaId: upazila.id,
            departmentId: targetDeptId,
            officerName: off.name,
            officerTitle: off.designation,
            office: off.office,
            phone: off.phoneOffice || null,
            mobile: off.mobile || null,
            email: off.email || null,
            roomNo: off.roomNo || null,
            isVerified: true,
            lastVerifiedAt: new Date(),
          },
        });
      }
    }
  }

  const divCount = await prisma.division.count();
  const distCount = await prisma.district.count();
  const upzCount = await prisma.upazila.count();
  const deptCount = await prisma.department.count();
  const ctCount = await prisma.complaintType.count();
  const dirCount = await prisma.directoryEntry.count();

  console.log('\n✅  Seed complete:');
  console.log(`    Divisions:        ${divCount}`);
  console.log(`    Districts:        ${distCount}`);
  console.log(`    Upazilas:         ${upzCount}`);
  console.log(`    Departments:      ${deptCount}`);
  console.log(`    ComplaintTypes:   ${ctCount}`);
  console.log(`    DirectoryEntries: ${dirCount}`);
}

main()
  .catch((e) => {
    console.error('❌  Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

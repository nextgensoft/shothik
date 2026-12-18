import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding financial corruption test data into staging database...');

  // Get departments
  const brta = await prisma.department.findUnique({ where: { slug: 'brta' } });
  const land = await prisma.department.findUnique({ where: { slug: 'land-office' } });
  const passport = await prisma.department.findUnique({ where: { slug: 'passport-office' } });
  const police = await prisma.department.findUnique({ where: { slug: 'police-station' } });
  const health = await prisma.department.findUnique({ where: { slug: 'govt-hospital' } });
  const dcUno = await prisma.department.findUnique({ where: { slug: 'dc-uno-office' } });
  const electric = await prisma.department.findUnique({ where: { slug: 'electricity-office' } });

  // Get upazilas across different divisions & districts
  const mirpur = await prisma.upazila.findFirst({ where: { nameEn: 'Mirpur' } });
  const gulshan = await prisma.upazila.findFirst({ where: { nameEn: 'Gulshan' } });
  const savar = await prisma.upazila.findFirst({ where: { nameEn: 'Savar' } });
  const tongi = await prisma.upazila.findFirst({ where: { nameEn: 'Tongi' } });
  const narayanganjSadar = await prisma.upazila.findFirst({ where: { nameEn: 'Narayanganj Sadar' } });
  const ctgKotwali = await prisma.upazila.findFirst({ where: { nameEn: 'Chattogram City - Kotwali' } });
  const comillaSadar = await prisma.upazila.findFirst({ where: { nameEn: 'Comilla Sadar' } });
  const rajshahiCity = await prisma.upazila.findFirst({ where: { nameEn: 'Rajshahi City' } });
  const boguraSadar = await prisma.upazila.findFirst({ where: { nameEn: 'Bogura Sadar' } });
  const khulnaCity = await prisma.upazila.findFirst({ where: { nameEn: 'Khulna City' } });
  const sylhetCity = await prisma.upazila.findFirst({ where: { nameEn: 'Sylhet City' } });
  const barishalCity = await prisma.upazila.findFirst({ where: { nameEn: 'Barishal City' } });
  const rangpurSadar = await prisma.upazila.findFirst({ where: { nameEn: 'Rangpur Sadar' } });
  const mymensinghCity = await prisma.upazila.findFirst({ where: { nameEn: 'Mymensingh City' } });

  // Get universal complaint types
  const universalTypes = await prisma.complaintType.findMany({
    where: { isUniversal: true },
  });
  const bribeType = universalTypes[0] || (await prisma.complaintType.findFirst());

  if (!bribeType) {
    console.error('No complaint types found. Run basic seed first.');
    return;
  }

  const reportsToCreate = [
    // ── BRTA Extortions ──
    {
      description: 'ড্রাইভিং লাইসেন্স নবায়নের জন্য নির্ধারিত সরকারি ফি জমা দেওয়ার পরও দালালের মাধ্যমে ৫,০০০ টাকা অতিরিক্ত ঘুষ দাবি করা হয়। টাকা না দিলে ফিটনেস আটকে দেওয়ার হুমকি দেয়।',
      bribeAmount: 5000,
      lossType: 'DIRECT_BRIBE',
      departmentId: brta?.id,
      upazilaId: mirpur?.id,
      upvotes: 42,
    },
    {
      description: 'মোটরসাইকেল রেজিস্ট্রেশন ও স্মার্ট কার্ডের জন্য অতিরিক্ত ৮,৫০০ টাকা স্পিড মানি দাবি করেছে কাউন্টার ক্লার্ক। টাকা ছাড়া ফাইল টেবিল থেকে সরছে না।',
      bribeAmount: 8500,
      lossType: 'SPEED_MONEY',
      departmentId: brta?.id,
      upazilaId: tongi?.id,
      upvotes: 28,
    },
    {
      description: 'চট্টগ্রাম বিআরটিএ অফিসে বাণিজ্যিক যানবাহনের রুট পারমিট ও ফিটনেস নবায়নে ১৫,০০০ টাকা ঘুষ দাবি। দালাল চক্র ছাড়া সরাসরি কাজ করা অসম্ভব।',
      bribeAmount: 15000,
      lossType: 'DIRECT_BRIBE',
      departmentId: brta?.id,
      upazilaId: ctgKotwali?.id,
      upvotes: 35,
    },

    // ── Land & AC Land Office Extortions ──
    {
      description: 'নামজারি বা মিউটেশন নিষ্পত্তির জন্য এসি ল্যান্ড অফিসের পেশকার ৫০,০০০ টাকা দাবি করে। বৈধ কাগজপত্র থাকার পরও ৩ মাস ধরে ঘুরানো হচ্ছে।',
      bribeAmount: 50000,
      lossType: 'DIRECT_BRIBE',
      departmentId: land?.id,
      upazilaId: savar?.id,
      upvotes: 65,
    },
    {
      description: 'জমির পরচা ও খতিয়ান উত্তোলনের জন্য রেকর্ড রুমে প্রতি পর্চায় ১,৫০০ টাকা অবৈধ ফি নেওয়া হচ্ছে। রসিদ চাইলে দুর্ব্যবহার করে।',
      bribeAmount: 1500,
      lossType: 'UNOFFICIAL_FEE',
      departmentId: land?.id,
      upazilaId: narayanganjSadar?.id,
      upvotes: 19,
    },
    {
      description: 'রাজশাহী সদর ভূমি অফিসে খারিজ করার জন্য সার্ভেয়ার ও কানুনগো যোগসাজশে ২৫,০০০ টাকা চাঁদা দাবি করছে। টাকা না দিলে উল্টো রিপোর্ট দেওয়ার হুমকি।',
      bribeAmount: 25000,
      lossType: 'EXTORTION',
      departmentId: land?.id,
      upazilaId: rajshahiCity?.id,
      upvotes: 31,
    },
    {
      description: 'সিলেটে পৈতৃক সম্পত্তির নামজারি খারিজ করার জন্য এসি ল্যান্ড অফিসের দালাল ৪০,০০০ টাকা স্পিড মানি চেয়েছে।',
      bribeAmount: 40000,
      lossType: 'SPEED_MONEY',
      departmentId: land?.id,
      upazilaId: sylhetCity?.id,
      upvotes: 22,
    },

    // ── Passport Office Extortions ──
    {
      description: 'জরুরি ই-পাসপোর্ট আবেদনের পর পুলিশ ভেরিফিকেশন ক্লিয়ারেন্স দিতে স্পেশাল ব্রাঞ্চ (SB) পুলিশ অফিসার ৩,০০০ টাকা চায়।',
      bribeAmount: 3000,
      lossType: 'DIRECT_BRIBE',
      departmentId: passport?.id,
      upazilaId: gulshan?.id,
      upvotes: 55,
    },
    {
      description: 'কুমিল্লা আঞ্চলিক পাসপোর্ট অফিসে ফিঙ্গারপ্রিন্ট ও ছবি তোলার সিরিয়াল দ্রুত করে দেওয়ার নামে ২,৫০০ টাকা অতিরিক্ত নেওয়া হচ্ছে।',
      bribeAmount: 2500,
      lossType: 'UNOFFICIAL_FEE',
      departmentId: passport?.id,
      upazilaId: comillaSadar?.id,
      upvotes: 17,
    },

    // ── Police Station Extortions ──
    {
      description: 'হারানো মোবাইলের সাধারণ ডায়েরি (GD) করার জন্য ডিউটি অফিসার ৫০০ টাকা এবং তদন্তের নামে সাব-ইন্সপেক্টর আরও ৫,০০০ টাকা দাবি করে।',
      bribeAmount: 5500,
      lossType: 'HARASSMENT_COST',
      departmentId: police?.id,
      upazilaId: mirpur?.id,
      upvotes: 48,
    },
    {
      description: 'ব্যবসায়িক বিরোধে মিথ্যা মামলা ঠেকানোর জন্য থানার এসআই ১,০০,০০০ টাকা চাঁদা দাবি করে। প্রকাশ্যে হুমকি দেওয়া হয়।',
      bribeAmount: 100000,
      lossType: 'EXTORTION',
      departmentId: police?.id,
      upazilaId: boguraSadar?.id,
      upvotes: 79,
    },

    // ── Government Hospital Extortions ──
    {
      description: 'সরকারি হাসপাতালে আইসিইউ (ICU) বেড বরাদ্দ পাওয়ার জন্য ওয়ার্ডবয় ও সুপারভাইজার ২০,০০০ টাকা ঘুষ দাবি করেছে। গরিব রোগীদের বেড দেওয়া হচ্ছে না।',
      bribeAmount: 20000,
      lossType: 'DIRECT_BRIBE',
      departmentId: health?.id,
      upazilaId: barishalCity?.id,
      upvotes: 91,
    },
    {
      description: 'সরকারি অ্যাম্বুলেন্স ব্যবহারের জন্য সরকার নির্ধারিত ভাড়ার চেয়ে ৩ গুণ বেশি (৬,০০০ টাকা) আদায় করা হচ্ছে সিন্ডিকেটের মাধ্যমে।',
      bribeAmount: 6000,
      lossType: 'UNOFFICIAL_FEE',
      departmentId: health?.id,
      upazilaId: mymensinghCity?.id,
      upvotes: 34,
    },

    // ── Electricity / Nesco / DPDC ──
    {
      description: 'নতুন বিদ্যুৎ সংযোগ ও মিটার টেস্টের জন্য ওয়্যারিং পরিদর্শক ১২,০০০ টাকা স্পিড মানি ছাড়া সংযোগ ফাইল অনুমোদন করছে না।',
      bribeAmount: 12000,
      lossType: 'SPEED_MONEY',
      departmentId: electric?.id,
      upazilaId: rangpurSadar?.id,
      upvotes: 27,
    },

    // ── DC & UNO Office ──
    {
      description: 'ট্রেড লাইসেন্স ও পরিবেশ ছাড়পত্র নবায়নের জন্য ডিসি অফিসের শাখা কর্মকর্তা ১৫,০০০ টাকা উৎকোচ দাবি করেছে।',
      bribeAmount: 15000,
      lossType: 'DIRECT_BRIBE',
      departmentId: dcUno?.id,
      upazilaId: khulnaCity?.id,
      upvotes: 20,
    },
  ];

  for (const item of reportsToCreate) {
    if (!item.departmentId || !item.upazilaId) continue;

    await prisma.report.create({
      data: {
        description: item.description,
        bribeAmount: item.bribeAmount,
        lossType: item.lossType,
        departmentId: item.departmentId,
        upazilaId: item.upazilaId,
        complaintTypeId: bribeType.id,
        status: 'VERIFIED',
        upvotes: item.upvotes,
        moderationRisk: 'CLEAN',
        isFlagged: false,
      },
    });
  }

  console.log(`✅  Successfully seeded ${reportsToCreate.length} verified reports with financial data.`);
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

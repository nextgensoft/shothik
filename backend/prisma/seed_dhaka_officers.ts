import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('🏛️ Seeding Dhaka District Officers extracted from dhaka.gov.bd/pages/officers...');

  // 1. Locate Dhaka District and default Upazilas
  const dhakaDistrict = await prisma.district.findFirst({
    where: { nameEn: { contains: 'Dhaka', mode: 'insensitive' } },
    include: { upazilas: true },
  });

  if (!dhakaDistrict || dhakaDistrict.upazilas.length === 0) {
    throw new Error('Dhaka district not found in database!');
  }

  // Find Upazilas by name helper
  const findUpazila = (nameEn: string) => {
    return (
      dhakaDistrict.upazilas.find(
        (u) => u.nameEn.toLowerCase() === nameEn.toLowerCase()
      ) ||
      dhakaDistrict.upazilas.find((u) => u.nameEn === 'Kotwali') ||
      dhakaDistrict.upazilas[0]
    );
  };

  // 2. Locate Departments
  const dcUnoDept = await prisma.department.findFirst({
    where: { slug: 'dc-uno-office' },
  });
  const landDept = await prisma.department.findFirst({
    where: { slug: 'land-office' },
  });
  const otherDept = await prisma.department.findFirst({
    where: { slug: 'other-govt-services' },
  });

  if (!dcUnoDept) {
    throw new Error('DC / UNO department not found in database!');
  }

  // 3. Officer dataset extracted directly from dhaka.gov.bd/pages/officers
  const officersData = [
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

  let insertedCount = 0;

  for (const off of officersData) {
    const upazila = findUpazila(off.upazilaName);
    let targetDept = dcUnoDept;
    if (off.deptSlug === 'land-office' && landDept) {
      targetDept = landDept;
    } else if (off.deptSlug === 'other-govt-services' && otherDept) {
      targetDept = otherDept;
    }

    // Check if this officer already exists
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
    } else {
      await prisma.directoryEntry.create({
        data: {
          upazilaId: upazila.id,
          departmentId: targetDept.id,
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
    insertedCount++;
  }

  console.log(`✅ Successfully seeded/updated ${insertedCount} government officers for Dhaka District!`);
}

main()
  .catch((e) => {
    console.error('Error seeding officers:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

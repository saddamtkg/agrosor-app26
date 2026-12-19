// ==========================================================================
// এই ফাইলে সব প্রকল্পের ধরন আগে থেকে দেওয়া আছে।
// অ্যাপের "প্রকল্প" ট্যাব থেকেও নতুন প্রকল্প যোগ করা যায়। এখানে বদলালে সেটা শুধু
// "ডিফল্ট" তালিকা বদলাবে (যদি ফোনে আগে থেকে সংরক্ষিত তালিকা থাকে, সেখানে "ডিফল্টে ফিরে যাও" চাপতে হবে)।
//
// প্রতিটি প্রকল্পের ঘরের মানে:
//   name            : ড্রপডাউনে যে নাম দেখাবে
//   shortName       : মন্তব্যে যে নাম বসবে (যেমন "মুদি ব্যবসা")
//   place           : মন্তব্যে "দোকান / খামার / গুদাম" ইত্যাদি
//   stockSlot       : সরজমিন মন্তব্যের [ ] ঘর (যেমন [গরুর সংখ্যা])
//   basePay         : বাইরের একজন শ্রমিকের মাসিক বেতন (১ লাখ ঋণে, আনুমানিক)
//   wageShare       : মজুরীর ভাগ  (মোট ব্যয় − সংস্থার লাভ-এর অংশ)
//   rentShare       : ঘর ভাড়ার ভাগ (খামারে 0 দাও, তাহলে ড্যাশ আসবে)
//   transportShare  : পরিবহনের ভাগ
//   fixedAssetBase  : স্থায়ী সম্পত্তি (১ লাখ ঋণে, আনুমানিক)
//   fixedAssetDesc  : স্থায়ী সম্পত্তির বিবরণ
//   wageLabel / transportLabel / otherLabel : ০৬ নং-এর (ii), (iv), (vi) ঘরের নাম
//   isConstruction  : ঘর নির্মাণ হলে true (তখন টাকাটা (ক) মূলধনী ব্যয়ে যায়)
// ==========================================================================

// এই নামের প্রকল্পটি "অজানা" নামের জন্য বিকল্প হিসেবে ব্যবহার হয়, তাই এটা মুছা যাবে না।
// ডিফল্ট তালিকায় নতুন প্রকল্প যোগ করলে এই সংখ্যা বাড়াও।
// তাহলে ফোনে জমানো পুরনো তালিকায় নতুন প্রকল্পগুলো নিজে নিজে যোগ হয়ে যাবে (তোমার যোগ/মোছা কিছু নষ্ট হবে না)।
export const DEFAULT_PROJECTS_VERSION = 2

export const FALLBACK_PROJECT_NAME = 'অন্যান্য দোকান-ব্যবসা'

export const defaultProjects = [
  {"id": "p1", "name": "মুদি ব্যবসা", "shortName": "মুদি ব্যবসা", "place": "দোকান", "stockSlot": "[মালামাল মজুদ]", "basePay": 4500, "wageShare": 0.09, "rentShare": 0.17, "transportShare": 0.1, "fixedAssetBase": 40000, "fixedAssetDesc": "র‍্যাক, কাউন্টার, ওজন যন্ত্র", "wageLabel": "মজুরী (মাল ওঠানামা, ডেলিভারি)", "transportLabel": "পরিবহন খরচ (মাল আনা)", "otherLabel": "অন্যান্য (বিদ্যুৎ, ব্যাগ-প্যাকেট, ট্রেড লাইসেন্স, মোবাইল)", "isConstruction": false},
  {"id": "p2", "name": "কাপড়ের ব্যবসা", "shortName": "কাপড়ের ব্যবসা", "place": "দোকান", "stockSlot": "[কাপড়ের মজুদ]", "basePay": 5500, "wageShare": 0.08, "rentShare": 0.21, "transportShare": 0.1, "fixedAssetBase": 38000, "fixedAssetDesc": "র‍্যাক, শো-কেস, কাউন্টার, ফার্নিচার", "wageLabel": "মজুরী (মাল ওঠানামা, ডেলিভারি)", "transportLabel": "পরিবহন খরচ (মাল আনা)", "otherLabel": "অন্যান্য (বিদ্যুৎ, প্যাকেট-ব্যাগ, ট্রেড লাইসেন্স, মোবাইল, মেরামত)", "isConstruction": false},
  {"id": "p3", "name": "কাঠের ব্যবসা", "shortName": "কাঠের ব্যবসা", "place": "গোলা", "stockSlot": "[কাঠের মজুদ]", "basePay": 5000, "wageShare": 0.15, "rentShare": 0.14, "transportShare": 0.19, "fixedAssetBase": 57000, "fixedAssetDesc": "করাত/চেরাই যন্ত্র, ওজন-মাপের সরঞ্জাম, কাঠের স্ট্যান্ড, ঠেলাগাড়ি", "wageLabel": "মজুরী (কাঠ ওঠানামা, চেরাই)", "transportLabel": "পরিবহন খরচ (কাঠ আনা, ভ্যান/ট্রাক ভাড়া)", "otherLabel": "অন্যান্য (বিদ্যুৎ, যন্ত্র মেরামত, ত্রিপল, ট্রেড লাইসেন্স, মোবাইল)", "isConstruction": false},
  {"id": "p4", "name": "ধানের ব্যবসা", "shortName": "ধানের ব্যবসা", "place": "গুদাম", "stockSlot": "[ধান মজুদ]", "basePay": 4800, "wageShare": 0.21, "rentShare": 0.12, "transportShare": 0.28, "fixedAssetBase": 36000, "fixedAssetDesc": "ওজন মেশিন, ত্রিপল, র‍্যাক, ঠেলাগাড়ি, বস্তা সেলাইয়ের সরঞ্জাম", "wageLabel": "মজুরী (ওঠানামা, শুকানো, বস্তাভর্তি)", "transportLabel": "পরিবহন খরচ", "otherLabel": "অন্যান্য (বস্তা, বিদ্যুৎ, মোবাইল, ওজন-মাপ, মেরামত)", "isConstruction": false},
  {"id": "p5", "name": "ভুট্টার ব্যবসা", "shortName": "ভুট্টার ব্যবসা", "place": "গুদাম", "stockSlot": "[ভুট্টা মজুদ]", "basePay": 5000, "wageShare": 0.15, "rentShare": 0.1, "transportShare": 0.26, "fixedAssetBase": 40000, "fixedAssetDesc": "ওজন মেশিন, ত্রিপল, র‍্যাক, গুদামের সরঞ্জাম", "wageLabel": "মজুরী (বস্তা ওঠানামা)", "transportLabel": "পরিবহন খরচ", "otherLabel": "অন্যান্য (বস্তা, বিদ্যুৎ, মোবাইল, ছোটখাটো খরচ)", "isConstruction": false},
  {"id": "p6", "name": "হোটেল ব্যবসা", "shortName": "হোটেল ব্যবসা", "place": "হোটেল", "stockSlot": "[মালামাল মজুদ]", "basePay": 4000, "wageShare": 0.09, "rentShare": 0.16, "transportShare": 0.05, "fixedAssetBase": 70000, "fixedAssetDesc": "চুলা, ডেকচি-থালাবাসন, টেবিল-চেয়ার, ফ্রিজ", "wageLabel": "মজুরী (রান্নাঘর সহকারী, থালাবাসন ধোয়া)", "transportLabel": "পরিবহন খরচ (বাজার থেকে মাল আনা)", "otherLabel": "অন্যান্য (জ্বালানি-গ্যাস, বিদ্যুৎ-পানি, মশলা, সবজি, ট্রেড লাইসেন্স)", "isConstruction": false},
  {"id": "p7", "name": "ওয়ার্কশপ", "shortName": "ওয়ার্কশপ", "place": "ওয়ার্কশপ", "stockSlot": "[যন্ত্রাংশ মজুদ]", "basePay": 5000, "wageShare": 0.1, "rentShare": 0.12, "transportShare": 0.08, "fixedAssetBase": 70000, "fixedAssetDesc": "কম্প্রেসার, ওয়েল্ডিং মেশিন, যন্ত্রপাতির সেট, লিফট স্ট্যান্ড", "wageLabel": "মজুরী (খণ্ডকালীন মিস্ত্রি/ওয়েল্ডিং)", "transportLabel": "পরিবহন খরচ (যন্ত্রাংশ/কাঁচামাল আনা)", "otherLabel": "অন্যান্য (বিদ্যুৎ, মবিল-গ্রিজ, ছোট সরঞ্জাম, মোবাইল)", "isConstruction": false},
  {"id": "p8", "name": "গরু পালন (গরু কেনা কাঁচামাল)", "shortName": "গরু পালন", "place": "খামার", "stockSlot": "[গরুর সংখ্যা]", "basePay": 6000, "wageShare": 0.12, "rentShare": 0, "transportShare": 0.14, "fixedAssetBase": 60000, "fixedAssetDesc": "গোয়ালঘরের কাঠামো, খাদ্যপাত্র, ঘাস কাটার যন্ত্র, দুধ দোহনের সরঞ্জাম", "wageLabel": "মজুরী (ঘাস কাটা, গোয়াল পরিষ্কার, দুধ দোহন)", "transportLabel": "পরিবহন খরচ (খাদ্য আনা, গরু আনা-নেওয়া, দুধ সরবরাহ)", "otherLabel": "অন্যান্য (গোখাদ্য, চিকিৎসা, টিকা, ঔষধ, বিদ্যুৎ-পানি, গোয়াল মেরামত)", "isConstruction": false},
  {"id": "p9", "name": "গরু পালন (খাদ্য কাঁচামাল)", "shortName": "গরু পালন", "place": "খামার", "stockSlot": "[গরুর সংখ্যা]", "basePay": 6000, "wageShare": 0.22, "rentShare": 0, "transportShare": 0.2, "fixedAssetBase": 60000, "fixedAssetDesc": "গোয়ালঘরের কাঠামো, খাদ্যপাত্র, ঘাস কাটার যন্ত্র, দুধ দোহনের সরঞ্জাম", "wageLabel": "মজুরী (ঘাস কাটা, গোয়াল পরিষ্কার, দুধ দোহন)", "transportLabel": "পরিবহন খরচ (খাদ্য আনা, দুধ সরবরাহ)", "otherLabel": "অন্যান্য (চিকিৎসা, টিকা, ঔষধ, বিদ্যুৎ-পানি, গোয়াল মেরামত)", "isConstruction": false},
  {"id": "p10", "name": "ছাগল পালন", "shortName": "ছাগল পালন", "place": "খামার", "stockSlot": "[ছাগলের সংখ্যা]", "basePay": 5000, "wageShare": 0.12, "rentShare": 0, "transportShare": 0.12, "fixedAssetBase": 45000, "fixedAssetDesc": "ছাগলের ঘর, খাদ্যপাত্র, ঘাস কাটার সরঞ্জাম", "wageLabel": "মজুরী (ঘাস কাটা, ঘর পরিষ্কার)", "transportLabel": "পরিবহন খরচ (খাদ্য আনা, বাজারজাত)", "otherLabel": "অন্যান্য (খাদ্য, চিকিৎসা, টিকা, ঔষধ, ঘর মেরামত)", "isConstruction": false},
  {"id": "p11", "name": "মুরগির খামার (খাদ্য কাঁচামাল)", "shortName": "মুরগির খামার", "place": "খামার", "stockSlot": "[মুরগির সংখ্যা]", "basePay": 5500, "wageShare": 0.1, "rentShare": 0, "transportShare": 0.12, "fixedAssetBase": 85000, "fixedAssetDesc": "মুরগির শেড, খাদ্য-পানির পাত্র, হিটার/বাল্ব সরঞ্জাম", "wageLabel": "মজুরী (শেড পরিষ্কার, ডিম/মুরগি বিক্রয় সহায়তা)", "transportLabel": "পরিবহন খরচ (খাদ্য আনা, বাজারজাত)", "otherLabel": "অন্যান্য (বাচ্চা ক্রয়, ঔষধ-টিকা, বিদ্যুৎ-পানি, শেড মেরামত)", "isConstruction": false},
  {"id": "p12", "name": "ঘর নির্মাণ (বাণিজ্যিক)", "shortName": "ঘর নির্মাণ প্রকল্প", "place": "প্রকল্পস্থল", "stockSlot": "[ইট-সিমেন্ট মজুদ]", "basePay": 6000, "wageShare": 0.23, "rentShare": 0.07, "transportShare": 0.17, "fixedAssetBase": 59000, "fixedAssetDesc": "মিক্সার মেশিন, ভারা/সেন্টারিং সরঞ্জাম, ঠেলাগাড়ি", "wageLabel": "মজুরী (দৈনিক শ্রমিক, রাজমিস্ত্রির সহকারী)", "transportLabel": "পরিবহন খরচ (ইট-সিমেন্ট ভ্যান ভাড়া)", "otherLabel": "অন্যান্য (সরঞ্জাম মেরামত, বিদ্যুৎ-পানি, মোবাইল)", "isConstruction": true},
  {"id": "p13", "name": "অন্যান্য দোকান-ব্যবসা", "shortName": "ব্যবসা", "place": "দোকান", "stockSlot": "[মালামাল মজুদ]", "basePay": 5000, "wageShare": 0.1, "rentShare": 0.15, "transportShare": 0.1, "fixedAssetBase": 40000, "fixedAssetDesc": "র‍্যাক, কাউন্টার, ফার্নিচার", "wageLabel": "মজুরী (মাল ওঠানামা)", "transportLabel": "পরিবহন খরচ", "otherLabel": "অন্যান্য (বিদ্যুৎ, ট্রেড লাইসেন্স, মোবাইল, ছোটখাটো খরচ)", "isConstruction": false},
  {"id": "p14", "name": "গাড়ির ব্যবসা", "shortName": "গাড়ির ব্যবসা", "place": "দোকান", "stockSlot": "[যন্ত্রাংশ মজুদ]", "basePay": 0, "wageShare": 0, "rentShare": 0, "transportShare": 0.14, "fixedAssetBase": 30000, "fixedAssetDesc": "যন্ত্রপাতি, র‍্যাক, অফিস সরঞ্জাম", "wageLabel": "মজুরী", "transportLabel": "পরিবহন খরচ (যন্ত্রাংশ আনা)", "otherLabel": "অন্যান্য (কমিশন, মেরামত, বিজ্ঞাপন, বিদ্যুৎ, যোগাযোগ, লাইসেন্স)", "isConstruction": false},
]

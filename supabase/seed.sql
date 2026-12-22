-- สร้างอัตโนมัติจาก src/data ด้วย npm run db:seed-file ห้ามแก้ไฟล์นี้โดยตรง
begin;
insert into public.provinces (code, name_th, name_en) values
  ('TH-10', 'กรุงเทพมหานคร', 'Bangkok'),
  ('TH-11', 'สมุทรปราการ', 'Samut Prakan'),
  ('TH-12', 'นนทบุรี', 'Nonthaburi'),
  ('TH-13', 'ปทุมธานี', 'Pathum Thani'),
  ('TH-14', 'พระนครศรีอยุธยา', 'Phra Nakhon Si Ayutthaya'),
  ('TH-15', 'อ่างทอง', 'Ang Thong'),
  ('TH-16', 'ลพบุรี', 'Lop Buri'),
  ('TH-17', 'สิงห์บุรี', 'Sing Buri'),
  ('TH-18', 'ชัยนาท', 'Chai Nat'),
  ('TH-19', 'สระบุรี', 'Saraburi'),
  ('TH-20', 'ชลบุรี', 'Chon Buri'),
  ('TH-21', 'ระยอง', 'Rayong'),
  ('TH-22', 'จันทบุรี', 'Chanthaburi'),
  ('TH-23', 'ตราด', 'Trat'),
  ('TH-24', 'ฉะเชิงเทรา', 'Chachoengsao'),
  ('TH-25', 'ปราจีนบุรี', 'Prachin Buri'),
  ('TH-26', 'นครนายก', 'Nakhon Nayok'),
  ('TH-27', 'สระแก้ว', 'Sa Kaeo'),
  ('TH-30', 'นครราชสีมา', 'Nakhon Ratchasima'),
  ('TH-31', 'บุรีรัมย์', 'Buri Ram'),
  ('TH-32', 'สุรินทร์', 'Surin'),
  ('TH-33', 'ศรีสะเกษ', 'Si Sa Ket'),
  ('TH-34', 'อุบลราชธานี', 'Ubon Ratchathani'),
  ('TH-35', 'ยโสธร', 'Yasothon'),
  ('TH-36', 'ชัยภูมิ', 'Chaiyaphum'),
  ('TH-37', 'อำนาจเจริญ', 'Amnat Charoen'),
  ('TH-38', 'บึงกาฬ', 'Bueng Kan'),
  ('TH-39', 'หนองบัวลำภู', 'Nong Bua Lam Phu'),
  ('TH-40', 'ขอนแก่น', 'Khon Kaen'),
  ('TH-41', 'อุดรธานี', 'Udon Thani'),
  ('TH-42', 'เลย', 'Loei'),
  ('TH-43', 'หนองคาย', 'Nong Khai'),
  ('TH-44', 'มหาสารคาม', 'Maha Sarakham'),
  ('TH-45', 'ร้อยเอ็ด', 'Roi Et'),
  ('TH-46', 'กาฬสินธุ์', 'Kalasin'),
  ('TH-47', 'สกลนคร', 'Sakon Nakhon'),
  ('TH-48', 'นครพนม', 'Nakhon Phanom'),
  ('TH-49', 'มุกดาหาร', 'Mukdahan'),
  ('TH-50', 'เชียงใหม่', 'Chiang Mai'),
  ('TH-51', 'ลำพูน', 'Lamphun'),
  ('TH-52', 'ลำปาง', 'Lampang'),
  ('TH-53', 'อุตรดิตถ์', 'Uttaradit'),
  ('TH-54', 'แพร่', 'Phrae'),
  ('TH-55', 'น่าน', 'Nan'),
  ('TH-56', 'พะเยา', 'Phayao'),
  ('TH-57', 'เชียงราย', 'Chiang Rai'),
  ('TH-58', 'แม่ฮ่องสอน', 'Mae Hong Son'),
  ('TH-60', 'นครสวรรค์', 'Nakhon Sawan'),
  ('TH-61', 'อุทัยธานี', 'Uthai Thani'),
  ('TH-62', 'กำแพงเพชร', 'Kamphaeng Phet'),
  ('TH-63', 'ตาก', 'Tak'),
  ('TH-64', 'สุโขทัย', 'Sukhothai'),
  ('TH-65', 'พิษณุโลก', 'Phitsanulok'),
  ('TH-66', 'พิจิตร', 'Phichit'),
  ('TH-67', 'เพชรบูรณ์', 'Phetchabun'),
  ('TH-70', 'ราชบุรี', 'Ratchaburi'),
  ('TH-71', 'กาญจนบุรี', 'Kanchanaburi'),
  ('TH-72', 'สุพรรณบุรี', 'Suphan Buri'),
  ('TH-73', 'นครปฐม', 'Nakhon Pathom'),
  ('TH-74', 'สมุทรสาคร', 'Samut Sakhon'),
  ('TH-75', 'สมุทรสงคราม', 'Samut Songkhram'),
  ('TH-76', 'เพชรบุรี', 'Phetchaburi'),
  ('TH-77', 'ประจวบคีรีขันธ์', 'Prachuap Khiri Khan'),
  ('TH-80', 'นครศรีธรรมราช', 'Nakhon Si Thammarat'),
  ('TH-81', 'กระบี่', 'Krabi'),
  ('TH-82', 'พังงา', 'Phangnga'),
  ('TH-83', 'ภูเก็ต', 'Phuket'),
  ('TH-84', 'สุราษฎร์ธานี', 'Surat Thani'),
  ('TH-85', 'ระนอง', 'Ranong'),
  ('TH-86', 'ชุมพร', 'Chumphon'),
  ('TH-90', 'สงขลา', 'Songkhla'),
  ('TH-91', 'สตูล', 'Satun'),
  ('TH-92', 'ตรัง', 'Trang'),
  ('TH-93', 'พัทลุง', 'Phatthalung'),
  ('TH-94', 'ปัตตานี', 'Pattani'),
  ('TH-95', 'ยะลา', 'Yala'),
  ('TH-96', 'นราธิวาส', 'Narathiwat')
on conflict (code) do update set name_th = excluded.name_th, name_en = excluded.name_en;

insert into public.sources (id, title, publisher, url) values
  ('najua-prasat-thong', 'รูปแบบสถาปัตยกรรมพระศรีรัตนมหาธาตุอยุธยา ภายหลังการบูรณปฏิสังขรณ์ ในสมัยสมเด็จพระเจ้าปราสาททอง', 'Isarachai Buranaut และ Kreangkrai Kirdsiri, วารสารหน้าจั่ว มหาวิทยาลัยศิลปากร', 'https://so04.tci-thaijo.org/index.php/NAJUA-Arch/article/view/44240'),
  ('najua-founding', 'อ่านใหม่-มองใหม่ : ปีสถาปนาพระศรีรัตนมหาธาตุอยุธยา', 'Kreangkrai Kirdsiri, วารสารหน้าจั่ว มหาวิทยาลัยศิลปากร', 'https://so04.tci-thaijo.org/index.php/NAJUA/article/view/44784'),
  ('prd-ayutthaya', 'ตามรอยสถานที่ท่องเที่ยวทางประวัติศาสตร์ : วัดมหาธาตุ จ.พระนครศรีอยุธยา', 'กรมประชาสัมพันธ์', 'https://www.prd.go.th/th/content/category/detail/id/31/iid/308722'),
  ('unesco-ayutthaya', 'Historic City of Ayutthaya', 'UNESCO World Heritage Centre', 'https://whc.unesco.org/en/list/576'),
  ('unesco-silkroad', 'Historic City of Ayutthaya, Silk Roads Programme', 'UNESCO', 'https://fr.unesco.org/silkroad/node/583'),
  ('fad-sukhothai', 'อุทยานประวัติศาสตร์สุโขทัย', 'กลุ่มเผยแพร่ฯ กรมศิลปากร เผยแพร่ใน ศิลปวัฒนธรรม', 'https://www.silpa-mag.com/?p=16304'),
  ('silpa-excavation', '“ภาพถ่ายเก่า” ขณะทำการขุดค้น วัดมหาธาตุ เมืองเก่าสุโขทัย', 'ศิลปวัฒนธรรม (ภาพและข้อมูลจากอุทยานประวัติศาสตร์สุโขทัย)', 'https://www.silpa-mag.com/history/article_15707'),
  ('payap-hariphunchai', 'พระธาตุหริภุญชัย จังหวัดลำพูน', 'ศูนย์สารสนเทศภาคเหนือ มหาวิทยาลัยพายัพ', 'https://library.payap.ac.th/webin/NTIC/province/images/pdf/พระธาตุหริภุญชัย_จังหวัดลำพูน.pdf'),
  ('mgr-hariphunchai', 'พระธาตุหริภุญชัย พระธาตุศักดิ์สิทธิ์สำคัญของจังหวัดลำพูน', 'ผู้จัดการออนไลน์', 'https://mgronline.com/travel/detail/9650000072404'),
  ('unesco-chiangmai', 'Monuments, Sites and Cultural Landscape of Chiang Mai, Capital of Lanna', 'UNESCO World Heritage Tentative List', 'https://whc.unesco.org/fr/listesindicatives/6003/'),
  ('wiki-mangrai', 'Mangrai', 'Wikipedia (สารานุกรม ใช้ประกอบเรื่องช่วงเวลาเท่านั้น)', 'https://en.wikipedia.org/wiki/Mangrai')
on conflict (id) do update set title = excluded.title, publisher = excluded.publisher, url = excluded.url;

insert into public.eras (id, sort_order, name_th, name_en, period, start_be, end_be, approximate, description_th, description_en) values
  ('hariphunchai', 0, 'หริภุญชัย', 'Hariphunchai', 'ราวพุทธศตวรรษที่ 17 ถึงต้นพุทธศตวรรษที่ 19', 1601, 1835, true, 'เมืองโบราณที่มีศูนย์กลางอยู่ที่ลำพูน พระเจ้าอาทิตยราชทรงสถาปนาพระธาตุหริภุญชัยในช่วงนี้ ก่อนที่พญามังรายจะเข้ายึดเมือง แหล่งข้อมูลให้ปีที่ยึดเมืองไม่ตรงกัน', null),
  ('sukhothai', 1, 'สุโขทัย', 'Sukhothai', 'ราวพุทธศตวรรษที่ 18 ถึงราว พ.ศ. 1893', 1701, 1893, true, 'วัดมหาธาตุกลางเมืองสุโขทัยมีอายุราวพุทธศตวรรษที่ 18 ปลายแถบเวลาอ้างอิงปีที่กรุงศรีอยุธยาขึ้นเป็นราชธานีถัดจากสุโขทัยตามคำบรรยายของ UNESCO ไม่ใช่ปีที่เมืองสิ้นสุดลง', null),
  ('lanna', 2, 'ล้านนา', 'Lanna', 'พ.ศ. 1839 ถึง พ.ศ. 2101', 1839, 2101, true, 'นับจากปีที่พญามังรายสร้างเมืองเชียงใหม่เป็นศูนย์กลางของล้านนา ในช่วงนี้พระเจ้าติโลกราชทรงบูรณะพระธาตุหริภุญชัยจนมีรูปทรงอย่างที่เห็นในปัจจุบัน', null),
  ('ayutthaya', 3, 'อยุธยา', 'Ayutthaya', 'พ.ศ. 1893 ถึง พ.ศ. 2310', 1893, 2310, false, 'ราชธานีบนเกาะที่มีแม่น้ำสามสายล้อมรอบ เป็นศูนย์กลางการค้าและการทูตนานาชาติ จนถูกกองทัพพม่าเผาทำลายใน พ.ศ. 2310', null)
on conflict (id) do update set sort_order = excluded.sort_order, name_th = excluded.name_th, name_en = excluded.name_en, period = excluded.period, start_be = excluded.start_be, end_be = excluded.end_be, approximate = excluded.approximate, description_th = excluded.description_th, description_en = excluded.description_en;

insert into public.era_sources (era_id, source_id, sort_order) values
  ('hariphunchai', 'payap-hariphunchai', 0),
  ('hariphunchai', 'wiki-mangrai', 1),
  ('sukhothai', 'fad-sukhothai', 0),
  ('sukhothai', 'unesco-ayutthaya', 1),
  ('lanna', 'unesco-chiangmai', 0),
  ('lanna', 'wiki-mangrai', 1),
  ('lanna', 'payap-hariphunchai', 2),
  ('ayutthaya', 'unesco-ayutthaya', 0),
  ('ayutthaya', 'unesco-silkroad', 1)
on conflict (era_id, source_id) do update set sort_order = excluded.sort_order;

-- บันทึกเป็นฉบับร่างก่อน แล้วเผยแพร่เมื่อเหตุการณ์และแหล่งอ้างอิงครบ
insert into public.locations (id, slug, status, sort_order, name_th, name_en, province_code, latitude, longitude, coordinate_note, period, summary_th, summary_en, history_th, significance_th, significance_en, current_condition_th, current_condition_en, reconstruction_basis_th, reconstruction_basis_en, photo) values
  ('loc-ayutthaya-mahathat', 'wat-mahathat-ayutthaya', 'draft', 0, 'วัดมหาธาตุ พระนครศรีอยุธยา', 'Wat Mahathat, Ayutthaya', 'TH-14', 14.3569, 100.5675, 'พิกัดของวัดจาก Wikipedia', 'พุทธศตวรรษที่ 20 เป็นต้นมา', 'วัดสำคัญกลางกรุงศรีอยุธยา พระปรางค์ประธานเคยพังลง ได้รับการสร้างใหม่ให้สูงกว่าเดิม และปัจจุบันเหลือเพียงส่วนฐาน', null, array['พงศาวดารบางฉบับระบุว่าวัดนี้สร้างในสมัยสมเด็จพระบรมราชาธิราชที่ 1 และสมเด็จพระราเมศวรทรงอัญเชิญพระบรมสารีริกธาตุมาบรรจุไว้ใต้ฐานพระปรางค์ประธาน ปีสถาปนายังเป็นข้อถกเถียงระหว่าง พ.ศ. 1917 กับ พ.ศ. 1931', 'ส่วนยอดของพระปรางค์พังลงใน พ.ศ. 2153 และได้รับการบูรณะใน พ.ศ. 2176 โดยก่อยอดใหม่ให้สูงขึ้น เสริมมุขอีกสามด้าน และสร้างปรางค์ขนาดเล็กบนสันหลังคามุขทั้งสี่ทิศ']::text[], 'เป็นที่ประดิษฐานพระบรมสารีริกธาตุกลางราชธานี และเป็นกรณีศึกษาสำคัญของสถาปัตยกรรมปรางค์อยุธยา เพราะมีทั้งซากอาคาร เอกสารของคณะทูตลังกา และงานวิจัยสถาปัตยกรรมให้เทียบกัน', null, 'พระปรางค์ประธานพังทลายลงแล้ว ภายในเขตวัดยังมีฐานอาคาร ปรางค์และเจดีย์บริวาร รวมถึงพระพุทธรูปจำนวนมาก', null, 'งานวิจัยของมหาวิทยาลัยศิลปากรเสนอรูปแบบหลังการบูรณะ พ.ศ. 2176 ว่าเป็นพระปรางค์ห้ายอด หุ้มทองจังโกและปิดทอง โดยใช้เอกสารของคณะทูตลังกาในรัชกาลสมเด็จพระเจ้าอยู่หัวบรมโกศประกอบ', null, '{"file":"Templo_Mahathat,_Ayutthaya,_Tailandia,_2013-08-23,_DD_06.jpg","hash":"0/03","width":5366,"height":3578,"alt":{"th":"ปรางค์อิฐและพระพุทธรูปปางนั่งท่ามกลางซากฐานอาคารในวัดมหาธาตุ อยุธยา"},"caption":{"th":"ปรางค์และพระพุทธรูปภายในเขตวัด พ.ศ. 2556 องค์ในภาพไม่ใช่พระปรางค์ประธาน"},"author":"Diego Delso","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/"}'::jsonb),
  ('loc-sukhothai-mahathat', 'wat-mahathat-sukhothai', 'draft', 1, 'วัดมหาธาตุ สุโขทัย', 'Wat Mahathat, Sukhothai', 'TH-64', 17.0211, 99.7036, 'พิกัดกลางของอุทยานประวัติศาสตร์สุโขทัยจาก Wikipedia ยังไม่ใช่พิกัดขององค์เจดีย์', 'ราวพุทธศตวรรษที่ 18 เป็นต้นมา', 'วัดใจกลางเมืองสุโขทัย มีเจดีย์ประธานทรงพุ่มข้าวบิณฑ์ ล้อมด้วยวิหาร มณฑป โบสถ์ และเจดีย์รายราว 200 องค์', null, array['วัดมหาธาตุตั้งอยู่กลางเมืองตามคติจักรวาลแบบอินเดียโบราณ กรมศิลปากรกำหนดอายุไว้ราวพุทธศตวรรษที่ 18 กลุ่มอาคารประกอบด้วยเจดีย์ประธาน วิหาร โบสถ์ และมณฑปประดิษฐานพระอัฏฐารส ซึ่งเป็นพระพุทธรูปยืนสูงราว 18 ศอก', 'ศิลาจารึกหลักที่ 1 กล่าวถึงวิหาร พระพุทธรูปทอง และพระอัฏฐารสกลางเมืองสุโขทัย เมื่อมีการฟื้นฟูเมืองเก่าหลัง พ.ศ. 2496 วัดนี้เป็นแห่งแรกที่ได้รับการขุดแต่งและบูรณะ']::text[], 'เป็นวัดสำคัญกลางเมืองสุโขทัย และเจดีย์ประธานทรงพุ่มข้าวบิณฑ์หรือทรงดอกบัวตูมเป็นรูปแบบเด่นของสถาปัตยกรรมสุโขทัย', null, 'เป็นโบราณสถานที่ผ่านการขุดแต่งและบูรณะแล้ว เจดีย์ประธานยังคงรูปทรง ส่วนวิหารเหลือฐานและแนวเสาศิลาแลง', null, 'มีซากอาคารในพื้นที่ จารึก และภาพถ่ายระหว่างการขุดแต่งให้ศึกษา แต่ยังต้องหาแบบสำรวจรังวัดและงานวิจัยเรื่องหลังคาวิหารก่อนเริ่มสร้างแบบจำลอง', null, '{"file":"Wat_Mahathat_Sukhothai_at_sunset.jpg","hash":"8/8d","width":5155,"height":3437,"alt":{"th":"วัดมหาธาตุ สุโขทัย ยามเย็น เจดีย์ประธานและพระพุทธรูปสะท้อนเงาในสระน้ำ"},"caption":{"th":"เจดีย์ประธานและกลุ่มอาคารมองข้ามสระน้ำยามเย็น"},"author":"Supanut Arunoprayote","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"}'::jsonb),
  ('loc-hariphunchai', 'wat-phra-that-hariphunchai', 'draft', 2, 'วัดพระธาตุหริภุญชัย', 'Wat Phra That Hariphunchai', 'TH-51', 18.5775, 99.0078, 'พิกัดของวัดจาก Wikipedia', 'ราวพุทธศตวรรษที่ 17 เป็นต้นมา', 'พระธาตุกลางเมืองลำพูนที่เปลี่ยนรูปทรงมาแล้วหลายครั้ง จากทรงปราสาทสี่เหลี่ยมก่อศิลาแลง สู่เจดีย์ทรงระฆังสีทองในปัจจุบัน', null, array['พระเจ้าอาทิตยราชทรงสถาปนาพระธาตุในราวพุทธศตวรรษที่ 17 ตำนานกล่าวว่าองค์เดิมเป็นสถูปทรงปราสาทสี่เหลี่ยม มีซุ้มทางเข้าทั้งสี่ด้านและก่อด้วยศิลาแลง', 'หลังพญามังรายยึดเมืองหริภุญชัย องค์พระธาตุได้รับการดัดแปลง แต่แหล่งข้อมูลอธิบายรูปทรงช่วงนี้ไม่ตรงกัน จนถึงราว พ.ศ. 1990 พระเจ้าติโลกราชทรงบูรณะครั้งใหญ่ เสริมองค์พระธาตุให้สูง 92 ศอก ฐานกว้างยาวด้านละ 52 ศอก']::text[], 'เป็นพระธาตุสำคัญของล้านนาและพระธาตุประจำปีระกา รูปทรงที่ซ้อนกันหลายสมัยทำให้เห็นการเปลี่ยนผ่านจากหริภุญชัยสู่ล้านนาในองค์เดียว', null, 'ยังเป็นวัดที่ใช้งานอยู่ องค์พระธาตุเป็นเจดีย์ทรงระฆังสีทองในสภาพสมบูรณ์', null, 'รูปแบบก่อน พ.ศ. 1990 ที่พบในแหล่งข้อมูลมาจากตำนานเป็นหลัก หากสร้างแบบจำลองจึงต้องระบุว่าเป็นการตีความ', null, '{"file":"Wat_Phra_That_Hariphunchai_(II).jpg","hash":"2/29","width":4856,"height":3237,"alt":{"th":"พระธาตุหริภุญชัยสีทองกับวิหารไม้แกะสลักยามพลบค่ำ จังหวัดลำพูน"},"caption":{"th":"องค์พระธาตุและวิหารยามพลบค่ำ"},"author":"Supanut Arunoprayote","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"}'::jsonb)
on conflict (id) do update set slug = excluded.slug, status = excluded.status, sort_order = excluded.sort_order, name_th = excluded.name_th, name_en = excluded.name_en, province_code = excluded.province_code, latitude = excluded.latitude, longitude = excluded.longitude, coordinate_note = excluded.coordinate_note, period = excluded.period, summary_th = excluded.summary_th, summary_en = excluded.summary_en, history_th = excluded.history_th, significance_th = excluded.significance_th, significance_en = excluded.significance_en, current_condition_th = excluded.current_condition_th, current_condition_en = excluded.current_condition_en, reconstruction_basis_th = excluded.reconstruction_basis_th, reconstruction_basis_en = excluded.reconstruction_basis_en, photo = excluded.photo;

delete from public.historical_events where location_id in ('loc-ayutthaya-mahathat', 'loc-sukhothai-mahathat', 'loc-hariphunchai');
delete from public.location_models where location_id in ('loc-ayutthaya-mahathat', 'loc-sukhothai-mahathat', 'loc-hariphunchai');
insert into public.location_eras (location_id, era_id, sort_order) values
  ('loc-ayutthaya-mahathat', 'ayutthaya', 0),
  ('loc-sukhothai-mahathat', 'sukhothai', 0),
  ('loc-hariphunchai', 'hariphunchai', 0),
  ('loc-hariphunchai', 'lanna', 1)
on conflict (location_id, era_id) do update set sort_order = excluded.sort_order;

insert into public.location_sources (location_id, source_id, sort_order) values
  ('loc-ayutthaya-mahathat', 'najua-prasat-thong', 0),
  ('loc-ayutthaya-mahathat', 'najua-founding', 1),
  ('loc-ayutthaya-mahathat', 'prd-ayutthaya', 2),
  ('loc-ayutthaya-mahathat', 'unesco-ayutthaya', 3),
  ('loc-ayutthaya-mahathat', 'unesco-silkroad', 4),
  ('loc-sukhothai-mahathat', 'fad-sukhothai', 0),
  ('loc-sukhothai-mahathat', 'silpa-excavation', 1),
  ('loc-hariphunchai', 'payap-hariphunchai', 0),
  ('loc-hariphunchai', 'mgr-hariphunchai', 1)
on conflict (location_id, source_id) do update set sort_order = excluded.sort_order;

insert into public.historical_events (location_id, year_be, date_label, title_th, title_en, description_th, description_en, confidence, source_ids) values
  ('loc-ayutthaya-mahathat', 1917, 'พ.ศ. 1917 หรือ 1931', 'สถาปนาวัด', null, 'ข้อสันนิษฐานที่ใช้กันทั่วไปคือ พ.ศ. 1917 ในรัชกาลสมเด็จพระบรมราชาธิราชที่ 1 ส่วนงานวิจัยภายหลังเสนอ พ.ศ. 1931 ในรัชกาลสมเด็จพระราเมศวร', null, 'INTERPRETATIVE', array['najua-founding']::text[]),
  ('loc-ayutthaya-mahathat', 2153, 'พ.ศ. 2153', 'ยอดพระปรางค์พังลง', null, 'เรือนยอดเดิมพังลงในรัชกาลสมเด็จพระเจ้าทรงธรรม', null, 'VERIFIED', array['najua-prasat-thong']::text[]),
  ('loc-ayutthaya-mahathat', 2176, 'พ.ศ. 2176', 'บูรณะเป็นพระปรางค์ห้ายอด', null, 'สมเด็จพระเจ้าปราสาททองโปรดให้บูรณะใหม่ ยอดสูงกว่าเดิมแต่ยังใช้นพศูลเดิม รูปแบบโดยละเอียดเป็นข้อเสนอจากการศึกษาทางวิชาการ', null, 'RECONSTRUCTED', array['najua-prasat-thong']::text[]),
  ('loc-ayutthaya-mahathat', 2310, 'พ.ศ. 2310', 'กรุงศรีอยุธยาถูกทำลาย', null, 'กองทัพพม่าเผากรุงศรีอยุธยาและผู้คนต้องทิ้งเมือง ราชธานีไม่ได้สร้างขึ้นใหม่บนพื้นที่เดิม', null, 'VERIFIED', array['unesco-silkroad']::text[]),
  ('loc-ayutthaya-mahathat', 2454, 'ราว พ.ศ. 2454', 'พระปรางค์ประธานพังทลาย', null, 'ไม้ที่เสริมไว้ในการบูรณะผุพังลงในรัชกาลที่ 6 ทำให้องค์ปรางค์พังลงมา', null, 'VERIFIED', array['najua-prasat-thong']::text[]),
  ('loc-sukhothai-mahathat', 1701, 'ราวพุทธศตวรรษที่ 18', 'เริ่มมีวัดมหาธาตุ', null, 'อายุโดยประมาณตามข้อมูลของกรมศิลปากร แหล่งอ้างอิงไม่ได้ระบุปีหรือผู้สร้าง', null, 'INTERPRETATIVE', array['fad-sukhothai']::text[]),
  ('loc-sukhothai-mahathat', 2496, 'หลัง พ.ศ. 2496', 'ขุดแต่งและบูรณะ', null, 'มีการตั้งคณะกรรมการฟื้นฟูเมืองสุโขทัยใน พ.ศ. 2496 และเริ่มขุดแต่งบูรณะที่วัดมหาธาตุเป็นแห่งแรก', null, 'VERIFIED', array['fad-sukhothai', 'silpa-excavation']::text[]),
  ('loc-hariphunchai', 1601, 'ราวพุทธศตวรรษที่ 17', 'สถาปนาพระธาตุ', null, 'พระเจ้าอาทิตยราชทรงสร้างเพื่อประดิษฐานพระบรมสารีริกธาตุ รูปทรงเดิมทราบจากตำนาน', null, 'INTERPRETATIVE', array['payap-hariphunchai']::text[]),
  ('loc-hariphunchai', 1951, 'ราว พ.ศ. 1951', 'ประดับทององค์พระธาตุ', null, 'มีการประดับทององค์พระธาตุในรัชกาลพระเจ้าแสนเมืองมา', null, 'INTERPRETATIVE', array['payap-hariphunchai']::text[]),
  ('loc-hariphunchai', 1990, 'ราว พ.ศ. 1990', 'บูรณะเป็นรูปทรงปัจจุบัน', null, 'พระเจ้าติโลกราชทรงบูรณะร่วมกับพระมหาเมธังกรเถระ บางแหล่งระบุ พ.ศ. 1986', null, 'INTERPRETATIVE', array['payap-hariphunchai', 'mgr-hariphunchai']::text[])
on conflict (location_id, year_be) do update set date_label = excluded.date_label, title_th = excluded.title_th, title_en = excluded.title_en, description_th = excluded.description_th, description_en = excluded.description_en, confidence = excluded.confidence, source_ids = excluded.source_ids;

insert into public.location_models (id, location_id, kind, start_be, end_be, year_label, label_th, label_en, description_th, description_en, url, lite_url, confidence, source_ids) values
  ('mahathat-original', 'loc-ayutthaya-mahathat', 'historical', 1917, 2153, 'ก่อน พ.ศ. 2153', 'พระปรางค์องค์แรก', null, 'พงศาวดารให้ความสูงองค์ปรางค์ไว้ 19 วา หรือราว 38 เมตร นพศูลอีก 3 วา และมีมุขยื่นเฉพาะทิศตะวันออก ส่วนความกว้างฐาน จำนวนชั้น และลวดลายไม่มีตัวเลขระบุ ผู้สร้างแบบสันนิษฐานขึ้น', null, '/models/mahathat/original.glb', '/models/mahathat/original-lite.glb', 'INTERPRETATIVE', array['najua-founding', 'najua-prasat-thong']::text[]),
  ('mahathat-restored', 'loc-ayutthaya-mahathat', 'historical', 2176, 2454, 'หลัง พ.ศ. 2176', 'พระปรางค์ห้ายอด', null, 'หลังการบูรณะ องค์ปรางค์สูง 1 เส้น 2 วา หรือราว 44 เมตร ใช้นพศูลเดิมสูง 3 วา มีมุขครบสี่ทิศ ปรางค์บนหลังคามุขทั้งสี่ ปรางค์มุม และเจดีย์ปิดทองแปดองค์ตามงานวิจัย สัดส่วนย่อย ลวดลาย และขนาดระเบียงคดเป็นข้อสันนิษฐานของผู้สร้างแบบ', null, '/models/mahathat/restored.glb', '/models/mahathat/restored-lite.glb', 'RECONSTRUCTED', array['najua-prasat-thong']::text[]),
  ('mahathat-current', 'loc-ayutthaya-mahathat', 'current', 2454, null, 'ปัจจุบัน', 'ซากโบราณสถาน', null, 'พระปรางค์ประธานเหลือเพียงส่วนฐาน แบบนี้จำลองลักษณะโดยรวมจากคำบรรยายและภาพถ่าย ไม่ได้มาจากการรังวัด ขนาดและตำแหน่งของซากจึงเป็นค่าประมาณ', null, '/models/mahathat/current.glb', '/models/mahathat/current-lite.glb', 'INTERPRETATIVE', array['najua-prasat-thong', 'prd-ayutthaya']::text[])
on conflict (id) do update set location_id = excluded.location_id, kind = excluded.kind, start_be = excluded.start_be, end_be = excluded.end_be, year_label = excluded.year_label, label_th = excluded.label_th, label_en = excluded.label_en, description_th = excluded.description_th, description_en = excluded.description_en, url = excluded.url, lite_url = excluded.lite_url, confidence = excluded.confidence, source_ids = excluded.source_ids;

update public.locations set status = 'published' where id in ('loc-ayutthaya-mahathat', 'loc-sukhothai-mahathat', 'loc-hariphunchai');
commit;

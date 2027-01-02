// File-backed updates. These appear on the site next to rows from the Supabase
// `notifications` table, so a session with no database access can still publish
// by committing here. If a database row has the same slug, the database wins.
//
// Rules: official facts only, plain language, never guess a date or number.
// `body` is trusted HTML written by us (h2, p, ul, li, strong, a only).

import type { Notification } from "@/lib/types/database";

export interface ContentNotification {
  slug: string;
  title: string;
  category: NonNullable<Notification["category"]>;
  /** ISO date-time, IST */
  published_at: string;
  /** One or two sentences, shown in lists and used as meta description. */
  summary: string;
  body: string;
  source_url: string;
  exam?: { slug: string; title: string };
  /**
   * The one thing to do, shown as the main button at the top of the page, e.g. the
   * JKSSB admit card login once downloads are live. Official links only.
   */
  action?: { href: string; label: string; note?: string };
  /** ISO date-time, IST: when the update last changed (defaults to published_at). */
  updated_at?: string;
}


// Official JKSSB notices (all checked on jkssb.nic.in, 16 Nov 2026).
const PDF = "https://jkssb.nic.in/Pdf";
const HOME_EXAMS_NOTICE = `${PDF}/notice_01082026.pdf`;

export const contentNotifications: ContentNotification[] = [
  {
    slug: "jkssb-health-posts-exam-dates-february-2027",
    title: "JKSSB Exam Dates February 2027: Staff Nurse, MPHW, Lab Technician, Stenographer",
    category: "notification",
    published_at: "2027-01-01T22:18:00+05:30",
    updated_at: "2027-01-02T06:30:00+05:30",
    summary:
      "JKSSB has set tentative exam dates for 32 posts, from 1 to 13 February 2027: Staff Nurse, FMPHW/MMPHW, Lab Technician, Nursing Aid, Health Educator, Stenographer and more. Admit cards come 3 days before each exam.",
    body: `
<p>JKSSB has announced a <strong>tentative date and shift for 32 posts</strong>, from <strong>1 to 13 February 2027</strong>. All are OMR-based written exams. The posts are from Advertisements 01 of 2026 (SKIMS), 08 of 2026, 07 of 2025 and 08 of 2025.</p>
<ul>
  <li><strong>Admit cards:</strong> 3 days before each exam, so the first ones are due on 29 January</li>
  <li><strong>Two of your exams on the same date?</strong> Write to the Board within 3 working days of the notice, which is dated 1 January 2027</li>
</ul>
<h2>Exam dates</h2>
<ul>
  <li><strong>1 February, Shift I:</strong> <a href="/exams/junior-ophthalmic-technician">Junior Ophthalmic Technician</a> (<a href="/practice/jkssb-junior-ophthalmic-technician-2026">2026 paper</a>), Technician G-II (Lab Group) (<a href="/practice/jkssb-technician-lab-2026">2026 paper</a>), Assistant Cook G-II, Chest Physiotherapist, Vocational Counsellor, Refrigerator Mechanic</li>
  <li><strong>1 February, Shift II:</strong> Technician G-II (Theatre Group)</li>
  <li><strong>2 February, Shift I:</strong> <a href="/exams/junior-theatre-technician">Junior Theatre Technician</a> (<a href="/practice/jkssb-junior-theatre-technician-2026">2026 paper</a>), Junior Occupational Therapist, Technician G-II (Perfusionist), Barber G-III, Service Engineer</li>
  <li><strong>2 February, Shift II:</strong> <a href="/exams/mphw">FMPHW / MMPHW</a> (<a href="/practice/jkssb-mphw-2026">2026 paper</a>), Junior Basic Physiotherapist G-II, Library Assistant G-II, Speech Therapist, Warden</li>
  <li><strong>3 February, Shift I:</strong> Attendant General Cadre G-II</li>
  <li><strong>3 February, Shift II:</strong> Junior Pharmacist G-II (SKIMS, Advt 01 of 2026)</li>
  <li><strong>4 February, Shift I:</strong> <a href="/exams/health-educator">Health Educator</a> (<a href="/practice/jkssb-health-educator-2026">2026 paper</a>)</li>
  <li><strong>4 February, Shift II:</strong> Extension Educator</li>
  <li><strong>5 February, Shift I:</strong> <a href="/exams/nursing-aid">Nursing Aid G-III</a> (<a href="/practice/jkssb-nursing-aid-2026">2026 paper</a>)</li>
  <li><strong>5 February, Shift II:</strong> Junior Store Clerk (<a href="/practice/jkssb-junior-store-clerk-2026">2026 paper</a>)</li>
  <li><strong>8 February, Shift I:</strong> Medical Record Assistant</li>
  <li><strong>8 February, Shift II:</strong> <a href="/exams/staff-nurse-grade-2">Staff Nurse G-II</a> (<a href="/practice/jkssb-staff-nurse-2026">2026 paper</a>)</li>
  <li><strong>9 February, Shift I:</strong> Insect Collector</li>
  <li><strong>9 February, Shift II:</strong> <a href="/exams/junior-staff-nurse">Junior Staff Nurse</a> (<a href="/practice/jkssb-junior-staff-nurse-2026">2026 paper</a>)</li>
  <li><strong>10 February, Shift I:</strong> <a href="/exams/junior-lab-technician">Junior Lab Technician</a></li>
  <li><strong>10 February, Shift II:</strong> <a href="/exams/sanitary-inspector">Sanitary Inspector</a> (<a href="/practice/jkssb-sanitary-inspector-2026">2026 paper</a>)</li>
  <li><strong>12 February, Shift I:</strong> <a href="/exams/junior-stenographer">Junior Scale Stenographer / Junior Stenographer</a> (<a href="/practice/jkssb-junior-stenographer-2024">2024 paper</a>)</li>
  <li><strong>12 February, Shift II:</strong> Para Medical Assistant (<a href="/practice/jkssb-paramedical-assistant-2026">2026 paper</a>)</li>
  <li><strong>13 February, Shift I:</strong> <a href="/exams/junior-laboratory-assistant">Junior Laboratory Assistant</a> (Higher Education)</li>
</ul>
<h2>Not in this notice</h2>
<p><a href="/exams/junior-pharmacist">Junior Pharmacist</a> of Advertisement 08 of 2026 (211 posts) and <a href="/exams/warder">Warder</a> have no exact date yet. JKSSB's calendar plans both for February–March 2027.</p>
<p>Notice No. JKSSB-COE0EXAM(UT)/47/2023-03(7202120), dated 01.01.2027.</p>`,
    source_url: `${PDF}/ADVANCE_NOTICE_FEB_2027_01012027.pdf`,
    exam: { slug: "advt-08-2026", title: "Junior Pharmacist, Staff Nurse, Lab Assistant & more" },
  },
  {
    slug: "jkssb-health-posts-lab-assistant-syllabus-2027",
    title: "JKSSB Syllabus 2027: Staff Nurse, MPHW, Lab Technician, Lab Assistant & More",
    category: "notification",
    published_at: "2027-01-01T22:01:00+05:30",
    updated_at: "2027-01-02T06:30:00+05:30",
    summary:
      "JKSSB has published the official syllabus for nine posts of Advertisement 08 of 2026, including Junior Staff Nurse, FMPHW/MMPHW, Junior Lab Technician and Junior Laboratory Assistant. 120 questions, 120 marks, 2 hours.",
    body: `
<p>JKSSB has published the <strong>official syllabus for nine posts (258 vacancies)</strong> of Advertisement Notification No. 08 of 2026. Every paper is an OMR test of <strong>120 multiple-choice questions, 120 marks, 2 hours</strong>, with one-fourth of a question's marks cut for each wrong answer.</p>
<p>For the eight health posts the syllabus is the <strong>same as last time</strong> (JKSSB's August 2025 notice), so the last papers are the right ones to practise. The exams are on <strong>1 to 13 February 2027</strong>: <a href="/notifications/jkssb-health-posts-exam-dates-february-2027">date and shift of each post</a>.</p>
<h2>Marks by section</h2>
<ul>
  <li><strong><a href="/exams/junior-staff-nurse">Junior Staff Nurse</a>:</strong> Fundamentals of Nursing 25, Midwifery 20, Nutrition 5, and 10 each for Anatomy and Physiology, Community Health Nursing I and II, Medical Surgical Nursing I and II, Paediatric Nursing, and Mental Health and Psychiatric Nursing. <a href="/practice/jkssb-junior-staff-nurse-2026">2026 paper as a test</a></li>
  <li><strong><a href="/exams/mphw">FMPHW / MMPHW</a>:</strong> Science, Fundamentals of Nursing I and II, and Community Health Nursing I, II and III, 20 each. <a href="/practice/jkssb-mphw-2026">2026 paper as a test</a></li>
  <li><strong><a href="/exams/junior-lab-technician">Junior Lab Technician</a>:</strong> Basic Laboratory Techniques 42, Body Structure and Function 28, Clinical Duties 23, Technical and Administrative Duties 17, Patient Care 10</li>
  <li><strong><a href="/exams/junior-ophthalmic-technician">Junior Ophthalmic Technician</a>:</strong> Optics 25, Equipment, Eye Investigations and Surgical Procedures 25, Anatomy and Physiology of the Eye 20, Physics, Chemistry, Pharmacology and Pathology of the Eye 20, Nutrition, Statistics and Community Welfare 20, Human Biology and Diseases 10. <a href="/practice/jkssb-junior-ophthalmic-technician-2026">2026 paper as a test</a></li>
  <li><strong><a href="/exams/junior-theatre-technician">Junior Theatre Technician</a>:</strong> Surgical Instruments and Procedures 50, Surgical Procedures and Monitoring 40, Anatomy and Physiology 20, Anaesthesia 10. <a href="/practice/jkssb-junior-theatre-technician-2026">2026 paper as a test</a></li>
  <li><strong><a href="/exams/health-educator">Health Educator</a>:</strong> General English, General Knowledge and Current Affairs, General Knowledge of J&amp;K, General Science, Mental Ability, and Computer Applications, 20 each. <a href="/practice/jkssb-health-educator-2026">2026 paper as a test</a></li>
  <li><strong><a href="/exams/sanitary-inspector">Sanitary Inspector</a>:</strong> Community Medicine 40, then 10 each for Nutrition, Sanitation and Hygiene, and MCH and Family Planning, and 5 each for ten smaller topics. <a href="/practice/jkssb-sanitary-inspector-2026">2026 paper as a test</a></li>
  <li><strong>Para Medical Assistant:</strong> 15 each for First Aid and Emergency Care, Clinical and Practical Training, Hospital and Patient Care, and Laboratory Techniques; 10 each for Basic Medical Foundation, Pathology and Microbiology, Clinical Biochemistry, Medical Terminology, Radiology Basics, and Communication Skills and Ethics. <a href="/practice/jkssb-paramedical-assistant-2026">2026 paper as a test</a></li>
</ul>
<h2>Junior Laboratory Assistant (Higher Education, 48 posts)</h2>
<p>This syllabus is new. <a href="/exams/junior-laboratory-assistant">Marks for every topic, posts and eligibility</a>.</p>
<ul>
  <li><strong>General Laboratory Knowledge (30):</strong> lab safety, apparatus and glassware, solutions and reagents, measurement, instruments, cleaning and waste disposal, records and stock registers</li>
  <li><strong>Chemistry and Chemical Laboratory Techniques (40):</strong> basic chemistry, solutions and concentration, acids, bases and pH, titration, qualitative and quantitative analysis, separation techniques, lab instruments, organic and inorganic chemistry, chemical storage</li>
  <li><strong>Applied Laboratory Practices (30):</strong> basic lab physics, electrical equipment and safety, optical instruments, basic biology, microscopy, sterilization and culture media, botany and zoology techniques, environmental science and lab waste</li>
  <li><strong>General (20):</strong> general science, basic mathematics, scientific calculations, computer fundamentals, MS Word and Excel, data recording</li>
</ul>
<h2>Not in this notice</h2>
<p>The syllabus for <a href="/exams/junior-pharmacist">Junior Pharmacist</a> (211 posts), Horticulture Technician Grade-IV, Senior Canning Attendant and Supervisor is still to be notified.</p>
<p>Notice No. JKSSB-COE0EXAM(UT)/47/2023-03(7202120), dated 01.01.2027.</p>`,
    source_url: `${PDF}/SYLLABUS_08OF2026_01012027.pdf`,
    exam: { slug: "advt-08-2026", title: "Junior Pharmacist, Staff Nurse, Lab Assistant & more" },
  },
  {
    slug: "jkssb-panchayat-secretary-driver-recruitment-2026",
    title: "JKSSB Panchayat Secretary & Driver Recruitment 2026: 132 Posts, Apply from 22 February",
    category: "notification",
    published_at: "2026-12-30T18:53:00+05:30",
    summary:
      "JKSSB has advertised 132 posts (Advertisement 18 of 2026): 55 Driver, 51 Panchayat Secretary, and 26 Welfare Organiser and Junior Assistant posts for ex-servicemen. Apply online from 22 February to 23 March 2027.",
    body: `
<p>JKSSB has advertised <strong>132 divisional and district cadre posts</strong> (Advertisement Notification No. 18 of 2026, dated 30.12.2026): <strong>106 in Rural Development and Panchayati Raj</strong> and <strong>26 in Sainik Welfare, Home Department</strong>.</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Apply online:</strong> 22.02.2027 to 23.03.2027</li>
  <li><strong>Exam:</strong> date to be notified</li>
</ul>
<h2>Posts</h2>
<ul>
  <li><strong>Driver (55):</strong> OM 32 · SC 15 · ST-1 4 · ST-2 1 · OBC 1 · RBA 1 · EWS 1. Pay Level-2 (19900–63200)</li>
  <li><strong>Panchayat Secretary (51):</strong> OM 21 · SC 6 · ST-1 6 · ST-2 6 · OBC 4 · ALC/IB 1 · RBA 4 · EWS 3. Pay Level-4 (25500–81100)</li>
  <li><strong>Welfare Organiser (23, ex-servicemen):</strong> OM 13 · SC 5 · ST-1 1 · ST-2 1 · OBC 1 · RBA 1 · EWS 1. Pay Level-2 (19900–63200)</li>
  <li><strong>Junior Assistant, Sainik Welfare (3, ex-servicemen):</strong> OM 3. Pay Level-4 (25500–81100)</li>
</ul>
<h2>Posts by district</h2>
<ul>
  <li><strong>Panchayat Secretary:</strong> Bandipora 19, Ganderbal 9, Anantnag 8, Budgam 6, Kulgam 5, Shopian 3, Baramulla 1</li>
  <li><strong>Driver, Rural Development Jammu (25):</strong> Jammu division cadre 10, Kishtwar 3, Reasi 3, Samba 3, Doda 2, Ramban 2, Poonch 1, Rajouri 1</li>
  <li><strong>Driver, Rural Development Kashmir (30):</strong> Bandipora 4, Kulgam 4, Shopian 4, Anantnag 3, Baramulla 3, Budgam 3, Ganderbal 3, Kupwara 2, Pulwama 2, Srinagar 1, Kashmir division cadre 1</li>
  <li><strong>Welfare Organiser:</strong> Jammu 10, Kathua 2, Rajouri 2, Samba 2, Srinagar 2, Baramulla 1, Doda 1, Poonch 1, Reasi 1, Udhampur 1</li>
  <li><strong>Junior Assistant, Sainik Welfare:</strong> Doda 1, Kupwara 1, Udhampur 1</li>
</ul>
<h2>Who can apply</h2>
<ul>
  <li><strong>Panchayat Secretary:</strong> Graduate.</li>
  <li><strong>Driver:</strong> Middle pass with a valid hill driving licence. Persons with benchmark disabilities are not eligible.</li>
  <li><strong>Welfare Organiser:</strong> ex-servicemen retired as JCO/NCO from the Army, or equivalent from the Navy or Air Force. Graduate (or deemed graduate from the Defence forces), typing at 35 words per minute, a six-month computer certificate, exemplary character at retirement and medical category AYE (SHAPE-I).</li>
  <li><strong>Junior Assistant, Sainik Welfare:</strong> ex-servicemen retired as JCO/NCO. Graduate (or deemed graduate from the Defence forces), typing at 35 words per minute and exemplary character at retirement.</li>
  <li><strong>Age on 01.01.2026:</strong> at least 18 (born on or before 01.01.2008). Maximum 40 for OM; 43 for SC, ST-1, ST-2, RBA, ALC/IB, EWS and OBC; 42 for physically challenged.</li>
  <li><strong>Age for the Sainik Welfare posts:</strong> 25 to 52 years on 1 January of the year applications are invited. The minimum age does not apply to ex-servicemen on regular pension (with PPO).</li>
  <li><strong>Domicile:</strong> a valid J&amp;K domicile certificate by the last date, 23.03.2027.</li>
  <li><strong>Fee for Panchayat Secretary and Driver (one-stage exam):</strong> ₹600; ₹500 for SC, ST-1, ST-2, EWS and PwBD.</li>
  <li><strong>Fee for Welfare Organiser and Junior Assistant (two-stage exam):</strong> ₹700; ₹600 for SC, ST-1, ST-2, EWS and PwBD.</li>
</ul>
<h2>Selection</h2>
<ul>
  <li><strong>Panchayat Secretary:</strong> merit in the written OMR exam only.</li>
  <li><strong>Driver:</strong> a driving test first; those who pass sit the written OMR exam, which decides the merit.</li>
  <li><strong>Welfare Organiser and Junior Assistant:</strong> written OMR exam of 80 marks, then a type test of 20 marks.</li>
  <li><strong>Question paper:</strong> objective questions in English, one-fourth mark cut for each wrong answer.</li>
  <li>The syllabus and the online application steps will be notified separately.</li>
</ul>
<p>Practise for Driver: <a href="/practice/jkssb-driver-2026">JKSSB Driver 2026 paper, as a free timed test with answers</a>.</p>
<p>Panchayat Secretary question papers from earlier JKSSB exams: <a href="/previous-papers">previous papers</a>.</p>
<p>Other exams and their months: <a href="/calendar">JKSSB exam calendar 2027</a>.</p>
<p><a href="${PDF}/Advertisement_18OF2026_30122026.pdf">Official advertisement (PDF, 31 pages)</a></p>
<p>Notice No. JKSSB-PLAN/15/2024-03 (E-7597568), dated 30.12.2026.</p>`,
    source_url: `${PDF}/Advertisement_18OF2026_30122026.pdf`,
  },
  {
    slug: "jkp-constable-telecom-photographer-exam-postponed-2026",
    title: "JKP Constable Telecom & Photographer Exam 2026 Postponed: New Date Awaited",
    category: "notification",
    published_at: "2026-12-29T15:05:00+05:30",
    summary:
      "JKSSB has postponed the JK Police Constable (Photographer) exam of 30 December and the Constable (Telecommunication) exam of 31 December 2026. New dates will come in a separate notice.",
    body: `
<p>JKSSB has postponed both OMR-based written exams under Advertisement Notification 15 of 2025, Home Department. <strong>There is no exam on 30 or 31 December.</strong></p>
<h2>What changed</h2>
<ul>
  <li><strong>Constable (Photographer):</strong> was 30.12.2026, now postponed</li>
  <li><strong>Constable (Telecommunication):</strong> was 31.12.2026 (first set for 27.12.2026), now postponed</li>
  <li><strong>New dates:</strong> to be notified separately by JKSSB</li>
</ul>
<p>The notice gives no reason for the postponement. It also doesn't say whether admit cards already downloaded will be valid for the new dates, so keep yours until JKSSB's next notice.</p>
<p>Use the extra time: <a href="/practice/jkp-constable-telecom-2024">2024 Telecom paper as a timed test</a> · <a href="/practice/jkp-constable-photographer-2024">2024 Photographer paper as a timed test</a>.</p>
<p><a href="${PDF}/POSTPONEMENT_NOTICE_COSNTABLE_29122026.pdf">Official notice (PDF)</a></p>
<p>Notice No. JKSSB-COE0EXAM/UT/06/2026-03 (7990247), dated 29.12.2026.</p>`,
    source_url: `${PDF}/POSTPONEMENT_NOTICE_COSNTABLE_29122026.pdf`,
    exam: { slug: "constable-telecom-photographer", title: "JK Police Constable (Telecom & Photographer)" },
  },
  {
    slug: "jkp-constable-executive-recruitment-2026",
    title: "JKP Constable Executive Recruitment 2026: 1346 Posts, Apply from 8 February",
    category: "notification",
    published_at: "2026-12-28T22:45:00+05:30",
    summary:
      "JKSSB has advertised 1346 JK Police Constable (Executive) posts: 1204 in Jammu division and 142 in Kashmir division (Advertisement 15 of 2026). Apply online from 8 February to 9 March 2027. Matric, age 18 to 28.",
    body: `
<p>JKSSB has advertised <strong>1346 posts of Constable (Executive Police)</strong> in the Home Department, divisional cadre, Pay Level-2 (19900–63200) (Advertisement Notification No. 15 of 2026, dated 28.12.2026): <strong>1204 in Jammu division</strong> (Item 345) and <strong>142 in Kashmir division</strong> (Item 346).</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Apply online:</strong> 08.02.2027 to 09.03.2027</li>
  <li><strong>Exam:</strong> date to be notified. JKSSB's 2027 calendar puts the written exam for the new police posts in August–September 2027 and PET/PST in October–November 2027.</li>
</ul>
<h2>Posts by category</h2>
<ul>
  <li><strong>Jammu division (1204):</strong> OM 482 · SC 97 · ST-1 121 · ST-2 120 · OBC 96 · ALC/IB 48 · RBA 120 · EWS 120</li>
  <li><strong>Kashmir division (142):</strong> OM 57 · SC 12 · ST-1 14 · ST-2 14 · OBC 11 · ALC/IB 6 · RBA 14 · EWS 14</li>
</ul>
<p>Horizontal reservation: 15% of the vacancies for women, 15% for SPOs and 4% for Volunteer Home Guards with at least three years of engagement, and 10% for Ex-Agniveers. Persons with benchmark disabilities are not eligible for these posts.</p>
<h2>Who can apply</h2>
<ul>
  <li><strong>Qualification:</strong> Matriculation.</li>
  <li><strong>Age on 01.01.2026:</strong> 18 to 28 years for all categories (born between 01.01.1998 and 01.01.2008); up to 30 for in-service police personnel; up to 40 for SPOs and Volunteer Home Guards. Ex-Agniveers get 3 more years. Ex-servicemen deduct their service period from their age; the result may be up to 3 years over the limit.</li>
  <li><strong>Domicile:</strong> a valid J&amp;K domicile certificate by the last date, 09.03.2027.</li>
  <li><strong>Fee:</strong> ₹700; ₹600 for SC, ST-1, ST-2 and EWS. Online only.</li>
</ul>
<h2>Selection</h2>
<ul>
  <li><strong>Written exam:</strong> objective questions in English, one-fourth mark cut for each wrong answer. Merit is decided by this exam. NCC bonus: 5% of the maximum marks for a "C" certificate, 3% for "B", 2% for "A".</li>
  <li><strong>Physical Standard Test:</strong> six times the vacancies in each category are called, on written merit. Men: height 5'6", chest 32" (33½" expanded). Women: height 5'2". Gorkha and Bot candidates get 2" off the height.</li>
  <li><strong>Physical Endurance Test:</strong> men run 1600 m in 6½ minutes and do 20 push-ups; women run 1000 m in 6½ minutes and put a 4 kg shot 14½ feet in three attempts. PST and PET are qualifying only.</li>
  <li>The syllabus and the online application steps will be notified separately.</li>
</ul>
<p>The last Constable (Executive) exam (Advt 12 of 2025, held 13 December 2026), its answer key and cut-offs: <a href="/exams/constable-executive">JK Police Constable (Executive)</a>.</p>
<p>Other exams and their months: <a href="/calendar">JKSSB exam calendar 2027</a>.</p>
<p>All 2,644 new Constable posts together, the expected syllabus and the 2024 paper as a free test: <a href="/exams/jkp-constable-2027">JK Police Constable: new recruitment</a>.</p>
<p><a href="${PDF}/Advertisement_15OF2026_28122026.pdf">Official advertisement (PDF, 16 pages)</a></p>
<p>Notice No. JKSSB-PLAN/17/2025-06 (E-7817791), dated 28.12.2026.</p>`,
    source_url: `${PDF}/Advertisement_15OF2026_28122026.pdf`,
    exam: { slug: "jkp-constable-2027", title: "JK Police Constable: new recruitment" },
  },
  {
    slug: "jkp-constable-armed-sdrf-recruitment-2026",
    title: "JKP Constable Armed & SDRF Recruitment 2026: 1111 Posts, Apply from 15 February",
    category: "notification",
    published_at: "2026-12-28T22:44:00+05:30",
    summary:
      "JKSSB has advertised 1111 JK Police posts: 998 Constable (Armed) and 113 Constable (SDRF), UT cadre (Advertisement 16 of 2026). Apply online from 15 February to 16 March 2027. Matric, age 18 to 28.",
    body: `
<p>JKSSB has advertised <strong>1111 UT cadre posts in the Home Department</strong>: <strong>998 Constable (Armed)</strong> (Item 347) and <strong>113 Constable (SDRF)</strong> (Item 348), both Pay Level-2 (19900–63200) (Advertisement Notification No. 16 of 2026, dated 28.12.2026).</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Apply online:</strong> 15.02.2027 to 16.03.2027</li>
  <li><strong>Exam:</strong> date to be notified. JKSSB's 2027 calendar puts the written exam for the new police posts in August–September 2027 and PET/PST in October–November 2027.</li>
</ul>
<h2>Posts by category</h2>
<ul>
  <li><strong>Constable (Armed) (998):</strong> OM 399 · SC 80 · ST-1 100 · ST-2 100 · OBC 80 · ALC/IB 40 · RBA 100 · EWS 99</li>
  <li><strong>Constable (SDRF) (113):</strong> OM 46 · SC 9 · ST-1 11 · ST-2 11 · OBC 9 · ALC/IB 5 · RBA 11 · EWS 11</li>
</ul>
<p>Horizontal reservation: 15% of the vacancies for women, 15% for SPOs and 4% for Volunteer Home Guards with at least three years of engagement, and 10% for Ex-Agniveers. Persons with benchmark disabilities are not eligible for these posts.</p>
<h2>Who can apply</h2>
<ul>
  <li><strong>Qualification:</strong> Matriculation.</li>
  <li><strong>Age on 01.01.2026:</strong> 18 to 28 years for all categories (born between 01.01.1998 and 01.01.2008); up to 30 for in-service police personnel; up to 40 for SPOs and Volunteer Home Guards. Ex-Agniveers get 3 more years. Ex-servicemen deduct their service period from their age; the result may be up to 3 years over the limit.</li>
  <li><strong>Domicile:</strong> a valid J&amp;K domicile certificate by the last date, 16.03.2027.</li>
  <li><strong>Fee:</strong> ₹700; ₹600 for SC, ST-1, ST-2 and EWS. Online only.</li>
</ul>
<h2>Selection</h2>
<ul>
  <li><strong>Written exam:</strong> objective questions in English, one-fourth mark cut for each wrong answer. Merit is decided by this exam. NCC bonus: 5% of the maximum marks for a "C" certificate, 3% for "B", 2% for "A".</li>
  <li><strong>Physical Standard Test:</strong> six times the vacancies in each category are called, on written merit. Men: height 5'6", chest 32" (33½" expanded). Women: height 5'2". Gorkha and Bot candidates get 2" off the height.</li>
  <li><strong>Physical Endurance Test:</strong> men run 1600 m in 6½ minutes and do 20 push-ups; women run 1000 m in 6½ minutes and put a 4 kg shot 14½ feet in three attempts. PST and PET are qualifying only.</li>
  <li>The syllabus and the online application steps will be notified separately.</li>
</ul>
<p>The last Constable (Armed/IRP &amp; SDRF) exam (Advt 14 of 2025, held 20 December 2026), its answer key and cut-offs: <a href="/exams/constable-armed-irp-sdrf">JK Police Constable (Armed/IRP &amp; SDRF)</a>.</p>
<p>Other exams and their months: <a href="/calendar">JKSSB exam calendar 2027</a>.</p>
<p>All 2,644 new Constable posts together, the expected syllabus and the 2024 paper as a free test: <a href="/exams/jkp-constable-2027">JK Police Constable: new recruitment</a>.</p>
<p><a href="${PDF}/Advertisement_16OF2026_28122026.pdf">Official advertisement (PDF, 16 pages)</a></p>
<p>Notice No. JKSSB-PLAN/17/2025-06 (E-7817791), dated 28.12.2026.</p>`,
    source_url: `${PDF}/Advertisement_16OF2026_28122026.pdf`,
    exam: { slug: "jkp-constable-2027", title: "JK Police Constable: new recruitment" },
  },
  {
    slug: "jkp-constable-telecom-photographer-recruitment-2026",
    title: "JKP Constable Telecom & Photographer Recruitment 2026: 187 Posts, Apply from 30 January",
    category: "notification",
    published_at: "2026-12-28T22:43:00+05:30",
    summary:
      "JKSSB has advertised 187 JK Police posts: 179 Constable (Telecommunication) and 8 Constable (Photographer), UT cadre (Advertisement 17 of 2026). Apply online from 30 January to 28 February 2027. 10+2 with Science, age 18 to 28.",
    body: `
<p>JKSSB has advertised <strong>187 UT cadre posts in the Home Department</strong>: <strong>179 Constable (Telecommunication)</strong> (Item 349) and <strong>8 Constable (Photographer)</strong> (Item 350), both Pay Level-2 (19900–63200) (Advertisement Notification No. 17 of 2026, dated 28.12.2026).</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Apply online:</strong> 30.01.2027 to 28.02.2027</li>
  <li><strong>Exam:</strong> date to be notified. JKSSB's 2027 calendar puts the written exam for the new police posts in August–September 2027 and PET/PST in October–November 2027.</li>
</ul>
<h2>Posts by category</h2>
<ul>
  <li><strong>Constable (Telecommunication) (179):</strong> OM 71 · SC 14 · ST-1 18 · ST-2 18 · OBC 15 · ALC/IB 7 · RBA 18 · EWS 18</li>
  <li><strong>Constable (Photographer) (8):</strong> OM 3 · SC 1 · ST-1 1 · ST-2 1 · OBC 1 · ALC/IB 0 · RBA 1 · EWS 0</li>
</ul>
<p>Horizontal reservation: 15% of the vacancies for women, 15% for SPOs and 4% for Volunteer Home Guards with at least three years of engagement, and 10% for Ex-Agniveers. Persons with benchmark disabilities are not eligible for these posts.</p>
<h2>Who can apply</h2>
<ul>
  <li><strong>Constable (Telecommunication):</strong> 10+2 with Science.</li>
  <li><strong>Constable (Photographer):</strong> 10+2 with Science, a six-month computer course from an institute registered or recognised by the UT or Central Government, and two years of experience in photography/videography and handling a digital camera from an institute recognised by the UT or Central Government.</li>
  <li><strong>Age on 01.01.2026:</strong> 18 to 28 years for all categories (born between 01.01.1998 and 01.01.2008); up to 30 for in-service police personnel; up to 40 for SPOs and Volunteer Home Guards. Ex-Agniveers get 3 more years. Ex-servicemen deduct their service period from their age; the result may be up to 3 years over the limit.</li>
  <li><strong>Domicile:</strong> a valid J&amp;K domicile certificate by the last date, 28.02.2027.</li>
  <li><strong>Fee:</strong> ₹700; ₹600 for SC, ST-1, ST-2 and EWS. Online only.</li>
</ul>
<h2>Selection</h2>
<ul>
  <li><strong>Written exam:</strong> objective questions in English, one-fourth mark cut for each wrong answer. Merit is decided by this exam. NCC bonus: 5% of the maximum marks for a "C" certificate, 3% for "B", 2% for "A".</li>
  <li><strong>Physical Standard Test:</strong> six times the vacancies in each category are called, on written merit. Men: height 5'6", chest 32" (33½" expanded). Women: height 5'2". Gorkha and Bot candidates get 2" off the height.</li>
  <li><strong>Physical Endurance Test:</strong> men run 1600 m in 6½ minutes and do 20 push-ups; women run 1000 m in 6½ minutes and put a 4 kg shot 14½ feet in three attempts. PST and PET are qualifying only.</li>
  <li>The syllabus and the online application steps will be notified separately.</li>
</ul>
<p>The current Constable (Telecom &amp; Photographer) exams (Advt 15 of 2025) are postponed, new dates awaited: <a href="/exams/constable-telecom-photographer">JK Police Constable (Telecom &amp; Photographer)</a>.</p>
<p>Other exams and their months: <a href="/calendar">JKSSB exam calendar 2027</a>.</p>
<p>All 2,644 new Constable posts together, the expected syllabus and the 2024 papers as free tests: <a href="/exams/jkp-constable-2027">JK Police Constable: new recruitment</a>.</p>
<p><a href="${PDF}/Advertisement_17OF2026_28122026.pdf">Official advertisement (PDF, 17 pages)</a></p>
<p>Notice No. JKSSB-PLAN/17/2025-06 (E-7817791), dated 28.12.2026.</p>`,
    source_url: `${PDF}/Advertisement_17OF2026_28122026.pdf`,
    exam: { slug: "jkp-constable-2027", title: "JK Police Constable: new recruitment" },
  },
  {
    slug: "jkssb-junior-engineer-civil-last-date-extended-2027",
    title: "JKSSB Junior Engineer (Civil): last date to apply extended to 8 January 2027",
    category: "notification",
    published_at: "2026-12-28T18:35:00+05:30",
    summary:
      "JKSSB has extended the last date to apply for the 458 Junior Engineer (Civil) posts in Jal Shakti and PWD (R&B) under Advertisement 11 of 2026 to 8 January 2027, instead of 29 December 2026.",
    body: `
<p>The last date to apply for the <strong>458 posts of Junior Engineer (Civil)</strong> in the Public Works (R&amp;B) and Jal Shakti Departments (Advertisement Notification No. 11 of 2026, dated 27.10.2026, UT cadre) is now <strong>8 January 2027</strong>, instead of 29 December 2026. JKSSB extended it after requests from candidates.</p>
<h2>At a glance</h2>
<ul>
  <li><strong>Posts:</strong> 458, Junior Engineer (Civil): 282 in Jal Shakti, 176 in PWD (R&amp;B), UT cadre</li>
  <li><strong>Apply:</strong> online at jkssb.nic.in, until 8 January 2027</li>
  <li><strong>Exam:</strong> planned for May–June 2027 in JKSSB's calendar; exact date to be notified</li>
</ul>
<p>Apply well before the last day. JKSSB warns that the site slows down under heavy load in the closing days. See <a href="/notifications/jkssb-junior-engineer-civil-how-to-apply-2026">how to apply (live face capture)</a>.</p>
<p><a href="${PDF}/Extension_Notice_11OF2026_28122026.pdf">Extension notice (PDF)</a> · <a href="${PDF}/Advertisement_11OF2026_27102026.pdf">Full advertisement (PDF)</a></p>
<p>Notice No. JKSSB-PLAN/16/2022-03 (E-7047427), dated 28.12.2026.</p>`,
    source_url: `${PDF}/Extension_Notice_11OF2026_28122026.pdf`,
    exam: { slug: "junior-engineer-civil", title: "Junior Engineer (Civil)" },
  },
  {
    slug: "jkp-si-recruitment-2026",
    title: "JKP SI Recruitment 2026: 274 Sub-Inspector & SI Telecom Posts, Apply from 22 January",
    category: "notification",
    published_at: "2026-12-26T21:00:00+05:30",
    summary:
      "JKSSB has advertised 274 JK Police posts: 244 Sub-Inspector and 30 Sub-Inspector (Telecommunication) (Advertisement 14 of 2026). Apply online from 22 January to 20 February 2027. Age 18 to 28.",
    body: `
<p>JKSSB has advertised <strong>274 UT cadre posts in the Home Department</strong>: <strong>244 Sub-Inspector</strong> and <strong>30 Sub-Inspector (Telecommunication)</strong>, both Pay Level-6C (35700–113100) (Advertisement Notification No. 14 of 2026, dated 26.12.2026, Items 343 and 344).</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Apply online:</strong> 22.01.2027 to 20.02.2027</li>
  <li><strong>Exam:</strong> date to be notified. JKSSB's 2027 calendar puts the written exam for the new police posts in August–September 2027 and PET/PST in October–November 2027.</li>
</ul>
<h2>Posts by category</h2>
<ul>
  <li><strong>Sub-Inspector (244):</strong> OM 98 · SC 21 · ST-1 25 · ST-2 25 · OBC 19 · ALC/IB 9 · RBA 24 · EWS 23</li>
  <li><strong>Sub-Inspector (Telecommunication) (30):</strong> OM 12 · SC 2 · ST-1 3 · ST-2 3 · OBC 2 · ALC/IB 2 · RBA 3 · EWS 3</li>
</ul>
<p>15% of the vacancies are reserved for women (horizontal reservation). Persons with benchmark disabilities are not eligible for these posts.</p>
<h2>Who can apply</h2>
<ul>
  <li><strong>Sub-Inspector:</strong> a bachelor's degree from a recognised university.</li>
  <li><strong>Sub-Inspector (Telecommunication):</strong> a 4-year B.E./B.Tech in Computer Science, Electronics &amp; Communication, Telecommunication, Information Technology, Mechatronics, Data Science, Electrical and Electronics, Artificial Intelligence and Machine Learning, or Cyber Security.</li>
  <li><strong>Age on 01.01.2026:</strong> 18 to 28 years for all categories (born between 01.01.1998 and 01.01.2008); up to 30 for in-service police personnel. Ex-servicemen deduct their service period from their age; the result may be up to 3 years over the limit.</li>
  <li><strong>Domicile:</strong> a valid J&amp;K domicile certificate by the last date, 20.02.2027.</li>
  <li><strong>Fee:</strong> ₹700; ₹600 for SC, ST-1, ST-2 and EWS. Online only.</li>
</ul>
<h2>Selection</h2>
<ul>
  <li><strong>Written exam:</strong> objective questions in English, one-fourth mark cut for each wrong answer. Merit is decided by this exam. NCC bonus: 5% of the maximum marks for a "C" certificate, 3% for "B", 2% for "A".</li>
  <li><strong>Physical Standard Test:</strong> six times the vacancies in each category are called, on written merit. Men: height 5'6", chest 32" (33½" expanded). Women: height 5'2". Gorkha and Bot candidates get 2" off the height.</li>
  <li><strong>Physical Endurance Test:</strong> men run 1600 m in 6½ minutes and do 20 push-ups; women run 1000 m in 6½ minutes and put a 4 kg shot 14½ feet in three attempts. PST and PET are qualifying only.</li>
  <li>The syllabus and the online application steps will be notified separately.</li>
</ul>
<p>What marks may be needed, by category: <a href="/exams/jkp-si-2027/expected-cut-off">JKPSI expected cut-off 2027</a>.</p>
<p>The last SI exam (Advt 02 of 2024) and its answer key: <a href="/exams/sub-inspector">JK Police Sub-Inspector</a>. SI Telecom (Advt 11 of 2025): <a href="/exams/sub-inspector-telecom">JK Police Sub-Inspector (Telecommunication)</a>.</p>
<p>Other exams and their months: <a href="/calendar">JKSSB exam calendar 2027</a>.</p>
<p><a href="${PDF}/Advertisement_Notification_14OF2026_26122026.pdf">Official advertisement (PDF, 18 pages)</a></p>
<p>Notice No. JKSSB-PLAN/10/2023-03 (E-7139403), dated 26.12.2026.</p>`,
    source_url: `${PDF}/Advertisement_Notification_14OF2026_26122026.pdf`,
    exam: { slug: "jkp-si-2027", title: "JK Police SI: new recruitment" },
  },
  {
    slug: "jkssb-exam-calendar-2027",
    title: "JKSSB Exam Calendar 2027 Out: Month-wise Schedule, PDF",
    category: "notification",
    published_at: "2026-12-24T20:20:00+05:30",
    summary:
      "JKSSB has published its tentative exam calendar for 2027: police PET/PST in March, health posts in February–March, Class-IV (MTS) and Junior Engineer in May–June, Junior Assistant in November–December 2027.",
    body: `
<p>JKSSB published its <strong>Tentative Advance Annual Calendar of Examinations for 2027</strong> on 24 December 2026. It gives a month for each exam, not a date. JKSSB will announce the exact date of each exam in a separate notice.</p>
<h2>Main months</h2>
<ul>
  <li><strong>March 2027 (PET/PST):</strong> Sub-Inspector, Constable (Executive Police), Constable (Armed/IRP), Sub-Inspector (Telecommunication), Constable (Telecommunication), Constable (Photographer), Warder</li>
  <li><strong>February–March 2027 (written):</strong> <a href="/exams/junior-stenographer">Junior Stenographer</a> (Advt 08 of 2025), the Health posts of Advt 01 of 2026 (Staff Nurse G-II, Junior Pharmacist G-II, Technician G-II and more), Junior Pharmacist, Junior Staff Nurse, Lab Technician, MPHW and more (Advt 08 of 2026), Warder written exam. Dates set since for 32 of these posts: <a href="/notifications/jkssb-health-posts-exam-dates-february-2027">1 to 13 February 2027</a></li>
  <li><strong>April–May 2027:</strong> Stock Assistant, Fisheries, Supervisor, Transport posts (Advt 13 of 2025), Veterinary Pharmacist, Assistant Compiler, Draftsman Civil (Jal Shakti)</li>
  <li><strong>May–June 2027:</strong> Class-IV (MTS) and Sanitation Worker, Junior Engineer (Civil), Junior Engineer (Mechanical), DMRRR posts, Horticulture Technician Grade-IV</li>
  <li><strong>July–August 2027:</strong> the posts of Advt 04 of 2026 (Machineman, Binder, Head Weaver, Computer Assistant and more)</li>
  <li><strong>August–September 2027:</strong> Advt 12 of 2026 (multiple posts)</li>
  <li><strong>New police posts, advertised since:</strong> <a href="/exams/jkp-si-2027">Sub-Inspector and SI Telecom</a> (274), <a href="/exams/jkp-constable-2027">Constable, all branches</a> (2,644): written exam August–September 2027, PET/PST October–November 2027</li>
  <li><strong>Junior Assistant (Advt 13 of 2026):</strong> written exam November–December 2027, skill test January 2028</li>
</ul>
<p>The full table, all 121 lines: <a href="/calendar">JKSSB exam calendar 2027</a>.</p>
<p><a href="${PDF}/Annual_Calendar_2027_24122026.pdf">Official notice (PDF)</a></p>
<p>Notice of the Controller of Examinations, JKSSB, dated 24.12.2026.</p>`,
    source_url: `${PDF}/Annual_Calendar_2027_24122026.pdf`,
  },
  {
    slug: "jkssb-junior-assistant-recruitment-2026",
    title: "JKSSB Junior Assistant Recruitment 2026: 409 Posts, Apply from 5 January",
    category: "notification",
    published_at: "2026-12-24T20:15:00+05:30",
    summary:
      "JKSSB has advertised 409 Junior Assistant posts in 11 departments (Advertisement 13 of 2026). Online applications from 5 January to 3 February 2027. Graduation and 35 wpm typing; written exam plus type test.",
    body: `
<p>JKSSB has advertised <strong>409 posts of Junior Assistant</strong> (Pay Level-4, 25500–81100) in UT, divisional and district cadres of 11 departments (Advertisement Notification No. 13 of 2026, dated 24.12.2026, Items 320 to 342).</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Apply online:</strong> 05.01.2027 to 03.02.2027</li>
  <li><strong>Exam:</strong> date to be notified. JKSSB's 2027 calendar puts the written exam in November–December 2027 and the skill test in January 2028.</li>
</ul>
<h2>Posts by department</h2>
<ul>
  <li>Public Works (R&amp;B): 110 · Finance: 89 · General Administration: 75 · Jal Shakti: 61</li>
  <li>Health &amp; Medical Education: 25 · Food, Civil Supplies &amp; Consumer Affairs: 17 · Higher Education: 12 · Tourism: 10</li>
  <li>Transport: 4 · Agriculture Production: 3 · Home: 3</li>
</ul>
<p><strong>By category:</strong> OM 168 · SC 31 · ST-1 42 · ST-2 42 · OBC 30 · ALC/IB 19 · RBA 41 · EWS 36.</p>
<h2>Who can apply</h2>
<ul>
  <li><strong>Qualification:</strong> graduation from a recognised university, with typing at not less than 35 words per minute and 90% accuracy or above.</li>
  <li><strong>Age on 01.01.2026:</strong> up to 40 years for OM, 43 for SC, ST-1, ST-2, RBA, ALC/IB, EWS and OBC, 42 for persons with disability. Born on or before 01.01.2008.</li>
  <li><strong>Domicile:</strong> a valid J&amp;K domicile certificate by the last date, 03.02.2027.</li>
  <li><strong>Fee:</strong> ₹700; ₹600 for SC, ST-1, ST-2, EWS and PwBD. Online only.</li>
</ul>
<h2>Before you apply</h2>
<ul>
  <li><strong>Final-year students can't apply:</strong> you must have your degree by 03.02.2027, the last date to apply.</li>
  <li><strong>Category certificate:</strong> it is uploaded with the form, and JKSSB gives no second chance.</li>
  <li><strong>No refund, no changes:</strong> the fee is not returned, and you can't change the form or your order of posts after you submit it.</li>
</ul>
<h2>Selection</h2>
<ul>
  <li><strong>Stage I:</strong> OMR written exam, 80 marks, objective questions in English, one-fourth mark cut for each wrong answer.</li>
  <li><strong>Stage II:</strong> skill test (type test), 20 marks.</li>
  <li>Syllabus and the online application steps will be notified separately.</li>
  <li>You choose the items you apply for; posts are allotted on merit and your preferences.</li>
</ul>
<p>What your typing speed is worth, and the marks that were enough last time: <a href="/exams/junior-assistant#selection">how selection works</a>.</p>
<p>Expected syllabus and previous papers: <a href="/exams/junior-assistant">JKSSB Junior Assistant</a>.</p>
<p>Other exams and their months: <a href="/calendar">JKSSB exam calendar 2027</a>.</p>
<p><a href="${PDF}/ADVT_13OF2026_24122026.pdf">Official advertisement (PDF, 23 pages)</a></p>
<p>Notice No. JKSSB-PLAN/9/2026-06 (E-7927546), dated 24.12.2026.</p>`,
    source_url: `${PDF}/ADVT_13OF2026_24122026.pdf`,
    exam: { slug: "junior-assistant", title: "Junior Assistant" },
  },
  {
    slug: "jkp-constable-telecom-exam-postponed-2026",
    title: "JKP Constable Telecom Exam Date 2026: 27 and 31 December Both Postponed",
    category: "notification",
    published_at: "2026-12-24T17:30:00+05:30",
    updated_at: "2026-12-29T15:05:00+05:30",
    summary:
      "The JK Police Constable (Telecommunication) exam was moved from 27 to 31 December 2026 after a weather advisory, and is now postponed again. JKSSB will notify the new date.",
    body: `
<p><strong>Update, 29 December: the 31 December exam is postponed too.</strong> JKSSB will notify the new date separately. Constable (Photographer), set for 30 December, is also postponed (<a href="/notifications/jkp-constable-telecom-photographer-exam-postponed-2026">details</a>).</p>
<h2>The notice of 24 December</h2>
<p>JKSSB first postponed the OMR-based written exam for <strong>Constable (Telecommunication), Home Department</strong> (Advertisement Notification 15 of 2025, Item 325) from 27 to 31 December, citing the weather advisory issued by the India Meteorological Department, Srinagar, on 23.12.2026.</p>
<ul>
  <li><strong>Exam:</strong> 31.12.2026 (since postponed), was 27.12.2026</li>
  <li><strong>Admit card available from:</strong> 28.12.2026, on jkssb.nic.in</li>
</ul>
<p>How to download the admit card and the exam-day rules: <a href="/notifications/jkp-constable-telecom-admit-card-2026">Constable Telecom admit card</a>.</p>
<p><a href="${PDF}/POSTPONEMENT_NOTICE_CONSTABLE_TELECOM_24122026.pdf">Official notice (PDF)</a></p>
<p>Notice No. JKSSB-COE0EXAM(UT)/06/2026-03 (7990247), dated 24.12.2026.</p>`,
    source_url: `${PDF}/POSTPONEMENT_NOTICE_CONSTABLE_TELECOM_24122026.pdf`,
    exam: { slug: "constable-telecom-photographer", title: "JK Police Constable (Telecom & Photographer)" },
  },
  {
    slug: "jkp-si-telecom-provisional-answer-key-2026",
    title: "JKP SI Telecom answer key 2026 released: objections from 24 December",
    category: "answer_key",
    published_at: "2026-12-23T19:05:00+05:30",
    summary:
      "JKSSB has released the provisional answer key for the Sub-Inspector (Telecommunication) exam held on 23 December, for Series A, B, C and D. Objections are accepted in person for three working days from Thursday 24 December 2026.",
    body: `
<p>JKSSB released the <strong>provisional answer key</strong> for the Sub-Inspector (Telecommunication), Home Department OMR exam on 23 December 2026, the same day the exam was held (Advertisement Notification No. 11 of 2025, Item No. 272). It covers all four question paper series: A, B, C and D, 100 questions each.</p>
<p><a href="${PDF}/Provisional_Answer_key_23122026.pdf">Download the answer key (PDF, 5 pages)</a>. It includes the objection form.</p>
<h2>How to raise an objection</h2>
<ul>
  <li><strong>When:</strong> three working days starting Thursday 24 December 2026, 11:00 AM to 5:00 PM.</li>
  <li><strong>Where:</strong> in person only, at the JKSSB office at Muthi, Akhnoor Road, Jammu or Zamzam Building, Rambagh, Srinagar.</li>
  <li><strong>Fee:</strong> ₹200 per question by demand draft in favour of the Accounts Officer, J&amp;K Services Selection Board. It is refunded if your objection is found correct.</li>
  <li><strong>What to bring:</strong> the form at Annexure B of the notice, one form per question, with hard copies of your supporting proof.</li>
</ul>
<h2>Good to know</h2>
<ul>
  <li>If an objection is accepted, the key is revised for all candidates.</li>
  <li>JKSSB will not tell candidates individually whether their objection was accepted.</li>
  <li>Objections sent after the window or by any other mode are not considered.</li>
</ul>
<p>Worked out your score from the key? <a href="/exams/sub-inspector-telecom/expected-cut-off">Check your expected rank</a> (+2 for each right answer, −0.5 for each wrong one).</p>
<p>Notice No. JKSSB-COE0EXAM(UT)/06/2026-03 (7990247), dated 23.12.2026.</p>`,
    source_url: `${PDF}/Provisional_Answer_key_23122026.pdf`,
    exam: { slug: "sub-inspector-telecom", title: "JK Police Sub-Inspector (Telecommunication)" },
  },
  {
    slug: "jkssb-warder-apply-online-2026",
    title: "JKSSB Warder Recruitment 2026: 288 posts, apply online 24 December to 22 January",
    category: "notification",
    published_at: "2026-12-23T17:00:00+05:30",
    updated_at: "2026-12-27T14:30:00+05:30",
    summary:
      "JKSSB has opened online applications for 288 Warder posts in the Home Department (Advertisement 05 of 2026). Apply and pay the fee at jkssb.nic.in from 24 December 2026 to 22 January 2027, 11:59 PM.",
    body: `
<p>Online applications for the <strong>288 posts of Warder in the Home Department</strong> (Advertisement Notification No. 05 of 2026, dated 06.07.2026) open on <strong>24 December 2026</strong>. JKSSB set these fresh dates after the Central Administrative Tribunal, Jammu, vacated its interim directions on 11.12.2026 (OA No. 992/2026).</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Apply online:</strong> 24.12.2026 (12:00 AM) to 22.01.2027 (11:59 PM)</li>
  <li><strong>Pay the fee online:</strong> same window, by 22.01.2027 (11:59 PM)</li>
  <li><strong>Exam:</strong> planned for February–March 2027 in JKSSB's calendar; exact date to be notified</li>
</ul>
<p>Posts by category, age limit, physical test and the closest official syllabus: <a href="/exams/warder">JKSSB Warder exam page</a>.</p>
<h2>How to apply</h2>
<ul>
  <li>Online only, at jkssb.nic.in: "Log-in (Apply on Various Posts)", then "New User / Sign Up" with a valid email and mobile number.</li>
  <li>Complete the One-Time Registration (OTR) form, then "Active Advertisement" and "Apply".</li>
  <li><strong>Live photo:</strong> taken with your phone or laptop camera during the form, with face verification. Uploaded photos or screenshots are not accepted. Use a well-lit room, face the camera, no cap, mask or dark glasses.</li>
  <li><strong>Signature:</strong> 10 to 20 KB. Category and qualification certificates: PDF, up to 200 KB each, valid on the cut-off date.</li>
  <li>Pay by net banking, debit card, UPI or credit card through "Pay Now", and check that the fee shows "Submitted" on your dashboard. A form without the fee is incomplete.</li>
  <li>The form cannot be edited after final submission. In-service candidates submit a printout with the signed certificate through proper channel.</li>
</ul>
<p>Apply well before the last day. JKSSB warns that the site slows down under heavy load in the closing days.</p>
<p><strong>Help:</strong> ssbjk-grievance@jk.gov.in · JKSSB 0191-2461335 (Jammu), 0194-2435089 (Srinagar) · NIC helpdesk 9107706766</p>
<p><a href="${PDF}/Online_Applications_Warder_23122026.pdf">Dates notice (PDF)</a> · <a href="${PDF}/Instructions_Notice_Warder_23122026.pdf">Instructions (PDF)</a></p>
<p>Notice No. JKSSB-PLAN/15/2024-03 (E-7597568), dated 23.12.2026.</p>`,
    source_url: `${PDF}/Online_Applications_Warder_23122026.pdf`,
    exam: { slug: "warder", title: "Warder (Prisons)" },
  },
  {
    slug: "jkssb-junior-engineer-mechanical-last-date-extended-2027",
    title: "JKSSB Junior Engineer (Mechanical): last date to apply extended to 1 January 2027",
    category: "notification",
    published_at: "2026-12-22T20:00:00+05:30",
    summary:
      "JKSSB has extended the last date to apply for the 127 Junior Engineer (Mechanical) posts in PWD (R&B) under Advertisement 10 of 2026 to 1 January 2027, instead of 22 December 2026.",
    body: `
<p>The last date to apply for the <strong>127 posts of Junior Engineer (Mechanical)</strong> in the Public Works (R&amp;B) Department (Advertisement Notification No. 10 of 2026, dated 21.10.2026, UT cadre) is now <strong>1 January 2027</strong>, instead of 22 December 2026. JKSSB extended it after requests from candidates.</p>
<h2>At a glance</h2>
<ul>
  <li><strong>Posts:</strong> 127, Junior Engineer (Mechanical), PWD (R&amp;B), UT cadre</li>
  <li><strong>Apply:</strong> online at jkssb.nic.in, until 1 January 2027</li>
  <li><strong>Exam:</strong> planned for May–June 2027 in JKSSB's calendar; exact date to be notified</li>
</ul>
<p>Apply well before the last day. JKSSB warns that the site slows down under heavy load in the closing days.</p>
<p><a href="${PDF}/Extension_Notice_10OF2026_22122026.pdf">Extension notice (PDF)</a> · <a href="${PDF}/Advt_notification_10OF2026_21102026.pdf">Full advertisement (PDF)</a></p>
<p>Notice No. JKSSB-PLAN/16/2022-03 (E-7047427), dated 22.12.2026.</p>`,
    source_url: `${PDF}/Extension_Notice_10OF2026_22122026.pdf`,
    exam: { slug: "junior-engineer-mechanical", title: "Junior Engineer (Mechanical)" },
  },
  {
    slug: "jkp-constable-armed-irp-sdrf-provisional-answer-key-2026",
    title: "JKP Constable Armed/IRP & SDRF answer key 2026 released: objections from 21 December",
    category: "answer_key",
    published_at: "2026-12-20T20:50:00+05:30",
    summary:
      "JKSSB has released the provisional answer key for the Constable (Armed/IRP/SDRF) exam held on 20 December, for Series A, B, C and D. Objections are accepted in person for three working days from Monday 21 December 2026.",
    body: `
<p>JKSSB released the <strong>provisional answer key</strong> for the Constable (Armed/IRP/SDRF), Home Department OMR exam on 20 December 2026, the same day the exam was held (Advertisement Notification No. 14 of 2025, Item Nos. 323 and 324). It covers all four question paper series: A, B, C and D, 100 questions each.</p>
<p><a href="${PDF}/PROV_ANSKEY_20122026.pdf">Download the answer key (PDF, 5 pages)</a>. It includes the objection form.</p>
<h2>How to raise an objection</h2>
<ul>
  <li><strong>When:</strong> three working days starting Monday 21 December 2026, 11:00 AM to 5:00 PM.</li>
  <li><strong>Where:</strong> in person only, at the JKSSB office at Muthi, Akhnoor Road, Jammu or Zamzam Building, Rambagh, Srinagar.</li>
  <li><strong>Fee:</strong> ₹200 per question by demand draft in favour of the Accounts Officer, J&amp;K Services Selection Board. It is refunded if your objection is found correct.</li>
  <li><strong>What to bring:</strong> the form at Annexure B of the notice, one form per question, with hard copies of your supporting proof.</li>
</ul>
<h2>Good to know</h2>
<ul>
  <li>If an objection is accepted, the key is revised for all candidates.</li>
  <li>JKSSB will not tell candidates individually whether their objection was accepted.</li>
  <li>Objections sent after the window or by any other mode are not considered.</li>
</ul>
<p>Worked out your score from the key? <a href="/exams/constable-armed-irp-sdrf/expected-cut-off">Check your expected rank</a> in the Armed/IRP or SDRF list (+1 for each right answer, −0.25 for each wrong one).</p>
<p>Notice No. JKSSB-COE0EXAM(UT)/06/2026-03 (7990247), dated 20.12.2026.</p>`,
    source_url: `${PDF}/PROV_ANSKEY_20122026.pdf`,
    exam: { slug: "constable-armed-irp-sdrf", title: "JK Police Constable (Armed/IRP & SDRF)" },
  },
  {
    slug: "jkp-si-telecom-admit-card-2026",
    title: "JKP SI Telecom Admit Card 2026 Out: Download Link, Exam 23 December",
    category: "admit_card",
    published_at: "2026-12-18T17:15:00+05:30",
    updated_at: "2026-12-20T16:05:00+05:30",
    summary:
      "JKP Sub-Inspector (Telecommunication) admit card 2026 is out. Direct link to JKSSB's admit card login, how to download it and exam-day rules. Exam on 23 December 2026.",
    // Live since 20 Dec: JKSSB's homepage "Download AdmitCard" menu lists Sub-Inspector(Telecommunication)(11 of 2025).
    action: {
      href: "https://jkssb.nic.in/dynamic-jkssb-test/pages/login.aspx",
      label: "Download admit card",
      note: "JKSSB's login page. Use the username and password from your application.",
    },
    body: `
<p><strong>Admit cards are out (20 December).</strong> Use the button above to go straight to JKSSB's admit card login.</p>
<p>JKSSB has issued a notice on admit cards for the OMR-based written exam for <strong>Sub-Inspector (Telecommunication), Home Department</strong> (Advertisement Notification 11 of 2025, Item 272).</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Admit card available from:</strong> 20.12.2026</li>
  <li><strong>Exam date:</strong> 23.12.2026</li>
</ul>
<h2>How to download</h2>
<ul>
  <li>Open JKSSB's admit card login (the button at the top of this page), or on jkssb.nic.in choose Download AdmitCard → Sub-Inspector (Telecommunication) (11 of 2025).</li>
  <li>Log in with your username and password, then enter the OTP sent to your registered email ID and mobile number.</li>
  <li>Download and print the admit card. Bring a clear printed copy to the exam.</li>
</ul>
<h2>On exam day</h2>
<ul>
  <li>Reach your centre at least <strong>two hours</strong> before the exam time for biometric/facial checks.</li>
  <li>After the exam, hand the admit card back to the invigilator, signed by you and the invigilator.</li>
</ul>
<h2>Can't download it?</h2>
<p>Email <strong>ssbjk-grievance@jk.gov.in</strong> with your name, father's name, mother's name, date of birth, application number, post name and advertisement number, or visit the Board two days before the exam with proof that you applied and paid the fee. The same applies if the photo on the admit card is wrong. No claims are taken on exam day.</p>
<p>The same notice covers Sub-Inspector (Telecommunication), exam 23.12.2026; Constable (Telecommunication), exam 27.12.2026 (since postponed); and Constable (Photographer), exam 30.12.2026 (since postponed).</p>
<p><a href="${PDF}/ADMIT_CARD_NOTICE_18122026.pdf">Official notice (PDF)</a></p>
<p>Notice No. JKSSB-COE0EXAM (UT)/6/2026-03 (7990247), dated 18.12.2026.</p>`,
    source_url: `${PDF}/ADMIT_CARD_NOTICE_18122026.pdf`,
    exam: { slug: "sub-inspector-telecom", title: "JK Police Sub-Inspector (Telecommunication)" },
  },
  {
    slug: "jkp-constable-telecom-admit-card-2026",
    title: "JKP Constable Telecom Admit Card 2026: Exam Postponed, New Date Awaited",
    category: "admit_card",
    published_at: "2026-12-18T17:15:00+05:30",
    updated_at: "2026-12-29T15:05:00+05:30",
    summary:
      "The JKP Constable (Telecommunication) exam of 31 December 2026 is postponed and JKSSB will notify a new date. How to download the admit card, and the exam-day rules.",
    // The download button (JKSSB's login page) was removed on 29 Dec: the exam it was for is postponed.
    body: `
<p><strong>Update, 29 December: this exam is postponed.</strong> It will not be held on 31 December. JKSSB will notify the new date separately (<a href="/notifications/jkp-constable-telecom-photographer-exam-postponed-2026">details</a>, <a href="${PDF}/POSTPONEMENT_NOTICE_COSNTABLE_29122026.pdf">official notice</a>).</p>
<p>JKSSB opened admit card downloads on 28 December for the earlier date. Its notice doesn't say whether those cards will be valid for the new one, so keep yours.</p>
<p>JKSSB has issued a notice on admit cards for the OMR-based written exam for <strong>Constable (Telecommunication), Home Department</strong> (Advertisement Notification 15 of 2025, Item 325).</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Admit card available from:</strong> 28.12.2026, for the earlier exam date</li>
  <li><strong>Exam date:</strong> to be notified (was 27.12.2026, then 31.12.2026)</li>
</ul>
<h2>How to download</h2>
<ul>
  <li>On jkssb.nic.in, choose Download AdmitCard → Constable (Telecommunication)(15 of 2025). On a phone, tap Menu, then the + beside Download AdmitCard.</li>
  <li>Log in with your username and password, then enter the OTP sent to your registered email ID and mobile number.</li>
  <li>Download and print the admit card. Bring a clear printed copy to the exam.</li>
</ul>
<h2>On exam day</h2>
<ul>
  <li><strong>Start time:</strong> not in JKSSB's notices. Check your admit card.</li>
  <li>Reach your centre at least <strong>two hours</strong> before the exam time for biometric/facial checks.</li>
  <li>After the exam, hand the admit card back to the invigilator, signed by you and the invigilator.</li>
</ul>
<h2>Can't download it?</h2>
<p>Email <strong>ssbjk-grievance@jk.gov.in</strong> with your name, father's name, mother's name, date of birth, application number, post name and advertisement number, or visit the Board two days before the exam with proof that you applied and paid the fee. The same applies if the photo on the admit card is wrong. No claims are taken on exam day.</p>
<p>The same notice covers Sub-Inspector (Telecommunication), exam 23.12.2026; Constable (Telecommunication), exam 27.12.2026 (since postponed); and Constable (Photographer), exam 30.12.2026 (since postponed).</p>
<p><a href="${PDF}/ADMIT_CARD_NOTICE_18122026.pdf">Official notice (PDF)</a></p>
<p>Notice No. JKSSB-COE0EXAM (UT)/6/2026-03 (7990247), dated 18.12.2026.</p>`,
    source_url: `${PDF}/POSTPONEMENT_NOTICE_COSNTABLE_29122026.pdf`,
    exam: { slug: "constable-telecom-photographer", title: "JK Police Constable (Telecom & Photographer)" },
  },
  {
    slug: "jkp-constable-photographer-admit-card-2026",
    title: "JKP Constable Photographer Admit Card 2026: Exam Postponed, New Date Awaited",
    category: "admit_card",
    published_at: "2026-12-18T17:15:00+05:30",
    updated_at: "2026-12-29T15:05:00+05:30",
    summary:
      "The JKP Constable (Photographer) exam of 30 December 2026 is postponed and JKSSB will notify a new date. How to download the admit card, and the exam-day rules.",
    // The download button (JKSSB's login page) was removed on 29 Dec: the exam it was for is postponed.
    body: `
<p><strong>Update, 29 December: this exam is postponed.</strong> It will not be held on 30 December. JKSSB will notify the new date separately (<a href="/notifications/jkp-constable-telecom-photographer-exam-postponed-2026">details</a>, <a href="${PDF}/POSTPONEMENT_NOTICE_COSNTABLE_29122026.pdf">official notice</a>).</p>
<p>JKSSB opened admit card downloads on 28 December for the earlier date. Its notice doesn't say whether those cards will be valid for the new one, so keep yours.</p>
<p>JKSSB has issued a notice on admit cards for the OMR-based written exam for <strong>Constable (Photographer), Home Department</strong> (Advertisement Notification 15 of 2025, Item 326).</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Admit card available from:</strong> 27.12.2026, for the earlier exam date</li>
  <li><strong>Exam date:</strong> to be notified (was 30.12.2026)</li>
</ul>
<h2>How to download</h2>
<ul>
  <li>On jkssb.nic.in, choose Download AdmitCard → Constable (Photographer)(15 of 2025). On a phone, tap Menu, then the + beside Download AdmitCard.</li>
  <li>Log in with your username and password, then enter the OTP sent to your registered email ID and mobile number.</li>
  <li>Download and print the admit card. Bring a clear printed copy to the exam.</li>
</ul>
<h2>On exam day</h2>
<ul>
  <li><strong>Start time:</strong> not in JKSSB's notices. Check your admit card.</li>
  <li>Reach your centre at least <strong>two hours</strong> before the exam time for biometric/facial checks.</li>
  <li>After the exam, hand the admit card back to the invigilator, signed by you and the invigilator.</li>
</ul>
<h2>Can't download it?</h2>
<p>Email <strong>ssbjk-grievance@jk.gov.in</strong> with your name, father's name, mother's name, date of birth, application number, post name and advertisement number, or visit the Board two days before the exam with proof that you applied and paid the fee. The same applies if the photo on the admit card is wrong. No claims are taken on exam day.</p>
<p>The same notice covers Sub-Inspector (Telecommunication), exam 23.12.2026; Constable (Telecommunication), exam 27.12.2026 (since postponed); and Constable (Photographer), exam 30.12.2026 (since postponed).</p>
<p><a href="${PDF}/ADMIT_CARD_NOTICE_18122026.pdf">Official notice (PDF)</a></p>
<p>Notice No. JKSSB-COE0EXAM (UT)/6/2026-03 (7990247), dated 18.12.2026.</p>`,
    source_url: `${PDF}/POSTPONEMENT_NOTICE_COSNTABLE_29122026.pdf`,
    exam: { slug: "constable-telecom-photographer", title: "JK Police Constable (Telecom & Photographer)" },
  },
  {
    slug: "jkp-constable-armed-irp-sdrf-admit-card-2026",
    title: "JKP Constable Armed/IRP & SDRF Admit Card 2026 Out: Download Link, Exam 20 December",
    category: "admit_card",
    published_at: "2026-12-15T22:45:00+05:30",
    updated_at: "2026-12-17T18:05:00+05:30",
    summary:
      "JKP Constable (Armed/IRP & SDRF) admit card 2026 is out. Direct link to JKSSB's admit card login, how to download it and exam-day rules. Exam on 20 December 2026.",
    // Live since 17 Dec: JKSSB's homepage "Download AdmitCard" menu lists Constable (Armed/IRP and SDRF) (14 of 2025).
    action: {
      href: "https://jkssb.nic.in/dynamic-jkssb-test/pages/login.aspx",
      label: "Download admit card",
      note: "JKSSB's login page. Use the username and password from your application.",
    },
    body: `
<p><strong>Admit cards are out (17 December).</strong> Use the button above to go straight to JKSSB's admit card login.</p>
<p>JKSSB has issued a notice on admit cards for the OMR-based written exam for <strong>Constable (Armed/IRP/SDRF), Home Department</strong> (Advertisement Notification 14 of 2025, Items 323–324).</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Admit card available from:</strong> 17.12.2026</li>
  <li><strong>Exam date:</strong> 20.12.2026</li>
</ul>
<h2>How to download</h2>
<ul>
  <li>Open JKSSB's admit card login (the button at the top of this page), or on jkssb.nic.in choose Download AdmitCard → Constable (Armed/IRP and SDRF) (14 of 2025).</li>
  <li>Log in with your username and password, then enter the OTP sent to your registered email ID and mobile number.</li>
  <li>Download and print the admit card. Bring a clear printed copy to the exam.</li>
</ul>
<h2>On exam day</h2>
<ul>
  <li>Reach your centre at least <strong>two hours</strong> before the exam time for biometric/facial checks.</li>
  <li>After the exam, hand the admit card back to the invigilator, signed by you and the invigilator.</li>
</ul>
<h2>Can't download it?</h2>
<p>Email <strong>ssbjk-grievance@jk.gov.in</strong> with your name, father's name, mother's name, date of birth, application number, post name and advertisement number, or visit the Board two days before the exam with proof that you applied and paid the fee. The same applies if the photo on the admit card is wrong. No claims are taken on exam day.</p>
<p><a href="${PDF}/ADMIT_CARD_NOTICE_15122026.pdf">Official notice (PDF)</a></p>
<p>Notice No. JKSSB-COE0EXAM (UT)/6/2026-03 (7990247), dated 15.12.2026.</p>`,
    source_url: `${PDF}/ADMIT_CARD_NOTICE_15122026.pdf`,
    exam: { slug: "constable-armed-irp-sdrf", title: "JK Police Constable (Armed/IRP & SDRF)" },
  },
  {
    slug: "jkp-constable-executive-provisional-answer-key-2026",
    title: "JKP Constable (Executive) answer key 2026 released: objections from 14 December",
    category: "answer_key",
    published_at: "2026-12-14T00:05:00+05:30",
    summary:
      "JKSSB has released the provisional answer key for the Constable (Executive) exam held on 13 December, for Series A, B, C and D. Objections are accepted in person for three working days from Monday 14 December 2026.",
    body: `
<p>JKSSB released the <strong>provisional answer key</strong> for the Constable (Executive), Home Department OMR exam on 13 December 2026, the same day the exam was held (Advertisement Notification No. 12 of 2025, Item Nos. 273 and 274). It covers all four question paper series: A, B, C and D, 100 questions each.</p>
<p><a href="${PDF}/PROV_ANSKEY_13122026.pdf">Download the answer key (PDF, 5 pages)</a>. It includes the objection form.</p>
<h2>How to raise an objection</h2>
<ul>
  <li><strong>When:</strong> three working days starting Monday 14 December 2026, 11:00 AM to 5:00 PM.</li>
  <li><strong>Where:</strong> in person only, at the JKSSB office at Muthi, Akhnoor Road, Jammu or Zamzam Building, Rambagh, Srinagar.</li>
  <li><strong>Fee:</strong> ₹200 per question by demand draft in favour of the Accounts Officer, J&amp;K Services Selection Board. It is refunded if your objection is found correct.</li>
  <li><strong>What to bring:</strong> the form at Annexure B of the notice, one form per question, with hard copies of your supporting proof.</li>
</ul>
<h2>Good to know</h2>
<ul>
  <li>If an objection is accepted, the key is revised for all candidates.</li>
  <li>JKSSB will not tell candidates individually whether their objection was accepted.</li>
  <li>Objections sent after the window or by any other mode are not considered.</li>
</ul>
<p>See the <a href="/exams/constable-executive/expected-cut-off">final expected cut-offs</a> for the Jammu division and Kashmir division lists (+1 for each right answer, −0.25 for each wrong one).</p>
<p>Notice No. JKSSB-COE0EXAM(UT)/06/2026-03, dated 13.12.2026.</p>`,
    source_url: `${PDF}/PROV_ANSKEY_13122026.pdf`,
    exam: { slug: "constable-executive", title: "JK Police Constable (Executive)" },
  },
  {
    slug: "jkp-constable-exam-centres-arrangements-2026",
    title: "JKP Constable exam on 13 December: 530 centres in all 20 districts, prohibitory orders in place",
    category: "notification",
    published_at: "2026-12-12T17:15:00+05:30",
    summary:
      "The Constable (Executive) OMR exam on 13 December will be held at 530 centres across all 20 districts, with prohibitory orders under section 163 of BNSS around centres. Over 1.3 lakh of about 1.6 lakh applicants have downloaded their admit cards.",
    body: `
<p>JKSSB has reviewed preparations for the <strong>Constable (Executive)</strong> OMR exam on <strong>13 December 2026</strong>, held for more than 1,800 J&amp;K Police Constable posts.</p>
<ul>
  <li><strong>530 exam centres</strong> in all <strong>20 districts</strong>.</li>
  <li>About <strong>1.6 lakh</strong> candidates applied; more than <strong>1.3 lakh</strong> have downloaded their admit cards so far.</li>
  <li>District Magistrates have issued <strong>prohibitory orders under section 163 of BNSS 2023</strong> around exam centres.</li>
  <li>Centres have biometric verification, CCTV, jammers and frisking. Mobile phones are banned.</li>
  <li>The government has appointed 20 JKAS officers as General Observers in the districts.</li>
</ul>
<p>Before you go, read <a href="/notifications/jkp-constable-executive-exam-day-instructions-2026">what to carry and when to reach</a>. Haven't got your admit card yet? <a href="/notifications/jkp-constable-executive-admit-card-2026">Download it here</a>.</p>
<p>Press note, JKSSB, 12 December 2026.</p>`,
    source_url: `${PDF}/PressNote_12122026.pdf`,
    exam: { slug: "constable-executive", title: "JK Police Constable (Executive)" },
  },
  {
    slug: "jkp-constable-executive-exam-day-instructions-2026",
    title: "JKP Constable exam on 13 December: what to carry, when to reach and rules at the centre",
    category: "notification",
    published_at: "2026-12-11T20:15:00+05:30",
    summary:
      "Reach the centre at least 2 hours before gate closing for biometrics and frisking. Carry the original printed admit card (both pages), an original photo ID and 2 recent colour photos. Only a transparent water bottle, sanitiser up to 50 ml and a black or blue ball pen are allowed.",
    body: `
<p>JKSSB has issued instructions for candidates in the <strong>Constable (Executive), Home Department</strong> OMR exam on <strong>13 December 2026</strong>. Download your admit card from the <a href="/notifications/jkp-constable-executive-admit-card-2026">admit card page</a>.</p>
<h2>When to reach</h2>
<ul>
  <li>Be at the centre <strong>at least 2 hours before the gate closing time</strong> for biometric fingerprint check, face capture and frisking.</li>
  <li>No entry after the gate closes, and no one may leave the hall before the exam ends.</li>
  <li>Check your centre's location a day before. Centres will not be changed.</li>
</ul>
<h2>What to carry</h2>
<ul>
  <li><strong>Original printed admit card, both pages</strong> (candidate and centre details, and the instructions page), with the self declaration. Scans and photocopies are not accepted. The centre keeps it after the exam, so keep a spare copy for yourself.</li>
  <li><strong>One original photo ID:</strong> PAN, driving licence, voter ID, passport, Aadhaar or printed e-Aadhaar with photo, government or PSU employee ID, or college/university ID. Photocopies are not accepted, even if attested.</li>
  <li><strong>2 recent colour photographs</strong>, not older than 6 months, with your name and date written on them. You must look like the photo in your application.</li>
  <li>Allowed: a <strong>transparent water bottle</strong>, hand sanitiser up to 50 ml, and a simple <strong>black or blue ball pen</strong>.</li>
</ul>
<h2>Not allowed</h2>
<ul>
  <li>Phones, smart or digital watches, Bluetooth devices, earphones, calculators, pen drives or any electronic device.</li>
  <li>Notes, papers or books, wallets, handbags, jewellery and food. Religious items are allowed, subject to frisking.</li>
  <li>Thick-soled footwear and clothes with large metal buttons or hidden pockets.</li>
  <li>Having a banned item counts as unfair means even if you don't use it, and cancels your candidature. There is no place to keep belongings at the centre.</li>
</ul>
<h2>At the centre</h2>
<ul>
  <li>A hologram is stuck on your admit card after the biometric check. Without it you cannot enter the hall.</li>
  <li>Hold your admit card up clearly during identification. Centres have CCTV, jammers and face recognition, and frisking uses a handheld metal detector.</li>
  <li>If your admit card photo is wrong, report it before exam day at JKSSB's office in Jammu or Srinagar, or email ssbjk-grievance@jk.gov.in. It cannot be fixed at the centre.</li>
  <li>Don't share your JKSSB username and password with anyone.</li>
</ul>
<p>Important instructions for candidates, JKSSB, 11 December 2026.</p>`,
    source_url: `${PDF}/Important_Instructions_candidates_11122026.pdf`,
    exam: { slug: "constable-executive", title: "JK Police Constable (Executive)" },
  },
  {
    slug: "jkp-constable-executive-admit-card-2026",
    title: "JKP Constable Admit Card 2026 Out: Download Link, Exam 13 December",
    category: "admit_card",
    published_at: "2026-12-07T19:30:00+05:30",
    updated_at: "2026-12-11T16:15:00+05:30",
    summary:
      "JKP Constable (Executive) admit card 2026 is out. Direct link to JKSSB's admit card login, how to download it and exam-day rules. Exam on 13 December 2026.",
    // Live since the evening of 9 Dec: JKSSB's homepage "Download AdmitCard" menu lists Constable (Executive) (12 of 2025).
    action: {
      href: "https://jkssb.nic.in/dynamic-jkssb-test/pages/login.aspx",
      label: "Download admit card",
      note: "JKSSB's login page. Use the username and password from your application.",
    },
    body: `
<p><strong>Admit cards are out (9 December).</strong> Use the button above to go straight to JKSSB's admit card login.</p>
<p>JKSSB has issued a notice on admit cards for the OMR-based written exam for <strong>Constable (Executive), Home Department</strong> (Advertisement Notification 12 of 2025, Items 273–274).</p>
<h2>Centre J-1522 (Rajouri): address corrected</h2>
<p>On 11 December JKSSB corrected the address of Examination Centre <strong>J-1522</strong>. It was printed as "New Age Public School, Rajouri (near Police Station, Rajouri)". The correct centre is <strong>New Age Public Hr. Sec. School, Dhangri, Rajouri</strong>. If this is your centre, download your admit card again and report there on 13 December. Nothing else on the admit cards has changed. <a href="${PDF}/Notice_11122026.pdf">Notice (PDF)</a></p>
<h2>Key dates</h2>
<ul>
  <li><strong>Admit card available from:</strong> 09.12.2026</li>
  <li><strong>Exam date:</strong> 13.12.2026</li>
</ul>
<h2>How to download</h2>
<ul>
  <li>Open JKSSB's admit card login (the button at the top of this page), or on jkssb.nic.in choose Download AdmitCard → Constable (Executive) (12 of 2025).</li>
  <li>Log in with your username and password, then enter the OTP sent to your registered email ID and mobile number.</li>
  <li>Download and print the admit card. Bring a clear printed copy to the exam.</li>
</ul>
<h2>On exam day</h2>
<ul>
  <li>Reach your centre at least <strong>two hours</strong> before the exam time for biometric/facial checks.</li>
  <li>After the exam, hand the admit card back to the invigilator, signed by you and the invigilator.</li>
</ul>
<p>Full list of what to carry and what is banned: <a href="/notifications/jkp-constable-executive-exam-day-instructions-2026">exam-day instructions</a>.</p>
<h2>Can't download it?</h2>
<p>Email <strong>ssbjk-grievance@jk.gov.in</strong> with your name, father's name, mother's name, date of birth, application number, post name and advertisement number, or visit the Board two days before the exam with proof that you applied and paid the fee. The same applies if the photo on the admit card is wrong. No claims are taken on exam day.</p>
<p><a href="${PDF}/AdmitCard_07122026.pdf">Official notice (PDF)</a></p>
<p>Notice No. JKSSB-COE0EXAM (UT)/25/2026-03 (7969594), dated 07.12.2026.</p>`,
    source_url: `${PDF}/AdmitCard_07122026.pdf`,
    exam: { slug: "constable-executive", title: "JK Police Constable (Executive)" },
  },
  {
    slug: "jkssb-advt-12-2026-notification",
    title: "JKSSB Junior X-Ray Technician, Driver, Warder Driver, Radiographer and more: 178 posts, apply from 19 January",
    category: "notification",
    published_at: "2026-12-02T22:15:00+05:30",
    summary:
      "JKSSB has advertised 178 posts in eight departments under Advertisement 12 of 2026, including Junior X-Ray Technician, Driver, Warder Driver, Field Assistant and Junior Radiographer. Apply online from 19 January to 17 February 2027.",
    body: `
<p>JKSSB has advertised <strong>178 UT, divisional and district cadre posts</strong> in eight departments under Advertisement Notification No. 12 of 2026, dated 02.12.2026.</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Apply online:</strong> 19.01.2027 to 17.02.2027</li>
  <li><strong>Exam date:</strong> not announced yet</li>
</ul>
<h2>Posts</h2>
<ul>
  <li><strong>Health &amp; Medical Education, 89:</strong> Junior X-Ray Technician 40 (ten Kashmir districts), Junior Radiographer 13, Anaesthesiology Technical Assistant/Technician 7, ANM 6, Electrician 5, Junior Theatre Assistant 3, Lab Attendant 3, Driver Grade-II 3, Deployment Monitor Grade-II 2, and one each of Semi-Skilled Worker, Turner, Plumber, Fitter, Assistant Cameraman, Compositor Grade-II and Plaster Assistant</li>
  <li><strong>Transport (State Motor Garages), 32:</strong> Driver Grade-II 30, Dent Beater 1, Solderer 1</li>
  <li><strong>Agriculture Production, 27:</strong> Field Assistant-III / Plant Protection Operator / Field Supervisor Mushroom / Assistant Store Keeper 18 (Kashmir), Driver 3, Plant Protection Operator 2, Draftsman Grade-II 2, Agriculture Overseer / Fieldman 1, Artist 1</li>
  <li><strong>Home (Prisons), 17:</strong> Warder Driver 15, Assistant Superintendent Jail 2</li>
  <li><strong>Tourism, 9:</strong> Driver Grade-II (Jammu division)</li>
  <li><strong>Geology &amp; Mining, 2:</strong> Assistant Draftsman</li>
  <li><strong>Law, Justice and Parliamentary Affairs, 1:</strong> Library Assistant</li>
  <li><strong>Science &amp; Technology (JAKEDA), 1:</strong> Driver-II</li>
</ul>
<p>Category-wise posts: OM 89, SC 25, ST-1 15, ST-2 17, OBC 9, ALC/IB 3, RBA 12, EWS 8. Cadre, pay level and qualification for each post are in Annexure A of the advertisement (Items 268 to 319).</p>
<h2>Who can apply</h2>
<ul>
  <li><strong>Domicile:</strong> a valid J&amp;K domicile certificate on or before 17.02.2027.</li>
  <li><strong>Maximum age as on 01.01.2026:</strong> OM 40; SC, ST-1, ST-2, RBA, ALC/IB, EWS and OBC 43; physically challenged 42.</li>
  <li><strong>Fee:</strong> ₹600; ₹500 for SC, ST-1, ST-2, EWS and PwBD.</li>
  <li><strong>Exam:</strong> objective OMR, English only, with negative marking of one-fourth per wrong answer. Syllabus will be notified separately.</li>
  <li><strong>Drivers:</strong> driver posts need a valid HGV/PSV licence, and candidates must pass a driving test before the written exam.</li>
</ul>
<p>Practise for Driver: <a href="/practice/jkssb-driver-2026">JKSSB Driver 2026 paper, as a free timed test with answers</a>.</p>`,
    source_url: `${PDF}/ADVT_12OF2026_02122026.pdf`,
  },
  {
    slug: "jk-police-si-provisional-answer-key-2026",
    title: "JK Police SI provisional answer key released: objections from 30 November",
    category: "answer_key",
    published_at: "2026-11-30T00:15:00+05:30",
    summary:
      "JKSSB has released the provisional answer key for the Sub-Inspector (Home Department) exam held on 29 November, for Series A, B, C and D. Objections are accepted in person for three working days from Monday 30 November 2026.",
    body: `
<p>JKSSB released the <strong>provisional answer key</strong> for the Sub-Inspector (Home Department) OMR exam on 29 November 2026, the same day the exam was held (Advertisement Notification No. 02 of 2024, Item No. 07). It covers all four question paper series: A, B, C and D, 100 questions each.</p>
<p><a href="${PDF}/PROV_ANSKEY_SI_29112026.pdf">Download the answer key (PDF, 5 pages)</a>. It includes the objection form.</p>
<h2>How to raise an objection</h2>
<ul>
  <li><strong>When:</strong> three working days starting Monday 30 November 2026, so up to Wednesday 2 December unless there is a holiday. 11:00 AM to 5:00 PM.</li>
  <li><strong>Where:</strong> in person only, at the JKSSB office at Muthi, Akhnoor Road, Jammu or Zamzam Building, Rambagh, Srinagar.</li>
  <li><strong>Fee:</strong> ₹200 per question by demand draft in favour of the Accounts Officer, J&amp;K Services Selection Board. It is refunded if your objection is found correct.</li>
  <li><strong>What to bring:</strong> the form at Annexure B of the notice, one form per question, with hard copies of your supporting proof.</li>
</ul>
<h2>Good to know</h2>
<ul>
  <li>If an objection is accepted, the key is revised for all candidates.</li>
  <li>JKSSB will not tell candidates individually whether their objection was accepted.</li>
  <li>Objections sent after the window or by any other mode are not considered.</li>
</ul>
<p>Once you have checked your answers, see where you stand with the <a href="/tools/jk-police-sub-inspector-rank-predictor">SI rank predictor</a> (+2 for each right answer, −0.5 for each wrong one).</p>
<p>Notice No. JKSSB-COE0EXAM(UT)/06/2026-03, dated 29.11.2026.</p>`,
    source_url: `${PDF}/PROV_ANSKEY_SI_29112026.pdf`,
    exam: { slug: "sub-inspector", title: "JK Police Sub-Inspector" },
  },
  {
    slug: "jkssb-junior-engineer-civil-how-to-apply-2026",
    title: "JKSSB Junior Engineer (Civil): 458 posts, apply 30 November to 8 January with live face capture",
    category: "notification",
    published_at: "2026-11-30T00:10:00+05:30",
    summary:
      "Online forms for the 458 Junior Engineer (Civil) posts in Jal Shakti and PWD (R&B) open on 30 November and now close on 8 January 2027 (extended from 29 December 2026). Your photo is taken live with your device camera; uploaded photos are not accepted.",
    body: `
<p>JKSSB has issued instructions for applying to the <strong>458 Junior Engineer (Civil) posts</strong> in the Public Works (R&amp;B) and Jal Shakti Departments (Advertisement Notification No. 11 of 2026, dated 27.10.2026).</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Apply online:</strong> 30.11.2026 (12:00 AM) to 08.01.2027 (extended from 29.12.2026; <a href="/notifications/jkssb-junior-engineer-civil-last-date-extended-2027">extension notice</a>)</li>
  <li><strong>Fee online:</strong> within the same window</li>
  <li><strong>Exam date:</strong> not announced yet</li>
</ul>
<h2>Photo: live face capture</h2>
<ul>
  <li>Your photo is taken <strong>live with your laptop or phone camera</strong> while you fill the form. Uploaded photos and screenshots are not allowed, and the form cannot be submitted until face verification succeeds.</li>
  <li>Use the latest Chrome, Edge or Firefox, allow camera access, and sit in even light with your face centred and close to the camera.</li>
  <li>No mask, cap, sunglasses or hands on the face, and only one face in the frame. You can retry until it passes; don't refresh the page during capture.</li>
</ul>
<h2>How to apply</h2>
<ul>
  <li>Online only, on jkssb.nic.in, through the "Log-in (Apply on Various Posts)" tab. Register with a valid email ID and mobile number, complete the One-Time Registration (OTR), then open "Active Advertisement" and apply.</li>
  <li>Give your preference between <strong>Item Nos. 266 and 267</strong> (the two departments) in the form.</li>
  <li>Signature: 10 to 20 KB (1.5 × 3.5 cm). Category and qualification certificates: PDF, up to 200 KB each, valid on the cut-off date.</li>
  <li>The form cannot be edited after final submission. It is incomplete until the fee is paid (net banking, debit or credit card, or UPI); check that the fee shows "Submitted" on your dashboard.</li>
  <li>No printout is needed now, except for in-service candidates, who send one through proper channel.</li>
</ul>
<p>Queries: ssbjk-grievance@jk.gov.in, or JKSSB helpdesk 0191-2461335 (Jammu), 0194-2435089 (Srinagar).</p>
<p>See the <a href="/notifications/jkssb-junior-engineer-civil-notification-2026">posts, pay and eligibility</a>.</p>
<p>Notice No. JKSSB-PLAN/15/2024-03, dated 29.11.2026.</p>`,
    source_url: `${PDF}/Instruction_Notice_11OF2026_29112026.pdf`,
    exam: { slug: "junior-engineer-civil", title: "Junior Engineer (Civil)" },
  },
  {
    slug: "jk-police-si-rank-predictor-open-2026",
    title: "JK Police SI 2026: predict your rank",
    category: "notification",
    published_at: "2026-11-29T15:15:00+05:30",
    summary:
      "Enter your right and wrong answers to get your score, expected rank and the expected cut-off for your category. You can correct your score once when the answer key is out.",
    body: `
<p>Enter your right and wrong answers in the <a href="/tools/jk-police-sub-inspector-rank-predictor">SI rank predictor</a> to get your score, expected rank and the expected cut-off for your category.</p>
<ul>
  <li><strong>Marking:</strong> +2 for each right answer, −0.5 for each wrong one, out of 200.</li>
  <li><strong>Posts:</strong> 669 in all: 267 open merit, 53 SC, 67 ST-1, 67 ST-2, 54 OBC, 27 ALC/IB, 67 RBA and 67 EWS.</li>
  <li>You can correct your score once when the answer key is out.</li>
</ul>`,
    source_url: `${PDF}/Syllabus_SI_Home_Department_26122024.pdf`,
    exam: { slug: "sub-inspector", title: "JK Police Sub-Inspector" },
  },
  {
    slug: "jkssb-class-iv-mts-last-date-extended-december-2026",
    title: "JKSSB Class-IV (MTS) and Sanitation Worker: last date extended to 4 December",
    category: "notification",
    published_at: "2026-11-27T23:30:00+05:30",
    summary:
      "JKSSB has extended the last date to apply for the 2,863 Class-IV (MTS) and Sanitation Worker posts under Advertisement 09 of 2026 to 4 December 2026, instead of 27 November.",
    body: `
<p>The last date to apply for the <strong>Class-IV (MTS) and Sanitation Worker</strong> posts under Advertisement Notification No. 09 of 2026 (dated 01.09.2026) is now <strong>4 December 2026</strong>, instead of 27 November. JKSSB extended it after requests from candidates.</p>
<h2>At a glance</h2>
<ul>
  <li><strong>Posts:</strong> 2,863 (UT 105, Division Jammu 1,093, Division Kashmir 897, district cadres 768)</li>
  <li><strong>Pay:</strong> SL-1 (₹14,800–47,100)</li>
  <li><strong>Qualification:</strong> MTS: Matric to 10+2. Sanitation Worker: 8th pass to 10+2.</li>
  <li><strong>Apply:</strong> online at jkssb.nic.in, until 4 December 2026</li>
  <li><strong>Exam date:</strong> not announced yet</li>
</ul>
<p>Apply well before the last day. JKSSB warns that the site slows down under heavy load in the closing days.</p>
<p>Notice No. JKSSB-PLAN/6/2025-03 (E-7661495), dated 27.11.2026.</p>`,
    source_url: `${PDF}/Extension_09OF2026_27112026.pdf`,
    exam: { slug: "class-iv-mts", title: "Class-IV (MTS) & Sanitation Worker" },
  },
  {
    slug: "jk-police-si-exam-day-instructions-2026",
    title: "JK Police SI exam on 29 November: what to carry, when to reach and rules at the centre",
    category: "notification",
    published_at: "2026-11-27T21:00:00+05:30",
    summary:
      "Reach the centre at least 2 hours before gate closing for biometrics and frisking. Carry the original printed admit card (both pages), an original photo ID and 2 recent colour photos. Only a transparent water bottle, sanitiser up to 50 ml and a black or blue ball pen are allowed.",
    body: `
<p>JKSSB has issued instructions for candidates in the <strong>Sub-Inspector (Home Department)</strong> OMR exam on <strong>29 November 2026</strong>.</p>
<h2>When to reach</h2>
<ul>
  <li>Be at the centre <strong>at least 2 hours before the gate closing time</strong> for biometric fingerprint check, face capture and frisking.</li>
  <li>No entry after the gate closes, and no one may leave the hall before the exam ends.</li>
  <li>Check your centre's location a day before. Centres will not be changed.</li>
</ul>
<h2>What to carry</h2>
<ul>
  <li><strong>Original printed admit card, both pages</strong> (candidate and centre details, and the instructions page), with the self declaration. Scans and photocopies are not accepted. The centre keeps it after the exam, so print a spare copy for yourself.</li>
  <li><strong>One original photo ID:</strong> PAN, driving licence, voter ID, passport, Aadhaar or printed e-Aadhaar with photo, government or PSU employee ID, or college/university ID. Photocopies are not accepted, even if attested.</li>
  <li><strong>2 recent colour photographs</strong>, not older than 6 months, with your name and date written on them.</li>
  <li>Allowed: a <strong>transparent water bottle</strong>, hand sanitiser up to 50 ml, and a simple <strong>black or blue ball pen</strong>.</li>
</ul>
<h2>Not allowed</h2>
<ul>
  <li>Phones, smart or digital watches, Bluetooth devices, earphones, calculators, pen drives or any electronic device.</li>
  <li>Notes, papers or books, wallets, handbags, jewellery and food. Religious items are allowed, subject to frisking.</li>
  <li>Thick-soled footwear and clothes with large metal buttons or hidden pockets.</li>
  <li>Having a banned item counts as unfair means even if you don't use it, and cancels your candidature. There is no place to keep belongings at the centre.</li>
</ul>
<h2>At the centre</h2>
<ul>
  <li>A hologram is stuck on your admit card after the biometric check. Without it you cannot enter the hall.</li>
  <li>Hold your admit card up clearly when your photo or video is taken. Centres have CCTV, jammers and face recognition, and frisking uses a handheld metal detector.</li>
  <li>If your admit card photo is wrong, report it before exam day at JKSSB's office in Jammu or Srinagar, or email ssbjk-grievance@jk.gov.in. It cannot be fixed at the centre.</li>
</ul>
<p>Also read the <a href="/notifications/jkssb-admit-card-3-days-exam-centre-rules-2026">new rules at exam centres</a> from 25 November.</p>
<p>Instructions of the Controller of Examinations, JKSSB, 27 November 2026.</p>`,
    source_url: `${PDF}/Important_Instructions_Candidates_27112026.pdf`,
    exam: { slug: "sub-inspector", title: "JK Police Sub-Inspector" },
  },
  {
    slug: "jk-police-si-exam-29-november-cat-no-stay-2026",
    title: "JK Police SI exam stays on 29 November: CAT refuses to defer it, FAA selection continues",
    category: "notification",
    published_at: "2026-11-27T17:00:00+05:30",
    summary:
      "The Central Administrative Tribunal, Srinagar, has refused interim relief to defer the JK Police Sub-Inspector exam or stay the Finance Accounts Assistant selection. The SI exam will be held as scheduled on Sunday, 29 November 2026.",
    body: `
<p>JKSSB says the OMR-based written exam for <strong>Sub-Inspector, J&amp;K Police (Home Department)</strong> will be held <strong>as scheduled on Sunday, 29 November 2026</strong>.</p>
<h2>What happened</h2>
<ul>
  <li>Some applicants asked the Central Administrative Tribunal (CAT), Srinagar Bench, to defer the SI exam and to stay the recruitment of <strong>Finance Accounts Assistant</strong>, whose exam was held on 15 November (O.A. No. 1326/2026).</li>
  <li>JKSSB placed its exam protocols and the new measures from its notice of 25 November before the Tribunal.</li>
  <li>The Tribunal <strong>declined interim relief</strong>: no deferment of the SI exam and no stay on the FAA selection process.</li>
</ul>
<p>JKSSB asks candidates to focus on preparation and rely only on its official website. See the <a href="/notifications/jkssb-admit-card-3-days-exam-centre-rules-2026">new rules at exam centres</a> before you go.</p>
<p>Press release, JKSSB, Jammu, 27 November 2026.</p>`,
    source_url: `${PDF}/Press_Release_27112026.pdf`,
    exam: { slug: "sub-inspector", title: "JK Police Sub-Inspector" },
  },
  {
    slug: "jkssb-admit-card-3-days-exam-centre-rules-2026",
    title: "JKSSB exams: admit cards now only 3 days before the exam, stricter checks at centres",
    category: "notification",
    published_at: "2026-11-25T18:00:00+05:30",
    summary:
      "JKSSB has cut the admit card download period to 3 days before each exam (it was 7) and added stricter checks at exam centres: no metal items such as metal water bottles or watches, and no hoodies or clothes with large buttons or baggy cuffs.",
    body: `
<p>JKSSB has issued an important notice with extra measures against unfair means for its <strong>upcoming exams</strong>, including the JK Police Sub-Inspector and Constable exams.</p>
<h2>What changes for candidates</h2>
<ul>
  <li><strong>Admit cards:</strong> available to download only <strong>3 days before the exam</strong>, instead of 7. Exam centres are still allotted at random.</li>
  <li><strong>Do not carry:</strong> any metal item, such as metal water bottles, watches and special goggles. Frisking by J&amp;K Police is being tightened. (For the SI exam, JKSSB allows a transparent water bottle.)</li>
  <li><strong>Clothing:</strong> you will not be let in wearing clothes that can hide a small gadget, such as large buttons, baggy cuffs or hoodies.</li>
  <li><strong>Vehicles:</strong> no parking near the centre, and no one may accompany you.</li>
</ul>
<h2>At the centres</h2>
<ul>
  <li>Invigilators are picked at random by the Deputy Commissioners from a pool of identified staff; only permanent government staff will do centre duties.</li>
  <li>Magistrates supervise frisking, and no one may leave the premises until the exam ends.</li>
  <li>More jammers in exam halls, CCTV in every centre with live monitoring from JKSSB control rooms in Jammu and Srinagar, and flying squads around the centres.</li>
  <li>Staff must deposit their phones in a locked control room until the exam is over.</li>
</ul>
<p>The Board asks candidates to ignore rumours and follow only information on its official website.</p>
<p>Notice of the Controller of Examination, JKSSB, dated 25.11.2026.</p>`,
    source_url: `${PDF}/ImportantNotice25112026.pdf`,
  },
  {
    slug: "jkssb-advt-04-2026-apply-dates",
    title: "JKSSB Machineman, Binder, Head Weaver, Lab Assistant and more: 130 posts, apply from 16 December",
    category: "notification",
    published_at: "2026-11-25T15:49:00+05:30",
    updated_at: "2026-12-15T22:45:00+05:30",
    summary:
      "JKSSB has announced fresh dates for the 130 posts of Advertisement 04 of 2026, including Machineman, Binder, Head Weaver, Laboratory Assistant and Library Assistant: apply online from 16 December 2026 to 14 January 2027.",
    body: `
<p>JKSSB has announced fresh application dates for the <strong>130 posts of Advertisement Notification No. 04 of 2026</strong> (dated 25 May 2026). Applications were to open on 22 June and had been postponed.</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Apply online:</strong> 16.12.2026 (12:00 AM) to 14.01.2027 (11:59 PM)</li>
  <li><strong>Fee online:</strong> same window, last date 14.01.2027 (11:59 PM)</li>
  <li><strong>Exam date:</strong> not announced yet</li>
</ul>
<h2>Posts</h2>
<ul>
  <li><strong>ARI &amp; Trainings (Government Press), 42:</strong> Machineman/Assistant Machineman 21, Binder (Jr. Scale) 18, Copy Holder 1, Lathe Runner 1, Press Mechanic (Jr. Scale) 1</li>
  <li><strong>Industries &amp; Commerce (Handicrafts &amp; Handloom), 34:</strong> Head Weaver 15, Weaver 4, Assistant Extension Officer 3, Caretaker 3, and one each of Assistant Jobber, Dyeing Instructor, Dyeing Master, Fitter, Loan Inspector, Quality Control Supervisor, Technical Assistant, Inspector Induscos, Supervisor Common Facility Centre</li>
  <li><strong>Home (Forensic Science Laboratory and Prisons), 21:</strong> Laboratory Assistant 13, Electrician Grade-II 4, and one each of Junior Storekeeper, Laboratory Attendant, Plumber Grade-II, Tailor</li>
  <li><strong>Agriculture Production, 17:</strong> Senior Horticulture Technician 6, Electrician 4, Incubator Mechanic 2, Refrigerator Mechanic 2, and one each of Boiler Mechanic, Junior Grader, Plumber</li>
  <li><strong>Higher Education (Director Colleges), 15:</strong> Library Assistant 9, Computer Assistant 2, Mistry 2, Plumber-II 2</li>
  <li><strong>Law, Justice and Parliamentary Affairs, 1:</strong> Library Assistant 1</li>
</ul>
<p>Cadre, category-wise posts and qualification for each post are in Annexure A of the advertisement (Items 45 to 91).</p>
<h2>Who can apply</h2>
<ul>
  <li><strong>Domicile:</strong> a valid J&amp;K domicile certificate.</li>
  <li><strong>Maximum age as on 01.01.2026:</strong> OM 40; SC, ST-1, ST-2, RBA, ALC/IB, EWS and OBC 43; physically challenged 42; ex-servicemen 48.</li>
  <li><strong>Fee:</strong> ₹600; ₹500 for SC, ST-1, ST-2, EWS and PwBD.</li>
  <li><strong>Selection:</strong> merit in the written (OMR) exam only.</li>
</ul>
<h2>How to apply</h2>
<p>JKSSB issued the application instructions on 15 December 2026.</p>
<ul>
  <li>Apply online only, on jkssb.nic.in: register through "Log-in (Apply on Various Posts)", complete the One-Time Registration (OTR) form, then open "Active Advertisement" and click "Apply".</li>
  <li><strong>Live face capture</strong> with your phone or laptop camera is required. Uploaded photos or screenshots are not accepted. Sit in good, even light, face the camera, and don't wear a mask, cap or dark glasses.</li>
  <li><strong>Signature:</strong> 10 KB to 20 KB (1.5 × 3.5 cm). <strong>Category and qualification certificates:</strong> PDF, up to 200 KB each, valid on the cut-off date.</li>
  <li>The form cannot be edited after final submission. It is incomplete until the fee is paid (net banking, debit card, UPI or credit card); check that the fee shows as "Submitted" on your dashboard.</li>
  <li>Linked posts: give your preferences for Items 47 and 50; 48 and 49; 51, 52 and 55; 53, 66 and 68; 54, 57–62, 64, 80–83, 89 and 90; 65 and 86; 69 and 74; 70 and 75; 71 and 72; 73 and 87; 77 and 78; 79 and 84.</li>
  <li>In-service candidates send a printout of the form with the signed certificate through proper channel.</li>
  <li>Help: ssbjk-grievance@jk.gov.in, 0191-2461335 (Jammu), 0194-2435089 (Srinagar), NIC 9107706766.</li>
</ul>
<p><a href="${PDF}/Instructions_Notice_04OF2026_15122026.pdf">Application instructions (PDF)</a> · <a href="${PDF}/Notice_04OF2026_19112026.pdf">Notice with the new dates (PDF)</a> · <a href="${PDF}/Advt_04OF2026_25052026.pdf">Full advertisement (PDF)</a></p>
<p>Notice No. JKSSB-PLAN/17/2025-06 (E-7817791), dated 19.11.2026.</p>`,
    source_url: `${PDF}/Notice_04OF2026_19112026.pdf`,
  },
  {
    slug: "jkssb-sub-inspector-admit-card-2026",
    title: "JK Police Sub-Inspector admit card from 26 November, exam on 29 November",
    category: "admit_card",
    published_at: "2026-11-20T14:45:00+05:30",
    summary:
      "JKSSB will release admit cards for the JK Police Sub-Inspector (Home Department) written exam from 26 November 2026. The OMR-based exam is on 29 November 2026.",
    body: `
<p>JKSSB has issued a notice on admit cards for the OMR-based written exam for <strong>Sub-Inspector, Home Department</strong> (Advertisement Notification 02 of 2024, Item 07).</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Admit card available from:</strong> 26.11.2026</li>
  <li><strong>Exam date:</strong> 29.11.2026</li>
</ul>
<h2>How to download</h2>
<ul>
  <li>Go to jkssb.nic.in and open the E-Admit Card link on the homepage.</li>
  <li>Log in with your username and password, then enter the OTP sent to your registered email ID and mobile number.</li>
  <li>Download and print the admit card. Bring a clear printed copy to the exam.</li>
</ul>
<h2>On exam day</h2>
<ul>
  <li>Reach your centre at least <strong>two hours</strong> before the exam time for biometric/facial checks.</li>
  <li>After the exam, hand the admit card back to the invigilator, signed by you and the invigilator.</li>
</ul>
<h2>Can't download it?</h2>
<p>Email <strong>ssbjk-grievance@jk.gov.in</strong> with your name, father's name, mother's name, date of birth, application number, post name and advertisement number, or visit the Board two days before the exam with proof that you applied and paid the fee. The same applies if the photo on the admit card is wrong. No claims are taken on exam day.</p>
<p><a href="${PDF}/AdmitCard_Notice_20112026.pdf">Official notice (PDF)</a></p>
<p>Notice No. JKSSB-COE0EXAM (UT)/6/2026-03 (7990247), dated 20.11.2026.</p>`,
    source_url: `${PDF}/AdmitCard_Notice_20112026.pdf`,
    exam: { slug: "sub-inspector", title: "JK Police Sub-Inspector" },
  },
  {
    slug: "jkssb-junior-engineer-mechanical-apply-dates-2026",
    title: "JKSSB Junior Engineer (Mechanical): 127 posts, apply from 23 November to 22 December",
    category: "notification",
    published_at: "2026-11-20T11:00:00+05:30",
    summary:
      "JKSSB has announced fresh dates for the 127 Junior Engineer (Mechanical) posts in PWD (R&B): apply online from 23 November to 22 December 2026. A corrigendum also clarifies which degrees and diplomas count.",
    body: `
<p><strong>Newer notice:</strong> the last date has since been extended to <strong>1 January 2027</strong>. <a href="/notifications/jkssb-junior-engineer-mechanical-last-date-extended-2027">See the latest update</a>.</p>
<p>JKSSB has announced fresh application dates for the <strong>127 posts of Junior Engineer (Mechanical)</strong> in the Public Works (R&amp;B) Department (Advertisement Notification No. 10 of 2026, Item No. 265, UT cadre). The earlier dates were postponed on 15 November.</p>
<h2>Key dates</h2>
<ul>
  <li><strong>Apply online:</strong> 23.11.2026 (12:00 AM) to 22.12.2026 (11:59 PM)</li>
  <li><strong>Fee online:</strong> same window, last date 22.12.2026 (11:59 PM)</li>
  <li><strong>Exam date:</strong> not announced yet</li>
</ul>
<h2>Qualification clarified</h2>
<p>A corrigendum dated 19.11.2026 says the qualification is read as in the J&amp;K Engineering (Subordinate) Service Recruitment Rules, 1997: a 3-year diploma in Mechanical Engineering from a government-recognised institute, or an Indian university degree in Mechanical Engineering, or AMIE (Sections A and B).</p>
<p>A degree or 3-year diploma in <strong>Aeronautical, Automobile or Production Engineering</strong> counts as equivalent to a degree or diploma in Mechanical Engineering.</p>
<h2>How to apply</h2>
<p>Online only, on jkssb.nic.in, through the "Log-in (Apply on Various Posts)" tab. You need a valid email ID and mobile number to register, and a valid domicile certificate. Other terms of the advertisement are unchanged.</p>
<p><a href="${PDF}/Corrigendum_Advt_10OF2026_19112026.pdf">Corrigendum with the new dates (PDF)</a> · <a href="${PDF}/Notice_10OF2026_19112026.pdf">Instructions for applying (PDF)</a> · <a href="${PDF}/Advt_notification_10OF2026_21102026.pdf">Full advertisement (PDF)</a></p>
<p>Notice No. JKSSB-PLAN/16/2022-03, dated 19.11.2026.</p>`,
    source_url: `${PDF}/Corrigendum_Advt_10OF2026_19112026.pdf`,
    exam: { slug: "junior-engineer-mechanical", title: "Junior Engineer (Mechanical)" },
  },
  {
    slug: "jkssb-faa-exam-integrity-press-note-2026",
    title: "JKSSB Accounts Assistant exam: Board says one cheating attempt did not affect the exam",
    category: "notification",
    published_at: "2026-11-20T11:00:00+05:30",
    summary:
      "In a press note, JKSSB says an isolated attempt to use unfair means in the 15 November Accounts Assistant exam was stopped by J&K Police and did not compromise the exam. Extra checks are being added for upcoming exams.",
    body: `
<p>JKSSB has issued a press note on the <strong>Accounts Assistant (Finance) exam held on 15 November 2026</strong>.</p>
<ul>
  <li>The exam was held in all 20 districts at 493 centres. 1,61,946 candidates were scheduled to appear for 600 posts.</li>
  <li>The Board says an isolated attempt to use unfair means <strong>did not compromise the exam</strong>. J&amp;K Police identified and caught those allegedly involved.</li>
  <li>For upcoming exams the Board is adding further measures: updated procedures, stricter access control at centres and halls, and more technical surveillance against gadgets.</li>
</ul>
<p>The press note does not change any date. The final answer key and result are still awaited.</p>`,
    source_url: `${PDF}/Press_Notice_19112026.pdf`,
    exam: { slug: "finance-accounts-assistant", title: "Finance Accounts Assistant" },
  },
  {
    slug: "jkssb-faa-provisional-answer-key-2026",
    title: "JKSSB FAA provisional answer key released: objections 16 to 18 November",
    category: "answer_key",
    published_at: "2026-11-15T21:30:00+05:30",
    summary:
      "JKSSB has released the provisional answer key for the Accounts Assistant (Finance) exam for Series A, B, C and D. Objections are accepted in person for three working days from Monday 16 November 2026.",
    body: `
<p>JKSSB released the <strong>provisional answer key</strong> for the Accounts Assistant (Finance Department) exam on 15 November 2026, the same day the exam was held. It covers all four question paper series: A, B, C and D.</p>
<p><a href="/notices/jkssb-faa-provisional-answer-key-2026.pdf">Download the answer key (PDF, 5 pages)</a>. It includes the objection form.</p>
<h2>How to raise an objection</h2>
<ul>
  <li><strong>When:</strong> three working days starting Monday 16 November 2026, so up to Wednesday 18 November unless there is a holiday. 11:00 AM to 5:00 PM.</li>
  <li><strong>Where:</strong> in person only, at the JKSSB office at Muthi, Akhnoor Road, Jammu or Zamzam Building, Rambagh, Srinagar.</li>
  <li><strong>Fee:</strong> ₹200 per question by demand draft in favour of the Accounts Officer, J&amp;K Services Selection Board. It is refunded if your objection is found correct.</li>
  <li><strong>What to bring:</strong> the form at Annexure B of the notice, one form per question, with hard copies of your supporting proof.</li>
</ul>
<h2>Good to know</h2>
<ul>
  <li>If an objection is accepted, the key is revised for all candidates.</li>
  <li>JKSSB will not tell candidates individually whether their objection was accepted.</li>
  <li>Objections sent after the window or by any other mode are not considered.</li>
</ul>
<p>Once you have checked your answers, see where you stand with the <a href="/tools/jkssb-faa-rank-predictor">FAA rank predictor</a>. If you saved a score earlier, you can correct it once now that the key is out.</p>
<p>Notice No. JKSSB-COE0EXAM(UT)/27/2026-03, dated 15.11.2026.</p>`,
    source_url: `${PDF}/PROV_ANSKEY_FAA_15112026.pdf`,
    exam: { slug: "finance-accounts-assistant", title: "Finance Accounts Assistant" },
  },
  {
    slug: "jkssb-faa-exam-held-answer-key-awaited-2026",
    title: "JKSSB FAA exam held on 15 November",
    category: "notification",
    published_at: "2026-11-15T14:00:00+05:30",
    summary:
      "The Accounts Assistant (Finance) written exam for 600 posts was held on 15 November 2026. The provisional answer key came out the same day.",
    body: `
<p>JKSSB held the OMR-based written exam for <strong>Accounts Assistant (Finance Department)</strong> on Sunday, 15 November 2026, from 1:00 PM to 3:00 PM across all 20 districts.</p>
<h2>At a glance</h2>
<ul>
  <li><strong>Posts:</strong> 600 (Notification No. 10 of 2025, Item No. 271)</li>
  <li><strong>Candidates registered:</strong> 1,61,961</li>
  <li><strong>Paper:</strong> 120 marks, 2 hours, 0.25 negative marking for each wrong answer</li>
  <li><strong>Selection:</strong> written exam merit followed by document verification, no interview</li>
</ul>
<h2>What happens next</h2>
<ul>
  <li><strong>Provisional answer key:</strong> released on 15 November. <a href="/notifications/jkssb-faa-provisional-answer-key-2026">See the key and how to object</a>.</li>
  <li><strong>Objection window:</strong> three working days from 16 November.</li>
  <li><strong>Final key and result.</strong></li>
</ul>
<p>Check your score against the key and see your likely rank with our <a href="/tools/jkssb-faa-rank-predictor">FAA rank predictor</a>.</p>`,
    source_url: `${PDF}/Admit_Card_Notice_15112026.pdf`,
    exam: { slug: "finance-accounts-assistant", title: "Finance Accounts Assistant" },
  },
  {
    slug: "jkssb-class-iv-mts-last-date-extended-2026",
    title: "JKSSB Class-IV (MTS) last date extended to 27 November",
    category: "notification",
    published_at: "2026-11-16T12:00:00+05:30",
    summary:
      "JKSSB has extended the last date to apply for the 2,863 Class-IV (MTS) and Sanitation Worker posts under Advertisement 09 of 2026 to 27 November 2026.",
    body: `
<p><strong>Newer notice:</strong> the last date has since been extended again, to <strong>4 December 2026</strong>. <a href="/notifications/jkssb-class-iv-mts-last-date-extended-december-2026">See the latest update</a>.</p>
<p>Applications for the <strong>Class-IV (MTS) and Sanitation Worker</strong> posts under Advertisement Notification No. 09 of 2026 (dated 01.09.2026) are open again. The last date was then <strong>27 November 2026</strong>, instead of 12 November.</p>
<h2>At a glance</h2>
<ul>
  <li><strong>Posts:</strong> 2,863 (UT 105, Division Jammu 1,093, Division Kashmir 897, district cadres 768)</li>
  <li><strong>Pay:</strong> SL-1 (₹14,800–47,100)</li>
  <li><strong>Qualification:</strong> MTS: Matric to 10+2. Sanitation Worker: 8th pass to 10+2.</li>
  <li><strong>Apply:</strong> online at jkssb.nic.in, until 27 November 2026</li>
  <li><strong>Exam date:</strong> not announced yet</li>
</ul>
<p>Apply well before the last day. JKSSB warns that the site slows down under heavy load in the closing days.</p>
<p>Notice No. JKSSB-PLAN/6/2025-03, dated 11.11.2026.</p>`,
    source_url: `${PDF}/Extension_notice_09OF2026_11112026.pdf`,
    exam: { slug: "class-iv-mts", title: "Class-IV (MTS) & Sanitation Worker" },
  },
  {
    slug: "jkssb-advt-08-2026-edit-option",
    title: "JKSSB Junior Pharmacist, Staff Nurse, Lab Assistant & more (518 posts): edit your form by 20 November",
    category: "notification",
    published_at: "2026-11-16T12:00:00+05:30",
    summary:
      "Applied for Junior Pharmacist (211 posts), Junior Staff Nurse or any of the 518 posts under JKSSB Advertisement 08 of 2026? You can edit your form from 16 to 20 November 2026.",
    body: `
<p>If you applied for any of the <strong>518 posts</strong> in JKSSB's Advertisement Notification No. 08 of 2026 (dated 04.08.2026), you can now <strong>edit your application form</strong>.</p>
<ul>
  <li><strong>When:</strong> 16 November 2026 (12:00 AM) to 20 November 2026 (11:59 PM)</li>
  <li><strong>Cannot be changed:</strong> name, date of birth, category, posts applied for, phone number and email</li>
</ul>
<h2>Which posts this covers</h2>
<p>By department: Health and Medical Education 421, Higher Education 48, Agriculture Production 46, Labour and Employment 3.</p>
<ul>
  <li><strong>Junior Pharmacist:</strong> 211</li>
  <li><strong>Junior Staff Nurse:</strong> 48</li>
  <li><strong>Junior Laboratory Assistant:</strong> 48</li>
  <li><strong>FMPHW:</strong> 46 · <strong>MMPHW:</strong> 19</li>
  <li><strong>Horticulture Technician Grade-IV:</strong> 45</li>
  <li><strong>Junior Lab. Technician:</strong> 40</li>
  <li><strong>Junior Ophthalmic Technician:</strong> 17 · <strong>Health Educator:</strong> 15 · <strong>Sanitary Inspector:</strong> 14 · <strong>Junior Theatre Technician:</strong> 10</li>
  <li><strong>Others:</strong> Supervisor (3), Senior Canning Attendant (1)</li>
</ul>
<p>Applications closed on 24 October 2026. Exam dates have not been announced yet.</p>
<p><a href="${PDF}/Advertisement_08OF2026_04082026.pdf">Full advertisement with every post (PDF)</a></p>
<p>Notice No. JKSSB-PLAN/6/2025-03, dated 11.11.2026.</p>`,
    source_url: `${PDF}/Edit_option_08OF2026_11112026.pdf`,
    exam: { slug: "advt-08-2026", title: "Junior Pharmacist, Staff Nurse, Lab Assistant & more" },
  },
  {
    slug: "jkssb-junior-engineer-mechanical-notification-2026",
    title: "JKSSB Junior Engineer (Mechanical): 127 posts, application dates postponed",
    category: "notification",
    published_at: "2026-11-16T12:00:00+05:30",
    summary:
      "JKSSB has advertised 127 Junior Engineer (Mechanical) posts in PWD (R&B). Applications were to open on 16 November 2026 but have been postponed; new dates will be announced.",
    body: `
<p>JKSSB advertised <strong>127 posts of Junior Engineer (Mechanical)</strong> in the Public Works (R&amp;B) Department under Advertisement Notification No. 10 of 2026, dated 21.10.2026.</p>
<h2>Application dates postponed</h2>
<p>Applications were due to open on 16 November 2026. A notice dated 15.11.2026 postpones this, and JKSSB will announce fresh dates separately.</p>
<h2>At a glance</h2>
<ul>
  <li><strong>Posts:</strong> 127, UT cadre (OM 51, SC 10, ST-1 13, ST-2 13, OBC 10, ALC/IB 5, RBA 13, EWS 12), Item No. 265</li>
  <li><strong>Pay:</strong> Level-6 (₹35,400–1,12,400)</li>
  <li><strong>Qualification:</strong> 3-year diploma in Mechanical Engineering, or a degree in Mechanical Engineering, or AMIE (Sections A and B)</li>
  <li><strong>Age:</strong> as on 01.01.2026, up to 40 for open merit and 43 for reserved categories</li>
  <li><strong>Fee:</strong> ₹600; ₹500 for SC, ST-1, ST-2, EWS and PwBD</li>
  <li><strong>Selection:</strong> merit in an objective OMR written exam only</li>
</ul>
<p><a href="${PDF}/Advt_notification_10OF2026_21102026.pdf">Full advertisement (PDF)</a></p>`,
    source_url: `${PDF}/Notice_10OF2026_15112026.pdf`,
    exam: { slug: "junior-engineer-mechanical", title: "Junior Engineer (Mechanical)" },
  },
  {
    slug: "jkssb-junior-engineer-civil-notification-2026",
    title: "JKSSB Junior Engineer (Civil): 458 posts, apply from 30 November",
    category: "notification",
    published_at: "2026-11-16T12:00:00+05:30",
    summary:
      "JKSSB has advertised 458 Junior Engineer (Civil) posts in Jal Shakti and PWD (R&B). Online applications run from 30 November 2026 to 8 January 2027 (extended from 29 December).",
    body: `
<p>JKSSB advertised <strong>458 posts of Junior Engineer (Civil)</strong> under Advertisement Notification No. 11 of 2026, dated 27.10.2026.</p>
<h2>Dates</h2>
<ul>
  <li><strong>Applications open:</strong> 30 November 2026</li>
  <li><strong>Last date:</strong> 8 January 2027 (extended from 29 December 2026)</li>
</ul>
<h2>Posts</h2>
<ul>
  <li><strong>Jal Shakti Department:</strong> 282 (OM 113, SC 23, ST-1 28, ST-2 28, OBC 22, ALC/IB 11, RBA 28, EWS 29)</li>
  <li><strong>Public Works (R&amp;B) Department:</strong> 176 (OM 71, SC 14, ST-1 18, ST-2 18, OBC 14, ALC/IB 7, RBA 17, EWS 17)</li>
</ul>
<h2>At a glance</h2>
<ul>
  <li><strong>Pay:</strong> Level-6 (₹35,400–1,12,400), UT cadre</li>
  <li><strong>Qualification:</strong> 3-year diploma in Civil Engineering, or a degree in Civil Engineering, or AMIE (Sections A and B)</li>
  <li><strong>Age:</strong> as on 01.01.2026, up to 40 for open merit and 43 for reserved categories</li>
  <li><strong>Fee:</strong> ₹600; ₹500 for SC, ST-1, ST-2, EWS and PwBD</li>
  <li><strong>Selection:</strong> merit in an objective OMR written exam only</li>
</ul>`,
    source_url: `${PDF}/Advertisement_11OF2026_27102026.pdf`,
    exam: { slug: "junior-engineer-civil", title: "Junior Engineer (Civil)" },
  },
  {
    slug: "jkssb-sub-inspector-exam-date-2026",
    title: "JK Police Sub-Inspector exam on 29 November: 669 posts",
    category: "notification",
    published_at: "2026-11-15T17:00:00+05:30",
    summary:
      "JKSSB will hold the OMR-based written exam for 669 JK Police Sub-Inspector posts on 29 November 2026. Admit cards are available from 26 November.",
    body: `
<p>As per the JKSSB advance notice dated 1 August 2026, the OMR-based written exam for <strong>Sub-Inspector (Advertisement Notification 02 of 2024, Item 07)</strong> is scheduled for <strong>Sunday, 29 November 2026</strong>.</p>
<h2>Admit card</h2>
<p>Update, 20 November: JKSSB says admit cards will be available from <strong>26 November 2026</strong> on jkssb.nic.in (<a href="/notifications/jkssb-sub-inspector-admit-card-2026">details</a>).</p>
<h2>Posts</h2>
<p><strong>669</strong>, UT cadre, pay Level-6C (₹35,700–1,13,100): OM 267, SC 53, ST-1 67, ST-2 67, OBC 54, RBA 67, ALC/IB 27, EWS 67.</p>
<h2>How selection works</h2>
<ul>
  <li><strong>Written exam</strong> decides merit. NCC certificate holders get bonus marks as per S.O. 290 of 2021.</li>
  <li><strong>Physical Standard Test (PST):</strong> six times the vacancies in each category are called, in merit order. Qualifying only.</li>
  <li><strong>Physical Endurance Test (PET):</strong> for those who clear the PST. Qualifying only.</li>
</ul>
<p><a href="${PDF}/Advertisement_Notification_No_02_of_2024_22112024.pdf">Full advertisement (PDF)</a> · <a href="${PDF}/Syllabus_SI_Home_Department_26122024.pdf">Syllabus (PDF)</a></p>`,
    source_url: HOME_EXAMS_NOTICE,
    exam: { slug: "sub-inspector", title: "JK Police Sub-Inspector" },
  },
  {
    slug: "jkssb-police-constable-exam-dates-2026",
    title: "JKP Constable Exam Date 2026: Full Schedule, Telecom & Photographer Postponed",
    updated_at: "2026-12-29T15:05:00+05:30",
    category: "notification",
    published_at: "2026-11-15T16:00:00+05:30",
    summary:
      "JK Police Constable exams: Executive was on 13 December 2026 and Armed/IRP/SDRF on 20 December. Photographer (30 December) and Telecommunication (31 December) are postponed, new dates awaited.",
    body: `
<p>JKSSB announced these Home Department exam dates in its advance notice of 1 August 2026. All are OMR-based written exams. Admit cards can be downloaded 3 days before each exam (JKSSB cut this from 7 days in its notice of 25.11.2026). Dates can change, so confirm on the official site before you travel.</p>
<p>Update, 7 December: Constable (Executive) admit cards are available from <strong>9 December 2026</strong> (<a href="/notifications/jkp-constable-executive-admit-card-2026">details</a>).</p>
<p><strong>Update, 29 December:</strong> the Constable (Photographer) and Constable (Telecommunication) exams are postponed. JKSSB will notify new dates (<a href="/notifications/jkp-constable-telecom-photographer-exam-postponed-2026">details</a>).</p>
<h2>Exam dates</h2>
<ul>
  <li><strong>13 December 2026:</strong> Constable (Executive), Notification 12 of 2025, Items 273–274</li>
  <li><strong>20 December 2026:</strong> Constable (Armed / IRP / SDRF), Notification 14 of 2025, Items 323–324</li>
  <li><strong>23 December 2026:</strong> Sub-Inspector (Telecommunication), Notification 11 of 2025, Item 272 (104 posts after the addendum of 31.12.2025)</li>
  <li><strong>New date awaited:</strong> Constable (Photographer), Notification 15 of 2025, Item 326 (was 30 December)</li>
  <li><strong>New date awaited:</strong> Constable (Telecommunication), Notification 15 of 2025, Item 325 (was 27 December, then 31 December)</li>
</ul>
<h2>Syllabus</h2>
<ul>
  <li><a href="${PDF}/Syllabus_Constable_Executive_21102026.pdf">Constable (Executive)</a></li>
  <li><a href="${PDF}/Syllabus_constable_ARMED_IRP_SDRF_21102026.pdf">Constable (Armed / IRP / SDRF)</a></li>
  <li><a href="${PDF}/Syllabus_Constable_Telecommunication_photographer_21102026.pdf">Constable (Telecommunication and Photographer)</a></li>
  <li><a href="${PDF}/Syllabus_SITELECOMMUNICATION_10042026.pdf">Sub-Inspector (Telecommunication)</a></li>
</ul>`,
    source_url: HOME_EXAMS_NOTICE,
    exam: { slug: "police-constable", title: "JK Police Constable" },
  },
];

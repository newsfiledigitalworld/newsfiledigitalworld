import React from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import type { Language } from './translations';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_CONTENT: Record<Language, { kicker: string; heading: string; items: FaqItem[] }> = {
  en: {
    kicker: 'Quick Answers',
    heading: 'Frequently Asked Questions about NEWS FILE',
    items: [
      {
        question: 'What is NEWS FILE (Newsfile Digital World)?',
        answer:
          'NEWS FILE is a multilingual Indian digital news portal covering live India and world news, official PIB updates, a daily 4-page broadsheet E-Paper, a daily AI Tools blog, Central & State Government Schemes (Sarkari Yojana), and Government Exam notifications in English, Hindi, and Gujarati.',
      },
      {
        question: 'Where can I read today’s NEWS FILE daily E-Paper and download it as PDF?',
        answer:
          'Open the E-Paper section on NEWS FILE, pick any date from the calendar or archive strip, switch between all 4 broadsheet pages (Front Page, Nation & World, Schemes & Exams, AI & Tech), zoom or open Full-Screen mode, and click Print / Save PDF.',
      },
      {
        question: 'Which Government Schemes (Sarkari Yojana) are listed with official links?',
        answer:
          'NEWS FILE lists verified Central and State welfare schemes such as PM-KISAN, Ayushman Bharat (PM-JAY), PM Awas Yojana, PM Mudra Yojana, PM Vishwakarma, PM Ujjwala Yojana, Sukanya Samriddhi Yojana, and PM Surya Ghar with eligibility, benefits, application steps, and direct official portal links.',
      },
      {
        question: 'Which Government Exams and Sarkari Naukri alerts are updated here?',
        answer:
          'You can filter upcoming exams and recruitment alerts by state across India—covering UPSC, SSC, Railways (RRB), Banking (IBPS/SBI), GPSC, UPPSC, BPSC, MPSC, RPSC, MPPSC, and other state boards—with qualification, age limit, exam timeline, and direct apply links.',
      },
      {
        question: 'How does the Daily AI Tools Blog help readers?',
        answer:
          'Every day NEWS FILE publishes a practical guide to one useful AI tool saved date-wise in English, Hindi, and Gujarati—including pricing, key features, ideal use cases, pro workflow tips, and direct official website links.',
      },
    ],
  },
  hi: {
    kicker: 'त्वरित उत्तर',
    heading: 'NEWS FILE से जुड़े सामान्य प्रश्न (FAQ)',
    items: [
      {
        question: 'NEWS FILE (Newsfile Digital World) क्या है?',
        answer:
          'NEWS FILE एक बहुभाषी भारतीय डिजिटल न्यूज़ पोर्टल है जहाँ लाइव देश-विदेश के समाचार, आधिकारिक PIB अपडेट, दैनिक 4-पेज ई-पेपर, डेली AI टूल ब्लॉग, केंद्र व राज्य सरकारी योजनाएं और सरकारी परीक्षा अलर्ट हिंदी, अंग्रेज़ी और गुजराती में मिलते हैं।',
      },
      {
        question: 'आज का दैनिक ई-पेपर कैसे पढ़ें और PDF में सेव करें?',
        answer:
          'NEWS FILE के ई-पेपर सेक्शन में जाएं, कैलेंडर या आर्काइव से किसी भी तारीख का संस्करण चुनें, चारों पेज (फ्रंट पेज, देश-विदेश, योजना व परीक्षा, AI व तकनीक) ज़ूम या फुल-स्क्रीन में पढ़ें और प्रिंट / PDF सेव बटन दबाएं।',
      },
      {
        question: 'NEWS FILE पर कौन-सी सरकारी योजनाएं उपलब्ध हैं?',
        answer:
          'यहाँ पीएम-किसान, आयुष्मान भारत (PM-JAY), पीएम आवास योजना, पीएम मुद्रा योजना, पीएम विश्वकर्मा, पीएम उज्ज्वला, सुकन्या समृद्धि और पीएम सूर्य घर सहित केंद्र व राज्य योजनाओं की पात्रता, लाभ, आवेदन प्रक्रिया और आधिकारिक पोर्टल लिंक दिए जाते हैं।',
      },
      {
        question: 'कौन-सी सरकारी परीक्षाओं और भर्तियों के अपडेट मिलते हैं?',
        answer:
          'यहाँ UPSC, SSC, रेलवे (RRB), बैंकिंग (IBPS/SBI), GPSC, UPPSC, BPSC, MPSC, RPSC, MPPSC और देश के सभी राज्यों की आगामी भर्तियों के पद, योग्यता, आयु सीमा, तिथियां और सीधे आवेदन लिंक मिलते हैं।',
      },
      {
        question: 'दैनिक AI टूल ब्लॉग में क्या जानकारी मिलती है?',
        answer:
          'हर तारीख पर एक उपयोगी AI टूल की पूरी गाइड हिंदी, अंग्रेज़ी और गुजराती में सहेजी जाती है—जिसमें फीचर्स, कीमत (फ्री/पेड), उपयोग के तरीके, प्रो टिप्स और आधिकारिक वेबसाइट लिंक शामिल होते हैं।',
      },
    ],
  },
  gu: {
    kicker: 'ઝડપી જવાબો',
    heading: 'NEWS FILE વિશે વારંવાર પૂછાતા પ્રશ્નો (FAQ)',
    items: [
      {
        question: 'NEWS FILE (Newsfile Digital World) શું છે?',
        answer:
          'NEWS FILE એક બહુભાષી ભારતીય ડિજિટલ ન્યૂઝ પોર્ટલ છે જ્યાં લાઇવ દેશ-વિદેશના સમાચાર, PIB અપડેટ્સ, દૈનિક 4-પેજ ઈ-પેપર, ડેલી AI ટૂલ બ્લોગ, કેન્દ્ર અને રાજ્ય સરકારી યોજનાઓ અને સરકારી પરીક્ષાઓની માહિતી ગુજરાતી, હિન્દી અને અંગ્રેજીમાં ઉપલબ્ધ છે.',
      },
      {
        question: 'આજનું દૈનિક ઈ-પેપર કેવી રીતે વાંચવું અને PDF સેવ કરવી?',
        answer:
          'NEWS FILE ના ઈ-પેપર વિભાગમાં જઈ તારીખ પસંદ કરો, ચારેય પાનાં (ફ્રન્ટ પેજ, દેશ-વિદેશ, યોજના અને પરીક્ષા, AI અને ટેક) ઝૂમ અથવા ફુલ-સ્ક્રીનમાં વાંચો અને પ્રિન્ટ / PDF સેવ વિકલ્પનો ઉપયોગ કરો.',
      },
      {
        question: 'કઈ સરકારી યોજનાઓની માહિતી અહીં ઉપલબ્ધ છે?',
        answer:
          'અહીં પીએમ-કિસાન, આયુષ્માન ભારત (PM-JAY), પીએમ આવાસ યોજના, પીએમ મુદ્રા યોજના, પીએમ વિશ્વકર્મા, પીએમ ઉજ્જવલા, સુકન્યા સમૃદ્ધિ અને પીએમ સૂર્ય ઘર જેવી યોજનાઓની પાત્રતા, લાભ અને સીધી અધિકૃત લિંક આપવામાં આવે છે.',
      },
      {
        question: 'કઈ સરકારી પરીક્ષાઓ અને ભરતીઓ અપડેટ થાય છે?',
        answer:
          'તમે GPSC, UPSC, SSC, રેલવે (RRB), બેંકિંગ અને ભારતના તમામ રાજ્યોની આગામી સરકારી ભરતીઓ, લાયકાત, વયમર્યાદા, તારીખો અને સીધી અરજી લિંક અહીં જોઈ શકો છો.',
      },
      {
        question: 'દૈનિક AI ટૂલ બ્લોગમાંથી શું શીખી શકાય?',
        answer:
          'દરરોજ તારીખ મુજબ એક ઉપયોગી AI ટૂલની માર્ગદર્શિકા ગુજરાતી, હિન્દી અને અંગ્રેજીમાં સાચવવામાં આવે છે—જેમાં કિંમત, મુખ્ય સુવિધાઓ, પ્રો ટિપ્સ અને અધિકૃત વેબસાઇટ લિંક મળે છે.',
      },
    ],
  },
};

export function SeoFaqSection({ language }: { language: Language }) {
  const data = FAQ_CONTENT[language];
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12"
    >
      <div className="rounded-[12px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#17171A] p-5 sm:p-8">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E10600]">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>{data.kicker}</span>
        </div>
        <h2
          id="faq-heading"
          className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-[#111111] dark:text-[#F5F5F5]"
        >
          {data.heading}
        </h2>

        <div className="mt-5 divide-y divide-neutral-200 dark:divide-neutral-800 border-t border-neutral-200 dark:border-neutral-800">
          {data.items.map((item, idx) => (
            <details key={idx} className="group py-3.5" open={idx === 0}>
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-sm sm:text-base text-[#111111] dark:text-[#F5F5F5] hover:text-[#E10600] transition-colors">
                <span>{item.question}</span>
                <ChevronDown className="w-4 h-4 shrink-0 text-neutral-500 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-neutral-600 dark:text-neutral-300 pr-6">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

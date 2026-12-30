export type UiLang = 'en' | 'ta';

export const LANG_STORAGE_KEY = 'ula-lang';
export const LANG_CHANGE_EVENT = 'ula:lang-change';

export const I18N = {
  en: {
    'nav.districts': 'Districts',
    'nav.itinerary': 'Itinerary',
    'nav.qr': 'QR',
    'nav.saved': 'Saved',
    'hero.eyebrow': 'All 38 Tamil Nadu Districts · 245 Official Stops',
    'hero.title': 'Plan a Tamil Nadu trip from official sources.',
    'hero.lead':
      'One clean offline-friendly wrapper with 245 verified heritage stop guides across all 38 official district portals—plus day-wise route planners for 14 districts with verified map coordinates. No accounts, no database, zero API keys.',
    'hero.search_placeholder': 'Search 38 districts (EN, தமிழ், HQ)…',
    'hero.cta_planner': 'Open Itinerary Planner',
    'hero.cta_districts': 'Browse All 38 Districts',
    'regions.title': 'Browse All 38 Districts by Region',
    'regions.sub':
      'Every district links straight to its verified official *.nic.in portal, stop guides, stay search, and transport booking.',
    'region.north': 'North Tamil Nadu',
    'region.central': 'Central Tamil Nadu',
    'region.west': 'West Tamil Nadu',
    'region.south': 'South Tamil Nadu',
    'portals.title': 'Official Booking, Stays & Helplines',
    'portals.sub': 'Direct government and PSU links only—no affiliate tracking, no invented prices.',
    'footer.lead': 'Ula · Short Tamil Nadu heritage guide. No accounts, no database, no tracking.',
    'footer.note_prefix': 'Hours and fees can change for temple festivals or maintenance—fields marked',
    'footer.note_suffix': 'should be confirmed on-site before visiting.',
    'footer.translate_hint': "For other languages, use your browser's built-in Translate.",
    'slider.pause': 'Pause',
    'slider.play': 'Play',
    'slider.planner_ready': 'Planner Ready',
    'slider.plan_trip': 'Plan Trip',
    'slider.open_guide_prefix': 'Open',
    'slider.open_guide_suffix': 'Guide',
    'audio.no_ta_voice':
      'No Tamil voice is installed on this device. On Android: Settings -> System -> Languages -> Text-to-speech -> Google Speech Services -> Install voice data -> Tamil. You can still read the full Tamil transcript below offline or switch to English.',
  },
  ta: {
    'nav.districts': 'மாவட்டங்கள்',
    'nav.itinerary': 'திட்டம்',
    'nav.qr': 'QR',
    'nav.saved': 'சேமிப்பு',
    'hero.eyebrow': '38 தமிழ்நாடு மாவட்டங்கள் · 245 அதிகாரப்பூர்வ தலங்கள்',
    'hero.title': 'அதிகாரப்பூர்வ தகவல்களுடன் தமிழ்நாடு பயணத்தைத் திட்டமிடுங்கள்.',
    'hero.lead':
      '38 அதிகாரப்பூர்வ மாவட்ட இணையதளங்களிலிருந்து 245 சரிபார்க்கப்பட்ட பாரம்பரியத் தல வழிகாட்டிகள்—மற்றும் 14 மாவட்டங்களுக்கான நாள்-வழிப் பயணத் திட்டம். கணக்கு இல்லை, தரவுத்தளம் இல்லை, API விசைகள் இல்லை.',
    'hero.search_placeholder': '38 மாவட்டங்கள் (தமிழ், HQ)…',
    'hero.cta_planner': 'பயணத் திட்டமிடலைத் திற',
    'hero.cta_districts': '38 மாவட்டங்களைப் பார்வையிடு',
    'regions.title': 'மண்டலம் வாரியாக 38 மாவட்டங்கள்',
    'regions.sub':
      'ஒவ்வொரு மாவட்டமும் அதன் அதிகாரப்பூர்வ *.nic.in இணையதளம், தல வழிகாட்டிகள் மற்றும் போக்குவரத்து முன்பதிவுடன் இணைகிறது.',
    'region.north': 'வட தமிழ்நாடு',
    'region.central': 'மத்திய தமிழ்நாடு',
    'region.west': 'மேற்கு தமிழ்நாடு',
    'region.south': 'தென் தமிழ்நாடு',
    'portals.title': 'அதிகாரப்பூர்வ முன்பதிவு, தங்குமிடம் & உதவி எண்கள்',
    'portals.sub': 'அரசு மற்றும் பொதுத்துறை இணைப்புகள் மட்டுமே—கூடுதல் கண்காணிப்பு இல்லை.',
    'footer.lead': 'உலா · தமிழ்நாடு பாரம்பரிய வழிகாட்டி. கணக்கு இல்லை, தரவுத்தளம் இல்லை.',
    'footer.note_prefix': 'கோயில் திருவிழா அல்லது பராமரிப்பு காரணமாக நேரங்களும் கட்டணங்களும் மாறலாம்—',
    'footer.note_suffix': 'எனக் குறிக்கப்பட்டவற்றை நேரில் உறுதிப்படுத்தவும்.',
    'footer.translate_hint': 'பிற மொழிகளுக்கு, உங்கள் உலாவியின் உள்ளமைந்த மொழிபெயர்ப்பைப் பயன்படுத்தவும்.',
    'slider.pause': 'நிறுத்து',
    'slider.play': 'இயக்கு',
    'slider.planner_ready': 'திட்டம் தயார்',
    'slider.plan_trip': 'திட்டமிடு',
    'slider.open_guide_prefix': '',
    'slider.open_guide_suffix': 'வழிகாட்டி',
    'audio.no_ta_voice':
      'இந்தச் சாதனத்தில் தமிழ் குரல் நிறுவப்படவில்லை. Android இல்: Settings -> System -> Languages -> Text-to-speech -> Google Speech Services -> Install voice data -> Tamil. கீழேயுள்ள முழுத் தமிழ் உரையை ஆஃப்லைனிலும் படிக்கலாம்.',
  },
} as const;

export type I18nKey = keyof (typeof I18N)['en'];

export function getUiLang(): UiLang {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-lang');
    if (attr === 'ta' || attr === 'en') return attr;
  }
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'ta' || saved === 'en') return saved;
    } catch {
      // Ignore storage errors
    }
  }
  return 'en';
}

export function t(key: I18nKey, lang: UiLang = getUiLang()): string {
  return I18N[lang][key] ?? I18N.en[key];
}

export function setUiLang(lang: UiLang): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.lang = lang;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent(LANG_CHANGE_EVENT, { detail: lang }));
  }
}

export function subscribeUiLang(callback: (lang: UiLang) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const detail = (event as CustomEvent<UiLang>).detail;
    if (detail === 'en' || detail === 'ta') callback(detail);
    else callback(getUiLang());
  };
  window.addEventListener(LANG_CHANGE_EVENT, handler);
  return () => window.removeEventListener(LANG_CHANGE_EVENT, handler);
}

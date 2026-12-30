export type UiLang = 'en' | 'ta';

export const LANG_STORAGE_KEY = 'ula-lang';
export const LANG_CHANGE_EVENT = 'ula:lang-change';

export const I18N = {
  en: {
    // Nav & shared
    'nav.districts': 'Districts',
    'nav.itinerary': 'Itinerary',
    'nav.qr': 'QR',
    'nav.saved': 'Saved',
    'common.home': 'Home',
    'common.skip_main': 'Skip to main content',
    'common.verify_locally': 'Verify locally',
    'common.hours_listed': 'Hours listed',
    'common.official': 'Official',
    'common.maps': 'Maps',
    'common.copy_location': 'Copy location',
    'common.copied': 'Copied',
    'common.remove': 'Remove',
    'common.source': 'Source',
    'common.all': 'All',
    'common.full_planner': 'Full Planner',
    'common.full_planner_ready': 'Full Planner Ready',
    'common.stop_guides': 'Stop Guides',
    'common.portal_wrapper': 'Portal Wrapper',
    'common.back_home': 'Back to Ula home',
    'common.min': 'min',
    'common.minutes': 'minutes',
    'common.tamil_nadu': 'Tamil Nadu',
    'common.tn_short': 'TN',
    'common.hq': 'HQ',

    // Region short names
    'region_short.north': 'North',
    'region_short.central': 'Central',
    'region_short.west': 'West',
    'region_short.south': 'South',

    // Category labels
    'cat.temple': 'Temple',
    'cat.palace': 'Palace',
    'cat.museum': 'Museum',
    'cat.tank': 'Tank',
    'cat.hill': 'Hill / Cave',
    'cat.mosque': 'Mosque / Dargah',
    'cat.church': 'Church',
    'cat.monument': 'Monument',
    'cat.park': 'Park',
    'cat.library': 'Library',
    'cat.heritage': 'Heritage',
    'cat.nature': 'Nature',

    // Homepage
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

    // Hero slider
    'slider.pause': 'Pause',
    'slider.play': 'Play',
    'slider.planner_ready': 'Planner Ready',
    'slider.plan_trip': 'Plan Trip',
    'slider.open_guide_prefix': 'Open',
    'slider.open_guide_suffix': 'Guide',
    'slider.photo': 'Photo',

    // Audio guide
    'audio.title': 'Listen Guide',
    'audio.status_prefix': 'Status:',
    'audio.status_ready': 'Ready',
    'audio.status_speaking': 'Speaking',
    'audio.status_paused': 'Paused',
    'audio.status_readonly': 'Read-only',
    'audio.device_note': 'Device voice (offline, no API key)',
    'audio.listen': 'Listen',
    'audio.pause': 'Pause',
    'audio.resume': 'Resume',
    'audio.stop': 'Stop',
    'audio.transcript': 'Transcript',
    'audio.lang_en': 'English',
    'audio.lang_ta': 'Tamil',
    'audio.source_prefix': 'Source:',
    'audio.verify_prefix': 'Verify locally:',
    'audio.speed_label': 'Playback speed',
    'audio.unsupported':
      'Your browser does not support built-in text-to-speech narration. Read the full transcript below offline.',
    'audio.no_ta_voice':
      'No Tamil voice is installed on this device. On Android: Settings -> System -> Languages -> Text-to-speech -> Google Speech Services -> Install voice data -> Tamil. You can still read the full Tamil transcript below offline or switch to English.',

    // Districts directory
    'districts.eyebrow': 'Official District Directory',
    'districts.title': 'All 38 Tamil Nadu Districts',
    'districts.lead':
      'Every district includes verified official *.nic.in portal links, stay searches, and transport booking. All 38 districts now have verified official stop guides, and 14 districts include full day-wise itinerary planners.',

    // District detail
    'district.official_sources': 'Official Government Sources',
    'district.verified_prefix': 'Verified:',
    'district.tourism_page': 'Official District Tourism Page',
    'district.district_portal': 'Official District Portal',
    'district.tn_tourism': 'Tamil Nadu Tourism (Official Dept.)',
    'district.hrce': 'TN HR&CE Temple Services',
    'district.asi': 'Archaeological Survey of India (ASI)',
    'district.trek_tn': 'Trek Tamil Nadu (TN Forest Dept.)',
    'district.trek_sub': 'Official trekking permit portal for hill & forest trails',
    'district.stays_title': 'Places to Stay & Booking Links',
    'district.stays_note': 'External links only—no invented hotel names, ratings, or prices.',
    'district.ttdc': 'TTDC Official Hotels & Tours',
    'district.ttdc_sub': 'Hotel Tamil Nadu stays & tour packages',
    'district.irctc': 'IRCTC Trains & Retiring Rooms',
    'district.tnstc': 'TNSTC / SETC Bus Booking',
    'district.hotels_maps_sub': 'External third-party search',
    'district.discover_title': 'Discover Places (External Third-Party Links)',
    'district.discover_note':
      'These links leave Ula and open third-party discovery pages—always confirm timings locally.',
    'district.stops_title': 'Curated Heritage Stops',
    'district.stops_note':
      'Concise wrapper cards—click any place for bilingual history, voice reader, offline save, and official links.',
    'district.food_title': 'Local Food Traditions',
    'district.look_around': 'Look around:',
    'district.arrival_title': 'Arrival & Local Transit',
    'district.checklist_title': 'Know Before You Go',
    'district.festivals_title': 'Major Festival & Peak-Day Notes',
    'district.festivals_note': 'Static annual cycles (not live dates)—confirm exact festival dates locally.',
    'district.plan_cta': 'Plan Itinerary',
    'district.qr_cta': 'Printable QR Sheet',

    // Place detail page
    'place.save_offline': 'Save for offline',
    'place.saved_offline': 'Saved offline ✓',
    'place.updating': 'Updating…',
    'place.saved_msg': 'Saved for offline reading.',
    'place.saved_nocache': 'Bookmarked locally (browser cache unavailable).',
    'place.removed_msg': 'Removed from offline saved list.',
    'place.open_maps': 'Open in Google Maps',
    'place.printable_qr': 'Printable QR card',
    'place.typical_visit': 'Typical Visit',
    'place.hours': 'Hours',
    'place.entry_fee': 'Entry Fee',
    'place.coordinates': 'Coordinates',
    'place.map_pin_verify': 'Map pin: verify locally',
    'place.best_time': 'Best Time to Visit',
    'place.crowd_label': 'Crowd · Typical (not live)',
    'place.about_history': 'About & History',
    'place.visitor_note': 'Visitor note:',
    'place.qr_title': 'Stop QR Code',
    'place.qr_desc':
      'Scan on another phone to open this guide page directly (works offline once opened or saved).',
    'place.open_single_qr': 'Open printable QR card',
    'place.all_qr_sheets': 'All QR sheets',
    'place.portals_title': 'Official Portals & Directions',
    'place.portals_sub':
      'External links open official government portals or Google Maps directly (no tracking).',
    'place.source_title': 'Source & Verification',
    'place.reference': 'Reference:',
    'place.official_portal': 'Official portal:',
    'place.checked_date': 'Checked date:',
    'place.print_card': 'Print this place card',
    'place.prev': '← Previous',
    'place.next': 'Next →',

    // Itinerary planner
    'itinerary.eyebrow': 'Smart Feasibility Planner & Map',
    'itinerary.title': 'Build Your Itinerary',
    'itinerary.lead':
      'Pick a city, days, interests, and pace. Routes are clustered in code—keeping core city stops together and separating outskirts day trips. Your plan lives strictly in the URL (zero accounts, zero server storage).',
    'planner.city': 'City',
    'planner.start_near': 'Starting near (no GPS)',
    'planner.days': 'Days',
    'planner.budget_pace': 'Budget pace',
    'planner.day_1': '1 day',
    'planner.day_2': '2 days',
    'planner.day_3': '3 days',
    'planner.budget_budget': 'Budget (free stops first)',
    'planner.budget_moderate': 'Moderate',
    'planner.budget_flexible': 'Flexible',
    'planner.interests': 'Interests (leave empty for all)',
    'planner.include_day_trips': 'Include outskirts day trip (clustered by direction)',
    'planner.reset_order': 'Reset order',
    'planner.check_weather': 'Check weather',
    'planner.checking_weather': 'Checking…',
    'planner.save_plan': 'Save plan offline',
    'planner.saving_plan': 'Saving…',
    'planner.share_link': 'Share link',
    'planner.print': 'Print',
    'planner.other_district': 'Other TN district?',
    'planner.jump_placeholder': 'Jump to any of the 38 districts…',
    'planner.weather_offline': 'Offline — weather check requires an internet connection.',
    'planner.weather_error': 'Could not reach Open-Meteo right now. Try again online.',
    'planner.weather_src': '(via Open-Meteo, online only, zero user data stored)',
    'planner.show_map': 'Show Day Map',
    'planner.hide_map': 'Hide Day Map',
    'planner.day': 'Day',
    'planner.swap_days': 'Swap days',
    'planner.core_city': 'Core City',
    'planner.day_trip': 'Day Trip',
    'planner.total_estimate': 'Total day estimate:',
    'planner.copy_itinerary': 'Copy itinerary locations',
    'planner.open_route': 'Open route in Google Maps',
    'planner.crowd_note': 'Crowd note — Typical (not live):',
    'planner.feasibility_disclaimer':
      'Travel times and road distances are deterministic estimates from straight-line coordinates (×1.35 road factor + buffer), not live traffic.',
    'planner.slot_morning': 'Morning',
    'planner.slot_midday_indoor': 'Midday (Indoor)',
    'planner.slot_evening': 'Evening',
    'planner.hours_verify': 'Hours: verify locally',
    'planner.fee_verify': 'Fee: verify locally',
    'planner.hours_prefix': 'Hours:',
    'planner.fee_prefix': 'Fee:',
    'planner.crowd_typical': 'crowd · typical',
    'planner.best_time_label': 'Best time:',
    'planner.move_up': '↑ Up',
    'planner.move_down': '↓ Down',
    'planner.map_loading': 'Loading interactive map…',
    'planner.arrival_title': 'Arrival & Local Transit',
    'planner.checklist_title': 'Know Before You Go',
    'planner.festivals_title': 'Festival & Peak-Day Notes (Static Cycles)',
    'planner.portals_summary': 'Official Portals & Booking Links',
    'planner.portals_note':
      'Verified government and official portals. External sites open in a new tab with zero tracking. Note: ASI online tickets apply only to ticketed ASI monuments.',
    'planner.stops_planned': 'stops planned',
    'planner.share_copied': 'Share link copied to clipboard.',
    'planner.share_done': 'Shared!',

    // QR routes
    'qr.dir_eyebrow': 'Printable QR Directory',
    'qr.dir_title': 'District QR Code Sheets',
    'qr.dir_lead':
      'Pick a district to open its printable A4 QR sheet, or print individual stop cards from any guide page.',
    'qr.open_sheet': 'Open printable QR sheet',
    'qr.sheet_eyebrow': 'Printable A4 QR Sheet',
    'qr.sheet_lead':
      'Crisp SVG QR codes linking directly to each guide page. Filter to saved stops or print the full sheet cleanly on A4 paper.',
    'qr.directory': 'QR Directory',
    'qr.single_card': 'Single card',
    'qr.print_sheet': 'Print QR Sheet',
    'qr.saved_only': 'Saved only',
    'qr.saved_empty':
      'No places in this district are saved for offline yet. Open any place page and tap Save for offline, then return here to print your custom QR sheet.',
    'qr.scan_hint': 'Scan to open the bilingual guide, voice reader, and offline save button.',
    'qr.official_source': 'Official source:',
    'qr.checked': 'Checked',
    'qr.print_card': 'Print QR card',
    'qr.back_stop': 'Back to stop guide',
    'qr.district_sheet': 'QR sheet',

    // Saved page
    'saved.eyebrow': 'Offline Storage & App',
    'saved.title': 'Saved Plans & Places',
    'saved.lead':
      'Itineraries and places you save stay on this device using browser storage and the Cache API. Opened stop pages are also cached automatically. No accounts, no database, and map tiles are never scraped or bulk-cached.',
    'saved.connection': 'Connection:',
    'saved.online': 'Online',
    'saved.offline': 'Offline mode',
    'saved.device_only': 'Stored only on this device',
    'saved.clear_all': 'Clear all saved',
    'saved.itineraries_title': 'Saved Itineraries',
    'saved.open_planner': 'Open planner',
    'saved.empty_plans_title': 'No saved itineraries yet',
    'saved.empty_plans_desc':
      'Build a day plan in any Planner-Ready district and tap Save plan offline. Your route and every stop page in that plan will stay available offline.',
    'saved.plan_trip': 'Plan a trip',
    'saved.places_title': 'Saved Places',
    'saved.browse_districts': 'Browse districts',
    'saved.empty_places_title': 'No saved places yet',
    'saved.empty_places_desc':
      'Open any place page and tap Save for offline. Opened stop pages are also cached automatically as you browse.',
    'saved.browse_places': 'Browse places',
    'saved.pinned_meta': 'Pinned offline guide (text only)',
    'saved.plans_word': 'plans',
    'saved.plan_word': 'plan',
    'saved.places_word': 'places',
    'saved.place_word': 'place',
    'saved.saved_suffix': 'saved for offline',
    'saved.stops_cached': 'cached for offline reading',

    // Install app button
    'install.installed_title': 'App Installed',
    'install.installed_desc':
      'Ula is running as an installed app on this device. Opened stops and saved plans stay available offline.',
    'install.cta_title': 'Install Ula on your device',
    'install.cta_desc':
      'Add Ula to your home screen for fast access and offline reading at heritage sites.',
    'install.phone_title': 'Install Ula on your phone',
    'install.ios_hint':
      'In Safari, tap Share and choose "Add to Home Screen" to keep Ula handy offline.',
    'install.android_hint':
      'In Chrome on Android, open the browser menu (three dots) and tap "Install app" or "Add to Home screen".',
    'install.btn': 'Install app',

    // 404
    'notfound.title': 'Page not found',
    'notfound.desc':
      'That heritage stop is not on the route yet. Head back to browse all 38 Tamil Nadu districts.',
  },
  ta: {
    // Nav & shared
    'nav.districts': 'மாவட்டங்கள்',
    'nav.itinerary': 'திட்டம்',
    'nav.qr': 'QR',
    'nav.saved': 'சேமிப்பு',
    'common.home': 'முகப்பு',
    'common.skip_main': 'முக்கிய உள்ளடக்கத்திற்குச் செல்',
    'common.verify_locally': 'நேரில் உறுதிப்படுத்துக',
    'common.hours_listed': 'நேரம் உள்ளது',
    'common.official': 'அதிகாரப்பூர்வம்',
    'common.maps': 'வரைபடம்',
    'common.copy_location': 'இடத்தை நகலெடு',
    'common.copied': 'நகலெடுக்கப்பட்டது',
    'common.remove': 'நீக்கு',
    'common.source': 'ஆதாரம்',
    'common.all': 'அனைத்தும்',
    'common.full_planner': 'முழுத் திட்டம்',
    'common.full_planner_ready': 'முழுத் திட்டம் தயார்',
    'common.stop_guides': 'தல வழிகாட்டிகள்',
    'common.portal_wrapper': 'இணையதள வழிகாட்டி',
    'common.back_home': 'உலா முகப்பிற்குத் திரும்பு',
    'common.min': 'நிமி',
    'common.minutes': 'நிமிடங்கள்',
    'common.tamil_nadu': 'தமிழ்நாடு',
    'common.tn_short': 'தமிழ்நாடு',
    'common.hq': 'தலைமையகம்',

    // Region short names
    'region_short.north': 'வட',
    'region_short.central': 'மத்திய',
    'region_short.west': 'மேற்கு',
    'region_short.south': 'தென்',

    // Category labels
    'cat.temple': 'கோயில்',
    'cat.palace': 'அரண்மனை',
    'cat.museum': 'அருங்காட்சியகம்',
    'cat.tank': 'குளம்',
    'cat.hill': 'மலை / குகை',
    'cat.mosque': 'பள்ளிவாசல் / தர்கா',
    'cat.church': 'தேவாலயம்',
    'cat.monument': 'நினைவுச்சின்னம்',
    'cat.park': 'பூங்கா',
    'cat.library': 'நூலகம்',
    'cat.heritage': 'பாரம்பரியம்',
    'cat.nature': 'இயற்கை',

    // Homepage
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

    // Hero slider
    'slider.pause': 'நிறுத்து',
    'slider.play': 'இயக்கு',
    'slider.planner_ready': 'திட்டம் தயார்',
    'slider.plan_trip': 'திட்டமிடு',
    'slider.open_guide_prefix': '',
    'slider.open_guide_suffix': 'வழிகாட்டி',
    'slider.photo': 'புகைப்படம்',

    // Audio guide
    'audio.title': 'கேட்டு அறிக',
    'audio.status_prefix': 'நிலை:',
    'audio.status_ready': 'தயார்',
    'audio.status_speaking': 'வாசிக்கிறது',
    'audio.status_paused': 'இடைநிறுத்தம்',
    'audio.status_readonly': 'வாசிப்பு மட்டும்',
    'audio.device_note': 'சாதனக் குரல் (ஆஃப்லைன், API விசை இல்லை)',
    'audio.listen': 'கேள்',
    'audio.pause': 'நிறுத்து',
    'audio.resume': 'தொடர்',
    'audio.stop': 'முடி',
    'audio.transcript': 'எழுத்து வடிவம்',
    'audio.lang_en': 'ஆங்கிலம்',
    'audio.lang_ta': 'தமிழ்',
    'audio.source_prefix': 'ஆதாரம்:',
    'audio.verify_prefix': 'நேரில் உறுதிப்படுத்துக:',
    'audio.speed_label': 'வேகம்',
    'audio.unsupported':
      'உங்கள் உலாவியில் உள்ளமைந்த குரல் வாசிப்பு வசதி இல்லை. கீழேயுள்ள முழு உரையை ஆஃப்லைனில் படிக்கவும்.',
    'audio.no_ta_voice':
      'இந்தச் சாதனத்தில் தமிழ் குரல் நிறுவப்படவில்லை. Android இல்: Settings -> System -> Languages -> Text-to-speech -> Google Speech Services -> Install voice data -> Tamil. கீழேயுள்ள முழுத் தமிழ் உரையை ஆஃப்லைனிலும் படிக்கலாம்.',

    // Districts directory
    'districts.eyebrow': 'அதிகாரப்பூர்வ மாவட்ட அடைவு',
    'districts.title': 'அனைத்து 38 தமிழ்நாடு மாவட்டங்கள்',
    'districts.lead':
      'ஒவ்வொரு மாவட்டமும் அதன் அதிகாரப்பூர்வ *.nic.in இணையதளம், தங்குமிடத் தேடல் மற்றும் போக்குவரத்து முன்பதிவுடன் இணைகிறது. 38 மாவட்டங்களுக்கும் தல வழிகாட்டிகளும், 14 மாவட்டங்களுக்கு முழுப் பயணத் திட்டமும் உள்ளன.',

    // District detail
    'district.official_sources': 'அதிகாரப்பூர்வ அரசு ஆதாரங்கள்',
    'district.verified_prefix': 'சரிபார்க்கப்பட்டது:',
    'district.tourism_page': 'அதிகாரப்பூர்வ சுற்றுலாப் பக்கம்',
    'district.district_portal': 'அதிகாரப்பூர்வ மாவட்ட இணையதளம்',
    'district.tn_tourism': 'தமிழ்நாடு சுற்றுலாத் துறை (அதிகாரப்பூர்வம்)',
    'district.hrce': 'தமிழ்நாடு இந்து சமய அறநிலையத் துறை (HR&CE)',
    'district.asi': 'இந்தியத் தொல்லியல் ஆய்வுத் துறை (ASI)',
    'district.trek_tn': 'ட்ரெக் தமிழ்நாடு (வனத்துறை)',
    'district.trek_sub': 'மலை மற்றும் வனப் பாதைகளுக்கான அதிகாரப்பூர்வ அனுமதி இணையதளம்',
    'district.stays_title': 'தங்குமிடம் & முன்பதிவு இணைப்புகள்',
    'district.stays_note': 'வெளிப்புற இணைப்புகள் மட்டுமே—விலைகளோ மதிப்பீடுகளோ இங்கே புனையப்படவில்லை.',
    'district.ttdc': 'TTDC அதிகாரப்பூர்வ விடுதிகள் & சுற்றுலா',
    'district.ttdc_sub': 'ஹோட்டல் தமிழ்நாடு தங்குமிடங்கள் மற்றும் சுற்றுலாப் பேக்கேஜ்கள்',
    'district.irctc': 'IRCTC ரயில் & ஓய்வறை முன்பதிவு',
    'district.tnstc': 'TNSTC / SETC பேருந்து முன்பதிவு',
    'district.hotels_maps_sub': 'வெளிப்புற மூன்றாம் தரப்புத் தேடல்',
    'district.discover_title': 'இடங்களைக் கண்டறிக (வெளிப்புற இணைப்புகள்)',
    'district.discover_note':
      'இந்த இணைப்புகள் உலாவிலிருந்து வெளியேறி மூன்றாம் தரப்புத் தளங்களைத் திறக்கும்—நேரங்களை நேரில் உறுதிப்படுத்தவும்.',
    'district.stops_title': 'தேர்ந்தெடுக்கப்பட்ட பாரம்பரியத் தலங்கள்',
    'district.stops_note':
      'இருமொழி வரலாறு, குரல் வாசிப்பு, ஆஃப்லைன் சேமிப்பு மற்றும் அதிகாரப்பூர்வ இணைப்புகளுக்கு எந்தத் தலத்தையும் திறக்கவும்.',
    'district.food_title': 'உள்ளூர் உணவுப் பாரம்பரியம்',
    'district.look_around': 'பார்க்க வேண்டிய இடம்:',
    'district.arrival_title': 'வருகை & உள்ளூர் போக்குவரத்து',
    'district.checklist_title': 'செல்வதற்கு முன் அறிய வேண்டியவை',
    'district.festivals_title': 'முக்கியத் திருவிழா & கூட்ட நாள் குறிப்புகள்',
    'district.festivals_note': 'வருடாந்திர சுழற்சித் தகவல்கள் மட்டுமே—சரியான தேதிகளை நேரில் உறுதிப்படுத்தவும்.',
    'district.plan_cta': 'பயணத் திட்டமிடு',
    'district.qr_cta': 'அச்சிடத்தக்க QR தாள்',

    // Place detail page
    'place.save_offline': 'ஆஃப்லைனில் சேமி',
    'place.saved_offline': 'ஆஃப்லைனில் சேமிக்கப்பட்டது ✓',
    'place.updating': 'புதுப்பிக்கிறது…',
    'place.saved_msg': 'ஆஃப்லைன் வாசிப்புக்காகச் சேமிக்கப்பட்டது.',
    'place.saved_nocache': 'சாதனத்தில் குறிக்கப்பட்டது (கேச் கிடைக்கவில்லை).',
    'place.removed_msg': 'ஆஃப்லைன் பட்டியலிலிருந்து நீக்கப்பட்டது.',
    'place.open_maps': 'Google Maps இல் திற',
    'place.printable_qr': 'அச்சிடத்தக்க QR அட்டை',
    'place.typical_visit': 'பார்வை நேரம் (சுமார்)',
    'place.hours': 'திறந்திருக்கும் நேரம்',
    'place.entry_fee': 'நுழைவுக் கட்டணம்',
    'place.coordinates': 'ஆயத்தொலைவுகள்',
    'place.map_pin_verify': 'வரைபட முள்: நேரில் உறுதிப்படுத்துக',
    'place.best_time': 'பார்வையிடச் சிறந்த நேரம்',
    'place.crowd_label': 'கூட்டம் · வழக்கம் (நேரலை அல்ல)',
    'place.about_history': 'பற்றியும் வரலாறும்',
    'place.visitor_note': 'பார்வையாளர் குறிப்பு:',
    'place.qr_title': 'தலத்தின் QR குறியீடு',
    'place.qr_desc':
      'இந்த வழிகாட்டியை வேறொரு தொலைபேசியில் நேரடியாகத் திறக்க ஸ்கேன் செய்யவும்.',
    'place.open_single_qr': 'அச்சிடத்தக்க QR அட்டையைத் திற',
    'place.all_qr_sheets': 'அனைத்து QR தாள்கள்',
    'place.portals_title': 'அதிகாரப்பூர்வ இணையதளங்கள் & வழிகள்',
    'place.portals_sub':
      'வெளிப்புற இணைப்புகள் அரசு இணையதளங்கள் அல்லது Google Maps ஐ நேரடியாகத் திறக்கும்.',
    'place.source_title': 'ஆதாரம் & சரிபார்ப்பு',
    'place.reference': 'மேற்கோள்:',
    'place.official_portal': 'அதிகாரப்பூர்வ தளம்:',
    'place.checked_date': 'சரிபார்க்கப்பட்ட தேதி:',
    'place.print_card': 'இந்தத் தல அட்டையை அச்சிடு',
    'place.prev': '← முந்தையது',
    'place.next': 'அடுத்தது →',

    // Itinerary planner
    'itinerary.eyebrow': 'திறன்மிக்க பயணத் திட்டமிடல் & வரைபடம்',
    'itinerary.title': 'உங்கள் பயணத் திட்டத்தை உருவாக்குங்கள்',
    'itinerary.lead':
      'நகரம், நாட்கள், விருப்பங்கள் மற்றும் வேகத்தைத் தேர்வு செய்யுங்கள். நகரத் தலங்களும் புறநகர்ப் பயணங்களும் தனித்தனியாகக் குழுவாக்கப்படுகின்றன. உங்கள் திட்டம் URL இல் மட்டுமே இருக்கும்.',
    'planner.city': 'நகரம்',
    'planner.start_near': 'தொடங்கும் இடம் (GPS இல்லை)',
    'planner.days': 'நாட்கள்',
    'planner.budget_pace': 'பட்ஜெட் வேகம்',
    'planner.day_1': '1 நாள்',
    'planner.day_2': '2 நாட்கள்',
    'planner.day_3': '3 நாட்கள்',
    'planner.budget_budget': 'சிக்கனம் (இலவசத் தலங்கள் முதலில்)',
    'planner.budget_moderate': 'மிதமானது',
    'planner.budget_flexible': 'நெகிழ்வானது',
    'planner.interests': 'விருப்பங்கள் (அனைத்திற்கும் காலியாக விடவும்)',
    'planner.include_day_trips': 'புறநகர் ஒருநாள் பயணத்தைச் சேர் (திசை வாரியாக)',
    'planner.reset_order': 'வரிசையை மீட்டமை',
    'planner.check_weather': 'வானிலை பார்',
    'planner.checking_weather': 'பார்க்கிறது…',
    'planner.save_plan': 'திட்டத்தை ஆஃப்லைனில் சேமி',
    'planner.saving_plan': 'சேமிக்கிறது…',
    'planner.share_link': 'இணைப்பைப் பகிர்',
    'planner.print': 'அச்சிடு',
    'planner.other_district': 'வேறு மாவட்டம்?',
    'planner.jump_placeholder': '38 மாவட்டங்களில் ஒன்றைத் தேடு…',
    'planner.weather_offline': 'ஆஃப்லைன் — வானிலை பார்க்க இணைய இணைப்பு தேவை.',
    'planner.weather_error': 'இப்போது Open-Meteo ஐ அணுக முடியவில்லை. ஆன்லைனில் மீண்டும் முயலவும்.',
    'planner.weather_src': '(Open-Meteo மூலம், ஆன்லைன் மட்டும், தரவு சேமிப்பில்லை)',
    'planner.show_map': 'நாள் வரைபடத்தைக் காட்டு',
    'planner.hide_map': 'வரைபடத்தை மறை',
    'planner.day': 'நாள்',
    'planner.swap_days': 'நாட்களை மாற்று',
    'planner.core_city': 'நகர மையம்',
    'planner.day_trip': 'ஒருநாள் பயணம்',
    'planner.total_estimate': 'மொத்த நாள் மதிப்பீடு:',
    'planner.copy_itinerary': 'பயண இடங்களை நகலெடு',
    'planner.open_route': 'Google Maps இல் வழியைத் திற',
    'planner.crowd_note': 'கூட்டக் குறிப்பு · வழக்கம் (நேரலை அல்ல):',
    'planner.feasibility_disclaimer':
      'பயண நேரங்களும் சாலைத் தூரங்களும் ஆயத்தொலைவுகளின் அடிப்படையிலான மதிப்பீடுகள் மட்டுமே (நேரலைப் போக்குவரத்து அல்ல).',
    'planner.slot_morning': 'காலை',
    'planner.slot_midday_indoor': 'மதியம் (உள்ளரங்கம்)',
    'planner.slot_evening': 'மாலை',
    'planner.hours_verify': 'நேரம்: நேரில் உறுதிப்படுத்துக',
    'planner.fee_verify': 'கட்டணம்: நேரில் உறுதிப்படுத்துக',
    'planner.hours_prefix': 'நேரம்:',
    'planner.fee_prefix': 'கட்டணம்:',
    'planner.crowd_typical': 'கூட்டம் · வழக்கம்',
    'planner.best_time_label': 'சிறந்த நேரம்:',
    'planner.move_up': '↑ மேலே',
    'planner.move_down': '↓ கீழே',
    'planner.map_loading': 'வரைபடம் ஏற்றப்படுகிறது…',
    'planner.arrival_title': 'வருகை & உள்ளூர் போக்குவரத்து',
    'planner.checklist_title': 'செல்வதற்கு முன் அறிய வேண்டியவை',
    'planner.festivals_title': 'திருவிழா & கூட்ட நாள் குறிப்புகள்',
    'planner.portals_summary': 'அதிகாரப்பூர்வ இணையதளங்கள் & முன்பதிவு',
    'planner.portals_note':
      'சரிபார்க்கப்பட்ட அரசு இணையதளங்கள். வெளிப்புறத் தளங்கள் புதிய தாவலில் திறக்கும். குறிப்பு: ASI ஆன்லைன் டிக்கெட் கட்டணத் தலங்களுக்கு மட்டுமே பொருந்தும்.',
    'planner.stops_planned': 'தலங்கள் திட்டமிடப்பட்டுள்ளன',
    'planner.share_copied': 'பகிர்வு இணைப்பு நகலெடுக்கப்பட்டது.',
    'planner.share_done': 'பகிரப்பட்டது!',

    // QR routes
    'qr.dir_eyebrow': 'அச்சிடத்தக்க QR அடைவு',
    'qr.dir_title': 'மாவட்ட QR குறியீட்டுத் தாள்கள்',
    'qr.dir_lead':
      'ஒரு மாவட்டத்தைத் தேர்ந்தெடுத்து அதன் A4 QR தாளைத் திறக்கவும், அல்லது தனித் தல அட்டைகளை அச்சிடவும்.',
    'qr.open_sheet': 'அச்சிடத்தக்க QR தாளைத் திற',
    'qr.sheet_eyebrow': 'அச்சிடத்தக்க A4 QR தாள்',
    'qr.sheet_lead':
      'ஒவ்வொரு வழிகாட்டிப் பக்கத்திற்கும் நேரடியாக இட்டுச்செல்லும் தெளிவான SVG QR குறியீடுகள்.',
    'qr.directory': 'QR அடைவு',
    'qr.single_card': 'தனி அட்டை',
    'qr.print_sheet': 'QR தாளை அச்சிடு',
    'qr.saved_only': 'சேமித்தவை மட்டும்',
    'qr.saved_empty':
      'இந்த மாவட்டத்தில் ஆஃப்லைனில் சேமித்த தலங்கள் இன்னும் இல்லை. எந்தவொரு தலப் பக்கத்தையும் திறந்து சேமிக்கவும்.',
    'qr.scan_hint': 'இருமொழி வழிகாட்டி, குரல் வாசிப்பு மற்றும் ஆஃப்லைன் சேமிப்பைத் திறக்க ஸ்கேன் செய்யவும்.',
    'qr.official_source': 'அதிகாரப்பூர்வ ஆதாரம்:',
    'qr.checked': 'சரிபார்க்கப்பட்டது',
    'qr.print_card': 'QR அட்டையை அச்சிடு',
    'qr.back_stop': 'தல வழிகாட்டிக்குத் திரும்பு',
    'qr.district_sheet': 'QR தாள்',

    // Saved page
    'saved.eyebrow': 'ஆஃப்லைன் சேமிப்பு & செயலி',
    'saved.title': 'சேமித்த திட்டங்கள் & தலங்கள்',
    'saved.lead':
      'நீங்கள் சேமிக்கும் திட்டங்களும் தலங்களும் இந்தச் சாதனத்தில் மட்டுமே சேமிக்கப்படுகின்றன. கணக்கு இல்லை, தரவுத்தளம் இல்லை.',
    'saved.connection': 'இணைப்பு:',
    'saved.online': 'ஆன்லைன்',
    'saved.offline': 'ஆஃப்லைன் முறை',
    'saved.device_only': 'இந்தச் சாதனத்தில் மட்டுமே சேமிப்பு',
    'saved.clear_all': 'அனைத்தையும் நீக்கு',
    'saved.itineraries_title': 'சேமித்த பயணத் திட்டங்கள்',
    'saved.open_planner': 'திட்டமிடலைத் திற',
    'saved.empty_plans_title': 'சேமித்த திட்டங்கள் இன்னும் இல்லை',
    'saved.empty_plans_desc':
      'ஒரு பயணத் திட்டத்தை உருவாக்கி, திட்டத்தை ஆஃப்லைனில் சேமி என்பதைத் தட்டவும்.',
    'saved.plan_trip': 'பயணம் திட்டமிடு',
    'saved.places_title': 'சேமித்த தலங்கள்',
    'saved.browse_districts': 'மாவட்டங்களைப் பார்',
    'saved.empty_places_title': 'சேமித்த தலங்கள் இன்னும் இல்லை',
    'saved.empty_places_desc':
      'எந்தவொரு தலப் பக்கத்தையும் திறந்து ஆஃப்லைனில் சேமி என்பதைத் தட்டவும்.',
    'saved.browse_places': 'தலங்களைப் பார்',
    'saved.pinned_meta': 'ஆஃப்லைன் வழிகாட்டி (உரை மட்டும்)',
    'saved.plans_word': 'திட்டங்கள்',
    'saved.plan_word': 'திட்டம்',
    'saved.places_word': 'தலங்கள்',
    'saved.place_word': 'தலம்',
    'saved.saved_suffix': 'ஆஃப்லைனில் சேமிப்பு',
    'saved.stops_cached': 'ஆஃப்லைன் வாசிப்புக்குச் சேமிக்கப்பட்டது',

    // Install app button
    'install.installed_title': 'செயலி நிறுவப்பட்டது',
    'install.installed_desc':
      'உலா இந்தச் சாதனத்தில் செயலியாக நிறுவப்பட்டுள்ளது. சேமித்த தலங்கள் ஆஃப்லைனில் கிடைக்கும்.',
    'install.cta_title': 'உலாவை உங்கள் சாதனத்தில் நிறுவுக',
    'install.cta_desc':
      'பாரம்பரியத் தலங்களில் விரைவான அணுகல் மற்றும் ஆஃப்லைன் வாசிப்புக்காக முகப்புத் திரையில் சேர்க்கவும்.',
    'install.phone_title': 'உலாவை உங்கள் தொலைபேசியில் நிறுவுக',
    'install.ios_hint':
      'Safari இல் Share தட்டி "Add to Home Screen" என்பதைத் தேர்வு செய்யவும்.',
    'install.android_hint':
      'Android Chrome இல் மெனுவைத் திறந்து "Install app" அல்லது "Add to Home screen" என்பதைத் தட்டவும்.',
    'install.btn': 'செயலியை நிறுவு',

    // 404
    'notfound.title': 'பக்கம் கிடைக்கவில்லை',
    'notfound.desc':
      'அந்தத் தலம் இன்னும் வழியில் இல்லை. 38 தமிழ்நாடு மாவட்டங்களைப் பார்க்க முகப்பிற்குச் செல்லுங்கள்.',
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

export function tCat(category: string, lang: UiLang = getUiLang()): string {
  const key = `cat.${category}` as I18nKey;
  if (key in I18N.en) return I18N[lang][key];
  return category;
}

export function tRegionShort(region: string, lang: UiLang = getUiLang()): string {
  const key = `region_short.${region.toLowerCase()}` as I18nKey;
  if (key in I18N.en) return I18N[lang][key];
  return region;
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

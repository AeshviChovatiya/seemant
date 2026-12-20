/* Nimantran — the starting content of a new invite. Every field here can be edited in the Studio. */
(function (root) {
  function makeDefault(theme) {
    return {
      version: 1,
      slug: 'ravi-priya',
      theme: theme || 'royal-garden',
      language: 'gu',

      share: {
        enabled: true,
        title: 'રવિ & પ્રિયા — સીમંત સંસ્કાર આમંત્રણ',
        description: 'આપ સહપરિવાર સીમંત સંસ્કારમાં પધારવા હાર્દિક આમંત્રણ છે.',
        image: '',
        pdf: true,
        imageDownload: true,
      },

      options: { gujaratiDigits: true, petals: true, credit: true },

      intro: {
        enabled: true,
        blessing: '|| શ્રી ગણેશાય નમઃ ||',
        image: '',
        title: 'સીમંત સંસ્કાર',
        subtitle: 'શુભ પ્રસંગનું મંગલ આમંત્રણ',
        button: 'આમંત્રણ જુઓ',
      },

      hero: {
        tagline: 'માતૃત્વની પ્રથમ શુભ ઘડીનો ઉત્સવ એટલે',
        title: 'સીમંત સંસ્કાર',
        titleEn: 'Seemant Sanskar',
        date: '2027-02-14',
        husbandLine: 'ચિ. રવિભાઈ ના ધર્મપત્ની',
        wifeName: 'અ.સૌ. પ્રિયાબેન',
        scrollText: 'નીચે સ્ક્રોલ કરો',
      },

      couple: { husband: 'રવિ', wife: 'પ્રિયા' },

      countdown: { enabled: true, title: 'શુભ ઘડીને બાકી' },

      eventsHeading: '|| શુભ પ્રસંગો ||',
      events: [
        {
          enabled: true,
          icon: 'kalash',
          title: 'સીમંત સંસ્કાર',
          subtitle: 'શ્રીમંત મહોત્સવ',
          quote: 'માતૃત્વના આ પાવન અવસરે સીમંત સંસ્કાર રાખેલ છે. આપ સહકુટુંબ પધારી અમારા આનંદમાં સહભાગી થશોજી.',
          date: '2027-02-14',
          time: '10:30',
          timeSuffix: 'કલાકે',
          venue: 'શ્રીજી પાર્ટી પ્લોટ, સાયન્સ સિટી રોડ, અમદાવાદ',
          venueEn: 'Shreeji Party Plot, Science City Road, Ahmedabad',
          mapUrl: 'https://maps.google.com/?q=Science+City+Road+Ahmedabad',
          showMap: true,
          mapButton: 'ગૂગલ મેપ પર જુઓ',
        },
        {
          enabled: true,
          icon: 'thali',
          title: 'ભોજન સમારંભ',
          subtitle: 'સ્નેહ ભોજન',
          quote: 'શુભ પ્રસંગ બાદ સૌ સાથે મળી સ્નેહ ભોજનનો આનંદ માણીશું.',
          date: '2027-02-14',
          time: '12:30',
          timeSuffix: 'કલાકે થી પ્રારંભ',
          venue: 'શ્રીજી પાર્ટી પ્લોટ, સાયન્સ સિટી રોડ, અમદાવાદ',
          venueEn: '',
          mapUrl: '',
          showMap: false,
          mapButton: 'ગૂગલ મેપ પર જુઓ',
        },
      ],

      poem: {
        enabled: true,
        text: 'પારણિયે ઝૂલશે નાનકડું ફૂલ,\nઘર આંગણે ગુંજશે કિલકારીનો સૂર,\nપ્રિયાના સીમંતમાં પધારી આશીર્વાદ આપજો ભરપૂર.',
        signature: 'લિ. કુમાર આરવ, કુમાર વિહાન, કુ. ધ્રુવી, કુ. ખુશી',
      },

      hosts: {
        enabled: true,
        heading: 'નિમંત્રક',
        names: 'અ.સૌ. સુનિતાબેન મહેશભાઈ પટેલ & શ્રી મહેશભાઈ રમણભાઈ પટેલ',
        message: '',
        address: 'સરનામું: વસ્ત્રાપુર, અમદાવાદ',
        phones: '9876543210, 9123456780',
      },

      guess: {
        enabled: true,
        title: 'કાનો કે ગોપી?',
        subtitle: 'બાળક અનુમાનની મનોરંજક રમત',
        question: 'તમારા મતે રવિ અને પ્રિયાના ઘરે કોનું આગમન થશે? નીચે ક્લિક કરી તમારો મત આપો:',
        boyLabel: 'કાનો',
        girlLabel: 'ગોપી',
        thanks: 'આપનો મત નોંધાઈ ગયો છે, આભાર!',
      },

      rsvp: {
        enabled: true,
        mode: 'whatsapp', // 'whatsapp' or 'sheet'
        whatsappNumber: '919876543210',
        sheetUrl: '',
        title: 'હાજરી નોંધાવો',
        subtitle: 'RSVP & શુભેચ્છાઓ',
        button: 'હાજરી નોંધાવો',
        thanks: 'આપનો પ્રતિભાવ મળ્યો, ખૂબ ખૂબ આભાર!',
      },

      // Log each visit (IP's city and network, device, browser, app) and count one vote per device
      // in the Google Sheet at rsvp.sheetUrl. Off unless an invite turns it on.
      tracking: { enabled: false },

      footer: {
        couplet: 'પારણું બંધાશે ને ગુંજશે મીઠો ટહુકો,\nઆપ સૌના આશીર્વાદથી ખીલશે આ ઘરનો મહેકતો ખૂણો.',
        line: 'અ.સૌ. પ્રિયાબેન સીમંત સંસ્કાર',
      },

      music: { enabled: false, url: '' },
    };
  }

  const THEMES = [
    { id: 'royal-garden', name: 'શાહી મહેલ', en: 'Shahi Mahal', swatch: ['#fbf6ea', '#b98b33', '#1d5560'] },
    { id: 'krishna-lotus', name: 'પિછવાઈ કમળ', en: 'Pichwai Lotus', swatch: ['#0d4a47', '#f3cf7a', '#d6457f'] },
    { id: 'patola', name: 'પટોળું', en: 'Patola', swatch: ['#9e1a2c', '#f2b632', '#1e6b3a'] },
    { id: 'diya-night', name: 'દીવડાની રાત', en: 'Diya Night', swatch: ['#121543', '#f3cf7a', '#ff9f68'] },
    { id: 'baby-dreams', name: 'સપનાની દુનિયા', en: 'Baby Dreams', swatch: ['#f1ebfd', '#9d86dc', '#5b3fa6'] },
    { id: 'heritage', name: 'રજવાડી', en: 'Rajwadi', swatch: ['#7e1f2b', '#f4cf74', '#f3e6c8'] },
  ];

  // Emoji icons saved by the first version of Nimantran, mapped to the drawn icons.
  const EMOJI_ICON = { '🔱': 'kalash', '🍽️': 'thali', '🍽': 'thali', '🪔': 'diya', '🪷': 'lotus', '👶': 'cradle', '🎁': 'gift', '🎵': 'music', '🕉️': 'om', '🕉': 'om', '❤️': 'heart' };

  // Fill in any field missing from an older saved invite, so the renderer never breaks.
  function withDefaults(data) {
    const base = makeDefault(data && data.theme);
    const merge = (b, d) => {
      if (Array.isArray(b)) return Array.isArray(d) ? d : b;
      if (b && typeof b === 'object') {
        const out = { ...b };
        if (d && typeof d === 'object') for (const k of Object.keys(d)) out[k] = k in b ? merge(b[k], d[k]) : d[k];
        return out;
      }
      return d === undefined ? b : d;
    };
    const merged = merge(base, data || {});
    merged.events = (merged.events || []).map((e) => {
      const ev = merge(base.events[0], e);
      if (EMOJI_ICON[ev.icon]) ev.icon = EMOJI_ICON[ev.icon];
      ev.mapButton = String(ev.mapButton || '').replace(/^📍\s*/, '');
      return ev;
    });
    return merged;
  }

  const api = { makeDefault, withDefaults, THEMES, EMOJI_ICON };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NimantranDefaults = api;
})(typeof window !== 'undefined' ? window : globalThis);

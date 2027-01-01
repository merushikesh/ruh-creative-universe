import type { ContentLang, DestinationId, InterfaceLang } from '../types/content';

export interface Dictionary {
  brandName: string;
  brandLatin: string;
  tagline: string;
  heroIntro: string;
  supportingLine: string;
  creatorCredit: string;
  creatorSignatureLabel: string;
  nav: {
    storyland: string;
    perspective: string;
    journey: string;
    artStudio: string;
    frame: string;
    about: string;
    basecamp: string;
  };
  game: {
    startJourney: string;
    exploreDirectly: string;
    skipAnimation: string;
    ignitionStatus: string;
    enterDestination: string;
    arrivedAt: string;
    nextAhead: string;
    pause: string;
    resume: string;
    pausedHeading: string;
    exitToSite: string;
    returnToGarage: string;
    routeMap: string;
    closeMap: string;
    stampsHeading: string;
    stampsCollected: string;
    stampUnlocked: string;
    soundOn: string;
    soundOff: string;
    controlsHint: string;
    accelerate: string;
    brake: string;
    left: string;
    right: string;
    kmh: string;
    freeExploreNote: string;
  };
  stamps: Record<DestinationId, { name: string; caption: string }>;
  destinations: Record<
    DestinationId,
    {
      title: string;
      shortNav: string;
      subtitle: string;
      description: string;
      environmentLabel: string;
      openLabel: string;
    }
  >;
  latest: {
    heading: string;
    subheading: string;
    readAction: string;
    viewAll: string;
    minRead: string;
  };
  filters: {
    all: string;
    english: string;
    marathi: string;
    hindi: string;
    searchPlaceholder: string;
    noResults: string;
    resetFilters: string;
  };
  reader: {
    backToList: string;
    returnToJourney: string;
    originalLanguage: string;
    availableTranslation: string;
    translationNotice: string;
    copyLink: string;
    copied: string;
    share: string;
    previous: string;
    next: string;
    relatedHeading: string;
    writtenBy: string;
    minRead: string;
  };
  gallery: {
    viewFull: string;
    close: string;
    previous: string;
    next: string;
    artworkNote: string;
    photoNote: string;
  };
  about: {
    eyebrow: string;
    heading: string;
    intro: string;
    paragraphs: string[];
    philosophyHeading: string;
    philosophyQuote: string;
    interestsHeading: string;
    interests: { title: string; detail: string }[];
    signatureNote: string;
  };
  basecamp: {
    heading: string;
    subheading: string;
    body: string;
    linksHeading: string;
    formHeading: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    sendButton: string;
    sentTitle: string;
    sentBody: string;
    sendAnother: string;
    errorRequired: string;
    errorEmail: string;
    emailLinkLabel: string;
    pratilipiNote: string;
    linkedinNote: string;
    returnJourney: string;
  };
  footer: {
    tagline: string;
    credit: string;
    rights: string;
    quickDestinations: string;
    languages: string;
    backToTop: string;
  };
}

export const LANGUAGE_LABELS: Record<ContentLang, string> = {
  en: 'English',
  mr: 'मराठी',
  hi: 'हिन्दी',
};

export const LANGUAGE_SHORT_LABELS: Record<InterfaceLang, string> = {
  en: 'EN',
  mr: 'मराठी',
  hi: 'हिन्दी',
};

export const I18N: Record<InterfaceLang, Dictionary> = {
  en: {
    brandName: 'ऋह',
    brandLatin: 'RUH',
    tagline: 'A World Beyond Words',
    heroIntro: 'Every road leads to a different story. Every journey reveals something new.',
    supportingLine: 'An independent creative universe uniting literature, essays, travel reflections, sketches, and photography.',
    creatorCredit: 'Created & Curated by ऋऋ.',
    creatorSignatureLabel: 'Created & Curated by ऋऋ',
    nav: {
      storyland: 'Storyland',
      perspective: 'Perspective',
      journey: 'Journey',
      artStudio: 'Art Studio',
      frame: 'Frame',
      about: 'About',
      basecamp: 'Basecamp',
    },
    game: {
      startJourney: 'Start Journey',
      exploreDirectly: 'Explore Directly',
      skipAnimation: 'Skip Animation',
      ignitionStatus: 'Starting engine — opening garage doors',
      enterDestination: 'Enter Destination',
      arrivedAt: 'Approaching',
      nextAhead: 'Ahead',
      pause: 'Pause',
      resume: 'Resume Ride',
      pausedHeading: 'Journey Paused',
      exitToSite: 'Return to Website',
      returnToGarage: 'Garage',
      routeMap: 'Route Map',
      closeMap: 'Close',
      stampsHeading: 'Journey Journal',
      stampsCollected: 'stamps collected',
      stampUnlocked: 'Stamp collected',
      soundOn: 'Sound On',
      soundOff: 'Sound Off',
      controlsHint: 'W/↑ Accelerate · S/↓ Brake · A/D Steer · Esc Pause',
      accelerate: 'Gas',
      brake: 'Brake',
      left: 'Left',
      right: 'Right',
      kmh: 'km/h',
      freeExploreNote: 'Select any destination freely or ride along the open highway.',
    },
    stamps: {
      storyland: { name: 'Storyland Explorer', caption: 'Visited the winding hills of fiction & literature.' },
      perspective: { name: 'Perspective Seeker', caption: 'Stopped along the Deccan sunset highway of ideas.' },
      journey: { name: 'Journey Discoverer', caption: 'Paused at the misty overlook of lived experience.' },
      'art-studio': { name: 'Art Enthusiast', caption: 'Stepped inside the dusk hillside studio.' },
      frame: { name: 'Frame Collector', caption: 'Reached the high twilight pass of photography.' },
    },
    destinations: {
      storyland: {
        title: 'Storyland',
        shortNav: 'Storyland',
        subtitle: 'Stories, fiction, novels and literary experiments',
        description: 'Short stories, serialized fiction, Marathi and Hindi literature, and quiet narratives rooted in memory, rain, and everyday life.',
        environmentLabel: 'Western Ghats · Monsoon Hills',
        openLabel: 'Open Storyland',
      },
      perspective: {
        title: 'The Perspective',
        shortNav: 'Perspective',
        subtitle: 'Articles, opinions, technology, society and observations',
        description: 'Thoughtful essays on technology, society, slow living, creative craft, and the changing rhythm of modern attention.',
        environmentLabel: 'Deccan Plateau · Golden Highway',
        openLabel: 'Open The Perspective',
      },
      journey: {
        title: 'The Journey',
        shortNav: 'Journey',
        subtitle: 'Personal experiences, travel, memories and reflections',
        description: 'Field notes from long rides, roadside tea stops, unplanned conversations, and moments that lingered after dusk.',
        environmentLabel: 'Mountain Route · Misty Overlook',
        openLabel: 'Open The Journey',
      },
      'art-studio': {
        title: 'The Art Studio',
        shortNav: 'Art Studio',
        subtitle: 'Sketches, drawings, illustrations and artistic experiments',
        description: 'Hand-drawn graphite studies, charcoal landscapes, and sketchbook lines captured between rides and quiet evenings.',
        environmentLabel: 'Hillside Studio · Dusk Desk',
        openLabel: 'Open The Art Studio',
      },
      frame: {
        title: 'The Frame',
        shortNav: 'Frame',
        subtitle: 'Photography, landscapes and captured moments',
        description: 'Atmospheric landscapes, shifting weather, quiet corners, and fleeting instants preserved with light and patience.',
        environmentLabel: 'Leh–Ladakh · Twilight Pass',
        openLabel: 'Open The Frame',
      },
    },
    latest: {
      heading: "The Rider's Journal — Latest Entries",
      subheading: 'Recent writing across languages, preserved in the author’s original voice.',
      readAction: 'Read Entry',
      viewAll: 'Explore Destinations',
      minRead: 'min read',
    },
    filters: {
      all: 'All Languages',
      english: 'English',
      marathi: 'मराठी',
      hindi: 'हिन्दी',
      searchPlaceholder: 'Search titles or themes across English, Marathi, Hindi…',
      noResults: 'No entries match this filter yet.',
      resetFilters: 'Reset Filters',
    },
    reader: {
      backToList: 'Back to Destination',
      returnToJourney: 'Back to Ride',
      originalLanguage: 'Original language',
      availableTranslation: 'Available versions',
      translationNotice: 'This work is preserved in its original language. Manual translations appear only when published by ऋऋ.',
      copyLink: 'Copy Link',
      copied: 'Link Copied',
      share: 'Share',
      previous: 'Previous',
      next: 'Next',
      relatedHeading: 'Further Along the Road',
      writtenBy: 'Written & curated by',
      minRead: 'min read',
    },
    gallery: {
      viewFull: 'View Full Screen',
      close: 'Close',
      previous: 'Previous',
      next: 'Next',
      artworkNote: 'Original graphite and charcoal works archived with the creator signature ऋऋ.',
      photoNote: 'Frames gathered slowly across monsoons, open plateaus, and high mountain passes.',
    },
    about: {
      eyebrow: 'About the Creator',
      heading: 'A Little About the Rider',
      intro: 'ऋह (RUH) is the creative universe. ऋऋ is the personal signature at the edge of its pages.',
      paragraphs: [
        'This space began with a simple frustration: most websites ask a person to pick one lane. Write only essays, or publish only fiction, or keep sketches locked in a forgotten drawer. Real curiosity does not obey tidy folders.',
        'So ऋह was imagined as an open road — where a Marathi short story shares the shelf with an English essay about quiet technology, a Hindi reflection, a graphite sketch made during a quiet evening, and a monsoon photograph taken from under a tin roof.',
        'Writing here is never rushed for algorithms or altered by machines. Every work remains in the language in which it first arrived — English, मराठी, or हिन्दी — because cadence carries memory.',
      ],
      philosophyHeading: 'Core Philosophy',
      philosophyQuote: 'Let the art speak. Let the stories travel. Let the thoughts live.',
      interestsHeading: 'What Keeps the Engine Running',
      interests: [
        {
          title: 'Multilingual Literature',
          detail: 'Short fiction, serialized stories, and reflective essays across English, Marathi, and Hindi.',
        },
        {
          title: 'Long Roads & Quiet Stops',
          detail: 'Riding through the Sahyadri hills, Deccan highways, and high passes with a worn notebook in the saddlebag.',
        },
        {
          title: 'Graphite, Ink & Still Frames',
          detail: 'Slow observational sketching and documentary photography rooted in light, weather, and texture.',
        },
      ],
      signatureNote: 'ऋऋ is the personal signature across stories, sketches, and photographs. ऋह (RUH) remains the independent publication identity.',
    },
    basecamp: {
      heading: "The journey doesn't end here.",
      subheading: 'Every road eventually reaches a viewpoint worth pausing at — to catch your breath, read a letter, or begin another route.',
      body: 'Whether you stopped by to read a story, discuss literature and craft, share a reflection, or collaborate on something original, leave a note below.',
      linksHeading: 'Around the Universe',
      formHeading: 'Leave a Note at Basecamp',
      nameLabel: 'Your Name',
      namePlaceholder: 'How should we address you?',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'Your Note',
      messagePlaceholder: 'A thought on something you read, a question, or an idea…',
      sendButton: 'Send Note',
      sentTitle: 'Note saved at Basecamp',
      sentBody: 'Thank you for pausing here. Your message has been recorded in this browser session.',
      sendAnother: 'Write Another Note',
      errorRequired: 'Please complete your name, email, and message.',
      errorEmail: 'Please enter a valid email address.',
      emailLinkLabel: 'Direct Correspondence',
      pratilipiNote: 'Marathi & Hindi serialised fiction on Pratilipi',
      linkedinNote: 'Connect professionally on LinkedIn',
      returnJourney: 'Back to Ride',
    },
    footer: {
      tagline: 'Let the art speak. Let the stories travel. Let the thoughts live.',
      credit: 'Created & Curated by ऋऋ.',
      rights: 'Independent creative universe.',
      quickDestinations: 'Destinations',
      languages: 'Interface Language',
      backToTop: 'Top',
    },
  },
  mr: {
    brandName: 'ऋह',
    brandLatin: 'RUH',
    tagline: 'शब्दांच्या पलीकडचं विश्व',
    heroIntro: 'प्रत्येक रस्ता एका वेगळ्या कथेकडे नेतो. प्रत्येक प्रवास काहीतरी नवं उलगडून दाखवतो.',
    supportingLine: 'कथा, लेख, प्रवासाचे अनुभव, रेखांचित्रे आणि छायाचित्रणाचा एक स्वतंत्र सर्जनशील संसार.',
    creatorCredit: 'निर्मिती व संकलन — ऋऋ.',
    creatorSignatureLabel: 'निर्मिती व संकलन — ऋऋ',
    nav: {
      storyland: 'स्टोरीलँड',
      perspective: 'दृष्टिकोन',
      journey: 'प्रवास',
      artStudio: 'कला स्टुडिओ',
      frame: 'फ्रेम',
      about: 'विषयी',
      basecamp: 'बेसकॅम्प',
    },
    game: {
      startJourney: 'प्रवास सुरू करा',
      exploreDirectly: 'थेट साहित्य पाहा',
      skipAnimation: 'अ‍ॅनिमेशन वगळा',
      ignitionStatus: 'इंजिन सुरू — गॅरेजची दारे उघडत आहेत',
      enterDestination: 'प्रवेश करा',
      arrivedAt: 'जवळ येत आहे',
      nextAhead: 'पुढे',
      pause: 'थांबवा',
      resume: 'पुन्हा सुरू करा',
      pausedHeading: 'प्रवास थांबवला',
      exitToSite: 'संकेतस्थळावर परत',
      returnToGarage: 'गॅरेज',
      routeMap: 'मार्ग नकाशा',
      closeMap: 'बंद करा',
      stampsHeading: 'प्रवास डायरी',
      stampsCollected: 'मुद्रा जमा',
      stampUnlocked: 'नवी मुद्रा मिळाली',
      soundOn: 'ध्वनी सुरू',
      soundOff: 'ध्वनी बंद',
      controlsHint: 'W/↑ वेग · S/↓ ब्रेक · A/D वळवा · Esc थांबवा',
      accelerate: 'वेग',
      brake: 'ब्रेक',
      left: 'डावे',
      right: 'उजवे',
      kmh: 'किमी/ता',
      freeExploreNote: 'कोणतेही ठिकाण थेट निवडा किंवा रस्त्याने प्रवास करा.',
    },
    stamps: {
      storyland: { name: 'स्टोरीलँड प्रवासी', caption: 'कथा आणि ललित साहित्याच्या हिरव्या वळणांना भेट दिली.' },
      perspective: { name: 'विचार शोधक', caption: 'दख्खनच्या सूर्यास्तातील लेखांच्या वाटेवर थांबला.' },
      journey: { name: 'प्रवास वेडा', caption: 'धुक्यातील अनुभवांच्या वळणावर क्षणभर विसावला.' },
      'art-studio': { name: 'कला रसिक', caption: 'संध्याकाळच्या शांत कला स्टुडिओत प्रवेश केला.' },
      frame: { name: 'फ्रेम संग्राहक', caption: 'छायाचित्रणाच्या उंच खिंडीवर पोहोचला.' },
    },
    destinations: {
      storyland: {
        title: 'स्टोरीलँड',
        shortNav: 'स्टोरीलँड',
        subtitle: 'कथा, ललित साहित्य आणि कादंबरी प्रयोग',
        description: 'स्मृती, पाऊस आणि दैनंदिन आयुष्यातून विणलेल्या मराठी व हिन्दी लघुकथा आणि साहित्यिक प्रयोग.',
        environmentLabel: 'पश्चिम घाट · पावसाळी डोंगर',
        openLabel: 'स्टोरीलँड उघडा',
      },
      perspective: {
        title: 'दृष्टिकोन',
        shortNav: 'दृष्टिकोन',
        subtitle: 'लेख, मते, तंत्रज्ञान आणि समाज निरीक्षण',
        description: 'तंत्रज्ञान, समाज, संथ जगणे आणि आधुनिक लक्ष पद्धतीवर केलेले चिंतनशील लेख.',
        environmentLabel: 'दख्खन पठार · सुवर्ण महामार्ग',
        openLabel: 'दृष्टिकोन उघडा',
      },
      journey: {
        title: 'प्रवास',
        shortNav: 'प्रवास',
        subtitle: 'वैयक्तिक अनुभव, भटकंती आणि आठवणी',
        description: 'लांबच्या प्रवासातील नोंदी, चहाच्या टपरीवरील संवाद आणि संध्याकाळनंतर रेंगाळलेले क्षण.',
        environmentLabel: 'डोंगरी मार्ग · धुक्याचा व्ह्यूपॉइंट',
        openLabel: 'प्रवास उघडा',
      },
      'art-studio': {
        title: 'कला स्टुडिओ',
        shortNav: 'कला स्टुडिओ',
        subtitle: 'स्केचेस, चारकोल चित्रे आणि कलात्मक प्रयोग',
        description: 'प्रवासाच्या मधल्या वेळेत कागदावर उतरलेल्या ग्राफाईट रेषा आणि चारकोल अभ्यास.',
        environmentLabel: 'डोंगरी स्टुडिओ · संध्याकाळचं टेबल',
        openLabel: 'कला स्टुडिओ पहा',
      },
      frame: {
        title: 'फ्रेम',
        shortNav: 'फ्रेम',
        subtitle: 'छायाचित्रण, निसर्ग आणि टिपलेले क्षण',
        description: 'हवामान, शांत कोपरे आणि प्रकाशाच्या साक्षीने जपलेले दुर्मीळ क्षण.',
        environmentLabel: 'लेह–लडाख · संध्याकाळची खिंड',
        openLabel: 'फ्रेम पहा',
      },
    },
    latest: {
      heading: 'प्रवाशाची वही — ताज्या नोंदी',
      subheading: 'लेखकाच्या मूळ भाषेत जतन केलेले अलीकडील साहित्य.',
      readAction: 'वाचा',
      viewAll: 'सर्व ठिकाणे पहा',
      minRead: 'मिनिटे वाचन',
    },
    filters: {
      all: 'सर्व भाषा',
      english: 'English',
      marathi: 'मराठी',
      hindi: 'हिन्दी',
      searchPlaceholder: 'English, मराठी किंवा हिन्दीमध्ये शोधा…',
      noResults: 'या निवडीसाठी सध्या साहित्य उपलब्ध नाही.',
      resetFilters: 'फिल्टर काढा',
    },
    reader: {
      backToList: 'ठिकाणाकडे परत',
      returnToJourney: 'प्रवासाकडे परत',
      originalLanguage: 'मूळ भाषा',
      availableTranslation: 'उपलब्ध आवृत्त्या',
      translationNotice: 'ही रचना मूळ भाषेत जतन केली आहे. अनुवाद केवळ ऋऋ यांनी प्रसिद्ध केल्यासच दाखवला जातो.',
      copyLink: 'लिंक कॉपी करा',
      copied: 'लिंक कॉपी झाली',
      share: 'शेअर करा',
      previous: 'मागील',
      next: 'पुढील',
      relatedHeading: 'वाटेवरचं पुढचं वाचन',
      writtenBy: 'लेखन व संकलन',
      minRead: 'मिनिटे वाचन',
    },
    gallery: {
      viewFull: 'पूर्ण स्क्रीनमध्ये पहा',
      close: 'बंद करा',
      previous: 'मागील',
      next: 'पुढील',
      artworkNote: 'ऋऋ या स्वाक्षरीखाली जपलेली मूळ पेन्सिल व चारकोल रेखाचित्रे.',
      photoNote: 'पावसाळा, पठार आणि उंच खिंडींमधून संथपणे टिपलेले क्षण.',
    },
    about: {
      eyebrow: 'निर्मात्याविषयी',
      heading: 'स्वार होणाऱ्याविषयी थोडंसं',
      intro: 'ऋह (RUH) हे सर्जनशील विश्व आहे. ऋऋ ही त्याच्या पानांवरील वैयक्तिक स्वाक्षरी आहे.',
      paragraphs: [
        'ही जागा एका साध्या विचारातून उभी राहिली — बहुतेक संकेतस्थळे माणसाला एकाच चौकटीत अडकवतात. पण खऱ्या कुतूहलाला अशी कुंपणं मानवत नाहीत.',
        'म्हणूनच ऋह ही एका खुल्या रस्त्यासारखी मांडणी आहे — जिथे मराठी लघुकथेच्या शेजारी तंत्रज्ञानावरचा इंग्रजी लेख राहतो, हिन्दी चिंतन असतं, पेन्सिल चित्र असतं आणि पावसाळी छायाचित्र असतं.',
        'प्रत्येक रचना ज्या भाषेत जन्माला आली — मराठी, हिन्दी किंवा English — त्याच भाषेत जपली जाते.',
      ],
      philosophyHeading: 'मूळ विचार',
      philosophyQuote: 'कलेला बोलू द्या. कथांना प्रवास करू द्या. विचारांना जगू द्या.',
      interestsHeading: 'ज्याने प्रवास जिवंत राहतो',
      interests: [
        { title: 'बहुभाषिक साहित्य', detail: 'मराठी, हिन्दी आणि इंग्रजीमधल्या कथा, लेख आणि चिंतन.' },
        { title: 'लांबचे रस्ते', detail: 'सॅडलबॅगमध्ये वही घेऊन सह्याद्री, दख्खन आणि उंच खिंडींमधील प्रवास.' },
        { title: 'ग्राफाईट व छायाचित्रे', detail: 'प्रकाश, पाऊस आणि पोताचा संथपणे घेतलेला वेध.' },
      ],
      signatureNote: 'कथा, रेखांचित्रे आणि छायाचित्रांवर ऋऋ ही स्वाक्षरी वापरली जाते. ऋह (RUH) हे मुख्य प्रकाशन आहे.',
    },
    basecamp: {
      heading: 'प्रवास इथे संपत नाही.',
      subheading: 'प्रत्येक रस्ता शेवटी एका अशा वळणावर येतो जिथे श्वास घेता येतो किंवा नवी वाट निवडता येते.',
      body: 'एखादी कथा आवडली असेल, विचारांवर चर्चा करायची असेल किंवा सहकार्याची कल्पना असेल तर खाली संदेश सोडा.',
      linksHeading: 'इतर दुवे',
      formHeading: 'बेसकॅम्पवर संदेश लिहा',
      nameLabel: 'तुमचे नाव',
      namePlaceholder: 'तुम्हाला काय म्हणून संबोधावे?',
      emailLabel: 'ईमेल पत्ता',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'तुमचा संदेश',
      messagePlaceholder: 'एखाद्या लेखाबद्दलचा विचार किंवा प्रश्न…',
      sendButton: 'संदेश पाठवा',
      sentTitle: 'संदेश जतन झाला',
      sentBody: 'इथे थांबल्याबद्दल धन्यवाद. तुमचा संदेश या ब्राउझर सत्रात नोंदवला गेला आहे.',
      sendAnother: 'आणखी एक संदेश लिहा',
      errorRequired: 'कृपया नाव, ईमेल आणि संदेश भरा.',
      errorEmail: 'कृपया योग्य ईमेल पत्ता टाका.',
      emailLinkLabel: 'थेट पत्रव्यवहार',
      pratilipiNote: 'प्रतिलिपीवरील मराठी व हिन्दी कथा',
      linkedinNote: 'लिंक्डइनवर संपर्क साधा',
      returnJourney: 'पुन्हा प्रवासाकडे',
    },
    footer: {
      tagline: 'कलेला बोलू द्या. कथांना प्रवास करू द्या. विचारांना जगू द्या.',
      credit: 'निर्मिती व संकलन — ऋऋ.',
      rights: 'स्वतंत्र सर्जनशील विश्व.',
      quickDestinations: 'ठिकाणे',
      languages: 'इंटरफेस भाषा',
      backToTop: 'वर जा',
    },
  },
  hi: {
    brandName: 'ऋह',
    brandLatin: 'RUH',
    tagline: 'शब्दों से परे एक संसार',
    heroIntro: 'हर सड़क एक अलग कहानी की ओर ले जाती है। हर सफ़र कुछ नया खोलता है।',
    supportingLine: 'साहित्य, लेख, यात्रा अनुभव, रेखाचित्र और फ़ोटोग्राफ़ी का एक स्वतंत्र रचनात्मक संसार।',
    creatorCredit: 'रचना और संकलन — ऋऋ।',
    creatorSignatureLabel: 'रचना और संकलन — ऋऋ',
    nav: {
      storyland: 'स्टोरीलैंड',
      perspective: 'दृष्टिकोण',
      journey: 'यात्रा',
      artStudio: 'आर्ट स्टूडियो',
      frame: 'फ़्रेम',
      about: 'परिचय',
      basecamp: 'बेसकैंप',
    },
    game: {
      startJourney: 'यात्रा शुरू करें',
      exploreDirectly: 'सीधे रचनाएँ देखें',
      skipAnimation: 'एनिमेशन छोड़ें',
      ignitionStatus: 'इंजन शुरू — गैराज के दरवाज़े खुल रहे हैं',
      enterDestination: 'प्रवेश करें',
      arrivedAt: 'नज़दीक',
      nextAhead: 'आगे',
      pause: 'रोकें',
      resume: 'जारी रखें',
      pausedHeading: 'यात्रा रुकी है',
      exitToSite: 'वेबसाइट पर लौटें',
      returnToGarage: 'गैराज',
      routeMap: 'मार्ग मानचित्र',
      closeMap: 'बंद करें',
      stampsHeading: 'यात्रा डायरी',
      stampsCollected: 'मुहरें जमा',
      stampUnlocked: 'नई मुहर प्राप्त',
      soundOn: 'ध्वनि चालू',
      soundOff: 'ध्वनि बंद',
      controlsHint: 'W/↑ गति · S/↓ ब्रेक · A/D मोड़ें · Esc रोकें',
      accelerate: 'गति',
      brake: 'ब्रेक',
      left: 'बाएँ',
      right: 'दाएँ',
      kmh: 'किमी/घं',
      freeExploreNote: 'किसी भी पड़ाव को सीधे चुनें या सड़क पर सवारी करें।',
    },
    stamps: {
      storyland: { name: 'स्टोरीलैंड यात्री', caption: 'कहानियों और साहित्य की हरी घाटियों की यात्रा की।' },
      perspective: { name: 'दृष्टिकोण साधक', caption: 'विचारों के सुनहरे दक्कन राजमार्ग पर ठहरे।' },
      journey: { name: 'अनुभव खोजी', caption: 'धुंध भरी पहाड़ी राह के दृश्य बिंदु पर रुके।' },
      'art-studio': { name: 'कला प्रेमी', caption: 'शाम के शांत कला स्टूडियो में प्रवेश किया।' },
      frame: { name: 'फ़्रेम संग्राहक', caption: 'फ़ोटोग्राफ़ी के ऊँचे नीले दर्रे तक पहुँचे।' },
    },
    destinations: {
      storyland: {
        title: 'स्टोरीलैंड',
        shortNav: 'स्टोरीलैंड',
        subtitle: 'कहानियाँ, गल्प, उपन्यास और साहित्यिक प्रयोग',
        description: 'स्मृतियों, बारिश और रोज़मर्रा के जीवन से बुनी गई मराठी व हिन्दी कहानियाँ।',
        environmentLabel: 'पश्चिमी घाट · मानसून पहाड़ियाँ',
        openLabel: 'स्टोरीलैंड खोलें',
      },
      perspective: {
        title: 'दृष्टिकोण',
        shortNav: 'दृष्टिकोण',
        subtitle: 'लेख, विचार, तकनीक और समाज अवलोकन',
        description: 'तकनीक, समाज, धीमे जीवन और आधुनिक ध्यान पर ईमानदार निबंध।',
        environmentLabel: 'दक्कन पठार · सुनहरा राजमार्ग',
        openLabel: 'दृष्टिकोण खोलें',
      },
      journey: {
        title: 'यात्रा',
        shortNav: 'यात्रा',
        subtitle: 'निजी अनुभव, सफ़र और यादें',
        description: 'लंबी यात्राओं के नोट्स, राह की चाय और शाम के बाद ठहरने वाले क्षण।',
        environmentLabel: 'पहाड़ी मार्ग · धुंधला व्यूपॉइंट',
        openLabel: 'यात्रा खोलें',
      },
      'art-studio': {
        title: 'आर्ट स्टूडियो',
        shortNav: 'आर्ट स्टूडियो',
        subtitle: 'स्केच, चारकोल चित्र और कलात्मक प्रयोग',
        description: 'सफ़र के बीच काग़ज़ पर उतरी ग्राफ़ाइट रेखाएँ और चारकोल अभ्यास।',
        environmentLabel: 'पहाड़ी स्टूडियो · संध्या मेज़',
        openLabel: 'आर्ट स्टूडियो देखें',
      },
      frame: {
        title: 'फ़्रेम',
        shortNav: 'फ़्रेम',
        subtitle: 'फ़ोटोग्राफ़ी, परिदृश्य और ठहरे पल',
        description: 'मौसम, शांत कोने और रोशनी की मौजूदगी में सहेजे गए दृश्य।',
        environmentLabel: 'लेह–लद्दाख · नीला दर्रा',
        openLabel: 'फ़्रेम देखें',
      },
    },
    latest: {
      heading: 'यात्री की डायरी — नवीनतम प्रविष्टियाँ',
      subheading: 'लेखक की मूल भाषा में सहेजी गई ताज़ा रचनाएँ।',
      readAction: 'पढ़ें',
      viewAll: 'सभी पड़ाव देखें',
      minRead: 'मिनट पठन',
    },
    filters: {
      all: 'सभी भाषाएँ',
      english: 'English',
      marathi: 'मराठी',
      hindi: 'हिन्दी',
      searchPlaceholder: 'English, मराठी या हिन्दी में खोजें…',
      noResults: 'इस चयन के लिए अभी कोई रचना नहीं है।',
      resetFilters: 'फ़िल्टर हटाएँ',
    },
    reader: {
      backToList: 'पड़ाव पर लौटें',
      returnToJourney: 'सवारी पर लौटें',
      originalLanguage: 'मूल भाषा',
      availableTranslation: 'उपलब्ध संस्करण',
      translationNotice: 'यह रचना अपनी मूल भाषा में सुरक्षित है। अनुवाद केवल तभी दिखता है जब ऋऋ द्वारा प्रकाशित हो।',
      copyLink: 'लिंक कॉपी करें',
      copied: 'लिंक कॉपी हुआ',
      share: 'साझा करें',
      previous: 'पिछला',
      next: 'अगला',
      relatedHeading: 'रास्ते पर आगे पढ़ें',
      writtenBy: 'लेखन व संकलन',
      minRead: 'मिनट पठन',
    },
    gallery: {
      viewFull: 'पूर्ण स्क्रीन में देखें',
      close: 'बंद करें',
      previous: 'पिछला',
      next: 'अगला',
      artworkNote: 'ऋऋ हस्ताक्षर के साथ सहेजे गए मूल ग्राफ़ाइट और चारकोल चित्र।',
      photoNote: 'मानसून, पठार और ऊँचे दर्रों से धैर्यपूर्वक जुटाए गए दृश्य।',
    },
    about: {
      eyebrow: 'रचनाकार परिचय',
      heading: 'यात्री के बारे में कुछ शब्द',
      intro: 'ऋह (RUH) एक रचनात्मक संसार है। ऋऋ इसके पन्नों पर अंकित व्यक्तिगत हस्ताक्षर है।',
      paragraphs: [
        'इस जगह की शुरुआत एक सरल उलझन से हुई — ज़्यादातर वेबसाइटें एक ही रास्ते में बाँध देती हैं। लेकिन जिज्ञासा ऐसे चौखटों में नहीं समाती।',
        'इसलिए ऋह को एक खुली सड़क की तरह रचा गया — जहाँ मराठी कहानी के बगल में तकनीक पर अंग्रेज़ी निबंध है, हिन्दी चिंतन है, पेंसिल स्केच है और बारिश में भीगी एक तस्वीर है।',
        'हर रचना उसी भाषा में सुरक्षित रहती है जिसमें वह पहली बार आई — English, मराठी या हिन्दी।',
      ],
      philosophyHeading: 'मूल दर्शन',
      philosophyQuote: 'कला को बोलने दो। कहानियों को सफ़र करने दो। विचारों को जीने दो।',
      interestsHeading: 'जो सफ़र को जीवित रखता है',
      interests: [
        { title: 'बहुभाषी साहित्य', detail: 'मराठी, हिन्दी और अंग्रेज़ी में कहानियाँ, लेख और चिंतन।' },
        { title: 'लंबी सड़कें', detail: 'सैडलबैग में डायरी लेकर सह्याद्रि, दक्कन और ऊँचे दर्रों का सफ़र।' },
        { title: 'ग्राफ़ाइट व छायाचित्र', detail: 'रोशनी, मौसम और बनावट के साथ धीमे अवलोकन का अभ्यास।' },
      ],
      signatureNote: 'ऋऋ कहानियों, रेखाचित्रों और तस्वीरों पर व्यक्तिगत हस्ताक्षर है। ऋह (RUH) मुख्य प्रकाशन है।',
    },
    basecamp: {
      heading: 'यात्रा यहीं समाप्त नहीं होती।',
      subheading: 'हर सड़क आख़िरकार एक ऐसे दृश्य बिंदु पर ठहरती है जहाँ साँस ली जा सके या नया रास्ता चुना जा सके।',
      body: 'यदि आप कोई कहानी पढ़ने आए हों या रचनात्मक सहयोग का प्रस्ताव हो, तो नीचे एक छोटा संदेश ज़रूर लिखें।',
      linksHeading: 'अन्य संपर्क सूत्र',
      formHeading: 'बेसकैंप पर संदेश छोड़ें',
      nameLabel: 'आपका नाम',
      namePlaceholder: 'हम आपको क्या कहकर संबोधित करें?',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'आपका संदेश',
      messagePlaceholder: 'किसी रचना पर आपका विचार या प्रश्न…',
      sendButton: 'संदेश भेजें',
      sentTitle: 'संदेश सहेजा गया',
      sentBody: 'यहाँ ठहरने के लिए धन्यवाद। आपका संदेश इस ब्राउज़र सत्र में दर्ज कर लिया गया है।',
      sendAnother: 'एक और संदेश लिखें',
      errorRequired: 'कृपया नाम, ईमेल और संदेश भरें।',
      errorEmail: 'कृपया मान्य ईमेल पता दर्ज करें।',
      emailLinkLabel: 'सीधा पत्राचार',
      pratilipiNote: 'प्रतिलिपि पर मराठी और हिन्दी कहानियाँ',
      linkedinNote: 'लिंक्डइन पर जुड़ें',
      returnJourney: 'सवारी पर लौटें',
    },
    footer: {
      tagline: 'कला को बोलने दो। कहानियों को सफ़र करने दो। विचारों को जीने दो।',
      credit: 'रचना और संकलन — ऋऋ।',
      rights: 'स्वतंत्र रचनात्मक संसार।',
      quickDestinations: 'पड़ाव',
      languages: 'इंटरफ़ेस भाषा',
      backToTop: 'शीर्ष',
    },
  },
};

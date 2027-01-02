/**
 * DIVYA JYOTI COACHING CENTRE - Shared Study Data Store (v2)
 * Complete BSEB (Bihar Board) Curriculum for Classes 6, 7, 8, 9, 10, and 12 (Arts).
 * Hierarchy: Class -> Subject -> Branch (optional, e.g. Physics/Chemistry/Biology) -> Unit
 *
 * Persisted in localStorage under STORAGE_KEY so changes made in admin.html
 * immediately reflect on index.html in the same browser.
 * Use Export JSON / Copy DEFAULT_DATA in the Admin Panel to publish changes to all users.
 */

(function (global) {
    const STORAGE_KEY = 'djcc_study_data_v3';
    const ADMIN_KEY_STORAGE = 'djcc_admin_password_v1';
    const DEFAULT_ADMIN_PASSWORD = 'admin123';

    // Supabase Cloud Sync Config (supabasenew2)
    const SUPABASE_URL = 'https://sryflxsgucmwnwzcltem.supabase.co';
    const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNyeWZseHNndWNtd253emNsdGVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NDU5NzEsImV4cCI6MjExMzQyMTk3MX0.InVVDB2KorBCQ-3QW7HnaXlQbf_Q0EdV-3vmYvX1ayU';
    const SUPABASE_TABLE = 'djcc_store';
    const CLOUD_DOC_ID = 'main';

    const DEFAULT_DATA = {
        classes: [
            // =================================================================
            // CLASS 10 (BSEB 10th Board)
            // =================================================================
            {
                id: '10',
                name: 'कक्षा 10 (10th Board)',
                shortName: 'Class 10',
                icon: 'fa-star',
                subjects: [
                    {
                        id: 'science',
                        name: 'विज्ञान (Science)',
                        icon: 'fa-flask',
                        hasBranches: true,
                        branches: [
                            {
                                id: 'physics',
                                name: 'भौतिकी (Physics)',
                                icon: 'fa-atom',
                                color: '#3b82f6',
                                units: [
                                    { id: '10-sci-phy-u1', number: 1, name: 'प्रकाश का परावर्तन तथा अपवर्तन' },
                                    { id: '10-sci-phy-u2', number: 2, name: 'मानव नेत्र तथा रंगबिरंगा संसार' },
                                    { id: '10-sci-phy-u3', number: 3, name: 'विद्युत धारा (Electricity)' },
                                    { id: '10-sci-phy-u4', number: 4, name: 'विद्युत धारा के चुम्बकीय प्रभाव' },
                                    { id: '10-sci-phy-u5', number: 5, name: 'ऊर्जा के स्रोत (Sources of Energy)' }
                                ]
                            },
                            {
                                id: 'chemistry',
                                name: 'रसायन शास्त्र (Chemistry)',
                                icon: 'fa-vials',
                                color: '#8b5cf6',
                                units: [
                                    { id: '10-sci-che-u1', number: 1, name: 'रासायनिक अभिक्रियाएँ एवं समीकरण' },
                                    { id: '10-sci-che-u2', number: 2, name: 'अम्ल, क्षारक एवं लवण' },
                                    { id: '10-sci-che-u3', number: 3, name: 'धातु एवं अधातु' },
                                    { id: '10-sci-che-u4', number: 4, name: 'कार्बन एवं उसके यौगिक' },
                                    { id: '10-sci-che-u5', number: 5, name: 'तत्वों का आवर्त वर्गीकरण' }
                                ]
                            },
                            {
                                id: 'biology',
                                name: 'जीव विज्ञान (Biology)',
                                icon: 'fa-dna',
                                color: '#10b981',
                                units: [
                                    { id: '10-sci-bio-u1', number: 1, name: 'जैव प्रक्रम (Life Processes)' },
                                    { id: '10-sci-bio-u2', number: 2, name: 'नियंत्रण एवं समन्वय' },
                                    { id: '10-sci-bio-u3', number: 3, name: 'जीव जनन कैसे करते हैं?' },
                                    { id: '10-sci-bio-u4', number: 4, name: 'आनुवंशिकता एवं जैव विकास' },
                                    { id: '10-sci-bio-u5', number: 5, name: 'हमारा पर्यावरण' },
                                    { id: '10-sci-bio-u6', number: 6, name: 'प्राकृतिक संसाधनों का प्रबंधन' }
                                ]
                            }
                        ]
                    },
                    {
                        id: 'math',
                        name: 'गणित (Mathematics)',
                        icon: 'fa-square-root-variable',
                        hasBranches: false,
                        units: [
                            { id: '10-math-u1', number: 1, name: 'वास्तविक संख्याएँ (Real Numbers)' },
                            { id: '10-math-u2', number: 2, name: 'बहुपद (Polynomials)' },
                            { id: '10-math-u3', number: 3, name: 'दो चर वाले रैखिक समीकरण युग्म' },
                            { id: '10-math-u4', number: 4, name: 'द्विघात समीकरण (Quadratic Equations)' },
                            { id: '10-math-u5', number: 5, name: 'समान्तर श्रेढ़ी (AP)' },
                            { id: '10-math-u6', number: 6, name: 'त्रिभुज (Triangles)' },
                            { id: '10-math-u7', number: 7, name: 'निर्देशांक ज्यामिति' },
                            { id: '10-math-u8', number: 8, name: 'त्रिकोणमिति का परिचय (Trigonometry)' },
                            { id: '10-math-u9', number: 9, name: 'त्रिकोणमिति के कुछ अनुप्रयोग (ऊँचाई एवं दूरी)' },
                            { id: '10-math-u10', number: 10, name: 'वृत्त (Circles)' },
                            { id: '10-math-u11', number: 11, name: 'रचनाएँ (Constructions)' },
                            { id: '10-math-u12', number: 12, name: 'वृत्तों से संबंधित क्षेत्रफल' },
                            { id: '10-math-u13', number: 13, name: 'पृष्ठीय क्षेत्रफल और आयतन' },
                            { id: '10-math-u14', number: 14, name: 'सांख्यिकी (Statistics)' },
                            { id: '10-math-u15', number: 15, name: 'प्रायिकता (Probability)' }
                        ]
                    },
                    {
                        id: 'sst',
                        name: 'सामाजिक विज्ञान (SST)',
                        icon: 'fa-globe-asia',
                        hasBranches: true,
                        branches: [
                            {
                                id: 'history10',
                                name: 'इतिहास (History)',
                                icon: 'fa-landmark',
                                color: '#f59e0b',
                                units: [
                                    { id: '10-sst-his-u1', number: 1, name: 'यूरोप में राष्ट्रवाद' },
                                    { id: '10-sst-his-u2', number: 2, name: 'समाजवाद एवं साम्यवाद' },
                                    { id: '10-sst-his-u3', number: 3, name: 'हिन्द-चीन में राष्ट्रवादी आंदोलन' },
                                    { id: '10-sst-his-u4', number: 4, name: 'भारत में राष्ट्रवाद' },
                                    { id: '10-sst-his-u5', number: 5, name: 'अर्थव्यवस्था और आजीविका' }
                                ]
                            },
                            {
                                id: 'geography10',
                                name: 'भूगोल (Geography)',
                                icon: 'fa-map-location-dot',
                                color: '#0ea5e9',
                                units: [
                                    { id: '10-sst-geo-u1', number: 1, name: 'भारत: संसाधन एवं उपयोग' },
                                    { id: '10-sst-geo-u2', number: 2, name: 'कृषि एवं वन्य प्राणी संसाधन' },
                                    { id: '10-sst-geo-u3', number: 3, name: 'निर्माण उद्योग एवं परिवहन' },
                                    { id: '10-sst-geo-u4', number: 4, name: 'बिहार: कृषि एवं वन संसाधन' },
                                    { id: '10-sst-geo-u5', number: 5, name: 'आपदा प्रबंधन (Disaster Management)' }
                                ]
                            },
                            {
                                id: 'civics10',
                                name: 'राजनीति विज्ञान (Civics)',
                                icon: 'fa-scale-balanced',
                                color: '#8b5cf6',
                                units: [
                                    { id: '10-sst-civ-u1', number: 1, name: 'लोकतंत्र में सत्ता की साझेदारी' },
                                    { id: '10-sst-civ-u2', number: 2, name: 'सत्ता में साझेदारी की कार्यप्रणाली' },
                                    { id: '10-sst-civ-u3', number: 3, name: 'लोकतंत्र में प्रतिस्पर्धा एवं संघर्ष' },
                                    { id: '10-sst-civ-u4', number: 4, name: 'लोकतंत्र की उपलब्धियाँ एवं चुनौतियाँ' }
                                ]
                            },
                            {
                                id: 'economics10',
                                name: 'अर्थशास्त्र (Economics)',
                                icon: 'fa-chart-line',
                                color: '#10b981',
                                units: [
                                    { id: '10-sst-eco-u1', number: 1, name: 'अर्थव्यवस्था एवं इसके विकास का इतिहास' },
                                    { id: '10-sst-eco-u2', number: 2, name: 'राज्य एवं राष्ट्र की आय' },
                                    { id: '10-sst-eco-u3', number: 3, name: 'मुद्रा, बचत एवं साख' },
                                    { id: '10-sst-eco-u4', number: 4, name: 'हमारी वित्तीय संस्थाएँ एवं रोजगार' },
                                    { id: '10-sst-eco-u5', number: 5, name: 'वैश्वीकरण एवं उपभोक्ता संरक्षण' }
                                ]
                            }
                        ]
                    },
                    {
                        id: 'hindi',
                        name: 'हिंदी (Hindi)',
                        icon: 'fa-book-open',
                        hasBranches: false,
                        units: [
                            { id: '10-hin-u1', number: 1, name: 'गोधूलि भाग-2 (गद्य खण्ड)' },
                            { id: '10-hin-u2', number: 2, name: 'गोधूलि भाग-2 (काव्य खण्ड)' },
                            { id: '10-hin-u3', number: 3, name: 'वर्णिका भाग-2 (संपूर्ण कहानियाँ)' },
                            { id: '10-hin-u4', number: 4, name: 'हिंदी व्याकरण (संधि, समास, मुहावरे, निबंध)' }
                        ]
                    },
                    {
                        id: 'sanskrit',
                        name: 'संस्कृत (Sanskrit)',
                        icon: 'fa-scroll',
                        hasBranches: false,
                        units: [
                            { id: '10-san-u1', number: 1, name: 'पीयूषम् भाग-2 (मङ्गलम्, पाटलिपुत्रवैभवम् आदि)' },
                            { id: '10-san-u2', number: 2, name: 'संस्कृत व्याकरण (संधि, प्रत्यय, अनुवाद, शब्दरूप)' }
                        ]
                    },
                    {
                        id: 'english',
                        name: 'अंग्रेजी (English)',
                        icon: 'fa-language',
                        hasBranches: false,
                        units: [
                            { id: '10-eng-u1', number: 1, name: 'Panorama Part-2 (Prose & Poetry)' },
                            { id: '10-eng-u2', number: 2, name: 'English Grammar, Essay & Application' }
                        ]
                    },
                    {
                        id: 'urdu',
                        name: 'Non-Hindi (किसलय)',
                        icon: 'fa-book-open',
                        hasBranches: true,
                        branches: [
                            {
                                id: 'urdu10-hindi',
                                name: 'किसलय भाग-3 (Non-Hindi — 100 Marks)',
                                icon: 'fa-book-open',
                                color: '#f59e0b',
                                units: [
                                    { id: '10-nhin-u1', number: 1, name: 'किसलय भाग-3 (संपूर्ण पाठ — गद्य व पद्य)' },
                                    { id: '10-nhin-u2', number: 2, name: 'किसलय भाग-3 (पद्य खण्ड — तू ज़िंदा है तो..., कर्मवीर आदि)' },
                                    { id: '10-nhin-u3', number: 3, name: 'हिंदी व्याकरण एवं रचना (Non-Hindi 100 Marks)' }
                                ]
                            },
                            {
                                id: 'urdu10-main',
                                name: 'उर्दू (Urdu — दरख़्शाँ / रोशनी)',
                                icon: 'fa-moon',
                                color: '#059669',
                                units: [
                                    { id: '10-urd-u1', number: 1, name: 'दरख़्शाँ भाग-2 (नस्र / गद्य खण्ड — حمد, भाभी जान आदि)' },
                                    { id: '10-urd-u2', number: 2, name: 'दरख़्शाँ भाग-2 (नज़्म व ग़ज़ल / काव्य खण्ड)' },
                                    { id: '10-urd-u3', number: 3, name: 'रोशनी भाग-2 (पूरक पुस्तक)' },
                                    { id: '10-urd-u4', number: 4, name: 'उर्दू क़वायद (व्याकरण, ख़त व मज़मून)' }
                                ]
                            }
                        ]
                    }
                ]
            },

            // =================================================================
            // CLASS 12 (BSEB 12th Arts)
            // =================================================================
            {
                id: '12',
                name: 'कक्षा 12 (12th Arts)',
                shortName: 'Class 12',
                icon: 'fa-graduation-cap',
                subjects: [
                    {
                        id: 'history12',
                        name: 'इतिहास (History)',
                        icon: 'fa-landmark',
                        hasBranches: false,
                        units: [
                            { id: '12-his-u1', number: 1, name: 'ईंटें, मनके तथा अस्थियां (हड़प्पा सभ्यता)' },
                            { id: '12-his-u2', number: 2, name: 'राजा, किसान और नगर' },
                            { id: '12-his-u3', number: 3, name: 'बंधुत्व, जाति तथा वर्ग' },
                            { id: '12-his-u4', number: 4, name: 'विचारक, विश्वास और इमारतें' },
                            { id: '12-his-u5', number: 5, name: 'भक्ति-सूफी परंपराएँ' },
                            { id: '12-his-u6', number: 6, name: '1857 का विद्रोह एवं राष्ट्रीय आंदोलन' }
                        ]
                    },
                    {
                        id: 'geography12',
                        name: 'भूगोल (Geography)',
                        icon: 'fa-map-location-dot',
                        hasBranches: false,
                        units: [
                            { id: '12-geo-u1', number: 1, name: 'मानव भूगोल के मूल सिद्धांत' },
                            { id: '12-geo-u2', number: 2, name: 'विश्व जनसंख्या: वितरण, घनत्व और वृद्धि' },
                            { id: '12-geo-u3', number: 3, name: 'मानव विकास एवं प्राथमिक/द्वितीयक क्रियाएँ' },
                            { id: '12-geo-u4', number: 4, name: 'भारत: लोग और अर्थव्यवस्था' }
                        ]
                    },
                    {
                        id: 'polsci12',
                        name: 'राजनीति विज्ञान (Pol Science)',
                        icon: 'fa-scale-balanced',
                        hasBranches: false,
                        units: [
                            { id: '12-pol-u1', number: 1, name: 'शीत युद्ध का दौर एवं दो ध्रुवीयता का अंत' },
                            { id: '12-pol-u2', number: 2, name: 'अंतरराष्ट्रीय संगठन एवं समकालीन विश्व' },
                            { id: '12-pol-u3', number: 3, name: 'राष्ट्र निर्माण की चुनौतियाँ' },
                            { id: '12-pol-u4', number: 4, name: 'भारत के विदेश संबंध एवं लोकतांत्रिक व्यवस्था' }
                        ]
                    },
                    {
                        id: 'economics12',
                        name: 'अर्थशास्त्र (Economics)',
                        icon: 'fa-chart-line',
                        hasBranches: false,
                        units: [
                            { id: '12-eco-u1', number: 1, name: 'व्यष्टि अर्थशास्त्र: परिचय एवं उपभोक्ता व्यवहार' },
                            { id: '12-eco-u2', number: 2, name: 'उत्पादन एवं लागत, बाजार संतुलन' },
                            { id: '12-eco-u3', number: 3, name: 'राष्ट्रीय आय का लेखांकन' },
                            { id: '12-eco-u4', number: 4, name: 'मुद्रा और बैंकिंग एवं सरकारी बजट' }
                        ]
                    },
                    {
                        id: 'hindi12',
                        name: 'हिंदी (100 Marks)',
                        icon: 'fa-feather-pointed',
                        hasBranches: false,
                        units: [
                            { id: '12-hin-u1', number: 1, name: 'दिगंत भाग-2 (गद्य खण्ड)' },
                            { id: '12-hin-u2', number: 2, name: 'दिगंत भाग-2 (पद्य खण्ड)' },
                            { id: '12-hin-u3', number: 3, name: 'हिंदी व्याकरण एवं निबंध/पत्र लेखन' }
                        ]
                    },
                    {
                        id: 'english12',
                        name: 'अंग्रेजी (100 Marks)',
                        icon: 'fa-language',
                        hasBranches: false,
                        units: [
                            { id: '12-eng-u1', number: 1, name: 'Rainbow Part-2 (Prose & Poetry)' },
                            { id: '12-eng-u2', number: 2, name: 'Story of English & Grammar' }
                        ]
                    },
                    {
                        id: 'sociology12',
                        name: 'समाजशास्त्र (Sociology)',
                        icon: 'fa-users',
                        hasBranches: false,
                        units: [
                            { id: '12-soc-u1', number: 1, name: 'भारतीय समाज का परिचय एवं जनसांख्यिकीय संरचना' },
                            { id: '12-soc-u2', number: 2, name: 'सामाजिक संस्थाएँ एवं भारत में सामाजिक परिवर्तन' }
                        ]
                    },
                    {
                        id: 'psychology12',
                        name: 'मनोविज्ञान (Psychology)',
                        icon: 'fa-brain',
                        hasBranches: false,
                        units: [
                            { id: '12-psy-u1', number: 1, name: 'मनोवैज्ञानिक गुणों में विभिन्नताएँ एवं व्यक्तित्व' },
                            { id: '12-psy-u2', number: 2, name: 'जीवन की चुनौतियों का सामना एवं मनोविकार' }
                        ]
                    },
                    {
                        id: 'urdu12',
                        name: 'उर्दू (Urdu)',
                        icon: 'fa-moon',
                        hasBranches: true,
                        branches: [
                            {
                                id: 'urdu12-main',
                                name: 'उर्दू (Urdu — कहकशाँ भाग-2)',
                                icon: 'fa-moon',
                                color: '#059669',
                                units: [
                                    { id: '12-urd-u1', number: 1, name: 'कहकशाँ भाग-2 (नस्र / गद्य खण्ड)' },
                                    { id: '12-urd-u2', number: 2, name: 'कहकशाँ भाग-2 (नज़्म व ग़ज़ल / काव्य खण्ड)' },
                                    { id: '12-urd-u3', number: 3, name: 'उर्दू क़वायद एवं मज़मून/ख़त लेखन' }
                                ]
                            },
                            {
                                id: 'urdu12-hindi',
                                name: 'हिंदी — Non-Hindi (50/100 Marks)',
                                icon: 'fa-book-open',
                                color: '#f59e0b',
                                units: [
                                    { id: '12-nhin-u1', number: 1, name: 'हिंदी (Non-Hindi) गद्य एवं पद्य खण्ड' },
                                    { id: '12-nhin-u2', number: 2, name: 'हिंदी व्याकरण एवं निबंध/पत्र लेखन' }
                                ]
                            }
                        ]
                    }
                ]
            },

            // =================================================================
            // CLASS 9 (BSEB 9th)
            // =================================================================
            {
                id: '9',
                name: 'कक्षा 9 (9th)',
                shortName: 'Class 9',
                icon: 'fa-book',
                subjects: [
                    {
                        id: 'science9',
                        name: 'विज्ञान (Science)',
                        icon: 'fa-flask',
                        hasBranches: true,
                        branches: [
                            {
                                id: 'physics9',
                                name: 'भौतिकी (Physics)',
                                icon: 'fa-atom',
                                color: '#3b82f6',
                                units: [
                                    { id: '9-sci-phy-u1', number: 1, name: 'विज्ञान और मापन' },
                                    { id: '9-sci-phy-u2', number: 2, name: 'गति एवं बल तथा गति के नियम' },
                                    { id: '9-sci-phy-u3', number: 3, name: 'गुरुत्वाकर्षण, कार्य तथा ऊर्जा' },
                                    { id: '9-sci-phy-u4', number: 4, name: 'ध्वनि (Sound)' }
                                ]
                            },
                            {
                                id: 'chemistry9',
                                name: 'रसायन शास्त्र (Chemistry)',
                                icon: 'fa-vials',
                                color: '#8b5cf6',
                                units: [
                                    { id: '9-sci-che-u1', number: 1, name: 'हमारे आस-पास के पदार्थ' },
                                    { id: '9-sci-che-u2', number: 2, name: 'क्या हमारे आस-पास के पदार्थ शुद्ध हैं?' },
                                    { id: '9-sci-che-u3', number: 3, name: 'परमाणु एवं अणु' },
                                    { id: '9-sci-che-u4', number: 4, name: 'परमाणु की संरचना' }
                                ]
                            },
                            {
                                id: 'biology9',
                                name: 'जीव विज्ञान (Biology)',
                                icon: 'fa-dna',
                                color: '#10b981',
                                units: [
                                    { id: '9-sci-bio-u1', number: 1, name: 'जीवन की मौलिक इकाई (कोशिका)' },
                                    { id: '9-sci-bio-u2', number: 2, name: 'ऊतक (Tissues)' },
                                    { id: '9-sci-bio-u3', number: 3, name: 'जीवों में विविधता' },
                                    { id: '9-sci-bio-u4', number: 4, name: 'हम बीमार क्यों होते हैं?' }
                                ]
                            }
                        ]
                    },
                    {
                        id: 'math9',
                        name: 'गणित (Mathematics)',
                        icon: 'fa-calculator',
                        hasBranches: false,
                        units: [
                            { id: '9-math-u1', number: 1, name: 'संख्या पद्धति एवं बहुपद' },
                            { id: '9-math-u2', number: 2, name: 'निर्देशांक ज्यामिति एवं दो चर वाले समीकरण' },
                            { id: '9-math-u3', number: 3, name: 'रेखाएँ और कोण, त्रिभुज, चतुर्भुज' },
                            { id: '9-math-u4', number: 4, name: 'हीरोन का सूत्र, क्षेत्रफल और आयतन' },
                            { id: '9-math-u5', number: 5, name: 'सांख्यिकी एवं प्रायिकता' }
                        ]
                    },
                    {
                        id: 'sst9',
                        name: 'सामाजिक विज्ञान (SST)',
                        icon: 'fa-globe',
                        hasBranches: false,
                        units: [
                            { id: '9-sst-u1', number: 1, name: 'इतिहास: फ्रांसीसी क्रांति एवं विश्व इतिहास' },
                            { id: '9-sst-u2', number: 2, name: 'भूगोल: भारत का आकार और स्थिति' },
                            { id: '9-sst-u3', number: 3, name: 'नागरिक शास्त्र: लोकतंत्र का परिचय' },
                            { id: '9-sst-u4', number: 4, name: 'अर्थशास्त्र: बिहार की अर्थव्यवस्था' }
                        ]
                    },
                    {
                        id: 'hindi9',
                        name: 'हिंदी (Hindi)',
                        icon: 'fa-book-open',
                        hasBranches: false,
                        units: [
                            { id: '9-hin-u1', number: 1, name: 'गोधूलि भाग-1 एवं वर्णिका भाग-1' },
                            { id: '9-hin-u2', number: 2, name: 'हिंदी व्याकरण एवं रचना' }
                        ]
                    },
                    {
                        id: 'sanskrit9',
                        name: 'संस्कृत (Sanskrit)',
                        icon: 'fa-scroll',
                        hasBranches: false,
                        units: [
                            { id: '9-san-u1', number: 1, name: 'पीयूषम् भाग-1 (गद्य व पद्य)' },
                            { id: '9-san-u2', number: 2, name: 'संस्कृत व्याकरण एवं अनुवाद' }
                        ]
                    },
                    {
                        id: 'english9',
                        name: 'अंग्रेजी (English)',
                        icon: 'fa-language',
                        hasBranches: false,
                        units: [
                            { id: '9-eng-u1', number: 1, name: 'Panorama Part-1 (Prose & Poetry)' },
                            { id: '9-eng-u2', number: 2, name: 'English Grammar & Composition' }
                        ]
                    },
                    {
                        id: 'urdu9',
                        name: 'उर्दू (Urdu)',
                        icon: 'fa-moon',
                        hasBranches: true,
                        branches: [
                            {
                                id: 'urdu9-main',
                                name: 'उर्दू (Urdu — दरख़्शाँ भाग-1)',
                                icon: 'fa-moon',
                                color: '#059669',
                                units: [
                                    { id: '9-urd-u1', number: 1, name: 'दरख़्शाँ भाग-1 एवं रोशनी भाग-1' },
                                    { id: '9-urd-u2', number: 2, name: 'उर्दू क़वायद एवं रचना' }
                                ]
                            },
                            {
                                id: 'urdu9-hindi',
                                name: 'हिंदी — Non-Hindi (किसलय भाग-2)',
                                icon: 'fa-book-open',
                                color: '#f59e0b',
                                units: [
                                    { id: '9-nhin-u1', number: 1, name: 'किसलय भाग-2 (Non-Hindi संपूर्ण पाठ)' },
                                    { id: '9-nhin-u2', number: 2, name: 'हिंदी व्याकरण' }
                                ]
                            }
                        ]
                    }
                ]
            },

            // =================================================================
            // CLASS 8 (BSEB 8th)
            // =================================================================
            {
                id: '8',
                name: 'कक्षा 8 (8th)',
                shortName: 'Class 8',
                icon: 'fa-pencil-alt',
                subjects: [
                    {
                        id: 'science8',
                        name: 'विज्ञान (Science)',
                        icon: 'fa-flask',
                        hasBranches: false,
                        units: [
                            { id: '8-sci-u1', number: 1, name: 'दहन और ज्वाला' },
                            { id: '8-sci-u2', number: 2, name: 'तड़ित और भूकम्प: प्रकृति के दो भयानक रूप' },
                            { id: '8-sci-u3', number: 3, name: 'फसल उत्पादन एवं प्रबंधन' },
                            { id: '8-sci-u4', number: 4, name: 'कोशिका एवं सूक्ष्मजीवों का संसार' },
                            { id: '8-sci-u5', number: 5, name: 'बल, दाब, ध्वनि एवं प्रकाश' }
                        ]
                    },
                    {
                        id: 'math8',
                        name: 'गणित (Mathematics)',
                        icon: 'fa-calculator',
                        hasBranches: false,
                        units: [
                            { id: '8-math-u1', number: 1, name: 'परिमेय संख्याएँ एवं एक चर वाले रैखिक समीकरण' },
                            { id: '8-math-u2', number: 2, name: 'वर्ग और वर्गमूल, घन और घनमूल' },
                            { id: '8-math-u3', number: 3, name: 'बीजीय व्यंजक एवं सर्वसमिकाएँ' },
                            { id: '8-math-u4', number: 4, name: 'राशियों की तुलना एवं क्षेत्रमिति' }
                        ]
                    },
                    {
                        id: 'sst8',
                        name: 'सामाजिक विज्ञान (SST)',
                        icon: 'fa-globe',
                        hasBranches: false,
                        units: [
                            { id: '8-sst-u1', number: 1, name: 'अतीत से वर्तमान (इतिहास)' },
                            { id: '8-sst-u2', number: 2, name: 'हमारी दुनिया (भूगोल)' },
                            { id: '8-sst-u3', number: 3, name: 'सामाजिक, आर्थिक एवं राजनीतिक जीवन' }
                        ]
                    },
                    {
                        id: 'hindi8',
                        name: 'हिंदी (Hindi)',
                        icon: 'fa-book-open',
                        hasBranches: false,
                        units: [
                            { id: '8-hin-u1', number: 1, name: 'किसलय भाग-3 (संपूर्ण पाठ)' },
                            { id: '8-hin-u2', number: 2, name: 'हिंदी व्याकरण' }
                        ]
                    },
                    {
                        id: 'sanskrit8',
                        name: 'संस्कृत (Sanskrit)',
                        icon: 'fa-scroll',
                        hasBranches: false,
                        units: [
                            { id: '8-san-u1', number: 1, name: 'अमृता भाग-3 (पाठ्यपुस्तक एवं व्याकरण)' }
                        ]
                    },
                    {
                        id: 'english8',
                        name: 'अंग्रेजी (English)',
                        icon: 'fa-language',
                        hasBranches: false,
                        units: [
                            { id: '8-eng-u1', number: 1, name: 'Radiance Part-3 & Grammar' }
                        ]
                    },
                    {
                        id: 'urdu8',
                        name: 'उर्दू (Urdu)',
                        icon: 'fa-moon',
                        hasBranches: true,
                        branches: [
                            {
                                id: 'urdu8-main',
                                name: 'उर्दू (Urdu — फ़रोज़ान-ए-उर्दू भाग-3)',
                                icon: 'fa-moon',
                                color: '#059669',
                                units: [
                                    { id: '8-urd-u1', number: 1, name: 'फ़रोज़ान-ए-उर्दू भाग-3 (पाठ्यपुस्तक एवं क़वायद)' }
                                ]
                            },
                            {
                                id: 'urdu8-hindi',
                                name: 'हिंदी — Non-Hindi (किसलय भाग-3)',
                                icon: 'fa-book-open',
                                color: '#f59e0b',
                                units: [
                                    { id: '8-nhin-u1', number: 1, name: 'किसलय भाग-3 (Non-Hindi संपूर्ण पाठ एवं व्याकरण)' }
                                ]
                            }
                        ]
                    }
                ]
            },

            // =================================================================
            // CLASS 7 (BSEB 7th)
            // =================================================================
            {
                id: '7',
                name: 'कक्षा 7 (7th)',
                shortName: 'Class 7',
                icon: 'fa-bookmark',
                subjects: [
                    {
                        id: 'science7',
                        name: 'विज्ञान (Science)',
                        icon: 'fa-flask',
                        hasBranches: false,
                        units: [
                            { id: '7-sci-u1', number: 1, name: 'पादपों एवं जंतुओं में पोषण' },
                            { id: '7-sci-u2', number: 2, name: 'ऊष्मा, अम्ल, क्षारक एवं लवण' },
                            { id: '7-sci-u3', number: 3, name: 'गति एवं समय, प्रकाश' },
                            { id: '7-sci-u4', number: 4, name: 'जल और जंगल, मौसम एवं जलवायु' }
                        ]
                    },
                    {
                        id: 'math7',
                        name: 'गणित (Mathematics)',
                        icon: 'fa-calculator',
                        hasBranches: false,
                        units: [
                            { id: '7-math-u1', number: 1, name: 'पूर्णांक, भिन्न एवं दशमलव' },
                            { id: '7-math-u2', number: 2, name: 'आँकड़ों का प्रबंधन एवं सरल समीकरण' },
                            { id: '7-math-u3', number: 3, name: 'रेखा एवं कोण, त्रिभुज एवं प्रतिशत' }
                        ]
                    },
                    {
                        id: 'sst7',
                        name: 'सामाजिक विज्ञान (SST)',
                        icon: 'fa-globe',
                        hasBranches: false,
                        units: [
                            { id: '7-sst-u1', number: 1, name: 'अतीत से वर्तमान (इतिहास)' },
                            { id: '7-sst-u2', number: 2, name: 'हमारी दुनिया (भूगोल)' },
                            { id: '7-sst-u3', number: 3, name: 'सामाजिक, आर्थिक एवं राजनीतिक जीवन' }
                        ]
                    },
                    {
                        id: 'hindi7',
                        name: 'हिंदी (Hindi)',
                        icon: 'fa-book-open',
                        hasBranches: false,
                        units: [
                            { id: '7-hin-u1', number: 1, name: 'किसलय भाग-2 एवं व्याकरण' }
                        ]
                    },
                    {
                        id: 'sanskrit7',
                        name: 'संस्कृत (Sanskrit)',
                        icon: 'fa-scroll',
                        hasBranches: false,
                        units: [
                            { id: '7-san-u1', number: 1, name: 'अमृता भाग-2 (पाठ्यपुस्तक एवं व्याकरण)' }
                        ]
                    },
                    {
                        id: 'english7',
                        name: 'अंग्रेजी (English)',
                        icon: 'fa-language',
                        hasBranches: false,
                        units: [
                            { id: '7-eng-u1', number: 1, name: 'Radiance Part-2 & Grammar' }
                        ]
                    },
                    {
                        id: 'urdu7',
                        name: 'उर्दू (Urdu)',
                        icon: 'fa-moon',
                        hasBranches: true,
                        branches: [
                            {
                                id: 'urdu7-main',
                                name: 'उर्दू (Urdu — फ़रोज़ान-ए-उर्दू भाग-2)',
                                icon: 'fa-moon',
                                color: '#059669',
                                units: [
                                    { id: '7-urd-u1', number: 1, name: 'फ़रोज़ान-ए-उर्दू भाग-2 (पाठ्यपुस्तक एवं क़वायद)' }
                                ]
                            },
                            {
                                id: 'urdu7-hindi',
                                name: 'हिंदी — Non-Hindi (किसलय भाग-2)',
                                icon: 'fa-book-open',
                                color: '#f59e0b',
                                units: [
                                    { id: '7-nhin-u1', number: 1, name: 'किसलय भाग-2 (Non-Hindi संपूर्ण पाठ एवं व्याकरण)' }
                                ]
                            }
                        ]
                    }
                ]
            },

            // =================================================================
            // CLASS 6 (BSEB 6th)
            // =================================================================
            {
                id: '6',
                name: 'कक्षा 6 (6th)',
                shortName: 'Class 6',
                icon: 'fa-child',
                subjects: [
                    {
                        id: 'science6',
                        name: 'विज्ञान (Science)',
                        icon: 'fa-flask',
                        hasBranches: false,
                        units: [
                            { id: '6-sci-u1', number: 1, name: 'भोजन कहाँ से आता है & भोजन के घटक' },
                            { id: '6-sci-u2', number: 2, name: 'तन्तु से वस्त्र & पदार्थों का पृथक्करण' },
                            { id: '6-sci-u3', number: 3, name: 'पौधों को जानिए & सजीव व उनका परिवेश' },
                            { id: '6-sci-u4', number: 4, name: 'गति एवं दूरी मापन, प्रकाश एवं छाया' }
                        ]
                    },
                    {
                        id: 'math6',
                        name: 'गणित (Mathematics)',
                        icon: 'fa-calculator',
                        hasBranches: false,
                        units: [
                            { id: '6-math-u1', number: 1, name: 'अपनी संख्याओं की जानकारी & पूर्ण संख्याएँ' },
                            { id: '6-math-u2', number: 2, name: 'पूर्णांक, भिन्न एवं दशमलव' },
                            { id: '6-math-u3', number: 3, name: 'आधारभूत ज्यामितीय अवधारणाएँ एवं क्षेत्रमिति' }
                        ]
                    },
                    {
                        id: 'sst6',
                        name: 'सामाजिक विज्ञान (SST)',
                        icon: 'fa-globe',
                        hasBranches: false,
                        units: [
                            { id: '6-sst-u1', number: 1, name: 'अतीत से वर्तमान (इतिहास)' },
                            { id: '6-sst-u2', number: 2, name: 'हमारी दुनिया (भूगोल)' },
                            { id: '6-sst-u3', number: 3, name: 'सामाजिक, आर्थिक एवं राजनीतिक जीवन' }
                        ]
                    },
                    {
                        id: 'hindi6',
                        name: 'हिंदी (Hindi)',
                        icon: 'fa-book-open',
                        hasBranches: false,
                        units: [
                            { id: '6-hin-u1', number: 1, name: 'किसलय भाग-1 एवं व्याकरण' }
                        ]
                    },
                    {
                        id: 'sanskrit6',
                        name: 'संस्कृत (Sanskrit)',
                        icon: 'fa-scroll',
                        hasBranches: false,
                        units: [
                            { id: '6-san-u1', number: 1, name: 'अमृता भाग-1 (पाठ्यपुस्तक एवं व्याकरण)' }
                        ]
                    },
                    {
                        id: 'english6',
                        name: 'अंग्रेजी (English)',
                        icon: 'fa-language',
                        hasBranches: false,
                        units: [
                            { id: '6-eng-u1', number: 1, name: 'Radiance Part-1 & Grammar' }
                        ]
                    },
                    {
                        id: 'urdu6',
                        name: 'उर्दू (Urdu)',
                        icon: 'fa-moon',
                        hasBranches: true,
                        branches: [
                            {
                                id: 'urdu6-main',
                                name: 'उर्दू (Urdu — फ़रोज़ान-ए-उर्दू भाग-1)',
                                icon: 'fa-moon',
                                color: '#059669',
                                units: [
                                    { id: '6-urd-u1', number: 1, name: 'फ़रोज़ान-ए-उर्दू भाग-1 (पाठ्यपुस्तक एवं क़वायद)' }
                                ]
                            },
                            {
                                id: 'urdu6-hindi',
                                name: 'हिंदी — Non-Hindi (किसलय भाग-1)',
                                icon: 'fa-book-open',
                                color: '#f59e0b',
                                units: [
                                    { id: '6-nhin-u1', number: 1, name: 'किसलय भाग-1 (Non-Hindi संपूर्ण पाठ एवं व्याकरण)' }
                                ]
                            }
                        ]
                    }
                ]
            }
        ],

        notes: [],

        quizzes: []
    };

    const CLOUD_UPDATED_KEY = 'djcc_cloud_updated_at_v4';
    const ATTEMPTS_KEY = 'djcc_attempts_v1';
    const STUDENT_PROFILE_KEY = 'djcc_student_profile_v1';
    const ATTEMPT_PREFIX = 'att-';
    const NOTE_PREFIX = 'nt-';
    const IDB_NAME = 'djcc_cache_db';
    const IDB_STORE = 'kv';
    const IDB_MAIN_KEY = 'main_v3';

    let _memData = null;
    let _inflightSync = null;
    let _memAttempts = null;
    let _pushInFlight = false;
    let _pendingPushData = null;
    let _pushWaiters = [];
    let _lastLsSaveOk = false;

    function safeLsGet(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }
    function safeLsSet(key, val) {
        try { localStorage.setItem(key, val); return true; } catch (e) { return false; }
    }
    function safeLsRemove(key) {
        try { localStorage.removeItem(key); } catch (e) {}
    }

    function openCacheDb() {
        return new Promise(function (resolve) {
            try {
                if (typeof indexedDB === 'undefined' || !indexedDB) { resolve(null); return; }
                var req = indexedDB.open(IDB_NAME, 1);
                req.onupgradeneeded = function (ev) {
                    var db = ev.target.result;
                    if (!db.objectStoreNames.contains(IDB_STORE)) {
                        db.createObjectStore(IDB_STORE);
                    }
                };
                req.onsuccess = function (ev) { resolve(ev.target.result); };
                req.onerror = function () { resolve(null); };
            } catch (e) {
                resolve(null);
            }
        });
    }

    function idbGetMain() {
        return openCacheDb().then(function (db) {
            if (!db) return null;
            return new Promise(function (resolve) {
                try {
                    var tx = db.transaction(IDB_STORE, 'readonly');
                    var store = tx.objectStore(IDB_STORE);
                    var req = store.get(IDB_MAIN_KEY);
                    req.onsuccess = function () { resolve(req.result || null); };
                    req.onerror = function () { resolve(null); };
                } catch (e) {
                    resolve(null);
                }
            });
        });
    }

    function idbSetMain(data, updatedAt) {
        return openCacheDb().then(function (db) {
            if (!db) return false;
            return new Promise(function (resolve) {
                try {
                    var tx = db.transaction(IDB_STORE, 'readwrite');
                    var store = tx.objectStore(IDB_STORE);
                    var req = store.put({ data: data, updated_at: updatedAt || '' }, IDB_MAIN_KEY);
                    req.onsuccess = function () { resolve(true); };
                    req.onerror = function () { resolve(false); };
                } catch (e) {
                    resolve(false);
                }
            });
        });
    }

    function deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function fetchWithTimeout(url, options, timeoutMs) {
        var ms = timeoutMs || 10000;
        if (typeof AbortController !== 'function') {
            return fetch(url, options);
        }
        var controller = new AbortController();
        var timer = setTimeout(function () {
            try { controller.abort(); } catch (e) {}
        }, ms);
        var opts = Object.assign({}, options || {}, { signal: controller.signal });
        return fetch(url, opts).then(function (res) {
            clearTimeout(timer);
            return res;
        }, function (err) {
            clearTimeout(timer);
            throw err;
        });
    }

    var SHARE_PRESETS = [
        {
            key: 'c8-hindi',
            shortLabel: 'Class 8 Hindi',
            label: 'Class 8 → हिंदी (Hindi — किसलय भाग-3)',
            classId: '8',
            subjectId: 'hindi8',
            branchId: '',
            unitId: '8-hin-u1'
        },
        {
            key: 'c8-urdu-hindi',
            shortLabel: 'Class 8 Non-Hindi',
            label: 'Class 8 → उर्दू (Non-Hindi — किसलय भाग-3)',
            classId: '8',
            subjectId: 'urdu8',
            branchId: 'urdu8-hindi',
            unitId: '8-nhin-u1'
        },
        {
            key: 'c10-nonhindi',
            shortLabel: 'Class 10 Non-Hindi',
            label: 'Class 10 → Non-Hindi (किसलय भाग-3)',
            classId: '10',
            subjectId: 'urdu',
            branchId: 'urdu10-hindi',
            unitId: '10-nhin-u1'
        }
    ];

    function getEffectiveAlsoShowIn(item) {
        if (!item) return [];
        if (Array.isArray(item.alsoShowIn)) return item.alsoShowIn;
        // Default: every Class 10 Non-Hindi (किसलय भाग-3) quiz/note is automatically
        // shared with Class 8 Hindi (किसलय भाग-3) & Class 8 Non-Hindi until explicitly unchecked.
        if (item.classId === '10' && item.subjectId === 'urdu' && item.branchId === 'urdu10-hindi') {
            return [
                { classId: '8', subjectId: 'hindi8', branchId: '', unitId: '8-hin-u1' },
                { classId: '8', subjectId: 'urdu8', branchId: 'urdu8-hindi', unitId: '8-nhin-u1' }
            ];
        }
        return [];
    }

    function getItemTargetForSelection(item, classId, subjectId, branchId) {
        if (!item) return null;
        if (item.classId === classId && item.subjectId === subjectId) {
            if (!branchId || !item.branchId || item.branchId === branchId) {
                return {
                    isShared: false,
                    unitId: item.unitId || '',
                    branchId: item.branchId || '',
                    primaryClassId: item.classId
                };
            }
        }
        var shared = getEffectiveAlsoShowIn(item);
        for (var i = 0; i < shared.length; i++) {
            var t = shared[i];
            if (!t) continue;
            if (t.classId === classId && t.subjectId === subjectId) {
                if (!branchId || !t.branchId || t.branchId === branchId) {
                    return {
                        isShared: true,
                        unitId: t.unitId || '',
                        branchId: t.branchId || '',
                        primaryClassId: item.classId
                    };
                }
            }
        }
        return null;
    }

    function itemMatchesClass(item, classId) {
        if (!item) return false;
        if (item.classId === classId) return true;
        var shared = getEffectiveAlsoShowIn(item);
        for (var i = 0; i < shared.length; i++) {
            if (shared[i] && shared[i].classId === classId) return true;
        }
        return false;
    }

    function getSharedSummaryLabels(item) {
        var shared = getEffectiveAlsoShowIn(item);
        var out = [];
        for (var i = 0; i < shared.length; i++) {
            var t = shared[i];
            if (!t) continue;
            var matched = null;
            for (var p = 0; p < SHARE_PRESETS.length; p++) {
                var pr = SHARE_PRESETS[p];
                if (pr.classId === t.classId && pr.subjectId === t.subjectId && (pr.branchId || '') === (t.branchId || '')) {
                    matched = pr.shortLabel;
                    break;
                }
            }
            out.push(matched || ('Class ' + t.classId));
        }
        return out;
    }

    function ensureDefaultSubjects(data) {
        if (!data || !Array.isArray(data.classes)) return false;
        var changed = false;
        for (var i = 0; i < DEFAULT_DATA.classes.length; i++) {
            var defCls = DEFAULT_DATA.classes[i];
            var targetCls = null;
            for (var j = 0; j < data.classes.length; j++) {
                if (data.classes[j] && data.classes[j].id === defCls.id) {
                    targetCls = data.classes[j];
                    break;
                }
            }
            if (!targetCls || !Array.isArray(targetCls.subjects)) continue;
            for (var s = 0; s < defCls.subjects.length; s++) {
                var defSubj = defCls.subjects[s];
                // Only auto-append newly introduced subjects (such as Bihar Board Urdu + Non-Hindi)
                // without overwriting or restoring any existing/customized subject.
                if (defSubj.id.indexOf('urdu') !== 0) continue;
                var exists = false;
                for (var k = 0; k < targetCls.subjects.length; k++) {
                    var cur = targetCls.subjects[k];
                    if (!cur) continue;
                    var cname = String(cur.name || '').toLowerCase();
                    if (cur.id === defSubj.id || String(cur.id || '').indexOf('urdu') === 0 || cname.indexOf('urdu') !== -1 || cname.indexOf('उर्दू') !== -1) {
                        exists = true;
                        // Non-destructively upgrade default Class 10 'urdu' display to 'Non-Hindi (किसलय)'
                        if (defCls.id === '10' && cur.id === 'urdu') {
                            if (cur.name === 'उर्दू (Urdu)') {
                                cur.name = 'Non-Hindi (किसलय)';
                                cur.icon = 'fa-book-open';
                                changed = true;
                            }
                            if (Array.isArray(cur.branches) && cur.branches.length >= 2) {
                                if (cur.branches[0] && cur.branches[0].id === 'urdu10-main' && cur.branches[1] && cur.branches[1].id === 'urdu10-hindi') {
                                    var tmpBr = cur.branches[0];
                                    cur.branches[0] = cur.branches[1];
                                    cur.branches[1] = tmpBr;
                                    changed = true;
                                }
                            }
                            if (Array.isArray(cur.branches)) {
                                for (var b = 0; b < cur.branches.length; b++) {
                                    var br = cur.branches[b];
                                    if (br && br.id === 'urdu10-hindi') {
                                        if (br.name === 'हिंदी — Non-Hindi (किसलय भाग-3)') {
                                            br.name = 'किसलय भाग-3 (Non-Hindi — 100 Marks)';
                                            changed = true;
                                        }
                                        if (Array.isArray(br.units)) {
                                            for (var u = 0; u < br.units.length; u++) {
                                                if (br.units[u] && br.units[u].id === '10-nhin-u1' && br.units[u].name === 'किसलय भाग-3 (गद्य खण्ड — ईदगाह, बालगोबिन भगत आदि)') {
                                                    br.units[u].name = 'किसलय भाग-3 (संपूर्ण पाठ — गद्य व पद्य)';
                                                    changed = true;
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        break;
                    }
                }
                if (!exists) {
                    targetCls.subjects.push(deepClone(defSubj));
                    changed = true;
                }
            }
        }
        return changed;
    }

    function loadData() {
        if (_memData) return _memData;
        try {
            var raw = safeLsGet(STORAGE_KEY);
            if (!raw) {
                var seeded = deepClone(DEFAULT_DATA);
                _memData = seeded;
                safeLsSet(STORAGE_KEY, JSON.stringify(seeded));
                return seeded;
            }
            var parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.classes) || !Array.isArray(parsed.notes) || !Array.isArray(parsed.quizzes)) {
                throw new Error('Invalid stored schema');
            }
            if (ensureDefaultSubjects(parsed)) {
                safeLsSet(STORAGE_KEY, JSON.stringify(parsed));
            }
            _memData = parsed;
            return parsed;
        } catch (err) {
            console.warn('Resetting DJCC data store to defaults:', err);
            var fallback = deepClone(DEFAULT_DATA);
            _memData = fallback;
            safeLsSet(STORAGE_KEY, JSON.stringify(fallback));
            return fallback;
        }
    }

    function dispatchSyncStatus(state, message) {
        try {
            window.dispatchEvent(new CustomEvent('djcc:sync', { detail: { state: state, message: message } }));
        } catch (e) {
            // ignore in non-browser environments
        }
    }

    function supabaseHeaders(extra) {
        var h = {
            apikey: SUPABASE_KEY,
            Authorization: 'Bearer ' + SUPABASE_KEY
        };
        if (extra) {
            Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
        }
        return h;
    }

    function saveLocalMain(data, updatedIso) {
        _memData = data;
        var lsOk = false;
        try {
            lsOk = safeLsSet(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            lsOk = false;
        }
        _lastLsSaveOk = lsOk;
        if (lsOk) {
            if (updatedIso) safeLsSet(CLOUD_UPDATED_KEY, updatedIso);
        } else {
            // CRITICAL: Never keep a stale CLOUD_UPDATED_KEY pointing at a smaller old localStorage snapshot!
            safeLsRemove(CLOUD_UPDATED_KEY);
        }
        idbSetMain(data, updatedIso || '');
        return lsOk;
    }

    function mergeNotesList(mainNotes, atomicRows) {
        var list = Array.isArray(mainNotes) ? mainNotes.slice() : [];
        if (!Array.isArray(atomicRows) || atomicRows.length === 0) return list;

        var byId = {};
        var order = [];
        for (var i = 0; i < list.length; i++) {
            var n = list[i];
            if (!n || !n.id) continue;
            byId[n.id] = n;
            order.push(n.id);
        }

        var newlyAdded = [];
        for (var j = 0; j < atomicRows.length; j++) {
            var row = atomicRows[j];
            if (!row || !row.payload) continue;
            var rec = row.payload;
            var nid = rec.id || (String(row.id || '').indexOf(NOTE_PREFIX) === 0 ? String(row.id).slice(NOTE_PREFIX.length) : '');
            if (!nid) continue;
            var rowTs = String(rec.updatedAt || row.updated_at || '');
            var existing = byId[nid];
            var existingTs = existing ? String(existing.updatedAt || '') : '';

            if (rec.deleted) {
                if (!existing || !existingTs || rowTs >= existingTs) {
                    delete byId[nid];
                }
                continue;
            }

            if (!existing) {
                var fresh = Object.assign({}, rec, { id: nid, updatedAt: rowTs || rec.updatedAt || '' });
                byId[nid] = fresh;
                newlyAdded.push(fresh);
            } else if (!existingTs || rowTs >= existingTs) {
                byId[nid] = Object.assign({}, existing, rec, { id: nid, updatedAt: rowTs || existing.updatedAt || '' });
            }
        }

        var out = [];
        // Keep newest atomic notes at the front (sorted by updatedAt desc)
        newlyAdded.sort(function (a, b) {
            return String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || ''));
        });
        for (var k = 0; k < newlyAdded.length; k++) {
            var addItem = byId[newlyAdded[k].id];
            if (addItem) {
                out.push(addItem);
                delete byId[newlyAdded[k].id];
            }
        }
        for (var m = 0; m < order.length; m++) {
            var oid = order[m];
            if (byId[oid]) {
                out.push(byId[oid]);
                delete byId[oid];
            }
        }
        return out;
    }

    async function fetchAtomicNotes() {
        if (typeof fetch !== 'function') return [];
        try {
            var url = SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE + '?id=like.' + NOTE_PREFIX + '*&select=id,payload,updated_at&order=updated_at.desc';
            var res = await fetchWithTimeout(url, {
                method: 'GET',
                headers: supabaseHeaders({ Accept: 'application/json' }),
                cache: 'no-store'
            }, 20000);
            if (!res.ok) return [];
            var rows = await res.json();
            return Array.isArray(rows) ? rows : [];
        } catch (e) {
            console.warn('Atomic notes fetch skipped:', e);
            return [];
        }
    }

    async function saveNoteAtomic(note) {
        if (!note || !note.id || typeof fetch !== 'function') return false;
        var nowIso = note.updatedAt || new Date().toISOString();
        var rowPayload = Object.assign({}, note, {
            id: note.id,
            updatedAt: nowIso,
            deleted: false
        });
        try {
            var res = await fetchWithTimeout(SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE, {
                method: 'POST',
                headers: supabaseHeaders({
                    'Content-Type': 'application/json',
                    Prefer: 'resolution=merge-duplicates,return=minimal'
                }),
                body: JSON.stringify({
                    id: NOTE_PREFIX + note.id,
                    payload: rowPayload,
                    updated_at: nowIso
                })
            }, 25000);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return true;
        } catch (err) {
            console.warn('Atomic note save failed:', err);
            return false;
        }
    }

    async function deleteNoteAtomic(noteId) {
        if (!noteId || typeof fetch !== 'function') return false;
        var nowIso = new Date().toISOString();
        try {
            var res = await fetchWithTimeout(SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE, {
                method: 'POST',
                headers: supabaseHeaders({
                    'Content-Type': 'application/json',
                    Prefer: 'resolution=merge-duplicates,return=minimal'
                }),
                body: JSON.stringify({
                    id: NOTE_PREFIX + noteId,
                    payload: { id: noteId, deleted: true, updatedAt: nowIso },
                    updated_at: nowIso
                })
            }, 25000);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return true;
        } catch (err) {
            console.warn('Atomic note delete tombstone failed:', err);
            return false;
        }
    }

    async function fetchNoteById(noteId) {
        if (!noteId) return { note: null, data: loadData() };
        var local = loadData();
        var i;
        var found = null;
        for (i = 0; i < (local.notes || []).length; i++) {
            if (local.notes[i] && local.notes[i].id === noteId) {
                found = local.notes[i];
                break;
            }
        }
        if (found) return { note: found, data: local };

        // 1) Check IndexedDB cache (handles >5MB payloads instantly without network!)
        try {
            var idbEntry = await idbGetMain();
            if (idbEntry && idbEntry.data && Array.isArray(idbEntry.data.notes)) {
                for (i = 0; i < idbEntry.data.notes.length; i++) {
                    if (idbEntry.data.notes[i] && idbEntry.data.notes[i].id === noteId) {
                        ensureDefaultSubjects(idbEntry.data);
                        _memData = idbEntry.data;
                        return { note: idbEntry.data.notes[i], data: idbEntry.data };
                    }
                }
            }
        } catch (e) {}

        // 2) Fetch ONLY the single tiny atomic note row (~30-90 KB instead of 6.5 MB!)
        if (typeof fetch === 'function') {
            try {
                var url = SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE + '?id=eq.' + encodeURIComponent(NOTE_PREFIX + noteId) + '&select=id,payload,updated_at';
                var res = await fetchWithTimeout(url, {
                    method: 'GET',
                    headers: supabaseHeaders({ Accept: 'application/json' }),
                    cache: 'no-store'
                }, 15000);
                if (res.ok) {
                    var rows = await res.json();
                    if (Array.isArray(rows) && rows.length > 0 && rows[0].payload) {
                        var rec = rows[0].payload;
                        if (!rec.deleted) {
                            var noteObj = Object.assign({}, rec, { id: rec.id || noteId });
                            return { note: noteObj, data: local };
                        }
                        return { note: null, data: local };
                    }
                }
            } catch (e2) {
                console.warn('Atomic note fetch failed:', e2);
            }
        }

        // 3) Fallback: full cloud sync for legacy notes without an nt-* row yet
        var full = await syncFromCloud();
        var fallbackFound = null;
        for (i = 0; i < (full.notes || []).length; i++) {
            if (full.notes[i] && full.notes[i].id === noteId) {
                fallbackFound = full.notes[i];
                break;
            }
        }
        return { note: fallbackFound, data: full };
    }

    async function performPushRequest(snapshot) {
        dispatchSyncStatus('saving', 'Syncing to Supabase...');
        var nowIso = new Date().toISOString();
        try {
            var res = await fetchWithTimeout(SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE, {
                method: 'POST',
                headers: supabaseHeaders({
                    'Content-Type': 'application/json',
                    Prefer: 'resolution=merge-duplicates,return=minimal'
                }),
                body: JSON.stringify({
                    id: CLOUD_DOC_ID,
                    payload: snapshot,
                    updated_at: nowIso
                })
            }, 60000);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            if (_lastLsSaveOk) {
                safeLsSet(CLOUD_UPDATED_KEY, nowIso);
            } else {
                safeLsRemove(CLOUD_UPDATED_KEY);
            }
            idbSetMain(snapshot, nowIso);
            dispatchSyncStatus('synced', 'Cloud Synced');
            return true;
        } catch (err) {
            console.warn('Supabase push failed (queued/local):', err);
            dispatchSyncStatus('error', 'Cloud Sync Pending (Retry)');
            return false;
        }
    }

    function drainPushQueue() {
        if (_pushInFlight) return;
        if (!_pendingPushData) {
            var waiters = _pushWaiters.slice();
            _pushWaiters = [];
            waiters.forEach(function (w) { w.resolve(true); });
            return;
        }
        _pushInFlight = true;
        var nextData = _pendingPushData;
        var currentWaiters = _pushWaiters.slice();
        _pendingPushData = null;
        _pushWaiters = [];

        performPushRequest(nextData).then(function (ok) {
            _pushInFlight = false;
            currentWaiters.forEach(function (w) { w.resolve(ok); });
            if (_pendingPushData) {
                drainPushQueue();
            }
        });
    }

    function pushToCloud(data) {
        if (typeof fetch !== 'function') return Promise.resolve(false);
        try {
            // Snapshot to avoid mutation while an earlier request is still uploading
            _pendingPushData = deepClone(data);
        } catch (e) {
            _pendingPushData = data;
        }
        return new Promise(function (resolve) {
            _pushWaiters.push({ resolve: resolve });
            drainPushQueue();
        });
    }

    async function syncFromCloud(options) {
        if (typeof fetch !== 'function') return loadData();
        var force = Boolean(options && options.force);
        if (_inflightSync && !force) return _inflightSync;

        var run = (async function () {
            var local = loadData();
            var localUpdated = safeLsGet(CLOUD_UPDATED_KEY) || '';
            var localHasContent = (local.notes || []).length > 0 || (local.quizzes || []).length > 0;
            var cachedIdbEntry = null;

            // Warm-paint instantly from IndexedDB when localStorage couldn't fit the >5MB payload
            if (!force && !localUpdated) {
                try {
                    cachedIdbEntry = await idbGetMain();
                    if (cachedIdbEntry && cachedIdbEntry.data && Array.isArray(cachedIdbEntry.data.classes)) {
                        ensureDefaultSubjects(cachedIdbEntry.data);
                        _memData = cachedIdbEntry.data;
                        local = cachedIdbEntry.data;
                        localHasContent = (local.notes || []).length > 0 || (local.quizzes || []).length > 0;
                        try {
                            window.dispatchEvent(new CustomEvent('djcc:data-updated', { detail: cachedIdbEntry.data }));
                        } catch (e) {}
                    }
                } catch (e) {}
            }

            try {
                // Start tiny atomic notes fetch in parallel with main metadata check
                var atomicPromise = fetchAtomicNotes();
                var metaUpdated = '';

                if (!force) {
                    var metaRes = await fetchWithTimeout(
                        SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE + '?id=eq.' + encodeURIComponent(CLOUD_DOC_ID) + '&select=updated_at',
                        { method: 'GET', headers: supabaseHeaders({ Accept: 'application/json' }), cache: 'no-store' },
                        8000
                    );
                    if (metaRes.ok) {
                        var metaRows = await metaRes.json();
                        if (Array.isArray(metaRows) && metaRows.length > 0) {
                            metaUpdated = metaRows[0].updated_at || '';
                        }
                    }
                }

                // Fast-path 1: localStorage holds the exact latest main snapshot
                if (!force && metaUpdated && localUpdated && localUpdated === metaUpdated && localHasContent) {
                    var fastAtomic = await atomicPromise;
                    if (fastAtomic.length > 0) {
                        var mergedFast = mergeNotesList(local.notes, fastAtomic);
                        local.notes = mergedFast;
                        saveLocalMain(local, metaUpdated);
                        try {
                            window.dispatchEvent(new CustomEvent('djcc:data-updated', { detail: local }));
                        } catch (e) {}
                    }
                    dispatchSyncStatus('synced', 'Cloud Synced (Fast)');
                    return local;
                }

                // Fast-path 2: IndexedDB holds the exact latest main snapshot (solves >5MB localStorage quota!)
                if (!force && metaUpdated) {
                    var idbEntry = cachedIdbEntry || (await idbGetMain());
                    if (idbEntry && idbEntry.updated_at === metaUpdated && idbEntry.data && Array.isArray(idbEntry.data.classes)) {
                        var idbData = idbEntry.data;
                        var idbAtomic = await atomicPromise;
                        idbData.notes = mergeNotesList(idbData.notes, idbAtomic);
                        ensureDefaultSubjects(idbData);
                        _memData = idbData;
                        dispatchSyncStatus('synced', 'Cloud Synced (Fast)');
                        try {
                            window.dispatchEvent(new CustomEvent('djcc:data-updated', { detail: idbData }));
                        } catch (e) {}
                        return idbData;
                    }
                }

                dispatchSyncStatus('saving', 'Loading from Cloud...');
                var res = await fetchWithTimeout(
                    SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE + '?id=eq.' + encodeURIComponent(CLOUD_DOC_ID) + '&select=payload,updated_at',
                    { method: 'GET', headers: supabaseHeaders({ Accept: 'application/json' }), cache: 'no-store' },
                    45000
                );
                if (!res.ok) throw new Error('HTTP ' + res.status);
                var rows = await res.json();
                var atomicRows = await atomicPromise;

                if (Array.isArray(rows) && rows.length > 0 && rows[0].payload && Array.isArray(rows[0].payload.classes)) {
                    var cloudData = rows[0].payload;
                    var cloudUpdated = rows[0].updated_at || new Date().toISOString();
                    var cloudHasContent = (cloudData.notes || []).length > 0 || (cloudData.quizzes || []).length > 0;

                    if (!cloudHasContent && localHasContent) {
                        cloudData = local;
                        cloudData.notes = mergeNotesList(cloudData.notes, atomicRows);
                        await pushToCloud(cloudData);
                        return cloudData;
                    }

                    cloudData.notes = mergeNotesList(cloudData.notes, atomicRows);
                    ensureDefaultSubjects(cloudData);
                    saveLocalMain(cloudData, cloudUpdated);
                    dispatchSyncStatus('synced', 'Cloud Synced');
                    try {
                        window.dispatchEvent(new CustomEvent('djcc:data-updated', { detail: cloudData }));
                    } catch (e) {}
                    return cloudData;
                } else {
                    await pushToCloud(local);
                    return local;
                }
            } catch (err) {
                console.warn('Supabase fetch failed (using cached copy):', err);
                try {
                    var fallbackIdb = await idbGetMain();
                    if (fallbackIdb && fallbackIdb.data && Array.isArray(fallbackIdb.data.classes)) {
                        ensureDefaultSubjects(fallbackIdb.data);
                        _memData = fallbackIdb.data;
                        dispatchSyncStatus('error', 'Offline (Cached)');
                        try {
                            window.dispatchEvent(new CustomEvent('djcc:data-updated', { detail: fallbackIdb.data }));
                        } catch (e) {}
                        return fallbackIdb.data;
                    }
                } catch (e2) {}
                dispatchSyncStatus('error', 'Local Only (Offline)');
                return loadData();
            } finally {
                _inflightSync = null;
            }
        })();

        _inflightSync = run;
        return run;
    }

    function saveData(data, options) {
        saveLocalMain(data, '');
        var skipCloud = options && options.skipCloud;
        if (!skipCloud) {
            return pushToCloud(data);
        }
        return Promise.resolve(true);
    }

    function resetData() {
        var fresh = deepClone(DEFAULT_DATA);
        saveData(fresh);
        return fresh;
    }

    function getAdminPassword() {
        var saved = safeLsGet(ADMIN_KEY_STORAGE);
        return (saved && String(saved).trim()) ? String(saved).trim() : DEFAULT_ADMIN_PASSWORD;
    }

    function setAdminPassword(newPass) {
        return safeLsSet(ADMIN_KEY_STORAGE, String(newPass || '').trim());
    }

    function resetAdminPassword() {
        try { localStorage.removeItem(ADMIN_KEY_STORAGE); } catch (e) {}
        return DEFAULT_ADMIN_PASSWORD;
    }

    function generateId(prefix) {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    }

    function findClass(data, classId) {
        return data.classes.find(c => c.id === classId) || null;
    }

    function findSubject(data, classId, subjectId) {
        const cls = findClass(data, classId);
        if (!cls) return null;
        return cls.subjects.find(s => s.id === subjectId) || null;
    }

    function findBranch(data, classId, subjectId, branchId) {
        const subj = findSubject(data, classId, subjectId);
        if (!subj || !subj.hasBranches || !Array.isArray(subj.branches)) return null;
        return subj.branches.find(b => b.id === branchId) || null;
    }

    function getUnitsForSelection(data, classId, subjectId, branchId) {
        const subj = findSubject(data, classId, subjectId);
        if (!subj) return [];
        if (subj.hasBranches) {
            const br = (subj.branches || []).find(b => b.id === branchId);
            return br ? (br.units || []) : [];
        }
        return subj.units || [];
    }

    const NOTE_CAT_LABELS = {
        unit: 'Unit-Wise',
        full: 'Full Notes',
        model: 'Model Paper',
        pyq: 'PYQ Paper',
        formula: 'Formula Sheet'
    };

    function getUnitBadgeLabel(unit) {
        if (!unit) return '';
        if (typeof unit.customLabel === 'string') {
            return unit.customLabel.trim();
        }
        return 'Unit ' + unit.number;
    }

    function formatUnitFullName(unit) {
        if (!unit) return 'General';
        var badge = getUnitBadgeLabel(unit);
        return badge ? (badge + ': ' + unit.name) : String(unit.name || '');
    }

    function getHierarchyLabels(data, item) {
        var cls = findClass(data, item.classId);
        var subj = findSubject(data, item.classId, item.subjectId);
        var branch = item.branchId ? findBranch(data, item.classId, item.subjectId, item.branchId) : null;
        var units = getUnitsForSelection(data, item.classId, item.subjectId, item.branchId);
        var unit = units.find(function (u) { return u.id === item.unitId; });

        var cat = item.category || 'unit';
        var unitText = 'General';
        if (unit) {
            unitText = formatUnitFullName(unit);
        } else if (cat !== 'unit' && NOTE_CAT_LABELS[cat]) {
            unitText = NOTE_CAT_LABELS[cat];
        }

        var branchText = '';
        if (branch) {
            branchText = branch.name;
        } else if (subj && subj.hasBranches && !item.branchId) {
            branchText = 'Full Subject (संपूर्ण)';
        }

        return {
            className: cls ? cls.shortName : item.classId,
            subjectName: subj ? subj.name : item.subjectId,
            branchName: branchText,
            unitName: unitText
        };
    }

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /**
     * Safely formats scientific, mathematical, and chemical notations:
     * - Powers: 10^8 -> 10<sup>8</sup>, x^2 -> x<sup>2</sup>, 10^(-3) -> 10<sup>-3</sup>, m/s^2 -> m/s<sup>2</sup>
     * - Roots: sqrt(2) -> √2, sqrt(x+1) -> √(x+1)
     * - Subscripts: H2O -> H<sub>2</sub>O, CO2 -> CO<sub>2</sub>, H2SO4 -> H<sub>2</sub>SO<sub>4</sub>, X_2 -> X<sub>2</sub>
     * - Arrows: -> -> →
     */
    function formatScienceText(str) {
        let out = escapeHtml(str);
        // 1. Reaction / implication arrows
        out = out.replace(/--&gt;|-&gt;/g, '→');
        // 2. Square roots: sqrt(expr)
        out = out.replace(/sqrt\(\s*([^)]+?)\s*\)/gi, (_, inner) => {
            return inner.length <= 2 ? `√${inner}` : `√(${inner})`;
        });
        // 3. Explicit braces superscript: ^{...}
        out = out.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>');
        // 4. Parenthesized superscript: ^(-3)
        out = out.replace(/\^\(([^)]+)\)/g, '<sup>$1</sup>');
        // 5. Simple superscript: 10^8, x^2, s^-2, 10^-3
        out = out.replace(/([a-zA-Z0-9)\]])\^(-?[a-zA-Z0-9]+)/g, '$1<sup>$2</sup>');
        // 6. Explicit subscript: _{...} or X_2
        out = out.replace(/_\{([^}]+)\}/g, '<sub>$1</sub>');
        out = out.replace(/([a-zA-Z)\]])_([0-9a-zA-Z]+)/g, '$1<sub>$2</sub>');
        // 7. Common chemical formulas (only whole token matches so normal words/codes are untouched)
        const CHEM_TOKENS = /\b(?:(?:H|Li|Na|K|Mg|Ca|Ba|Fe|Cu|Zn|Al|Ag|Pb|C|N|O|S|P|Cl|Br|I|F|Mn|Cr|Hg|Sn|Au|Pt|Si|B|He|Ne|Ar)(?:\d+)?(?:\([A-Za-z0-9]+\)\d*)*)+\b/g;
        const SINGLE_ELEMENT_DIGITS = /\b([A-Z][a-z]?)(\d+)\b/g;
        out = out.replace(CHEM_TOKENS, (token) => {
            // Only convert if it actually contains digits AND looks like a formula (starts with element, has >=1 letter)
            if (!/\d/.test(token)) return token;
            if (/^Q\d+$/i.test(token)) return token;
            return token.replace(/(\)|[A-Za-z])(\d+)/g, '$1<sub>$2</sub>');
        });
        out = out.replace(SINGLE_ELEMENT_DIGITS, (full, el, num) => {
            if (el === 'Q' || el === 'q') return full;
            if (/^(?:H|He|N|O|F|P|S|Cl|Br|I|C|Na|K|Mg|Ca|Fe|Cu|Zn|Al)$/.test(el)) {
                return `${el}<sub>${num}</sub>`;
            }
            return full;
        });
        return out;
    }

    function recoverOldLocalItems() {
        const current = loadData();
        const oldKeys = ['djcc_study_data_v2', 'djcc_study_data_v1'];
        let recoveredNotes = 0;
        let recoveredQuizzes = 0;
        const noteIds = new Set((current.notes || []).map(n => n.id));
        const quizIds = new Set((current.quizzes || []).map(q => q.id));

        oldKeys.forEach(key => {
            try {
                const raw = localStorage.getItem(key);
                if (!raw) return;
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.notes)) {
                    parsed.notes.forEach(n => {
                        if (n && n.id && !noteIds.has(n.id)) {
                            current.notes.push(n);
                            noteIds.add(n.id);
                            recoveredNotes++;
                        }
                    });
                }
                if (parsed && Array.isArray(parsed.quizzes)) {
                    parsed.quizzes.forEach(q => {
                        if (q && q.id && !quizIds.has(q.id)) {
                            current.quizzes.push(q);
                            quizIds.add(q.id);
                            recoveredQuizzes++;
                        }
                    });
                }
            } catch {
                // ignore malformed old key
            }
        });

        if (recoveredNotes > 0 || recoveredQuizzes > 0) {
            saveData(current);
        }
        return { data: current, recoveredNotes, recoveredQuizzes };
    }

    // =========================================================================
    // Student Test Attempts Database (Atomic per-attempt rows in Supabase)
    // Row ID format: att-<safeQuizId>--<timestamp>--<rand>
    // Soft-delete sets payload.deleted = true (works without SQL DELETE grant)
    // =========================================================================
    function safeKey(str) {
        return String(str == null ? '' : str).replace(/[^a-zA-Z0-9-]/g, '');
    }

    function normalizeStudentName(name) {
        return String(name == null ? '' : name).trim().replace(/\s+/g, ' ').toLowerCase();
    }

    function makeStudentKey(name, roll) {
        var n = normalizeStudentName(name) || 'student';
        var r = String(roll == null ? '' : roll).trim().toLowerCase().replace(/\s+/g, '');
        return r ? (n + '|' + r) : n;
    }

    function getSavedStudentProfile() {
        try {
            var raw = safeLsGet(STUDENT_PROFILE_KEY);
            if (!raw) return { name: '', roll: '' };
            var p = JSON.parse(raw);
            return {
                name: (p && p.name) ? String(p.name) : '',
                roll: (p && p.roll) ? String(p.roll) : ''
            };
        } catch (e) {
            return { name: '', roll: '' };
        }
    }

    function saveStudentProfile(name, roll) {
        safeLsSet(STUDENT_PROFILE_KEY, JSON.stringify({
            name: String(name || '').trim(),
            roll: String(roll || '').trim()
        }));
    }

    function loadLocalAttempts() {
        if (_memAttempts) return _memAttempts;
        try {
            var raw = safeLsGet(ATTEMPTS_KEY);
            var parsed = raw ? JSON.parse(raw) : [];
            _memAttempts = Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            _memAttempts = [];
        }
        return _memAttempts;
    }

    function saveLocalAttempts(list) {
        // Keep newest 500 attempts locally to avoid blowing localStorage quota
        var trimmed = list.slice(0, 500);
        _memAttempts = trimmed;
        safeLsSet(ATTEMPTS_KEY, JSON.stringify(trimmed));
    }

    function mergeAttempts(cloudList, localList) {
        var map = {};
        var deletedIds = {};
        var all = [];

        // Cloud rows first (source of truth for deleted flags & cross-device data)
        for (var i = 0; i < (cloudList || []).length; i++) {
            var c = cloudList[i];
            if (!c) continue;
            var id = c.attemptId || c._rowId;
            if (!id) continue;
            if (c.deleted) {
                deletedIds[id] = true;
                continue;
            }
            map[id] = c;
        }
        // Merge local attempts not yet in cloud
        for (var j = 0; j < (localList || []).length; j++) {
            var l = localList[j];
            if (!l) continue;
            var lid = l.attemptId || l._rowId;
            if (!lid || deletedIds[lid]) continue;
            if (l.deleted) {
                deletedIds[lid] = true;
                delete map[lid];
                continue;
            }
            if (!map[lid]) {
                map[lid] = l;
            }
        }
        Object.keys(map).forEach(function (k) { all.push(map[k]); });
        all.sort(function (a, b) {
            return String(b.submittedAt || '').localeCompare(String(a.submittedAt || ''));
        });
        return all;
    }

    async function pushAttemptRow(attempt) {
        if (typeof fetch !== 'function') return false;
        var rowId = attempt._rowId || (ATTEMPT_PREFIX + safeKey(attempt.quizId) + '--' + Date.now() + '--' + Math.random().toString(36).slice(2, 7));
        attempt._rowId = rowId;
        var payloadCopy = deepClone(attempt);
        payloadCopy.synced = true;
        try {
            var res = await fetchWithTimeout(SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE, {
                method: 'POST',
                headers: supabaseHeaders({
                    'Content-Type': 'application/json',
                    Prefer: 'resolution=merge-duplicates,return=minimal'
                }),
                body: JSON.stringify({
                    id: rowId,
                    payload: payloadCopy,
                    updated_at: attempt.submittedAt || new Date().toISOString()
                })
            }, 12000);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return true;
        } catch (err) {
            console.warn('Attempt cloud save failed (saved locally):', err);
            return false;
        }
    }

    async function saveAttempt(attemptInput) {
        var nowIso = new Date().toISOString();
        var sName = String(attemptInput.studentName || 'Student').trim() || 'Student';
        var sRoll = String(attemptInput.studentRoll || '').trim();
        var sKey = makeStudentKey(sName, sRoll);
        var rand = Math.random().toString(36).slice(2, 7);
        var rowId = ATTEMPT_PREFIX + safeKey(attemptInput.quizId) + '--' + Date.now() + '--' + rand;

        var record = Object.assign({}, attemptInput, {
            attemptId: rowId,
            _rowId: rowId,
            studentName: sName,
            studentRoll: sRoll,
            studentKey: sKey,
            submittedAt: nowIso,
            synced: false,
            deleted: false
        });

        // Compute attempt number quickly from local cache first
        var local = loadLocalAttempts().slice();
        var prevLocalCount = 0;
        for (var i = 0; i < local.length; i++) {
            var it = local[i];
            if (!it.deleted && it.quizId === record.quizId && it.studentKey === sKey) prevLocalCount++;
        }
        record.attemptNumber = prevLocalCount + 1;

        local.unshift(record);
        saveLocalAttempts(local);

        // Push atomically to Supabase
        var ok = await pushAttemptRow(record);
        if (ok) {
            record.synced = true;
            var latest = loadLocalAttempts();
            for (var j = 0; j < latest.length; j++) {
                if (latest[j].attemptId === record.attemptId) {
                    latest[j].synced = true;
                    break;
                }
            }
            saveLocalAttempts(latest);
        }

        // Also flush any older unsynced local attempts in background
        flushPendingAttempts();

        return { record: record, cloudSaved: ok };
    }

    async function flushPendingAttempts() {
        if (typeof fetch !== 'function') return 0;
        var local = loadLocalAttempts();
        var pending = [];
        for (var i = 0; i < local.length; i++) {
            if (!local[i].synced && !local[i].deleted && local[i].quizId && local[i].studentName) {
                pending.push(local[i]);
            }
        }
        if (!pending.length) return 0;
        var syncedCount = 0;
        for (var p = 0; p < Math.min(pending.length, 5); p++) {
            var ok = await pushAttemptRow(pending[p]);
            if (ok) {
                pending[p].synced = true;
                syncedCount++;
            }
        }
        if (syncedCount > 0) saveLocalAttempts(local);
        return syncedCount;
    }

    async function fetchQuizAttempts(quizId) {
        var localForQuiz = loadLocalAttempts().filter(function (a) {
            return a && a.quizId === quizId;
        });
        if (typeof fetch !== 'function') return mergeAttempts([], localForQuiz);
        try {
            var pattern = ATTEMPT_PREFIX + safeKey(quizId) + '--*';
            var url = SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE +
                '?id=like.' + encodeURIComponent(pattern) +
                '&select=id,payload,updated_at&order=updated_at.desc&limit=500';
            var res = await fetchWithTimeout(url, {
                method: 'GET',
                headers: supabaseHeaders({ Accept: 'application/json' }),
                cache: 'no-store'
            }, 10000);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            var rows = await res.json();
            var cloudList = [];
            for (var i = 0; i < (rows || []).length; i++) {
                var r = rows[i];
                if (!r || !r.payload) continue;
                var pl = Object.assign({}, r.payload, { _rowId: r.id, synced: true });
                if (!pl.submittedAt && r.updated_at) pl.submittedAt = r.updated_at;
                cloudList.push(pl);
            }
            return mergeAttempts(cloudList, localForQuiz);
        } catch (err) {
            console.warn('Quiz attempts fetch failed (using local):', err);
            return mergeAttempts([], localForQuiz);
        }
    }

    async function fetchAllAttempts(options) {
        var limit = (options && options.limit) ? options.limit : 1000;
        var localAll = loadLocalAttempts();
        if (typeof fetch !== 'function') return mergeAttempts([], localAll);
        try {
            var url = SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE +
                '?id=like.' + encodeURIComponent(ATTEMPT_PREFIX + '*') +
                '&select=id,payload,updated_at&order=updated_at.desc&limit=' + limit;
            var res = await fetchWithTimeout(url, {
                method: 'GET',
                headers: supabaseHeaders({ Accept: 'application/json' }),
                cache: 'no-store'
            }, 12000);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            var rows = await res.json();
            var cloudList = [];
            for (var i = 0; i < (rows || []).length; i++) {
                var r = rows[i];
                if (!r || !r.payload) continue;
                var pl = Object.assign({}, r.payload, { _rowId: r.id, synced: true });
                if (!pl.submittedAt && r.updated_at) pl.submittedAt = r.updated_at;
                cloudList.push(pl);
            }
            var merged = mergeAttempts(cloudList, localAll);
            // Update local cache with synced cloud metadata (keep fast!)
            if (cloudList.length > 0 || localAll.length > 0) {
                saveLocalAttempts(merged);
            }
            return merged;
        } catch (err) {
            console.warn('All attempts fetch failed (using local):', err);
            return mergeAttempts([], localAll);
        }
    }

    async function fetchAttemptCountsSummary() {
        var all = await fetchAllAttempts({ limit: 1500 });
        var map = {};
        var studentSets = {};
        for (var i = 0; i < all.length; i++) {
            var a = all[i];
            if (!a || a.deleted || !a.quizId) continue;
            if (!map[a.quizId]) {
                map[a.quizId] = { totalAttempts: 0, uniqueStudents: 0, latestAt: a.submittedAt || '' };
                studentSets[a.quizId] = {};
            }
            map[a.quizId].totalAttempts += 1;
            var sk = a.studentKey || makeStudentKey(a.studentName, a.studentRoll);
            studentSets[a.quizId][sk] = true;
            if (String(a.submittedAt || '') > String(map[a.quizId].latestAt || '')) {
                map[a.quizId].latestAt = a.submittedAt;
            }
        }
        Object.keys(map).forEach(function (qid) {
            map[qid].uniqueStudents = Object.keys(studentSets[qid] || {}).length;
        });
        return map;
    }

    async function deleteAttempt(rowId, attemptId) {
        var idToDelete = rowId || attemptId;
        if (!idToDelete) return false;
        // Remove from local cache immediately
        var local = loadLocalAttempts().map(function (a) {
            if (a._rowId === idToDelete || a.attemptId === idToDelete) {
                return Object.assign({}, a, { deleted: true });
            }
            return a;
        });
        saveLocalAttempts(local);

        if (typeof fetch !== 'function') return true;
        try {
            var res = await fetchWithTimeout(SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE, {
                method: 'POST',
                headers: supabaseHeaders({
                    'Content-Type': 'application/json',
                    Prefer: 'resolution=merge-duplicates,return=minimal'
                }),
                body: JSON.stringify({
                    id: idToDelete,
                    payload: { deleted: true, attemptId: idToDelete },
                    updated_at: new Date().toISOString()
                })
            }, 10000);
            return res.ok;
        } catch (err) {
            console.warn('Soft-delete attempt failed:', err);
            return false;
        }
    }

    async function restoreAttempt(attemptRecord) {
        if (!attemptRecord) return false;
        var rowId = attemptRecord._rowId || attemptRecord.attemptId;
        if (!rowId) return false;
        var restored = Object.assign({}, deepClone(attemptRecord), {
            _rowId: rowId,
            attemptId: rowId,
            deleted: false
        });
        var local = loadLocalAttempts().slice();
        var found = false;
        for (var i = 0; i < local.length; i++) {
            if (local[i] && (local[i]._rowId === rowId || local[i].attemptId === rowId)) {
                local[i] = restored;
                found = true;
                break;
            }
        }
        if (!found) local.unshift(restored);
        saveLocalAttempts(local);
        return await pushAttemptRow(restored);
    }

    async function updateAttemptStudentInfo(attemptRecord, newName, newRoll) {
        if (!attemptRecord) return null;
        var cleanName = String(newName || '').trim();
        if (!cleanName) return null;
        var cleanRoll = String(newRoll || '').trim();
        var rowId = attemptRecord._rowId || attemptRecord.attemptId;
        if (!rowId) return null;
        var updated = Object.assign({}, deepClone(attemptRecord), {
            _rowId: rowId,
            attemptId: rowId,
            studentName: cleanName,
            studentRoll: cleanRoll,
            studentKey: makeStudentKey(cleanName, cleanRoll),
            deleted: false
        });
        var local = loadLocalAttempts().slice();
        var found = false;
        for (var i = 0; i < local.length; i++) {
            if (local[i] && (local[i]._rowId === rowId || local[i].attemptId === rowId)) {
                local[i] = updated;
                found = true;
                break;
            }
        }
        if (!found) local.unshift(updated);
        saveLocalAttempts(local);
        var ok = await pushAttemptRow(updated);
        return { record: updated, cloudSaved: ok };
    }

    function compareBestAttempt(a, b) {
        var scoreDiff = Number(b.score || 0) - Number(a.score || 0);
        if (Math.abs(scoreDiff) > 0.0001) return scoreDiff;
        var pctDiff = Number(b.percent || 0) - Number(a.percent || 0);
        if (Math.abs(pctDiff) > 0.0001) return pctDiff;
        var accDiff = Number(b.accuracy || 0) - Number(a.accuracy || 0);
        if (Math.abs(accDiff) > 0.0001) return accDiff;
        var timeDiff = Number(a.timeTakenSec || 999999) - Number(b.timeTakenSec || 999999);
        if (timeDiff !== 0) return timeDiff;
        return String(a.submittedAt || '').localeCompare(String(b.submittedAt || ''));
    }

    /**
     * Computes exact Testbook-style leaderboard, ranks, percentiles, averages, and per-student attempt counts
     * for a given quizId (or all passed attempts if quizId is omitted).
     */
    function computeRankings(rawAttempts, quizId) {
        var list = (rawAttempts || []).filter(function (a) {
            if (!a || a.deleted || !a.studentName) return false;
            if (quizId && a.quizId !== quizId) return false;
            return true;
        });

        // Sort chronologically to assign accurate per-student attemptNumber (1, 2, 3...)
        var chrono = list.slice().sort(function (a, b) {
            return String(a.submittedAt || '').localeCompare(String(b.submittedAt || ''));
        });

        var byStudent = {};
        var attemptCountPerStudent = {};
        var enrichedById = {};

        for (var i = 0; i < chrono.length; i++) {
            var a = chrono[i];
            var sk = a.studentKey || makeStudentKey(a.studentName, a.studentRoll);
            var qk = quizId ? sk : (a.quizId + '::' + sk);
            attemptCountPerStudent[qk] = (attemptCountPerStudent[qk] || 0) + 1;
            var copy = Object.assign({}, a, {
                studentKey: sk,
                computedAttemptNumber: attemptCountPerStudent[qk]
            });
            enrichedById[copy.attemptId || copy._rowId] = copy;

            if (!byStudent[sk]) {
                byStudent[sk] = {
                    studentKey: sk,
                    studentName: copy.studentName,
                    studentRoll: copy.studentRoll || '',
                    attempts: [],
                    bestAttempt: copy,
                    latestAttempt: copy,
                    totalScoreSum: 0,
                    totalPctSum: 0
                };
            }
            byStudent[sk].attempts.push(copy);
            byStudent[sk].totalScoreSum += Number(copy.score || 0);
            byStudent[sk].totalPctSum += Number(copy.percent || 0);
            if (copy.studentRoll && !byStudent[sk].studentRoll) {
                byStudent[sk].studentRoll = copy.studentRoll;
            }
            if (String(copy.submittedAt || '') >= String(byStudent[sk].latestAttempt.submittedAt || '')) {
                byStudent[sk].latestAttempt = copy;
                byStudent[sk].studentName = copy.studentName;
            }
            if (compareBestAttempt(copy, byStudent[sk].bestAttempt) < 0) {
                byStudent[sk].bestAttempt = copy;
            }
        }

        // Build leaderboard sorted by each student's best attempt
        var leaderboard = Object.keys(byStudent).map(function (sk) {
            var g = byStudent[sk];
            var best = g.bestAttempt;
            return {
                studentKey: sk,
                studentName: g.studentName,
                studentRoll: g.studentRoll,
                attemptCount: g.attempts.length,
                bestScore: Number(best.score || 0),
                maxMarks: Number(best.maxMarks || 0),
                bestPercent: Number(best.percent || 0),
                bestAccuracy: Number(best.accuracy || 0),
                bestTimeSec: Number(best.timeTakenSec || 0),
                correct: Number(best.correct || 0),
                wrong: Number(best.wrong || 0),
                skipped: Number(best.skipped || 0),
                passed: Boolean(best.passed),
                avgScore: Math.round((g.totalScoreSum / g.attempts.length) * 100) / 100,
                avgPercent: Math.round((g.totalPctSum / g.attempts.length) * 10) / 10,
                latestAt: g.latestAttempt.submittedAt || '',
                bestAttempt: best,
                attempts: g.attempts.slice().reverse()
            };
        });

        leaderboard.sort(function (x, y) {
            return compareBestAttempt(x.bestAttempt, y.bestAttempt);
        });

        var totalStudents = leaderboard.length;
        var sumScore = 0, sumPct = 0, sumAcc = 0, sumTime = 0, passCount = 0;

        for (var r = 0; r < totalStudents; r++) {
            var entry = leaderboard[r];
            entry.rank = r + 1;
            // Testbook-style percentile
            if (totalStudents <= 1) {
                entry.percentile = 100;
            } else {
                entry.percentile = Math.round(((totalStudents - entry.rank) / totalStudents) * 1000) / 10;
            }
            sumScore += entry.bestScore;
            sumPct += entry.bestPercent;
            sumAcc += entry.bestAccuracy;
            sumTime += entry.bestTimeSec;
            if (entry.passed) passCount++;
        }

        // Rank individual attempt helper (against the unique leaderboard pool)
        function getAttemptRankInfo(attempt) {
            if (!attempt) return { rank: 1, totalStudents: 1, percentile: 100 };
            var beatsCount = 0;
            for (var k = 0; k < leaderboard.length; k++) {
                var e = leaderboard[k];
                if (e.studentKey === (attempt.studentKey || makeStudentKey(attempt.studentName, attempt.studentRoll))) {
                    continue;
                }
                if (compareBestAttempt(e.bestAttempt, attempt) < 0) {
                    beatsCount++;
                }
            }
            var rank = beatsCount + 1;
            var denom = Math.max(1, totalStudents);
            var percentile = denom <= 1 ? 100 : Math.round(((denom - rank) / denom) * 1000) / 10;
            return {
                rank: rank,
                totalStudents: denom,
                percentile: Math.max(0, Math.min(100, percentile))
            };
        }

        var topper = totalStudents > 0 ? leaderboard[0] : null;
        var avg = totalStudents > 0 ? {
            score: Math.round((sumScore / totalStudents) * 100) / 100,
            percent: Math.round((sumPct / totalStudents) * 10) / 10,
            accuracy: Math.round((sumAcc / totalStudents) * 10) / 10,
            timeSec: Math.round(sumTime / totalStudents)
        } : { score: 0, percent: 0, accuracy: 0, timeSec: 0 };

        // Map enriched attempts newest-first with computed attemptNumber
        var enrichedNewest = chrono.slice().reverse().map(function (a) {
            var e = enrichedById[a.attemptId || a._rowId] || a;
            var rInfo = getAttemptRankInfo(e);
            e.rankInfo = rInfo;
            return e;
        });

        return {
            leaderboard: leaderboard,
            attempts: enrichedNewest,
            totalAttempts: list.length,
            totalStudents: totalStudents,
            topper: topper,
            average: avg,
            passCount: passCount,
            passRate: totalStudents > 0 ? Math.round((passCount / totalStudents) * 100) : 0,
            getAttemptRankInfo: getAttemptRankInfo
        };
    }

    function formatTimeAgo(isoStr) {
        if (!isoStr) return '-';
        var t = new Date(isoStr).getTime();
        if (isNaN(t)) return '-';
        var diffSec = Math.max(0, Math.floor((Date.now() - t) / 1000));
        if (diffSec < 45) return 'Just now';
        if (diffSec < 3600) return Math.floor(diffSec / 60) + 'm ago';
        if (diffSec < 86400) return Math.floor(diffSec / 3600) + 'h ago';
        if (diffSec < 604800) return Math.floor(diffSec / 86400) + 'd ago';
        return new Date(t).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    }

    function formatDateTime(isoStr) {
        if (!isoStr) return '-';
        var d = new Date(isoStr);
        if (isNaN(d.getTime())) return String(isoStr);
        return d.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    }

    /**
     * Splits a multi-line solution / extra notes text into clean structured points
     * (handles bullets like •, -, *, 1., 2), and detects FORMULA/TRICK/NOTE/SI UNIT tags).
     */
    function parseSolutionPoints(raw) {
        var text = String(raw == null ? '' : raw)
            .replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '')
            .replace(/\u00A0/g, ' ')
            .replace(/\r\n/g, '\n')
            .trim();
        if (!text) return [];
        var lines = text.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
        // If single line with multiple bullet separators ("• ... • ..."), split gracefully
        if (lines.length === 1 && lines[0].indexOf('•') !== -1) {
            var split = lines[0].split(/\s*•\s*/).map(function (s) { return s.trim(); }).filter(Boolean);
            if (split.length > 1) lines = split;
        }
        var out = [];
        for (var i = 0; i < lines.length; i++) {
            var ln = lines[i];
            // Strip leading bullets / numbering / arrows
            ln = ln.replace(/^(?:[•●▪▸►✓✔★☆\-\*→]+|\(?\d+\)?[.):\-])\s*/, '').trim();
            // Skip pure empty header/template lines (e.g. "Solution:", "Formula:", "Note:")
            if (/^(?:solution|sol|explanation|exp|key\s*points?|extra\s*notes?|notes?|formula|sutra|si\s*unit|unit|trick|shortcut|important|imp|vvi|example|ex|महत्वपूर्ण\s*बिंदु|महत्वपूर्ण|व्याख्या|हल|सूत्र|मात्रक|ट्रिक|नोट|याद\s*रखें|उदाहरण)\s*[:\-]*$/i.test(ln)) {
                continue;
            }
            if (!ln) continue;

            var tag = '';
            var kind = 'normal';
            var mFormula = ln.match(/^(?:Formula|सूत्र|Sutra)\s*[:\-]\s*(.+)$/i);
            var mUnit = ln.match(/^(?:SI\s*Unit|SI\s*मात्रक|Unit|मात्रक)\s*[:\-]\s*(.+)$/i);
            var mTrick = ln.match(/^(?:Trick|Shortcut|ट्रिक|शॉर्टकट)\s*[:\-]\s*(.+)$/i);
            var mImp = ln.match(/^(?:Note|Important|Imp|VVI|नोट|महत्वपूर्ण|याद\s*रखें)\s*[:\-]\s*(.+)$/i);
            var mEx = ln.match(/^(?:Example|Ex|उदाहरण)\s*[:\-]\s*(.+)$/i);

            if (mFormula) {
                tag = 'FORMULA';
                kind = 'formula';
                ln = mFormula[1].trim();
            } else if (mUnit) {
                tag = 'SI UNIT';
                kind = 'formula';
                ln = mUnit[1].trim();
            } else if (mTrick) {
                tag = 'TRICK';
                kind = 'trick';
                ln = mTrick[1].trim();
            } else if (mImp) {
                tag = 'IMP NOTE';
                kind = 'imp';
                ln = mImp[1].trim();
            } else if (mEx) {
                tag = 'EXAMPLE';
                kind = 'example';
                ln = mEx[1].trim();
            }

            if (ln) {
                out.push({ text: ln, tag: tag, kind: kind });
            }
        }
        return out;
    }

    function countSolutionPoints(raw) {
        return parseSolutionPoints(raw).length;
    }

    function formatSolutionPointsHtml(raw) {
        var points = parseSolutionPoints(raw);
        if (!points.length) return '';
        var countLabel = points.length === 1 ? 'Solution Note' : ('Solution & Key Points (' + points.length + ' Points)');
        var itemsHtml = points.map(function (pt, idx) {
            var badgeHtml = pt.tag
                ? '<span class="sol-pt-tag ' + pt.kind + '">' + escapeHtml(pt.tag) + '</span> '
                : '';
            return (
                '<li class="sol-pt-item ' + pt.kind + '">' +
                    '<span class="sol-pt-num">' + (idx + 1) + '</span>' +
                    '<div class="sol-pt-text">' + badgeHtml + formatScienceText(pt.text) + '</div>' +
                '</li>'
            );
        }).join('');
        return (
            '<div class="sol-notes-box">' +
                '<div class="sol-notes-head">' +
                    '<span><i class="fas fa-lightbulb"></i> ' + escapeHtml(countLabel) + '</span>' +
                    '<span class="sol-notes-sub">Extra Notes &amp; Formulas</span>' +
                '</div>' +
                '<ul class="sol-pts-list">' + itemsHtml + '</ul>' +
            '</div>'
        );
    }

    // =========================================================================
    // Notices & Published Test Results Engine (Atomic Supabase rows: ntc-<id>)
    // Supports Text/CSV Roll-No Result Sheets, PDF, DOC/DOCX, and External Links
    // Soft-delete sets payload.deleted = true (works without SQL DELETE grant)
    // =========================================================================
    var NOTICE_PREFIX = 'ntc-';
    var NOTICES_KEY = 'djcc_notices_v1';
    var _memNotices = null;

    var NOTICE_CAT_LABELS = {
        result: 'Test Result',
        notice: 'Notice',
        urgent: 'Urgent Notice',
        schedule: 'Exam Schedule',
        holiday: 'Holiday'
    };

    function getGradeFromPercent(pct) {
        var p = Number(pct || 0);
        if (p >= 90) return 'A+';
        if (p >= 80) return 'A';
        if (p >= 70) return 'B+';
        if (p >= 60) return 'B';
        if (p >= 45) return 'C';
        if (p >= 30) return 'D';
        return 'F';
    }

    function getDivisionFromPercent(pct, passed) {
        if (!passed) return 'Fail (Need Practice)';
        var p = Number(pct || 0);
        if (p >= 75) return '1st Division (Distinction)';
        if (p >= 60) return '1st Division';
        if (p >= 45) return '2nd Division';
        return '3rd Division';
    }

    function normalizeRollKey(val) {
        return String(val == null ? '' : val).trim().toLowerCase().replace(/\s+/g, '');
    }

    function splitResultLine(line, delimiter) {
        var raw = String(line || '').replace(/\u200b/g, '').trim();
        if (!raw) return [];
        if (delimiter === 'pipe') return raw.split('|').map(function (c) { return c.trim(); });
        if (delimiter === 'tab') return raw.split('\t').map(function (c) { return c.trim(); });
        if (delimiter === 'comma') return raw.split(',').map(function (c) { return c.trim(); });
        if (raw.indexOf('|') !== -1) return raw.split('|').map(function (c) { return c.trim(); });
        if (raw.indexOf('\t') !== -1) return raw.split('\t').map(function (c) { return c.trim(); });
        return raw.split(',').map(function (c) { return c.trim(); });
    }

    function parseMarkPair(token, defaultMax) {
        var t = String(token || '').trim();
        if (!t) return null;
        var m = t.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
        if (m) return { obtained: Number(m[1]), maxMarks: Number(m[2]) };
        if (/^-?\d+(?:\.\d+)?$/.test(t)) return { obtained: Number(t), maxMarks: defaultMax || 100 };
        return null;
    }

    function isResultHeaderRow(cols) {
        if (!cols || cols.length < 2) return false;
        var joined = cols.join(' ').toLowerCase();
        var hasRoll = /\b(roll|roll\s*no|roll\s*number|रौल|रोल)\b/i.test(joined);
        var hasName = /\b(name|student|छात्र|नाम)\b/i.test(joined);
        return hasRoll || hasName;
    }

    function isMetaHeaderCol(h) {
        var s = String(h || '').trim().toLowerCase();
        if (/^(roll|roll\s*no\.?|roll\s*number|रोल(\s*नंबर)?|रौल)$/.test(s)) return 'roll';
        if (/^(name|student(\s*name)?|छात्र(\s*का\s*नाम)?|नाम)$/.test(s)) return 'name';
        if (/^(father|father'?s?\s*name|पिता(\s*का\s*नाम)?)$/.test(s)) return 'father';
        if (/^(mother|mother'?s?\s*name|माता(\s*का\s*नाम)?)$/.test(s)) return 'mother';
        if (/^(class|batch|कक्षा|बैच)$/.test(s)) return 'className';
        if (/^(max|max\s*marks|full\s*marks|total\s*marks|पूर्णांक|fm)$/.test(s)) return 'maxMarks';
        if (/^(total|obtained|marks|score|प्राप्तांक|कुल)$/.test(s)) return 'obtained';
        if (/^(remark|remarks|note|status|comment|टिप्पणी)$/.test(s)) return 'remarks';
        if (/^(attendance|att\.?|उपस्थिति)$/.test(s)) return 'attendance';
        if (/^(rank|रैंक|%|percent|percentage|grade|division|result)$/.test(s)) return 'ignore';
        return 'subject';
    }

    function parsePublishedResultsText(rawText, options) {
        var opts = options || {};
        var defaultSubjName = String(opts.defaultSubject || 'Total Marks').trim() || 'Total Marks';
        var defaultMax = Math.max(1, Number(opts.defaultMaxMarks || 100));
        var passPct = Math.min(100, Math.max(1, Number(opts.passingPercent || 33)));
        var isObjSubjMode = opts.displayMode === 'obj-subj';
        var cfgObjMax = Number(opts.objMax || 0);
        var cfgSubjMax = Number(opts.subjMax || 0);
        var cfgObjPass = (opts.objPass !== undefined && opts.objPass !== null && opts.objPass !== '' && !isNaN(Number(opts.objPass))) ? Number(opts.objPass) : null;
        var cfgSubjPass = (opts.subjPass !== undefined && opts.subjPass !== null && opts.subjPass !== '' && !isNaN(Number(opts.subjPass))) ? Number(opts.subjPass) : null;
        var effectiveTotalMax = (isObjSubjMode && cfgObjMax > 0 && cfgSubjMax > 0)
            ? (cfgObjMax + cfgSubjMax)
            : defaultMax;

        var lines = String(rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
        var nonEmpty = [];
        for (var i = 0; i < lines.length; i++) {
            var ln = lines[i].replace(/\u200b/g, '').trim();
            if (!ln || ln.indexOf('#') === 0) continue;
            nonEmpty.push(ln);
        }
        if (!nonEmpty.length) {
            return { students: [], subjects: [], totalStudents: 0, topper: null, averagePercent: 0, passCount: 0, passRate: 0 };
        }

        // Detect delimiter preference from first line
        var firstRaw = nonEmpty[0];
        var delim = firstRaw.indexOf('|') !== -1 ? 'pipe' : (firstRaw.indexOf('\t') !== -1 ? 'tab' : 'comma');
        var firstCols = splitResultLine(firstRaw, delim);
        var hasHeader = isResultHeaderRow(firstCols);

        var headerMap = [];
        var startIdx = 0;
        var subjectNames = [];
        if (hasHeader) {
            startIdx = 1;
            for (var c = 0; c < firstCols.length; c++) {
                var rawH = firstCols[c].trim();
                var role = isMetaHeaderCol(rawH);
                var maxOverride = defaultMax;
                var maxMatch = rawH.match(/\(\s*(\d+(?:\.\d+)?)\s*\)/);
                var cleanName = rawH.replace(/\(\s*\d+(?:\.\d+)?\s*\)/, '').trim();
                if (maxMatch) maxOverride = Number(maxMatch[1]);
                headerMap.push({ role: role, name: cleanName || rawH, maxOverride: maxOverride });
                if (role === 'subject') {
                    subjectNames.push(cleanName || rawH);
                }
            }
        }

        var students = [];
        var discoveredSubjects = {};
        for (var si = 0; si < subjectNames.length; si++) {
            discoveredSubjects[subjectNames[si]] = true;
        }

        for (var r = startIdx; r < nonEmpty.length; r++) {
            var lineRaw = nonEmpty[r];

            // Direct Objective + Subjective = Total poster-style line:
            // e.g. "1. Malkit Kumar 39+28=67", "★ 1. Malkit Kumar 39 + 28 = 67", "71. Maushani 9"
            if (opts.displayMode === 'obj-subj' && !hasHeader) {
                var cleanPosterLine = lineRaw.replace(/^[★⭐]\s*/, '').trim();
                var pMatch = cleanPosterLine.match(/^(\d+)\s*[.,|)\-\t]\s*([A-Za-z\u0900-\u097F.\s]+?)\s*(?:[|,;\t]\s*|\s+)(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)(?:\s*=\s*(\d+(?:\.\d+)?))?$/);
                if (pMatch) {
                    var pObj = Number(pMatch[3]);
                    var pSubj = Number(pMatch[4]);
                    var pTot = pMatch[5] !== undefined ? Number(pMatch[5]) : (pObj + pSubj);
                    students.push({
                        roll: pMatch[1].trim(),
                        rollKey: normalizeRollKey(pMatch[1]),
                        name: pMatch[2].trim(),
                        father: '', mother: '', className: String(opts.className || '').trim(),
                        remarks: '', attendance: '',
                        objective: pObj,
                        subjective: pSubj,
                        objectiveMax: cfgObjMax || null,
                        subjectiveMax: cfgSubjMax || null,
                        hasObjSubj: true,
                        subjects: [
                            { name: 'Objective', obtained: pObj, maxMarks: cfgObjMax || 0, passMarks: 0, percent: 0, grade: '', status: '' },
                            { name: 'Subjective', obtained: pSubj, maxMarks: cfgSubjMax || 0, passMarks: 0, percent: 0, grade: '', status: '' }
                        ],
                        totalObtained: pTot,
                        totalMax: effectiveTotalMax,
                        percent: effectiveTotalMax > 0 ? Math.round((pTot / effectiveTotalMax) * 1000) / 10 : 0,
                        grade: '', division: '', passed: true
                    });
                    continue;
                }
                // Comma/pipe form: "1, Malkit Kumar, 39, 28" or "71. Maushani 9"
                var csvP = splitResultLine(cleanPosterLine, delim);
                if (csvP.length >= 4 && /^\d+(?:\.\d+)?$/.test(csvP[2]) && /^\d+(?:\.\d+)?$/.test(csvP[3])) {
                    var cObj = Number(csvP[2]);
                    var cSubj = Number(csvP[3]);
                    var cTot = (csvP[4] !== undefined && /^\d+(?:\.\d+)?$/.test(csvP[4])) ? Number(csvP[4]) : (cObj + cSubj);
                    students.push({
                        roll: csvP[0].trim(),
                        rollKey: normalizeRollKey(csvP[0]),
                        name: csvP[1].trim(),
                        father: '', mother: '', className: String(opts.className || '').trim(),
                        remarks: '', attendance: '',
                        objective: cObj,
                        subjective: cSubj,
                        objectiveMax: cfgObjMax || null,
                        subjectiveMax: cfgSubjMax || null,
                        hasObjSubj: true,
                        subjects: [
                            { name: 'Objective', obtained: cObj, maxMarks: cfgObjMax || 0, passMarks: 0, percent: 0, grade: '', status: '' },
                            { name: 'Subjective', obtained: cSubj, maxMarks: cfgSubjMax || 0, passMarks: 0, percent: 0, grade: '', status: '' }
                        ],
                        totalObtained: cTot,
                        totalMax: effectiveTotalMax,
                        percent: effectiveTotalMax > 0 ? Math.round((cTot / effectiveTotalMax) * 1000) / 10 : 0,
                        grade: '', division: '', passed: true
                    });
                    continue;
                }
                var singlePosterM = cleanPosterLine.match(/^(\d+)\s*[.,|)\-\t]\s*([A-Za-z\u0900-\u097F.\s]+?)\s*(?:[|,;\t]\s*|\s+)(\d+(?:\.\d+)?)$/);
                if (singlePosterM) {
                    var sVal = Number(singlePosterM[3]);
                    students.push({
                        roll: singlePosterM[1].trim(),
                        rollKey: normalizeRollKey(singlePosterM[1]),
                        name: singlePosterM[2].trim(),
                        father: '', mother: '', className: String(opts.className || '').trim(),
                        remarks: '', attendance: '',
                        objective: sVal,
                        subjective: null,
                        objectiveMax: cfgObjMax || null,
                        subjectiveMax: cfgSubjMax || null,
                        hasObjSubj: false,
                        subjects: [
                            { name: 'Total', obtained: sVal, maxMarks: effectiveTotalMax, passMarks: 0, percent: 0, grade: '', status: '' }
                        ],
                        totalObtained: sVal,
                        totalMax: effectiveTotalMax,
                        percent: effectiveTotalMax > 0 ? Math.round((sVal / effectiveTotalMax) * 1000) / 10 : 0,
                        grade: '', division: '', passed: true
                    });
                    continue;
                }
            }

            var cols = splitResultLine(lineRaw, delim);
            if (cols.length < 2) continue;

            var roll = '';
            var name = '';
            var father = '';
            var mother = '';
            var className = String(opts.className || '').trim();
            var remarks = '';
            var attendance = '';
            var rowMax = null;
            var rowObtained = null;
            var subjects = [];

            if (hasHeader && headerMap.length) {
                for (var h = 0; h < headerMap.length; h++) {
                    var hm = headerMap[h];
                    var val = cols[h] !== undefined ? String(cols[h]).trim() : '';
                    if (hm.role === 'roll') roll = val;
                    else if (hm.role === 'name') name = val;
                    else if (hm.role === 'father') father = val;
                    else if (hm.role === 'mother') mother = val;
                    else if (hm.role === 'className') className = val || className;
                    else if (hm.role === 'remarks') remarks = val;
                    else if (hm.role === 'attendance') attendance = val;
                    else if (hm.role === 'maxMarks') {
                        var mm = parseFloat(val);
                        if (!isNaN(mm) && mm > 0) rowMax = mm;
                    } else if (hm.role === 'obtained') {
                        var mp = parseMarkPair(val, rowMax || defaultMax);
                        if (mp) {
                            rowObtained = mp.obtained;
                            if (val.indexOf('/') !== -1) rowMax = mp.maxMarks;
                        }
                    } else if (hm.role === 'subject') {
                        var sp = parseMarkPair(val, hm.maxOverride || defaultMax);
                        if (sp) {
                            var sPct = sp.maxMarks > 0 ? Math.round((sp.obtained / sp.maxMarks) * 1000) / 10 : 0;
                            var sPassMarks = Math.round((sp.maxMarks * passPct) / 100);
                            var sPassed = sp.obtained >= sPassMarks;
                            subjects.push({
                                name: hm.name,
                                obtained: sp.obtained,
                                maxMarks: sp.maxMarks,
                                passMarks: sPassMarks,
                                percent: sPct,
                                grade: getGradeFromPercent(sPct),
                                status: sPassed ? 'PASS' : 'FAIL'
                            });
                            discoveredSubjects[hm.name] = true;
                        }
                    }
                }
            } else {
                // Header-less smart parsing: Roll | Name | [Father: ...] | [Subject: Marks ...] | [Obtained] | [Max] | [Remarks]
                roll = cols[0];
                name = cols[1];
                var nums = [];
                for (var idx = 2; idx < cols.length; idx++) {
                    var tok = cols[idx].trim();
                    if (!tok) continue;
                    // Father / Mother / Class / Remarks tagged fields
                    var fMatch = tok.match(/^(?:father|father'?s?\s*name|पिता)\s*[:\-]\s*(.+)$/i);
                    if (fMatch) { father = fMatch[1].trim(); continue; }
                    var mMatch = tok.match(/^(?:mother|mother'?s?\s*name|माता)\s*[:\-]\s*(.+)$/i);
                    if (mMatch) { mother = mMatch[1].trim(); continue; }
                    var remMatch = tok.match(/^(?:remark|remarks|note|टिप्पणी)\s*[:\-]\s*(.+)$/i);
                    if (remMatch) { remarks = remMatch[1].trim(); continue; }
                    var attMatch = tok.match(/^(?:attendance|att|उपस्थिति)\s*[:\-]\s*(.+)$/i);
                    if (attMatch) { attendance = attMatch[1].trim(); continue; }

                    // Check "Subj: 88" or "Subj: 88/100" inside token (possibly comma-separated pairs when pipe delimited!)
                    var kvMatch = tok.match(/^([A-Za-z\u0900-\u097F.\s]+)\s*[:=]\s*(-?\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?$/);
                    if (kvMatch) {
                        var sName = kvMatch[1].trim();
                        var sObt = Number(kvMatch[2]);
                        var sMax = kvMatch[3] ? Number(kvMatch[3]) : defaultMax;
                        var spct = sMax > 0 ? Math.round((sObt / sMax) * 1000) / 10 : 0;
                        var spass = Math.round((sMax * passPct) / 100);
                        subjects.push({
                            name: sName,
                            obtained: sObt,
                            maxMarks: sMax,
                            passMarks: spass,
                            percent: spct,
                            grade: getGradeFromPercent(spct),
                            status: sObt >= spass ? 'PASS' : 'FAIL'
                        });
                        discoveredSubjects[sName] = true;
                        continue;
                    }

                    // Plain "88/100" or numeric score
                    var pair = parseMarkPair(tok, defaultMax);
                    if (pair) {
                        nums.push({ raw: tok, obtained: pair.obtained, maxMarks: pair.maxMarks, hasSlash: tok.indexOf('/') !== -1 });
                        continue;
                    }

                    // Text fallback: first untagged text becomes Father Name if empty, else Remarks
                    if (!father && idx === 2) father = tok;
                    else if (!remarks) remarks = tok;
                }

                if (!subjects.length && nums.length) {
                    if (nums[0].hasSlash) {
                        rowObtained = nums[0].obtained;
                        rowMax = nums[0].maxMarks;
                    } else if (nums.length === 1) {
                        rowObtained = nums[0].obtained;
                        rowMax = defaultMax;
                    } else {
                        rowObtained = nums[0].obtained;
                        rowMax = nums[1].obtained;
                    }
                }
            }

            if (!roll && !name) continue;
            if (!roll) roll = String(students.length + 1);
            if (!name) name = 'Student ' + roll;

            var totalObt = 0;
            var totalMax = 0;
            var allSubjectsPassed = true;
            var studentObj = null;
            var studentSubj = null;
            var hasObjSubjFlag = false;

            if (subjects.length) {
                for (var sb = 0; sb < subjects.length; sb++) {
                    var snLower = String(subjects[sb].name || '').toLowerCase();
                    if (/^(?:obj|objective|वस्तुनिष्ठ)/.test(snLower)) {
                        studentObj = Number(subjects[sb].obtained || 0);
                        if (cfgObjMax > 0) subjects[sb].maxMarks = cfgObjMax;
                        var oPass = cfgObjPass !== null ? cfgObjPass : Math.round((subjects[sb].maxMarks * passPct) / 100);
                        var oPct = subjects[sb].maxMarks > 0 ? Math.round((subjects[sb].obtained / subjects[sb].maxMarks) * 1000) / 10 : 0;
                        subjects[sb].passMarks = oPass;
                        subjects[sb].percent = oPct;
                        subjects[sb].grade = getGradeFromPercent(oPct);
                        subjects[sb].status = subjects[sb].obtained >= oPass ? 'PASS' : 'FAIL';
                    }
                    if (/^(?:subj|subjective|विषयनिष्ठ|सब्जेक्टिव)/.test(snLower)) {
                        studentSubj = Number(subjects[sb].obtained || 0);
                        if (cfgSubjMax > 0) subjects[sb].maxMarks = cfgSubjMax;
                        var sPassNew = cfgSubjPass !== null ? cfgSubjPass : Math.round((subjects[sb].maxMarks * passPct) / 100);
                        var sPctNew = subjects[sb].maxMarks > 0 ? Math.round((subjects[sb].obtained / subjects[sb].maxMarks) * 1000) / 10 : 0;
                        subjects[sb].passMarks = sPassNew;
                        subjects[sb].percent = sPctNew;
                        subjects[sb].grade = getGradeFromPercent(sPctNew);
                        subjects[sb].status = subjects[sb].obtained >= sPassNew ? 'PASS' : 'FAIL';
                    }
                    totalObt += Number(subjects[sb].obtained || 0);
                    totalMax += Number(subjects[sb].maxMarks || 0);
                    if (subjects[sb].status === 'FAIL') allSubjectsPassed = false;
                }
                if (studentObj !== null && studentSubj !== null) {
                    hasObjSubjFlag = true;
                    if (isObjSubjMode) {
                        totalObt = studentObj + studentSubj;
                        totalMax = effectiveTotalMax;
                    }
                }
            } else if (rowObtained !== null) {
                totalObt = Number(rowObtained || 0);
                totalMax = Number(rowMax || defaultMax);
                var singlePct = totalMax > 0 ? Math.round((totalObt / totalMax) * 1000) / 10 : 0;
                var singlePass = Math.round((totalMax * passPct) / 100);
                allSubjectsPassed = totalObt >= singlePass;
                subjects.push({
                    name: defaultSubjName,
                    obtained: totalObt,
                    maxMarks: totalMax,
                    passMarks: singlePass,
                    percent: singlePct,
                    grade: getGradeFromPercent(singlePct),
                    status: allSubjectsPassed ? 'PASS' : 'FAIL'
                });
                discoveredSubjects[defaultSubjName] = true;
            } else {
                continue;
            }

            totalObt = Math.round(totalObt * 100) / 100;
            totalMax = Math.round(totalMax * 100) / 100;
            var overallPct = totalMax > 0 ? Math.round((totalObt / totalMax) * 1000) / 10 : 0;
            // For Objective + Subjective tests, PASS/FAIL depends ONLY on Grand Total vs Passing Marks!
            var passed = hasObjSubjFlag ? (overallPct >= passPct) : (allSubjectsPassed && overallPct >= passPct);

            students.push({
                roll: roll,
                rollKey: normalizeRollKey(roll),
                name: name,
                father: father,
                mother: mother,
                className: className,
                attendance: attendance,
                remarks: remarks,
                objective: studentObj,
                subjective: studentSubj,
                objectiveMax: isObjSubjMode && cfgObjMax > 0 ? cfgObjMax : null,
                subjectiveMax: isObjSubjMode && cfgSubjMax > 0 ? cfgSubjMax : null,
                hasObjSubj: hasObjSubjFlag,
                subjects: subjects,
                totalObtained: totalObt,
                totalMax: totalMax,
                percent: overallPct,
                grade: getGradeFromPercent(overallPct),
                division: getDivisionFromPercent(overallPct, passed),
                passed: passed,
                rank: 0,
                percentile: 0
            });
        }

        // Compute tie-aware Rank & Percentile across all students
        var ranked = students.slice().sort(function (a, b) {
            if (opts.displayMode === 'obj-subj') {
                if (b.totalObtained !== a.totalObtained) return b.totalObtained - a.totalObtained;
            } else {
                if (b.percent !== a.percent) return b.percent - a.percent;
                if (b.totalObtained !== a.totalObtained) return b.totalObtained - a.totalObtained;
            }
            return String(a.name || '').localeCompare(String(b.name || ''));
        });

        var totalStu = ranked.length;
        var sumPct = 0;
        var passCount = 0;
        for (var rk = 0; rk < totalStu; rk++) {
            var cur = ranked[rk];
            if (rk === 0) {
                cur.rank = 1;
            } else {
                var prev = ranked[rk - 1];
                cur.rank = (cur.percent === prev.percent && cur.totalObtained === prev.totalObtained) ? prev.rank : (rk + 1);
            }
            cur.percentile = totalStu <= 1 ? 100 : Math.round(((totalStu - cur.rank) / (totalStu - 1)) * 1000) / 10;
            sumPct += cur.percent;
            if (cur.passed) passCount++;
        }

        return {
            students: ranked,
            subjects: Object.keys(discoveredSubjects),
            totalStudents: totalStu,
            topper: totalStu ? ranked[0] : null,
            averagePercent: totalStu ? Math.round((sumPct / totalStu) * 10) / 10 : 0,
            passCount: passCount,
            passRate: totalStu ? Math.round((passCount / totalStu) * 1000) / 10 : 0
        };
    }

    function findStudentResult(resultData, query) {
        if (!resultData || !Array.isArray(resultData.students)) return null;
        var q = String(query == null ? '' : query).trim();
        if (!q) return null;
        var qKey = normalizeRollKey(q);
        var qNoZero = qKey.replace(/^0+/, '') || qKey;
        var qLower = q.toLowerCase().replace(/\s+/g, ' ');

        // 1) Exact Roll Number match
        for (var i = 0; i < resultData.students.length; i++) {
            var s = resultData.students[i];
            if (s.rollKey === qKey || (s.rollKey.replace(/^0+/, '') || s.rollKey) === qNoZero) {
                return s;
            }
        }
        // 2) Exact Name match
        for (var j = 0; j < resultData.students.length; j++) {
            if (String(resultData.students[j].name || '').trim().toLowerCase().replace(/\s+/g, ' ') === qLower) {
                return resultData.students[j];
            }
        }
        // 3) Partial Name match (only if at least 3 chars)
        if (qLower.length >= 3) {
            for (var k = 0; k < resultData.students.length; k++) {
                if (String(resultData.students[k].name || '').toLowerCase().indexOf(qLower) !== -1) {
                    return resultData.students[k];
                }
            }
        }
        return null;
    }

    function loadLocalNotices() {
        if (_memNotices) return _memNotices;
        try {
            var raw = safeLsGet(NOTICES_KEY);
            var parsed = raw ? JSON.parse(raw) : [];
            _memNotices = Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            _memNotices = [];
        }
        return _memNotices;
    }

    function saveLocalNotices(list) {
        var trimmed = (list || []).slice(0, 100);
        _memNotices = trimmed;
        safeLsSet(NOTICES_KEY, JSON.stringify(trimmed));
    }

    function mergeNotices(cloudList, localList) {
        var map = {};
        var deletedIds = {};
        for (var i = 0; i < (cloudList || []).length; i++) {
            var c = cloudList[i];
            if (!c) continue;
            var cid = c.id || c._rowId;
            if (!cid) continue;
            if (c.deleted) {
                deletedIds[cid] = true;
                continue;
            }
            map[cid] = c;
        }
        for (var j = 0; j < (localList || []).length; j++) {
            var l = localList[j];
            if (!l) continue;
            var lid = l.id || l._rowId;
            if (!lid || deletedIds[lid]) continue;
            if (l.deleted) {
                deletedIds[lid] = true;
                delete map[lid];
                continue;
            }
            if (!map[lid]) map[lid] = l;
        }
        var out = [];
        Object.keys(map).forEach(function (k) { out.push(map[k]); });
        out.sort(function (a, b) {
            if (Boolean(b.pinned) !== Boolean(a.pinned)) return b.pinned ? 1 : -1;
            return String(b.updatedAt || b.date || b.createdAt || '').localeCompare(String(a.updatedAt || a.date || a.createdAt || ''));
        });
        return out;
    }

    async function fetchNotices(options) {
        var includeDrafts = Boolean(options && options.includeDrafts);
        var local = loadLocalNotices();
        var merged = local.filter(function (x) { return x && !x.deleted; });
        if (typeof fetch === 'function') {
            try {
                var url = SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE + '?id=like.' + NOTICE_PREFIX + '*&select=id,payload,updated_at&order=updated_at.desc';
                var res = await fetchWithTimeout(url, {
                    method: 'GET',
                    headers: supabaseHeaders({ Accept: 'application/json' }),
                    cache: 'no-store'
                }, 12000);
                if (!res.ok) throw new Error('HTTP ' + res.status);
                var rows = await res.json();
                var cloudList = [];
                if (Array.isArray(rows)) {
                    for (var i = 0; i < rows.length; i++) {
                        var row = rows[i];
                        if (row && row.payload) {
                            var rec = deepClone(row.payload);
                            rec._rowId = row.id;
                            rec.id = rec.id || row.id;
                            rec.synced = true;
                            cloudList.push(rec);
                        }
                    }
                }
                merged = mergeNotices(cloudList, local);
                saveLocalNotices(merged);
            } catch (err) {
                console.warn('Notices cloud fetch failed (using local cache):', err);
            }
        }
        if (!includeDrafts) {
            merged = merged.filter(function (x) { return (x.status || 'published') !== 'draft'; });
        }
        return merged;
    }

    async function fetchNoticeById(noticeId) {
        if (!noticeId) return null;
        var list = await fetchNotices({ includeDrafts: true });
        for (var i = 0; i < list.length; i++) {
            if (list[i] && list[i].id === noticeId) return list[i];
        }
        return null;
    }

    async function pushNoticeRow(record) {
        if (typeof fetch !== 'function') return false;
        var rowId = record._rowId || record.id;
        var payloadCopy = deepClone(record);
        payloadCopy.synced = true;
        try {
            var res = await fetchWithTimeout(SUPABASE_URL + '/rest/v1/' + SUPABASE_TABLE, {
                method: 'POST',
                headers: supabaseHeaders({
                    'Content-Type': 'application/json',
                    Prefer: 'resolution=merge-duplicates,return=minimal'
                }),
                body: JSON.stringify({
                    id: rowId,
                    payload: payloadCopy,
                    updated_at: record.updatedAt || new Date().toISOString()
                })
            }, 15000);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return true;
        } catch (err) {
            console.warn('Notice cloud save failed (saved locally):', err);
            return false;
        }
    }

    async function saveNotice(noticeInput) {
        var nowIso = new Date().toISOString();
        var id = noticeInput.id || (NOTICE_PREFIX + Date.now() + '-' + Math.random().toString(36).slice(2, 7));
        if (id.indexOf(NOTICE_PREFIX) !== 0) id = NOTICE_PREFIX + safeKey(id);
        var record = Object.assign({}, noticeInput, {
            id: id,
            _rowId: id,
            updatedAt: nowIso,
            createdAt: noticeInput.createdAt || nowIso,
            deleted: false,
            synced: false
        });
        var local = loadLocalNotices().slice();
        var found = false;
        for (var i = 0; i < local.length; i++) {
            if (local[i] && local[i].id === id) {
                local[i] = record;
                found = true;
                break;
            }
        }
        if (!found) local.unshift(record);
        saveLocalNotices(local);

        var ok = await pushNoticeRow(record);
        if (ok) {
            record.synced = true;
            var latest = loadLocalNotices().slice();
            for (var j = 0; j < latest.length; j++) {
                if (latest[j] && latest[j].id === id) {
                    latest[j].synced = true;
                    break;
                }
            }
            saveLocalNotices(latest);
        }
        return { record: record, cloudSaved: ok };
    }

    async function deleteNotice(noticeId) {
        if (!noticeId) return false;
        var nowIso = new Date().toISOString();
        var local = loadLocalNotices().slice();
        var next = local.filter(function (x) { return x && x.id !== noticeId; });
        saveLocalNotices(next);

        var ok = await pushNoticeRow({
            id: noticeId,
            _rowId: noticeId,
            deleted: true,
            updatedAt: nowIso
        });
        return ok;
    }

    // =========================================================================
    // Admin Recycle Bin / Restore Store (localStorage: djcc_trash_v1)
    // Captures deleted Notes, Quizzes, Units, Notices, Attempts & Reset Snapshots
    // =========================================================================
    var TRASH_KEY = 'djcc_trash_v1';
    var MAX_TRASH_ITEMS = 120;

    function loadTrash() {
        try {
            var raw = safeLsGet(TRASH_KEY);
            var parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function saveTrash(list) {
        var trimmed = (Array.isArray(list) ? list : []).slice(0, MAX_TRASH_ITEMS);
        return safeLsSet(TRASH_KEY, JSON.stringify(trimmed));
    }

    function pushTrashItem(entry) {
        if (!entry || !entry.kind) return null;
        var list = loadTrash();
        var item = {
            trashId: 'tr-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
            kind: String(entry.kind), // note | quiz | unit | notice | attempt | backup | notes-batch | quizzes-batch
            title: String(entry.title || 'Untitled Item'),
            meta: String(entry.meta || ''),
            payload: deepClone(entry.payload),
            deletedAt: new Date().toISOString()
        };
        list.unshift(item);
        saveTrash(list);
        return item;
    }

    function removeTrashItem(trashId) {
        var next = loadTrash().filter(function (x) { return x && x.trashId !== trashId; });
        saveTrash(next);
        return next;
    }

    function clearTrash() {
        saveTrash([]);
        return [];
    }

    function downloadTextNote(item) {
        if (!item) return { ok: false, method: 'none', filename: '' };
        var title = String(item.title || 'djcc-note').trim();
        var sep = '========================================';
        var desc = item.description ? (String(item.description).trim() + '\n') : '';
        // Prepend UTF-8 BOM (\uFEFF) so Hindi Devanagari opens cleanly on Windows/Smart Board Notepad apps
        var text = '\uFEFF' + title + '\n' + sep + '\n' + desc + '\n' + String(item.contentText || '');
        var safeName = title
            .replace(/[\\/:*?"<>|\r\n]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        if (!safeName) safeName = 'djcc-note';
        if (safeName.length > 80) safeName = safeName.slice(0, 80).trim();
        var filename = safeName + '.txt';

        function triggerAnchor(href, revokeAfter) {
            var a = document.createElement('a');
            a.href = href;
            a.download = filename;
            a.setAttribute('download', filename);
            a.style.position = 'fixed';
            a.style.left = '-9999px';
            a.style.top = '0';
            a.style.opacity = '0';
            document.body.appendChild(a);
            try {
                a.click();
            } catch (clickErr) {
                var evt = document.createEvent('MouseEvents');
                evt.initEvent('click', true, true);
                a.dispatchEvent(evt);
            }
            setTimeout(function () {
                if (a.parentNode) a.parentNode.removeChild(a);
                if (revokeAfter && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
                    try { URL.revokeObjectURL(href); } catch (e) {}
                }
            }, 20000);
        }

        // Primary: Blob URL kept alive for 20s (prevents premature abort on Digital Boards / Android WebView / Firefox)
        try {
            if (typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
                var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
                var blobUrl = URL.createObjectURL(blob);
                triggerAnchor(blobUrl, true);
                return { ok: true, method: 'blob', filename: filename };
            }
        } catch (blobErr) {
            console.warn('Blob download fallback to data URL:', blobErr);
        }

        // Fallback: direct UTF-8 data URL (works on strict Smart Board / legacy WebViews)
        try {
            var dataUrl = 'data:text/plain;charset=utf-8,' + encodeURIComponent(text);
            triggerAnchor(dataUrl, false);
            return { ok: true, method: 'data', filename: filename };
        } catch (dataErr) {
            console.warn('Data URL download failed:', dataErr);
            return { ok: false, method: 'failed', filename: filename };
        }
    }

    global.DJCCData = {
        STORAGE_KEY: STORAGE_KEY,
        DEFAULT_DATA: DEFAULT_DATA,
        DEFAULT_ADMIN_PASSWORD: DEFAULT_ADMIN_PASSWORD,
        loadData: loadData,
        saveData: saveData,
        resetData: resetData,
        pushToCloud: pushToCloud,
        syncFromCloud: syncFromCloud,
        saveNoteAtomic: saveNoteAtomic,
        deleteNoteAtomic: deleteNoteAtomic,
        fetchAtomicNotes: fetchAtomicNotes,
        fetchNoteById: fetchNoteById,
        mergeNotesList: mergeNotesList,
        downloadTextNote: downloadTextNote,
        recoverOldLocalItems: recoverOldLocalItems,
        getAdminPassword: getAdminPassword,
        setAdminPassword: setAdminPassword,
        resetAdminPassword: resetAdminPassword,
        generateId: generateId,
        findClass: findClass,
        findSubject: findSubject,
        findBranch: findBranch,
        getUnitsForSelection: getUnitsForSelection,
        getUnitBadgeLabel: getUnitBadgeLabel,
        formatUnitFullName: formatUnitFullName,
        NOTE_CAT_LABELS: NOTE_CAT_LABELS,
        SHARE_PRESETS: SHARE_PRESETS,
        getEffectiveAlsoShowIn: getEffectiveAlsoShowIn,
        getItemTargetForSelection: getItemTargetForSelection,
        itemMatchesClass: itemMatchesClass,
        getSharedSummaryLabels: getSharedSummaryLabels,
        getHierarchyLabels: getHierarchyLabels,
        escapeHtml: escapeHtml,
        formatScienceText: formatScienceText,
        parseSolutionPoints: parseSolutionPoints,
        countSolutionPoints: countSolutionPoints,
        formatSolutionPointsHtml: formatSolutionPointsHtml,
        // Attempts & Testbook Rankings API
        makeStudentKey: makeStudentKey,
        getSavedStudentProfile: getSavedStudentProfile,
        saveStudentProfile: saveStudentProfile,
        loadLocalAttempts: loadLocalAttempts,
        saveAttempt: saveAttempt,
        flushPendingAttempts: flushPendingAttempts,
        fetchQuizAttempts: fetchQuizAttempts,
        fetchAllAttempts: fetchAllAttempts,
        fetchAttemptCountsSummary: fetchAttemptCountsSummary,
        deleteAttempt: deleteAttempt,
        restoreAttempt: restoreAttempt,
        updateAttemptStudentInfo: updateAttemptStudentInfo,
        computeRankings: computeRankings,
        formatTimeAgo: formatTimeAgo,
        formatDateTime: formatDateTime,
        // Notices & Published Official Results API
        NOTICE_CAT_LABELS: NOTICE_CAT_LABELS,
        parsePublishedResultsText: parsePublishedResultsText,
        findStudentResult: findStudentResult,
        loadLocalNotices: loadLocalNotices,
        fetchNotices: fetchNotices,
        fetchNoticeById: fetchNoticeById,
        saveNotice: saveNotice,
        deleteNotice: deleteNotice,
        // Admin Trash / Restore Bin API
        loadTrash: loadTrash,
        pushTrashItem: pushTrashItem,
        removeTrashItem: removeTrashItem,
        clearTrash: clearTrash
    };
})(window);

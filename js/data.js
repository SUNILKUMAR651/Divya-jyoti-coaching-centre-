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
    const STORAGE_KEY = 'djcc_study_data_v2';
    const ADMIN_KEY_STORAGE = 'djcc_admin_password_v1';
    const DEFAULT_ADMIN_PASSWORD = 'admin123';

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
                    }
                ]
            }
        ],

        notes: [
            {
                id: 'note-10-phy-1',
                classId: '10',
                subjectId: 'science',
                branchId: 'physics',
                unitId: '10-sci-phy-u1',
                title: '10वीं भौतिकी - प्रकाश का परावर्तन व अपवर्तन',
                description: 'चित्र सहित संपूर्ण सूत्र, परिभाषाएं और बोर्ड परीक्षा में पूछे जाने वाले वीवीआई न्यूमेरिकल प्रश्न।',
                type: 'PDF File',
                badge: '2026 Edition',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-10'
            },
            {
                id: 'note-10-che-1',
                classId: '10',
                subjectId: 'science',
                branchId: 'chemistry',
                unitId: '10-sci-che-u1',
                title: 'रासायनिक अभिक्रियाएँ एवं समीकरण - नोट्स',
                description: 'संतुलित समीकरण, अभिक्रियाओं के प्रकार (संयोजन, वियोजन, विस्थापन) और महत्वपूर्ण प्रश्न उत्तर।',
                type: 'Handwritten',
                badge: 'VVI Board',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-12'
            },
            {
                id: 'note-10-bio-1',
                classId: '10',
                subjectId: 'science',
                branchId: 'biology',
                unitId: '10-sci-bio-u1',
                title: 'जैव प्रक्रम - पोषण, श्वसन, वहन व उत्सर्जन',
                description: 'पाचन तंत्र, हृदय की संरचना एवं नेफ्रॉन का नामांकित चित्र सहित आसान हिंदी माध्यम नोट्स।',
                type: 'PDF File',
                badge: 'Full Unit',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-15'
            },
            {
                id: 'note-10-math-1',
                classId: '10',
                subjectId: 'math',
                branchId: '',
                unitId: '10-math-u8',
                title: '10वीं गणित - त्रिकोणमिति का परिचय & महत्वपूर्ण सूत्र',
                description: 'महत्वपूर्ण सूत्र, शॉर्टकट ट्रिक्स और एनसीईआरटी के सभी मुख्य प्रश्नों का सरल समाधान।',
                type: 'Handwritten',
                badge: 'Handwritten',
                url: 'https://docs.google.com/document/d/10iJg0lMrrsjo7BU7Jc59B-nwQyIlAYJE/edit?usp=drive_link&ouid=117011407711635490183&rtpof=true&sd=true',
                createdAt: '2026-01-08'
            },
            {
                id: 'note-10-sst-1',
                classId: '10',
                subjectId: 'sst',
                branchId: 'history10',
                unitId: '10-sst-his-u1',
                title: '10वीं इतिहास - यूरोप में राष्ट्रवाद',
                description: 'घटनाक्रमों की टाइमलाइन, मानचित्र कार्य और वस्तुनिष्ठ 100+ महत्वपूर्ण प्रश्न उत्तर।',
                type: 'PDF File',
                badge: 'VVI Board 2026',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-07'
            },
            {
                id: 'note-10-hin-1',
                classId: '10',
                subjectId: 'hindi',
                branchId: '',
                unitId: '10-hin-u1',
                title: '10वीं गोधूलि भाग-2 - संपूर्ण सारांश',
                description: 'गद्य खण्ड के अर्थ, लेखक परिचय, महत्वपूर्ण वस्तुनिष्ठ एवं सब्जेक्टिव नोट्स।',
                type: 'PDF File',
                badge: 'Full Course',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-05'
            },
            {
                id: 'note-12-his-1',
                classId: '12',
                subjectId: 'history12',
                branchId: '',
                unitId: '12-his-u1',
                title: '12वीं इतिहास - ईंटें, मनके तथा अस्थियां (हड़प्पा सभ्यता)',
                description: 'प्राचीन एवं आधुनिक भारत का संपूर्ण विश्लेषण, बोर्ड मॉडल प्रश्न एवं 100% सटीक नोट्स।',
                type: 'PDF File',
                badge: '12th Arts Special',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-04'
            },
            {
                id: 'note-12-pol-1',
                classId: '12',
                subjectId: 'polsci12',
                branchId: '',
                unitId: '12-pol-u1',
                title: '12वीं राजनीति विज्ञान - समकालीन विश्व राजनीति',
                description: 'शीत युद्ध का दौर, दो ध्रुवीयता का अंत, अंतरराष्ट्रीय संगठन एवं भारत की विदेश नीति नोट्स।',
                type: 'PDF File',
                badge: 'Board 2026',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-03'
            },
            {
                id: 'note-12-geo-1',
                classId: '12',
                subjectId: 'geography12',
                branchId: '',
                unitId: '12-geo-u1',
                title: '12वीं भूगोल - मानव भूगोल के मूल सिद्धांत',
                description: 'जनसंख्या वितरण, प्रवास, मानव विकास, कृषि एवं खनिज संसाधन के मानचित्र व प्रश्न।',
                type: 'PDF File',
                badge: 'Complete Unit',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-02'
            },
            {
                id: 'note-12-hin-1',
                classId: '12',
                subjectId: 'hindi12',
                branchId: '',
                unitId: '12-hin-u1',
                title: '12वीं दिगंत भाग 2 - गद्य खण्ड संपूर्ण नोट्स',
                description: 'बातचीत, उसने कहा था, संपूर्ण क्रांति आदि का आसान भावार्थ एवं वस्तुनिष्ठ प्रश्न।',
                type: 'PDF File',
                badge: '100 Marks BSEB',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-01'
            },
            {
                id: 'note-9-phy-1',
                classId: '9',
                subjectId: 'science9',
                branchId: 'physics9',
                unitId: '9-sci-phy-u2',
                title: '9वीं विज्ञान - गति एवं बल तथा गति के नियम',
                description: 'दूरी, विस्थापन, वेग, त्वरण, न्यूटन के नियम और उदाहरण सहित संख्यात्मक प्रश्न हल।',
                type: 'PDF File',
                badge: 'NCERT BSEB',
                url: 'https://docs.google.com/spreadsheets/d/1vi8w1wNDy-yH_i-87wL2q7hZ2ZTiuUnM2klXKLMAY_0/edit?usp=drive_link',
                createdAt: '2026-01-01'
            },
            {
                id: 'note-9-math-1',
                classId: '9',
                subjectId: 'math9',
                branchId: '',
                unitId: '9-math-u1',
                title: '9वीं गणित - संख्या पद्धति एवं बहुपद',
                description: 'परिमेय व अपरिमेय संख्याएं, करणी नियम, बहुपद के गुणनखण्ड एवं सरल अभ्यास।',
                type: 'PDF File',
                badge: 'Foundation Math',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-01'
            },
            {
                id: 'note-9-sst-1',
                classId: '9',
                subjectId: 'sst9',
                branchId: '',
                unitId: '9-sst-u1',
                title: '9वीं सामाजिक विज्ञान - फ्रांसीसी क्रांति व भूगोल',
                description: 'फ्रांसीसी क्रांति के कारण व परिणाम, भारत का आकार और स्थिति विस्तृत नोट्स।',
                type: 'PDF File',
                badge: 'Easy Language',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-01'
            },
            {
                id: 'note-8-sci-1',
                classId: '8',
                subjectId: 'science8',
                branchId: '',
                unitId: '8-sci-u1',
                title: '8वीं विज्ञान - दहन और ज्वाला',
                description: 'दहन के प्रकार, मोमबत्ती की ज्वाला संरचना के मुख्य अंतर।',
                type: 'PDF File',
                badge: 'Class 8th Special',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-01'
            },
            {
                id: 'note-8-math-1',
                classId: '8',
                subjectId: 'math8',
                branchId: '',
                unitId: '8-math-u2',
                title: '8वीं गणित - वर्ग और वर्गमूल, घन एवं घनमूल',
                description: 'शॉर्टकट वर्गमूल निकालने की विधियां, घन एवं घनमूल के आवश्यक नियम।',
                type: 'PDF File',
                badge: 'Basic Math',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-01'
            },
            {
                id: 'note-7-sci-1',
                classId: '7',
                subjectId: 'science7',
                branchId: '',
                unitId: '7-sci-u1',
                title: '7वीं विज्ञान - पादपों एवं जंतुओं में पोषण',
                description: 'प्रकाश संश्लेषण प्रक्रिया, स्वपोषण, विषमपोषण आसान भाषा में।',
                type: 'PDF File',
                badge: 'Class 7th',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-01'
            },
            {
                id: 'note-7-math-1',
                classId: '7',
                subjectId: 'math7',
                branchId: '',
                unitId: '7-math-u1',
                title: '7वीं गणित - पूर्णांक एवं भिन्न व दशमलव',
                description: 'पूर्णांकों के जोड़, घटाव, गुणा, भाग और भिन्न संख्याओं के आसान अभ्यास प्रश्न।',
                type: 'PDF File',
                badge: 'Step by Step',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-01'
            },
            {
                id: 'note-6-sci-1',
                classId: '6',
                subjectId: 'science6',
                branchId: '',
                unitId: '6-sci-u1',
                title: '6वीं विज्ञान - भोजन के घटक',
                description: 'कार्बोहाइड्रेट, प्रोटीन, वसा, विटामिन और संतुलित आहार का सचित्र वर्णन।',
                type: 'PDF File',
                badge: 'Foundation Notes',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-01'
            },
            {
                id: 'note-6-math-1',
                classId: '6',
                subjectId: 'math6',
                branchId: '',
                unitId: '6-math-u1',
                title: '6वीं गणित - अपनी संख्याओं की जानकारी & पूर्ण संख्याएँ',
                description: 'स्थानीय मान, रोमन संख्या पद्धति, ल.स. और म.स. निकालने की सरल विधि।',
                type: 'PDF File',
                badge: 'Class 6th',
                url: 'https://drive.google.com/file/d/1jcz5bkyYjRCC4WPJ_ArPPHD9LiwT2UON/view?usp=sharing',
                createdAt: '2026-01-01'
            }
        ],

        quizzes: [
            {
                id: 'quiz-10-phy-1',
                classId: '10',
                subjectId: 'science',
                branchId: 'physics',
                unitId: '10-sci-phy-u1',
                title: 'प्रकाश का परावर्तन तथा अपवर्तन - MCQ Test',
                description: 'बिहार बोर्ड 10वीं परीक्षा के लिए अत्यंत महत्वपूर्ण वस्तुनिष्ठ प्रश्न।',
                timeLimit: 5,
                badge: 'VVI Quiz',
                createdAt: '2026-01-12',
                questions: [
                    {
                        question: 'गोलीय दर्पण के फोकस दूरी (f) एवं वक्रता त्रिज्या (R) के बीच सही संबंध क्या है?',
                        options: ['f = 2R', 'f = R / 2', 'f = R', 'R = f / 2'],
                        correctIndex: 1,
                        explanation: 'गोलीय दर्पण की फोकस दूरी उसकी वक्रता त्रिज्या की आधी होती है (f = R/2)।'
                    },
                    {
                        question: 'निर्वात (Vacuum) में प्रकाश की चाल कितनी होती है?',
                        options: ['3 × 10⁶ m/s', '3 × 10⁷ m/s', '3 × 10⁸ m/s', '3 × 10⁹ m/s'],
                        correctIndex: 2,
                        explanation: 'निर्वात में प्रकाश की चाल लगभग 3 × 10⁸ मीटर प्रति सेकंड होती है।'
                    },
                    {
                        question: 'वाहनों के साइड मिरर (पीछे देखने के दर्पण) के रूप में किस दर्पण का उपयोग होता है?',
                        options: ['अवतल दर्पण', 'उत्तल दर्पण', 'समतल दर्पण', 'उत्तल लेंस'],
                        correctIndex: 1,
                        explanation: 'उत्तल दर्पण सदैव सीधा और छोटा प्रतिबिंब बनाता है तथा इसका दृष्टि क्षेत्र बड़ा होता है।'
                    }
                ]
            },
            {
                id: 'quiz-10-che-1',
                classId: '10',
                subjectId: 'science',
                branchId: 'chemistry',
                unitId: '10-sci-che-u1',
                title: 'रासायनिक अभिक्रियाएँ एवं समीकरण - Test Quiz',
                description: 'रासायनिक समीकरण और अभिक्रिया के प्रकारों पर आधारित ऑनलाइन टेस्ट।',
                timeLimit: 5,
                badge: 'Board Pattern',
                createdAt: '2026-01-14',
                questions: [
                    {
                        question: 'श्वसन किस प्रकार की रासायनिक अभिक्रिया है?',
                        options: ['ऊष्माक्षेपी अभिक्रिया', 'ऊष्माशोषी अभिक्रिया', 'संयोजन अभिक्रिया', 'अपचयन अभिक्रिया'],
                        correctIndex: 0,
                        explanation: 'श्वसन के दौरान ऊर्जा (ऊष्मा) मुक्त होती है, इसलिए यह ऊष्माक्षेपी अभिक्रिया है।'
                    },
                    {
                        question: 'Fe₂O₃ + 2Al → Al₂O₃ + 2Fe ऊपर दी गई अभिक्रिया किस प्रकार की है?',
                        options: ['संयोजन अभिक्रिया', 'द्विविस्थापन अभिक्रिया', 'वियोजन अभिक्रिया', 'विस्थापन अभिक्रिया'],
                        correctIndex: 3,
                        explanation: 'अधिक अभिक्रियाशील ऐलुमिनियम, आयरन को उसके यौगिक से विस्थापित कर रहा है।'
                    }
                ]
            },
            {
                id: 'quiz-10-bio-1',
                classId: '10',
                subjectId: 'science',
                branchId: 'biology',
                unitId: '10-sci-bio-u1',
                title: 'जैव प्रक्रम (Life Processes) - Objective Test',
                description: 'पोषण, प्रकाश संश्लेषण एवं उत्सर्जन से जुड़े महत्वपूर्ण वस्तुनिष्ठ प्रश्न।',
                timeLimit: 5,
                badge: 'Important',
                createdAt: '2026-01-16',
                questions: [
                    {
                        question: 'पौधों में प्रकाश संश्लेषण की प्रक्रिया कहाँ होती है?',
                        options: ['माइटोकॉन्ड्रिया में', 'क्लोरोप्लास्ट (हरित लवक) में', 'राइबोसोम में', 'केंद्रक में'],
                        correctIndex: 1,
                        explanation: 'क्लोरोप्लास्ट में उपस्थित क्लोरोफिल सूर्य के प्रकाश को अवशोषित करके प्रकाश संश्लेषण करता है।'
                    },
                    {
                        question: 'मनुष्य के वृक्क (Kidney) की रचनात्मक एवं क्रियात्मक इकाई को क्या कहते हैं?',
                        options: ['न्यूरॉन', 'नेफ्रॉन', 'विल्लाई', 'वायुकोष'],
                        correctIndex: 1,
                        explanation: 'वृक्क में लाखों नेफ्रॉन होते हैं जो रक्त को छानकर मूत्र निर्माण करते हैं।'
                    }
                ]
            }
        ]
    };

    function deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function loadData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                const seeded = deepClone(DEFAULT_DATA);
                saveData(seeded);
                return seeded;
            }
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.classes) || !Array.isArray(parsed.notes) || !Array.isArray(parsed.quizzes)) {
                throw new Error('Invalid stored schema');
            }
            return parsed;
        } catch (err) {
            console.warn('Resetting DJCC data store to defaults:', err);
            const seeded = deepClone(DEFAULT_DATA);
            saveData(seeded);
            return seeded;
        }
    }

    function saveData(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function resetData() {
        const fresh = deepClone(DEFAULT_DATA);
        saveData(fresh);
        return fresh;
    }

    function getAdminPassword() {
        return localStorage.getItem(ADMIN_KEY_STORAGE) || DEFAULT_ADMIN_PASSWORD;
    }

    function setAdminPassword(newPass) {
        localStorage.setItem(ADMIN_KEY_STORAGE, String(newPass));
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

    function getHierarchyLabels(data, item) {
        const cls = findClass(data, item.classId);
        const subj = findSubject(data, item.classId, item.subjectId);
        const branch = item.branchId ? findBranch(data, item.classId, item.subjectId, item.branchId) : null;
        const units = getUnitsForSelection(data, item.classId, item.subjectId, item.branchId);
        const unit = units.find(u => u.id === item.unitId);

        return {
            className: cls ? cls.shortName : item.classId,
            subjectName: subj ? subj.name : item.subjectId,
            branchName: branch ? branch.name : '',
            unitName: unit ? `Unit ${unit.number}: ${unit.name}` : 'General'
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

    global.DJCCData = {
        STORAGE_KEY,
        DEFAULT_DATA,
        DEFAULT_ADMIN_PASSWORD,
        loadData,
        saveData,
        resetData,
        getAdminPassword,
        setAdminPassword,
        generateId,
        findClass,
        findSubject,
        findBranch,
        getUnitsForSelection,
        getHierarchyLabels,
        escapeHtml
    };
})(window);

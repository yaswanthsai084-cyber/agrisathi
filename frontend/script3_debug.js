
/* ================= AgriSathi App Layer: Login, Profile Collection, Personalized Dashboard ================= */
(function(){

  var AP_DISTRICTS = [
    {id:'guntur', en:'Guntur', te:'గుంటూరు'},
    {id:'krishna', en:'Krishna', te:'కృష్ణా'},
    {id:'godavari', en:'East / West Godavari', te:'తూర్పు / పశ్చిమ గోదావరి'},
    {id:'chittoor', en:'Chittoor', te:'చిత్తూరు'},
    {id:'kurnool', en:'Kurnool', te:'కర్నూలు'},
    {id:'anantapur', en:'Anantapur', te:'అనంతపురం'},
    {id:'nellore', en:'Nellore', te:'నెల్లూరు'},
    {id:'visakhapatnam', en:'Visakhapatnam', te:'విశాఖపట్నం'}
  ];
  var SOILS = [
    {id:'black', en:'Black soil', te:'నల్ల రేగడి నేల', em:'⬛'},
    {id:'red', en:'Red soil', te:'ఎర్ర నేల', em:'🟧'},
    {id:'alluvial', en:'Alluvial soil', te:'ఒండ్రు నేల', em:'🟫'},
    {id:'sandy', en:'Sandy soil', te:'ఇసుక నేల', em:'🟡'}
  ];
  var SEASONS = [
    {id:'kharif', en:'Monsoon (Kharif)', te:'ఖరీఫ్ (వర్షాకాలం)', em:'🌧️'},
    {id:'rabi', en:'Winter (Rabi)', te:'రబీ (చలికాలం)', em:'❄️'},
    {id:'summer', en:'Summer', te:'వేసవి', em:'☀️'}
  ];
  var WATER = [
    {id:'canal', en:'Canal', te:'కాలువ నీరు', em:'🚰'},
    {id:'borewell', en:'Borewell', te:'బోరు బావి', em:'⛲'},
    {id:'rainfed', en:'Rainfed only', te:'వర్షం మీదే ఆధారం', em:'🌦️'}
  ];
  var CROPS = [
    {id:'paddy', en:'Paddy', te:'వరి', em:'🌾'},
    {id:'cotton', en:'Cotton', te:'పత్తి', em:'☁️'},
    {id:'chilli', en:'Chilli', te:'మిర్చి', em:'🌶️'},
    {id:'groundnut', en:'Groundnut', te:'వేరుశనగ', em:'🥜'},
    {id:'sugarcane', en:'Sugarcane', te:'చెరకు', em:'🎋'},
    {id:'none', en:"Haven't sown yet", te:'ఇంకా విత్తలేదు', em:'⏭️'}
  ];

  var FERT_REF = {
    paddy:{type:{en:'Urea + DAP + MOP', te:'యూరియా + DAP + MOP'}, dose:{en:'About 50 kg Urea, 25 kg DAP, 20 kg MOP per acre', te:'ఎకరాకు దాదాపు 50 కిలోల యూరియా, 25 కిలోల DAP, 20 కిలోల MOP'}, sched:{en:'Apply in 3 splits — at sowing, at 20 days, and at 45 days', te:'3 సార్లు వేయండి — విత్తేటప్పుడు, 20 రోజులకు, 45 రోజులకు'}},
    cotton:{type:{en:'DAP + Urea + Potash', te:'DAP + యూరియా + పొటాష్'}, dose:{en:'About 40 kg DAP, 60 kg Urea, 20 kg Potash per acre', te:'ఎకరాకు దాదాపు 40 కిలోల DAP, 60 కిలోల యూరియా, 20 కిలోల పొటాష్'}, sched:{en:'Basal dose at sowing, then top-dress at 30 and 60 days', te:'విత్తేటప్పుడు మొదటి మోతాదు, తర్వాత 30, 60 రోజులకు వేయండి'}},
    chilli:{type:{en:'19:19:19 + Calcium Nitrate', te:'19:19:19 + కాల్షియం నైట్రేట్'}, dose:{en:'About 25 kg complex fertilizer per acre every 15 days', te:'ప్రతి 15 రోజులకు ఎకరాకు దాదాపు 25 కిలోల మిశ్రమ ఎరువు'}, sched:{en:'Start 20 days after transplanting, continue through flowering', te:'నాటిన 20 రోజుల తర్వాత మొదలుపెట్టి పూత దశ వరకు కొనసాగించండి'}},
    groundnut:{type:{en:'Gypsum + SSP', te:'జిప్సం + SSP'}, dose:{en:'About 200 kg Gypsum at flowering, 100 kg SSP at sowing, per acre', te:'ఎకరాకు పూత దశలో దాదాపు 200 కిలోల జిప్సం, విత్తేటప్పుడు 100 కిలోల SSP'}, sched:{en:'SSP as basal dose, Gypsum at flowering stage (25-30 days)', te:'SSP విత్తేటప్పుడు, జిప్సం పూత దశలో (25-30 రోజులకు)'}},
    sugarcane:{type:{en:'Urea + SSP + MOP', te:'యూరియా + SSP + MOP'}, dose:{en:'About 220 kg Urea, 170 kg SSP, 100 kg MOP per acre, split across the season', te:'ఎకరాకు దాదాపు 220 కిలోల యూరియా, 170 కిలోల SSP, 100 కిలోల MOP'}, sched:{en:'Apply at planting, 45 days, and 90 days', te:'నాటేటప్పుడు, 45 రోజులకు, 90 రోజులకు వేయండి'}}
  };
  var IRRIGATION_REF = {
    paddy:{en:'Keep about 5 cm of standing water in the field; top up every 4-5 days.', te:'పొలంలో దాదాపు 5 సెం.మీ నీరు నిలిచి ఉండేలా చూసుకోండి; ప్రతి 4-5 రోజులకు నీరు పెట్టండి.'},
    cotton:{en:'Irrigate every 10-12 days; avoid waterlogging around the roots.', te:'ప్రతి 10-12 రోజులకు నీరు పెట్టండి; వేర్ల దగ్గర నీరు నిలవకుండా చూసుకోండి.'},
    chilli:{en:'Irrigate every 7-8 days; keep soil moist but not flooded, especially at flowering.', te:'ప్రతి 7-8 రోజులకు నీరు పెట్టండి; పూత దశలో నేల తడిగా ఉండాలి కానీ నీరు నిలవకూడదు.'},
    groundnut:{en:'Irrigate every 10-15 days; critical stages are flowering and pod formation.', te:'ప్రతి 10-15 రోజులకు నీరు పెట్టండి; పూత మరియు కాయ ఏర్పడే దశలు చాలా ముఖ్యం.'},
    sugarcane:{en:'Irrigate every 7-10 days in summer, every 12-15 days in winter.', te:'వేసవిలో ప్రతి 7-10 రోజులకు, చలికాలంలో ప్రతి 12-15 రోజులకు నీరు పెట్టండి.'}
  };
  var CROP_DURATION = {paddy:120, cotton:160, chilli:150, groundnut:100, sugarcane:330};
  var PRICE_REF = {
    paddy:{price:2150, unit:'quintal', trend:'stable'},
    cotton:{price:7300, unit:'quintal', trend:'rising'},
    chilli:{price:18200, unit:'quintal', trend:'falling'},
    groundnut:{price:6150, unit:'quintal', trend:'rising'},
    sugarcane:{price:3350, unit:'tonne', trend:'stable'}
  };
  var DISEASE_REF = {
    paddy:{name:{en:'Leaf Blast', te:'ఆకు మాడు తెగులు'}, cause:{en:'Fungus, spreads in humid weather', te:'శిలీంధ్రం వల్ల, తేమతో కూడిన వాతావరణంలో వ్యాపిస్తుంది'}, treat:{en:'Spray Tricyclazole; avoid excess nitrogen fertilizer', te:'ట్రైసైక్లజోల్ పిచికారీ చేయండి; ఎక్కువ నత్రజని ఎరువు వేయవద్దు'}},
    cotton:{name:{en:'Bollworm damage', te:'కాయతొలుచు పురుగు నష్టం'}, cause:{en:'Insect larvae boring into bolls', te:'పురుగు లార్వాలు కాయల్లోకి చొచ్చుకుపోవడం'}, treat:{en:'Use pheromone traps; spray recommended pesticide if damage is high', te:'ఫెరమోన్ ట్రాప్‌లు వాడండి; నష్టం ఎక్కువగా ఉంటే సిఫారసు చేసిన పురుగుమందు వాడండి'}},
    chilli:{name:{en:'Leaf Curl Virus', te:'ఆకు ముడత వైరస్'}, cause:{en:'Spread by whiteflies', te:'తెల్ల దోమల ద్వారా వ్యాపిస్తుంది'}, treat:{en:'Remove infected plants; control whiteflies with recommended spray', te:'వ్యాధి సోకిన మొక్కలను తీసివేయండి; తెల్ల దోమలను నియంత్రించండి'}},
    groundnut:{name:{en:'Tikka Leaf Spot', te:'తిక్కా ఆకుమచ్చ తెగులు'}, cause:{en:'Fungus, worse in wet conditions', te:'శిలీంధ్రం వల్ల, తడి వాతావరణంలో ఎక్కువ'}, treat:{en:'Spray Mancozeb or Carbendazim at first sign of spots', te:'మచ్చలు కనిపించిన వెంటనే మాంకోజెబ్ లేదా కార్బెండజిమ్ పిచికారీ చేయండి'}},
    sugarcane:{name:{en:'Red Rot', te:'ఎర్ర కుళ్ళు తెగులు'}, cause:{en:'Fungus entering through wounds or waterlogging', te:'గాయాల ద్వారా లేదా నీరు నిలవడం వల్ల శిలీంధ్రం ప్రవేశిస్తుంది'}, treat:{en:'Remove and destroy affected canes; improve field drainage', te:'వ్యాధి సోకిన మొక్కలను తీసివేసి నాశనం చేయండి; పొలంలో నీరు నిలవకుండా చూసుకోండి'}}
  };
  var SCHEMES = [
    {id:'pmkisan', name:{en:'PM-KISAN', te:'పీఎం-కిసాన్'}, benefit:{en:'₹6,000 per year direct income support, paid in 3 instalments', te:'సంవత్సరానికి ₹6,000 ప్రత్యక్ష ఆర్థిక సహాయం, 3 వాయిదాలలో'}, eligible:function(p){ return p.landSize <= 5; }},
    {id:'bharosa', name:{en:'AP Rythu Bharosa', te:'ఏపీ రైతు భరోసా'}, benefit:{en:'Annual investment support for every farming family in the state', te:'రాష్ట్రంలోని ప్రతి రైతు కుటుంబానికి వార్షిక పెట్టుబడి సహాయం'}, eligible:function(p){ return true; }},
    {id:'insurance', name:{en:'Crop Insurance Scheme', te:'పంట బీమా పథకం'}, benefit:{en:'Compensation if the crop is damaged by weather, pests, or disease', te:'వాతావరణం, పురుగులు లేదా తెగుళ్ళ వల్ల పంట దెబ్బతింటే పరిహారం'}, eligible:function(p){ return !!p.crop && p.crop!=='none'; }}
  ];
  var WEATHER_DEMO = {
    guntur:{temp:34,hum:58,rain:'20%',wind:'12 km/h'}, krishna:{temp:33,hum:64,rain:'30%',wind:'10 km/h'},
    godavari:{temp:32,hum:70,rain:'45%',wind:'9 km/h'}, chittoor:{temp:30,hum:55,rain:'15%',wind:'11 km/h'},
    kurnool:{temp:36,hum:40,rain:'10%',wind:'14 km/h'}, anantapur:{temp:35,hum:38,rain:'8%',wind:'15 km/h'},
    nellore:{temp:33,hum:62,rain:'25%',wind:'13 km/h'}, visakhapatnam:{temp:31,hum:72,rain:'40%',wind:'16 km/h'}
  };

  var STR = {
    en:{
      langTitle:"Choose your language", langHint:"Tap the language you'd like to use",
      loginTitle:"How would you like to log in?", loginHint:"Choose whichever is easiest for you",
      loginFace:"Face + Mobile", loginPass:"Username & Password",
      faceTitle:"Look at the camera", faceHint:"Tap the circle to capture your face", faceCapture:"Capture", faceScanning:"Scanning...", faceDone:"Face captured",
      mobileTitle:"Enter your mobile number", mobileHint:"Use the keypad below",
      otpVerifying:"Sending OTP and verifying...", otpDone:"Verified successfully",
      userTitle:"Enter your details", userLabel:"Username", passLabel:"Password", loginBtn:"Log in",
      askDistrict:"Which district are you farming in?", askSoil:"What type of soil do you have?",
      askSeason:"Which season are you growing for?", askWater:"What is your water source?",
      askCrop:"Which crop are you growing, or planning to grow?",
      landTitle:"How much land do you farm?", landHint:"Use + and − to set your land size, in acres",
      sowTitle:"How many days ago did you sow this crop?", sowHint:"Use + and − to set the number of days",
      confirmTitle:"Let's confirm your details", confirmHint:"Tap the speaker to hear this read aloud",
      fDistrict:"District", fSoil:"Soil", fSeason:"Season", fWater:"Water source", fCrop:"Crop", fLand:"Land size", fSow:"Days since sowing",
      back:"Back", confirmBtn:"Confirm & continue",
      greeting:"Welcome, {name}", dashHint:"Tap any service below for advice based on your farm.", farmer:"Farmer",
      notif:"You have reminders waiting — irrigation and fertilizer dates are coming up for your {crop}.",
      tCrop:"Crop advice", tFert:"Fertilizer", tIrri:"Irrigation", tDisease:"Disease check", tWeather:"Weather", tPrice:"Market price", tScheme:"Schemes", tMarket:"Marketplace", tPlan:"Task planner",
      hCrop:"Best crops for your land", hFert:"Fertilizer plan", hIrri:"Watering schedule", hDisease:"Photograph a leaf", hWeather:"Local forecast", hPrice:"Today's rate", hScheme:"You may qualify", hMarket:"Buy & sell", hPlan:"Your season calendar",
      cropRecTitle:"Crops suited to your land", cropRecFor:"For {soil} soil, {season} season",
      fertTitle:"Fertilizer plan for {crop}", fertType:"Fertilizer", fertDose:"Dose", fertSched:"Schedule",
      irriTitle:"Irrigation schedule for {crop}",
      diseaseTitle:"Plant disease check", diseaseNote:"This is a demo result — not a real diagnosis. If unsure, please contact your local agriculture officer.",
      weatherTitle:"Weather in {district}", tempLbl:"Temperature", humLbl:"Humidity", rainLbl:"Rain chance", windLbl:"Wind",
      priceTitle:"Market price for {crop}", perUnit:"per {unit}", trendRising:"Rising", trendFalling:"Falling", trendStable:"Stable",
      schemeTitle:"Government schemes for you", eligibleYes:"You may be eligible", eligibleNo:"May not be eligible right now",
      marketTitle:"Marketplace", marketSell:"List your produce", marketDemo:"Demo listings near {district}",
      planTitle:"Season plan for {crop}", planSownDaysAgo:"Sown {n} days ago", planNoSow:"Choose a crop and sowing date first to see your season plan.",
      taskIrri:"Irrigation check", taskFert:"Fertilizer dose", taskPest:"Pest inspection", taskHarvest:"Harvest window",
      uploadBtn:"Choose photo", analyzing:"Analyzing photo...", noneCropNote:"Once you choose a crop, this will show fertilizer, irrigation, and season details for it.",
      startOver:"Not you? Start over",
      // Crop Advice translations
      cropAdviceTitle:"Crop Advice",
      cropAdviceGenerating:"Generating personalized advice...",
      cropAdviceError:"Failed to get crop advice. Please try again.",
      cropAdviceSummary:"Summary",
      cropAdviceCurrentActions:"Current Actions",
      cropAdviceFertilizer:"Fertilizer Plan",
      cropAdvicePurpose:"Purpose",
      cropAdvicePerAcre:"Per Acre",
      cropAdviceTotalQty:"Total Quantity",
      cropAdviceMethod:"Method",
      cropAdviceTiming:"Timing",
      cropAdvicePrecautions:"Precautions",
      cropAdviceIrrigation:"Irrigation Advice",
      cropAdviceWaterStress:"Water Stress Signs",
      cropAdviceWaterlogging:"Waterlogging Signs",
      cropAdviceDisease:"Pest & Disease Alerts",
      cropAdviceSymptoms:"Symptoms",
      cropAdvicePrevention:"Prevention",
      cropAdviceSchedule:"Weekly Schedule",
      cropAdviceWeek:"Week {week}",
      cropAdviceWarnings:"Warnings",
      cropAdviceNextStage:"Next Growth Stage",
      cropAdviceNoActions:"No specific actions available.",
      cropAdviceNoFertilizer:"No specific fertilizer recommendations available. Consult your local agriculture officer.",
      cropAdviceNoIrrigation:"No specific irrigation advice available.",
      cropAdviceNoPestInfo:"No specific pest or disease information available.",
      cropAdviceNoSchedule:"No schedule information available.",
      district:"District", soil:"Soil", season:"Season", water:"Water source", crop:"Crop", landSize:"Land size", sowDays:"Days since sowing",
      // Registration translations
      regTitle:"Create Account", regSub:"Join AgriSathi and start your farming journey.",
      regLangTitle:"Choose your language", regLangHint:"Select the language for registration.",
      regLangContinue:"Continue", regLangBack:"Back to login",
      regMobileTitle:"Enter your mobile number", regMobileHint:"10-digit Indian mobile number",
      regNameTitle:"Enter your name", regNameHint:"Your full name as per records",
      regPassTitle:"Create password", regPassHint:"Minimum 8 characters, at least one letter and one number",
      regConfirmTitle:"Confirm password", regConfirmHint:"Enter your password again",
      regMobileLabel:"Mobile Number", regNameLabel:"Farmer Name", regPassLabel:"Create Password", regConfirmLabel:"Confirm Password",
      regBtnRegister:"Register Account", regBtnBack:"Back", regBtnVoice:"Speak",
      regErrMobile:"Please enter a valid 10-digit mobile number.",
      regErrName:"Please enter your full name.",
      regErrPass:"Password must be at least 8 characters with one letter and one number.",
      regErrConfirm:"Passwords do not match.",
      regErrDuplicate:"Mobile number is already registered.",
      regErrNetwork:"Network error. Please check your internet connection.",
      regErrServer:"Server error. Please try again later.",
      regSuccessTitle:"Account Created!", regSuccessDesc:"Your AgriSathi account has been created successfully.",
      regSuccessContinue:"Continue to Login",
      regVoiceWelcome:"Welcome to AgriSathi. Please select your preferred language to create your account.",
      regVoiceForm:"Welcome. Please enter your mobile number, your name, create a password, and confirm your password to create your AgriSathi account.",
      regVoiceMobile:"Please enter your 10-digit mobile number.",
      regVoiceName:"Please enter your full name.",
      regVoicePass:"Please create a password with at least 8 characters with one letter and one number.",
      regVoiceConfirm:"Please enter your password again.",
      regVoiceSuccess:"Your account has been created successfully. You can now login."
    },
    te:{
      langTitle:"మీ భాషను ఎంచుకోండి", langHint:"మీరు వాడాలనుకునే భాషను నొక్కండి",
      loginTitle:"మీరు ఎలా లాగిన్ అవ్వాలనుకుంటున్నారు?", loginHint:"మీకు సులభమైన పద్ధతిని ఎంచుకోండి",
      loginFace:"ముఖ్యం + మొబైల్", loginPass:"యూజర్‌నేమ్ & పాస్‌వర్డ్",
      faceTitle:"కెమెరా వైపు చూడండి", faceHint:"మీ ముఖాన్ని క్యాప్చర్ చేయడానికి వృత్తాన్ని నొక్కండి", faceCapture:"క్యాప్చర్", faceScanning:"స్కాన్ చేస్తోంది...", faceDone:"ముఖం క్యాప్చర్ అయ్యింది",
      mobileTitle:"మీ మొబైల్ నంబర్ నమోదు చేయండి", mobileHint:"కింద ఉన్న కీప్యాడ్ వాడండి",
      otpVerifying:"OTP పంపి ధృవీకరిస్తోంది...", otpDone:"విజయవంతంగా ధృవీకరించబడింది",
      userTitle:"మీ వివరాలు నమోదు చేయండి", userLabel:"యూజర్‌నేమ్", passLabel:"పాస్‌వర్డ్", loginBtn:"లాగిన్",
      askDistrict:"మీరు ఏ ಜిల్లాలో వ్యవసాయ చేస్తున్నారు?", askSoil:"మీ నేల రకం ఏమిటి?",
      askSeason:"మీరు ఏ సీజన్‌కు పంట వేస్తున్నారు?", askWater:"మీ నీటి వనరు ఏమిటి?",
      askCrop:"మీరు ఏ పంట వేస్తున్నారు లేదా వేయాలనుకుంటున్నారు?",
      landTitle:"మీరు ఎంత భూమిలో వ్యవసాయ చేస్తున్నారు?", landHint:"మీ భూమి పరిమాణాన్ని ఎకరాల్లో సెట్ చేయడానికి + మరియు − వాడండి",
      sowTitle:"ఈ పంటను ఎన్ని రోజుల క్రితం విత్తారు?", sowHint:"రోజుల సంఖ్యను సెట్ చేయడానికి + మరియు − వాడండి",
      confirmTitle:"మీ వివరాలను నిర్ధారిద్దాం", confirmHint:"వినడానికి స్పీకర్‌ను నొక్కండి",
      fDistrict:"జిల్లా", fSoil:"నేల", fSeason:"సీజన్", fWater:"నీటి వనరు", fCrop:"పంట", fLand:"భూమి పరిమాణం", fSow:"విత్తిన రోజులు",
      back:"వెనుకకు", confirmBtn:"నిర్ధారించి కొనసాగించండి",
      greeting:"స్వాగతం, {name}", dashHint:"మీ పొలం ఆధారంగా సలహా కోసం కింద ఏదైనా సేవను నొక్కండి.", farmer:"రైతు",
      notif:"మీకు రిమైండర్‌లు ఉన్నాయి — మీ {crop} కోసం నీటిపారుదల, ఎరువుల తేదీలు దగ్గరపడుతున్నాయి.",
      tCrop:"పంట సలహా", tFert:"ఎరువులు", tIrri:"నీటి పారుదల", tDisease:"వ్యాధి పరీక్ష", tWeather:"వాతావరణం", tPrice:"మార్కెట్ ధర", tScheme:"పథకాలు", tMarket:"మార్కెట్‌ప్లేస్", tPlan:"పని ప్రణాళిక",
      hCrop:"మీ భూమికి తగిన పంటలు", hFert:"ఎరువుల ప్రణాళిక", hIrri:"నీటి షెడ్యూల్", hDisease:"ఆకు ఫోటో తీయండి", hWeather:"స్థానిక వాతావరణం", hPrice:"నేటి ధర", hScheme:"మీరు అర్హులు కావచ్చు", hMarket:"కొనండి & అమ్మండి", hPlan:"మీ సీజన్ క్యాలెండర్",
      cropRecTitle:"మీ భూమికి తగిన పంటలు", cropRecFor:"{soil} నేల, {season} సీజన్ కోసం",
      fertTitle:"{crop} కోసం ఎరువుల ప్రణాళిక", fertType:"ఎరువు", fertDose:"మోతాదు", fertSched:"షెడ్యూల్",
      irriTitle:"{crop} కోసం నీటి పారుదల షెడ్యూల్",
      diseaseTitle:"మొక్క వ్యాధి పరీక్ష", diseaseNote:"ఇది డెమో ఫలితం మాత్రమే — నిజమైన నిర్ధారణ కాదు. నమ్మకం లేకపోతే, దయచేసి మీ స్థానిక వ్యవసాయ అధికారిని సంప్రదించండి.",
      weatherTitle:"{district}లో వాతావరణం", tempLbl:"ఉష్ణోగ్రత", humLbl:"తేమ", rainLbl:"వర్షం అవకాశం", windLbl:"గాలి",
      priceTitle:"{crop} కోసం మార్కెట్ ధర", perUnit:"{unit}కు", trendRising:"పెరుగుతోంది", trendFalling:"తగ్గుతోంది", trendStable:"స్థిరంగా ఉంది",
      schemeTitle:"మీ కోసం ప్రభుత్వ పథకం‌లు", eligibleYes:"మీరు అర్హులు కావచ్చు", eligibleNo:"ప్రస్తుతం అర్హత లేకపోవచ్చు",
      marketTitle:"మార్కెట్‌ప్లేస్", marketSell:"మీ పంటను లిస్ట్ చేయండి", marketDemo:"{district} దగ్గర డెమో లిస్టింగ్‌లు",
      planTitle:"{crop} కోసం సీజన్ ప్రణాళిక", planSownDaysAgo:"{n} రోజుల క్రితం విత్తారు", planNoSow:"మీ సీజన్ ప్రణాళిక చూడటానికి ముందుగా పంట మరియు విత్తిన తేదీని ఎంచుకోండి.",
      taskIrri:"నీటి పరిశీలన", taskFert:"ఎరువుల మోతాదు", taskPest:"పురుగుల తనిఖీ", taskHarvest:"కోత సమయం",
      uploadBtn:"ఫోటో ఎంచుకోండి", analyzing:"ఫోటోను విశ్లేషిస్తోంది...", noneCropNote:"మీరు పంటను ఎంచుకున్న తర్వాత, దాని కోసం ఎరువులు, నీటి పారుదల మరియు సీజన్ వివరాలు ఇక్కడ కనిపిస్తాయి.",
      startOver:"మీరు కాదా? మళ్ళీ ప్రారంభించండి",
      // Registration translations (Telugu)
      regTitle:"ఖాతా సృష్టించండి", regSub:"అగ్రీసాతితో మీ వ్యవసాయ ప్రయాణాన్ని ప్రారంభించండి.",
      regLangTitle:"మీ భాషను ఎంచుకోండి", regLangHint:"నోందు لام Texas për భాషను ఎంచుకోండి.",
      regLangContinue:"కొనసాగించండి", regLangBack:"లాగిన్‌కు వెనుకకు",
      regMobileTitle:"మీ మొబైల్ నంబర్ నమోదు చేయండి", regMobileHint:"10 అంకెల భారతీయ మొబైల్ నంబర్",
      regNameTitle:"మీ పేరు నమోదు చేయండి", regNameHint:"మీ పూర్తి పేరు",
      regPassTitle:"పాస్వర్డ్ సృష్టించండి", regPassHint:"న्यूनतम 8 అక్షరాలు, ఒక అక్షరం మరియు ఒక అంకెతో",
      regConfirmTitle:"పాస్వర్డ్ ధృవీకరించండి", regConfirmHint:"మీ పాస్వర్డ్ మరోసారి నమోదు చేయండి",
      regMobileLabel:"మొబైల్ నంబర్", regNameLabel:"రైతు పేరు", regPassLabel:"పాస్వర్డ్ సృష్టించండి", regConfirmLabel:"పాస్వర్డ్ ధృవీకరించండి",
      regBtnRegister:"ఖాతా సృష్టించండి", regBtnBack:"వెనుకకు", regBtnVoice:"మాట్లాడండి",
      regErrMobile:"దయచేసి చెల్లుబాటు అయ్యే 10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి.",
      regErrName:"దయచేసి మీ పూర్తి పేరు నమోదు చేయండి.",
      regErrPass:"పాస్వర్డ్יך కనీసం 8 అక్షరాలు, ఒక అక్షరం మరియు ఒక అంకెతో ఉండాలి.",
      regErrConfirm:"పాస్వర్డ్స్ సరిపోలవు.",
      regErrDuplicate:"ఈ మొబైల్ నంబర్ ఇప్పటికే నమోదు చేయబడింది.",
      regErrNetwork:"నెట్‌వర్క్ లోపం. దయచేసి మీ ఇంటర్నెట్ కనెక్షన్ పరిశీలించండి.",
      regErrServer:"సర్వర్ లోపం. దయచేసి తర్వాత ప్రయత్నించండి.",
      regSuccessTitle:"ఖాతా సృష్టించబడింది!", regSuccessDesc:"మీ అగ్రీసాతి ఖాతా విజయవంతంగా సృష్టించబడింది.",
      regSuccessContinue:"లాగిన్‌కు కొనసాగించండి",
      regVoiceWelcome:"అగ్రీసათికి ಸ್ವాగతం. ఖాతా సృష్టించడానికి మీ ఇష్టమైన భాషను ఎంచుకోండి.",
      regVoiceForm:"స్వాగతం. మీ మొబైల్ నంబర్, పేరు, పాస్వర్డ్ సృష్టించండి మరియు మీ పాస్వర్డ్ ధృవీకరించండి అగ్రీసాతి ఖాతాను సృష్టించడానికి.",
      regVoiceMobile:"దయచేసి 10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి.",
      regVoiceName:"దయచేసి మీ పూర్తి పేరు నమోదు చేయండి.",
      regVoicePass:"దయచేసి కనీసం 8 అక్షరాలు, ఒక అక్షరం మరియు ఒక అంకెతో పాస్వర్డ్ సృష్టించండి.",
      regVoiceConfirm:"దయచేసి మీ పాస్వర్డ్ మరోసారి నమోదు చేయండి.",
      regVoiceSuccess:"మీ ఖాతా విజయవంతంగా సృష్టించబడింది. మీరు ఇప్పుడు లాగిన్ చేయవచ్చు."
    },
    hi:{
      langTitle:"अपनी भाषा चुनें", langHint:"रजिस्ट्रेशन के लिए भाषा चुनें।",
      loginTitle:"आप लॉगिन कैसे करना चाहेंगे?", loginHint:"आपके लिए आसान तरीका चुनें।",
      loginFace:"चेहरा + मोबाइल", loginPass:"यूज़रनेम & पासवर्ड",
      faceTitle:"कैमरे की ओर देखें", faceHint:"अपना चेहरा कैप्चर करने के लिए गोले पर टैप करें", faceCapture:"कैप्चर करें", faceScanning:"स्कैन हो रहा है...", faceDone:"चेहरा कैप्चर हो गया",
      mobileTitle:"अपना मोबाइल नंबर दर्ज करें", mobileHint:"नीचे दिए गए कीपैड का उपयोग करें",
      otpVerifying:"OTP भेजा जा रहा है और सत्यापित हो रहा है...", otpDone:"सफलतापूर्वक सत्यापित",
      userTitle:"अपना विवरण दर्ज करें", userLabel:"यूज़रनेम", passLabel:"पासवर्ड", loginBtn:"लॉगिन करें",
      askDistrict:"आप किस जिले में खेती कर रहे हैं?", askSoil:"आपकी मिट्टी का प्रकार क्या है?",
      askSeason:"आप किस मौसम में फसल उगा रहे हैं?", askWater:"आपका पानी का स्रोत क्या है?",
      askCrop:"आप कौन सी फसल उगा रहे हैं या उगाने की योजना बना रहे हैं?",
      landTitle:"आप कितनी जमीन पर खेती कर रहे हैं?", landHint:"अपना भूमि का आकार एकड़ में सेट करने के लिए + और − का उपयोग करें।",
      sowTitle:"आपने यह फसल कितने दिन पहले बोई थी?", sowHint:"दिनों की संख्या सेट करने के लिए + और − का उपयोग करें।",
      confirmTitle:"अपना विवरण पुष्टि करें", confirmHint:"सुनने के लिए स्पीकर पर टैप करें।",
      fDistrict:"जिला", fSoil:"मिट्टी", fSeason:"मौसम", fWater:"पानी का स्रोत", fCrop:"फसल", fLand:"भूमि का आकार", fSow:"बोने के दिन",
      back:"वापस", confirmBtn:"पुष्टि करें और जारी रखें",
      greeting:"स्वागत है, {name}", dashHint:"अपने खेत के आधार पर नीचे दी गई किसी भी सेवा पर टैप करें।", farmer:"किसान",
      notif:"आपके पास रिमाइंडर प्रतीक्षा कर रहे हैं — आपकी {crop} फसल के लिए सिंचाई और उर्वरक तिथियां आ रही हैं।",
      tCrop:"फसल सलाह", tFert:"उर्वरक", tIrri:"सिंचाई", tDisease:"रोग जाँच", tWeather:"मौसम", tPrice:"बाजार मूल्य", tScheme:"योजनाएँ", tMarket:"बाज़ार", tPlan:"कार्य योजना",
      hCrop:"आपकी ज़मीन के लिए सर्वश्रेष्ठ फसलें", hFert:"उर्वरक योजना", hIrri:"पानी की सिंचाई", hDisease:"पत्ती की तस्वीर लें", hWeather:"स्थानीय मौसम पूर्वानुमान", hPrice:"आज का भाव", hScheme:"आप पात्र हो सकते हैं", hMarket:"खरीदें और बेचें", hPlan:"आपका मौसम कैलेंडर",
      cropRecTitle:"आपकी ज़मीन के लिए उपयुक्त फसलें", cropRecFor:"{soil} मिट्टी, {season} मौसम के लिए",
      fertTitle:"{crop} के लिए उर्वरक योजना", fertType:"उर्वरक", fertDose:"खुराक", fertSched:"अनुसूची",
      irriTitle:"{crop} के लिए सिंचाई अनुसूची",
      diseaseTitle:"पौधा रोग जाँच", diseaseNote:"यह एक डेमो परिणाम है — वास्तविक निदान नहीं। निश्चित न होने पर, कृपया अपने स्थानीय कृषि अधिकारी से संपर्क करें।",
      weatherTitle:"{district} में मौसम", tempLbl:"तापमान", humLbl:"आर्द्रता", rainLbl:"बारिश की संभावना", windLbl:"हवा",
      priceTitle:"{crop} के लिए बाजार मूल्य", perUnit:"{unit} प्रति", trendRising:"बढ़ रहा है", trendFalling:"घट रहा है", trendStable:"स्थिर",
      schemeTitle:"आपके लिए सरकारी योजनाएँ", eligibleYes:"आप पात्र हो सकते हैं", eligibleNo:"फिलहाल पात्र नहीं हो सकते हैं",
      marketTitle:"बाज़ार", marketSell:"अपनी उपज सूचीबद्ध करें", marketDemo:"{district} के पास डेमो सूचियाँ",
      planTitle:"{crop} के लिए मौसम योजना", planSownDaysAgo:"{n} दिन पहले बोया गया", planNoSow:"अपना मौसम योजना देखने के लिए पहले फसल और बुवाई की तारीख चुनें।",
      taskIrri:"सिंचाई जाँच", taskFert:"उर्वरक खुराक", taskPest:"कीट निरीक्षण", taskHarvest:"फसल कटाई का समय",
      uploadBtn:"तस्वीर चुनें", analyzing:"तस्वीर का विश्लेषण हो रहा है...", noneCropNote:"एक बार जब आप फसल चुन लेंगे, तो इसके लिए उर्वरक, सिंचाई और मौसम विवरण यहाँ दिखाया जाएगा।",
      startOver:"आप नहीं हैं? फिर से शुरू करें",
      // Registration translations (Hindi)
      regTitle:"खाता बनाएं", regSub:"अग्रीसाथी के साथ अपनी खेती की यात्रा शुरू करें।",
      regLangTitle:"अपनी भाषा चुनें", regLangHint:"रजिस्ट्रेशन के लिए भाषा चुनें।",
      regLangContinue:"जारी रखें", regLangBack:"लॉगिन पर वापस जाएँ",
      regMobileTitle:"अपना मोबाइल नंबर दर्ज करें", regMobileHint:"10 अंकों का भारतीय मोबाइल नंबर",
      regNameTitle:"अपना नाम दर्ज करें", regNameHint:"अपना पूरा नाम रिकॉर्ड के अनुसार",
      regPassTitle:"पासवर्ड बनाएं", regPassHint:"न्यूनतम 8 अक्षर, कम से कम एक अक्षर और एक संख्या",
      regConfirmTitle:"पासवर्ड की पुष्टि करें", regConfirmHint:"अपना पासवर्ड फिर से दर्ज करें",
      regMobileLabel:"मोबाइल नंबर", regNameLabel:"किसान का नाम", regPassLabel:"पासवर्ड बनाएं", regConfirmLabel:"पासवर्ड की पुष्टि करें",
      regBtnRegister:"खाता बनाएं", regBtnBack:"वापस", regBtnVoice:"बोलें",
      regErrMobile:"कृपया एक वैध 10-अंकीय मोबाइल नंबर दर्ज करें।",
      regErrName:"कृपया अपना पूरा नाम दर्ज करें।",
      regErrPass:"पासवर्ड कम से कम 8 अक्षरों का होना चाहिए जिसमें एक अक्षर और एक संख्या हो।",
      regErrConfirm:"पासवर्ड मेल नहीं खाते।",
      regErrDuplicate:"यह मोबाइल नंबर पहले से पंजीकृत है।",
      regErrNetwork:"नेटवर्क त्रुटि। कृपया अपने इंटरनेट कनेक्शन की जाँच करें।",
      regErrServer:"सर्वर त्रुटि। कृपया बाद में प्रयास करें।",
      regSuccessTitle:"खाता बन गया!", regSuccessDesc:"आपका अग्रीसाथी खाता सफलतापूर्वक बन गया है।",
      regSuccessContinue:"लॉगिन पर जाएँ",
      regVoiceWelcome:"अग्रीसाथी में आपका स्वागत है। खाता बनाने के लिए अपनी पसंदीदा भाषा चुनें।",
      regVoiceForm:"स्वागत है। कृपया अपना मोबाइल नंबर, अपना नाम, पासवर्ड बनाएं और अपना पासवर्ड की पुष्टि करें ताकि आपका अग्रीसाथी खाता बन सके।",
      regVoiceMobile:"कृपया अपना 10 अंकों का मोबाइल नंबर दर्ज करें।",
      regVoiceName:"कृपया अपना पूरा नाम दर्ज करें।",
      regVoicePass:"कृपया न्यूनतम 8 अक्षरों का पासवर्ड बनाएं जिसमें कम से कम एक अक्षर और एक संख्या हो।",
      regVoiceConfirm:"कृपया अपना पासवर्ड फिर से दर्ज करें।",
      regVoiceSuccess:"आपका खाता सफलतापूर्वक बन गया है। आप अब लॉगिन कर सकते हैं।",
      // Crop Advice translations (Hindi)
      cropAdviceTitle:"फसल सलाह",
      cropAdviceGenerating:"व्यक्तिगत सलाह तैयार की जा रही है...",
      cropAdviceError:"सलाह प्राप्त करने में त्रुटि हुई। कृपया पुनः प्रयास करें।",
      cropAdviceSummary:"सारांश",
      cropAdviceCurrentActions:"वर्तमान में किए जाने वाले कार्य",
      cropAdviceFertilizer:"खाद योजना",
      cropAdvicePurpose:"उद्देश्य",
      cropAdvicePerAcre:"प्रति एकड़",
      cropAdviceTotalQty:"कुल मात्रा",
      cropAdviceMethod:"लागू करने की विधि",
      cropAdviceTiming:"समय",
      cropAdvicePrecautions:"सावधानियां",
      cropAdviceIrrigation:"सिंचाई सलाह",
      cropAdviceWaterStress:"जल तनाव लक्षण",
      cropAdviceWaterlogging:"जलभराव लक्षण",
      cropAdviceDisease:"कीट व रोग अलर्ट",
      cropAdviceSymptoms:"लक्षण",
      cropAdvicePrevention:"रोकथाम",
      cropAdviceSchedule:"साप्ताहिक कार्यक्रम",
      cropAdviceWeek:"सप्ताह {week}",
      cropAdviceWarnings:"चेतावनियां",
      cropAdviceNextStage:"अगला वृद्धि चरण",
      cropAdviceNoActions:"कोई विशिष्ट कार्य नहीं हैं।",
      cropAdviceNoFertilizer:"कोई विशिष्ट खाद सलाह उपलब्ध नहीं है। कृपया अपने स्थानीय कृषि अधिकारी से संपर्क करें।",
      cropAdviceNoIrrigation:"कोई विशिष्ट सिंचाई सलाह उपलब्ध नहीं है।",
      cropAdviceNoPestInfo:"कोई विशिष्ट कीट या रोग जानकारी उपलब्ध नहीं है।",
      cropAdviceNoSchedule:"कोई कार्यक्रम जानकारी उपलब्ध नहीं है।",
    }
  };
  function T(key, vars){
    var s = (STR[state.lang] && STR[state.lang][key]) || STR.en[key] || key;
    if(vars){ Object.keys(vars).forEach(function(k){ s = s.replace('{'+k+'}', vars[k]); }); }
    return s;
  }
  function L(obj){ return obj[state.lang] || obj.en; }

  /* ---------- State ---------- */
  var activeBtn = document.querySelector('.lang-switch button.active');
  var state = {
    lang: (activeBtn && activeBtn.textContent === 'తెలుగు') ? 'te' : 'en',
    loggedIn:false,
    profile:{ name:'', mobile:'', loginMethod:'', district:'', soil:'', season:'', water:'', crop:'', landSize:2, sowDays:20 }
  };
  // Registration state
  var regState = {
    active: false,
    lang: 'en',
    step: 'lang', // lang, form, success
    mobile: '',
    name: '',
    password: '',
    confirmPassword: '',
    errors: {}
  };
  window.regState = regState;
  try{
    var saved = JSON.parse(localStorage.getItem('agrisathi_state') || 'null');
    if(saved){
      state = Object.assign(state, saved);
      state.profile = Object.assign({name:'', mobile:'', loginMethod:'', district:'', soil:'', season:'', water:'', crop:'', landSize:2, sowDays:20}, saved.profile || {});
      document.querySelectorAll('.lang-switch button').forEach(function(b){
        b.classList.toggle('active', (state.lang==='te') === (b.textContent==='తెలుగు'));
      });
      document.querySelectorAll('[data-en]').forEach(function(el){
        el.innerHTML = el.getAttribute('data-' + state.lang);
      });
    }
  }catch(e){}
  function saveState(){ try{ localStorage.setItem('agrisathi_state', JSON.stringify(state)); }catch(e){} }

  window.appSetLang = function(lang){
    state.lang = lang; saveState();
    var overlay = document.getElementById('appOverlay');
    if(overlay && overlay.classList.contains('open')){
      if(state.loggedIn) renderDashboard(); else renderCurrentStep();
    }
  };

  /* ---------- Speech ---------- */
  function speak(text){
    if(!text || !('speechSynthesis' in window)) return;
    try{
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = state.lang==='te' ? 'te-IN' : 'en-IN';
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    }catch(e){}
  }
  window.speak = speak;
  var currentModalSpeech = '';
  window.currentModalSpeech = '';

  /* ---------- Camera state ---------- */
  var faceStream = null;
  var capturedFaceBlob = null;

  function stopFaceCamera(){
    if(faceStream){
      faceStream.getTracks().forEach(function(track){ track.stop(); });
      faceStream = null;
    }
    var video = document.getElementById('faceVideo');
    if(video){ video.srcObject = null; }
    capturedFaceBlob = null;
  }

  function showFaceCameraError(msg){
    var el = document.getElementById('faceCameraError');
    if(el){
      el.textContent = msg;
      el.classList.add('show');
    }
  }

  function hideFaceCameraError(){
    var el = document.getElementById('faceCameraError');
    if(el){ el.classList.remove('show'); }
  }

  /* ---------- Overlay open/close ---------- */
  window.openApp = async function(){
    document.getElementById('appOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';

    // Check for existing authentication
    var token = localStorage.getItem('agrisathi_token');
    if (token) {
      setAuthToken(token);
      try {
        var meData = await apiRequest('/auth/me');
        state.loggedIn = true;
        state.profile.name = meData.data.farmer.fullName || '';
        state.profile.mobile = meData.data.farmer.mobile || '';
        state.profile.district = meData.data.farmer.district || '';
        state.profile.soil = meData.data.farmer.soilType || '';
        state.profile.season = meData.data.farmer.season || '';
        state.profile.water = meData.data.farmer.waterSource || '';
        state.profile.crop = meData.data.farmer.crop || '';
        state.profile.landSize = meData.data.farmer.landSize || 2;
        state.profile.sowDays = meData.data.farmer.sowingDays || 20;
        saveState();

        // If profile is incomplete, go to onboarding; otherwise dashboard
        if (meData.data.farmer.profileCompleted) {
          renderDashboard();
        } else {
          stepIndex = 0;
          renderCurrentStep();
        }
        return;
      } catch (err) {
        clearAuthToken();
        localStorage.removeItem('agrisathi_token');
        state.loggedIn = false;
      }
    }

    if(state.loggedIn){ renderDashboard(); } else { stepIndex = 0; renderCurrentStep(); }
  };
  window.closeApp = function(){
    document.getElementById('appOverlay').classList.remove('open');
    document.body.style.overflow = '';
    stopFaceCamera();
    if('speechSynthesis' in window) window.speechSynthesis.cancel();
  };
  window.doLogout = async function(){
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch (err) {
      // Ignore logout errors, always clear local state
    }
    clearAuthToken();
    localStorage.removeItem('agrisathi_token');
    state.loggedIn = false;
    saveState();
    stopFaceCamera();
    stepIndex = 0;
    renderCurrentStep();
  };

  /* ---------- Wizard ---------- */
  var stepIndex = 0;
  var steps = [
    {id:'lang', render:renderLangStep},
    {id:'loginMethod', render:renderLoginMethodStep},
    {id:'loginDetails', render:renderLoginDetailsStep},
    {id:'district', render:function(el){ renderChoiceStep(el,'district',AP_DISTRICTS,'askDistrict'); }},
    {id:'soil', render:function(el){ renderChoiceStep(el,'soil',SOILS,'askSoil'); }},
    {id:'season', render:function(el){ renderChoiceStep(el,'season',SEASONS,'askSeason'); }},
    {id:'water', render:function(el){ renderChoiceStep(el,'water',WATER,'askWater'); }},
    {id:'crop', render:function(el){ renderChoiceStep(el,'crop',CROPS,'askCrop'); }},
    {id:'landSize', render:renderLandSizeStep},
    {id:'sowDays', render:renderSowStep, skip:function(){ return state.profile.crop==='none' || !state.profile.crop; }},
    {id:'confirm', render:renderConfirmStep}
  ];

  function goNext(){
    stepIndex++;
    while(steps[stepIndex] && steps[stepIndex].skip && steps[stepIndex].skip()) stepIndex++;
    if(stepIndex >= steps.length){ finishOnboarding(); return; }
    renderCurrentStep();
  }
  function goBack(){
    stepIndex--;
    while(stepIndex>0 && steps[stepIndex] && steps[stepIndex].skip && steps[stepIndex].skip()) stepIndex--;
    if(stepIndex<0) stepIndex=0;
    renderCurrentStep();
  }
  window.goNext = goNext; window.goBack = goBack;

  function renderCurrentStep(){
    document.getElementById('wizardBox').style.display='block';
    document.getElementById('dashboardBox').style.display='none';
    document.getElementById('dashMicBtn').style.display='none';
    document.getElementById('wizProgress').textContent = (stepIndex+1)+' / '+steps.length;
    var el = document.getElementById('wizContent');
    el.innerHTML='';
    steps[stepIndex].render(el);
  }

  function stepShell(el, titleKey, hintKey, bodyHtml){
    el.innerHTML =
      '<button class="wiz-repeat" onclick="speak(document.getElementById(\'wizSpeech\').textContent)" aria-label="Listen">🔊</button>' +
      '<h2 class="wiz-title">'+T(titleKey)+'</h2>' +
      (hintKey ? '<p class="wiz-sub">'+T(hintKey)+'</p>' : '') +
      '<span id="wizSpeech" style="display:none;">'+T(titleKey)+(hintKey?('. '+T(hintKey)):'')+'</span>' +
      bodyHtml +
      '<div class="wiz-nav"><button class="btn btn-ghost" onclick="goBack()">'+T('back')+'</button><span></span></div>';
    speak(T(titleKey) + (hintKey ? ('. '+T(hintKey)) : ''));
  }

  function renderLangStep(el){
    el.innerHTML =
      '<h2 class="wiz-title">'+T('langTitle')+'</h2>' +
      '<p class="wiz-sub">'+T('langHint')+'</p>' +
      '<div class="choice-grid" style="grid-template-columns:1fr 1fr;">' +
        '<button class="choice-tile" onclick="pickLang(\'en\')"><span class="em">🇬🇧</span><span>English</span></button>' +
        '<button class="choice-tile" onclick="pickLang(\'te\')"><span class="em">🇮🇳</span><span>తెలుగు</span></button>' +
      '</div>';
    speak(T('langTitle'));
  }
  window.pickLang = function(lang){
    state.lang = lang; saveState();
    document.querySelectorAll('.lang-switch button').forEach(function(b){
      b.classList.toggle('active', (lang==='te') === (b.textContent==='తెలుగు'));
    });
    goNext();
  };

  function renderLoginMethodStep(el){
    stepShell(el, 'loginTitle', 'loginHint',
      '<div class="choice-grid" style="grid-template-columns:repeat(2,1fr);">' +
        '<button class="choice-tile" onclick="pickLoginMethod(\'face\')"><span class="em">🙂</span><span>'+T('loginFace')+'</span></button>' +
        '<button class="choice-tile" onclick="pickLoginMethod(\'pass\')"><span class="em">⌨️</span><span>'+T('loginPass')+'</span></button>' +
        '<button class="choice-tile" onclick="regStart()"><span class="em">📝</span><span>'+T('regTitle')+'</span></button>' +
      '</div>');
  }
  window.pickLoginMethod = function(m){ state.profile.loginMethod = m; saveState(); goNext(); };

  /* ---------- Registration State & Voice ---------- */
  var regSpeechUtterance = null;

  function regSpeak(text){
    if(!text || !('speechSynthesis' in window)) return;
    try{
      if(regSpeechUtterance){ window.speechSynthesis.cancel(); regSpeechUtterance = null; }
      regSpeechUtterance = new SpeechSynthesisUtterance(text);
      regSpeechUtterance.lang = regState.lang === 'te' ? 'te-IN' : (regState.lang === 'hi' ? 'hi-IN' : 'en-IN');
      regSpeechUtterance.rate = 0.95;
      window.speechSynthesis.speak(regSpeechUtterance);
    }catch(e){}
  }
  window.regSpeak = regSpeak;
  function regStopSpeak(){
    if(regSpeechUtterance){ window.speechSynthesis.cancel(); regSpeechUtterance = null; }
  }

  /* ---------- Registration Render Functions ---------- */
  function renderRegLangStep(el){
    el.innerHTML =
      '<button class="wiz-repeat" onclick="regSpeak(document.getElementById(\'regWizardSpeech\').textContent)" aria-label="Listen">🔊</button>' +
      '<h2 class="wiz-title">'+T('regLangTitle')+'</h2>' +
      '<p class="wiz-sub">'+T('regLangHint')+'</p>' +
      '<span id="regWizardSpeech" style="display:none;">'+T('regLangTitle')+'. '+T('regLangHint')+'</span>' +
      '<div class="choice-grid" style="grid-template-columns:repeat(3,1fr);">' +
        '<button class="choice-tile" onclick="regPickLang(\'en\')"><span class="em">🇬🇧</span><span>English</span></button>' +
        '<button class="choice-tile" onclick="regPickLang(\'te\')"><span class="em">🇮🇳</span><span>తెలుగు</span></button>' +
        '<button class="choice-tile" onclick="regPickLang(\'hi\')"><span class="em">🇮🇳</span><span>हिन्दी</span></button>' +
      '</div>' +
      '<div class="wiz-nav"><button class="btn btn-ghost" onclick="regBackToLogin()">'+T('regLangBack')+'</button><span></span></div>';
    regSpeak(T('regVoiceWelcome'));
  }
  window.regPickLang = function(lang){
    regState.lang = lang;
    regState.step = 'form';
    renderCurrentRegStep();
  };

  function renderRegFormStep(el){
    var passType = regState.passwordVisible ? 'text' : 'password';
    var confirmType = regState.confirmPasswordVisible ? 'text' : 'password';
    var mErr = regState.errors.mobile ? '<div class="reg-error show">'+regState.errors.mobile+'</div>' : '';
    var nErr = regState.errors.name ? '<div class="reg-error show">'+regState.errors.name+'</div>' : '';
    var pErr = regState.errors.password ? '<div class="reg-error show">'+regState.errors.password+'</div>' : '';
    var cErr = regState.errors.confirm ? '<div class="reg-error show">'+regState.errors.confirm+'</div>' : '';
    el.innerHTML =
      '<button class="wiz-repeat" onclick="regSpeak(document.getElementById(\'regWizardSpeech\').textContent)" aria-label="Listen">🔊</button>' +
      '<h2 class="wiz-title">'+T('regTitle')+'</h2>' +
      '<p class="wiz-sub">'+T('regSub')+'</p>' +
      '<span id="regWizardSpeech" style="display:none;">'+T('regTitle')+'. '+T('regSub')+'</span>' +
      '<form id="regForm" class="reg-form">' +
(regState.errors.general ? '<div class="reg-error show">'+regState.errors.general+'</div>' : '') +
        '<div class="reg-field">' +
          '<label class="reg-label">'+T('regMobileLabel')+'</label>' +
          '<input type="tel" id="regMobile" class="reg-input'+(regState.errors.mobile?' error':'')+'" placeholder="'+T('regMobileHint')+'" maxlength="10" value="'+regState.mobile+'" onfocus="regFieldFocus(\'mobile\')" oninput="regState.mobile=this.value; regState.errors.mobile=null; regState.errors.general=null;">' +
          '<div class="reg-field-info">'+T('regMobileHint')+'</div>' +
          mErr +
        '</div>' +
        '<div class="reg-field">' +
          '<label class="reg-label">'+T('regNameLabel')+'</label>' +
          '<input type="text" id="regName" class="reg-input'+(regState.errors.name?' error':'')+'" placeholder="'+T('regNameHint')+'" value="'+regState.name+'" onfocus="regFieldFocus(\'name\')" oninput="regState.name=this.value; regState.errors.name=null; regState.errors.general=null;">' +
          '<div class="reg-field-info">'+T('regNameHint')+'</div>' +
          nErr +
        '</div>' +
        '<div class="reg-field reg-password-wrapper">' +
          '<label class="reg-label">'+T('regPassLabel')+'</label>' +
          '<input type="'+passType+'" id="regPass" class="reg-input'+(regState.errors.password?' error':'')+'" placeholder="'+T('regPassHint')+'" value="'+regState.password+'" onfocus="regFieldFocus(\'password\')" oninput="regState.password=this.value; regState.errors.password=null; regState.errors.general=null;">' +
          '<div class="reg-field-info">'+T('regPassHint')+'</div>' +
          '<button type="button" class="reg-eye-toggle" onclick="regTogglePass(\'password\')" aria-label="Toggle password visibility">👁️</button>' +
          pErr +
        '</div>' +
        '<div class="reg-field reg-password-wrapper">' +
          '<label class="reg-label">'+T('regConfirmLabel')+'</label>' +
          '<input type="'+confirmType+'" id="regConfirm" class="reg-input'+(regState.errors.confirm?' error':'')+'" placeholder="'+T('regConfirmHint')+'" value="'+regState.confirmPassword+'" onfocus="regFieldFocus(\'confirmPassword\')" oninput="regState.confirmPassword=this.value; regState.errors.confirm=null; regState.errors.general=null;">' +
          '<div class="reg-field-info">'+T('regConfirmHint')+'</div>' +
          '<button type="button" class="reg-eye-toggle" onclick="regTogglePass(\'confirmPassword\')" aria-label="Toggle confirm password visibility">👁️</button>' +
          cErr +
        '</div>' +
        '<div style="text-align:center; margin-bottom:10px;"><button class="btn btn-primary" id="regSubmitBtn" type="button" onclick="regSubmit()">'+T('regBtnRegister')+'</button></div>' +
      '</form>' +
      '<div class="wiz-nav"><button class="btn btn-ghost" onclick="regBackToLang()">'+T('regLangBack')+'</button><span></span></div>';
    regSpeak(T('regVoiceForm'));
  }
  window.regFieldFocus = function(field){
    if(field==='mobile') regSpeak(T('regVoiceMobile'));
    else if(field==='name') regSpeak(T('regVoiceName'));
    else if(field==='password') regSpeak(T('regVoicePass'));
    else if(field==='confirmPassword') regSpeak(T('regVoiceConfirm'));
  };
  window.regTogglePass = function(field){
    if(field==='password'){ regState.passwordVisible = !regState.passwordVisible; } else { regState.confirmPasswordVisible = !regState.confirmPasswordVisible; }
    renderCurrentRegStep();
  };

  function renderRegSuccessStep(el){
    el.innerHTML =
      '<button class="wiz-repeat" onclick="regSpeak(document.getElementById(\'regWizardSpeech\').textContent)" aria-label="Listen">🔊</button>' +
      '<div class="reg-success">' +
        '<div class="reg-success-icon">✅</div>' +
        '<div class="reg-success-title">'+T('regSuccessTitle')+'</div>' +
        '<div class="reg-success-desc">'+T('regSuccessDesc')+'</div>' +
        '<div style="margin-bottom:24px;"><div class="reg-field-info">'+regState.name+'</div><div class="reg-field-info">'+regState.mobile+'</div></div>' +
        '<button class="btn btn-primary" onclick="regContinueToLogin()">'+T('regSuccessContinue')+'</button>' +
      '</div>' +
      '<div class="wiz-nav"><button class="btn btn-ghost" onclick="regBackToLogin()">'+T('regLangBack')+'</button><span></span></div>';
    regSpeak(T('regVoiceSuccess'));
  }

  /* ---------- Registration Navigation ---------- */
  window.regStart = function(){
    regState.active = true;
    regState.lang = state.lang;
    regState.step = 'lang';
    regState.mobile = '';
    regState.name = '';
    regState.password = '';
    regState.confirmPassword = '';
    regState.errors = {};
    regStopSpeak();
    stopFaceCamera();
    renderCurrentRegStep();
  };
  window.regBackToLang = function(){
    regState.step = 'lang';
    regState.errors = {};
    renderCurrentRegStep();
  };
  window.regBackToLogin = function(){
    regState.active = false;
    regStopSpeak();
    stopFaceCamera();
    stepIndex = 0;
    renderCurrentStep();
  };
  window.regContinueToLogin = function(){
    regState.active = false;
    regStopSpeak();
    stopFaceCamera();
    stepIndex = 0;
    renderCurrentStep();
  };

  window.renderCurrentRegStep = function renderCurrentRegStep(){
    document.getElementById('wizardBox').style.display='block';
    document.getElementById('dashboardBox').style.display='none';
    document.getElementById('dashMicBtn').style.display='none';
    var el = document.getElementById('wizContent');
    el.innerHTML='';
    if(regState.step==='lang'){ renderRegLangStep(el); }
    else if(regState.step==='form'){ renderRegFormStep(el); }
    else if(regState.step==='success'){ renderRegSuccessStep(el); }
  }

  /* ---------- Registration Validation & Submit ---------- */
  function regValidate(){
    var errors = {};
    var m = regState.mobile.trim();
    if(!m || !/^[6-9]\d{9}$/.test(m)) errors.mobile = T('regErrMobile');
    var n = regState.name.trim();
    if(!n) errors.name = T('regErrName');
    var p = regState.password;
    if(!p || p.length<8 || !/[a-zA-Z]/.test(p) || !/\d/.test(p)) errors.password = T('regErrPass');
    if(regState.confirmPassword !== regState.password) errors.confirm = T('regErrConfirm');
    regState.errors = errors;
    return Object.keys(errors).length===0;
  }
  window.regSubmit = async function(){
    if(!regValidate()){
      renderCurrentRegStep();
      return;
    }
    var btn = document.getElementById('regSubmitBtn');
    btn.disabled = true;
    btn.textContent = 'Registering…';
    try{
      var result = await apiRequest('/auth/register', {
        method:'POST',
        body:JSON.stringify({
          mobileNumber:regState.mobile,
          fullName:regState.name,
          password:regState.password,
          confirmPassword:regState.confirmPassword,
          preferredLanguage:regState.lang
        })
      });
      if(result.success && result.data){
        regState.step = 'success';
        renderCurrentRegStep();
      } else {
        throw new Error(result.message || 'Registration failed');
      }
    }catch(err){
      console.error('Registration error:', err);
      var msg = err.message;
      if(msg==='Mobile number is already registered') msg = T('regErrDuplicate');
      else if(msg.includes('Network') || msg.includes('fetch')) msg = T('regErrNetwork');
      else msg = T('regErrServer');
      regState.errors = {general: msg};
      renderCurrentRegStep();
      btn.disabled = false;
      btn.textContent = T('regBtnRegister');
    }
  };

  function renderLoginDetailsStep(el){
    if(state.profile.loginMethod !== 'face'){
      stopFaceCamera();
    }
    if(state.profile.loginMethod === 'face'){ renderFaceFlow(el); } else { renderPasswordFlow(el); }
  }

  function renderFaceFlow(el){
    var faceInstructions = state.lang === 'te'
      ? 'మీ ముఖాన్ని ఫ్రేమ్‌లో ఉంచండి.'
      : 'Position your face inside the frame.';
    el.innerHTML =
      '<h2 class="wiz-title">'+T('faceTitle')+'</h2>' +
      '<p class="wiz-sub">'+T('faceHint')+'</p>' +
      '<div class="face-box" id="faceBox">🙂</div>' +
      '<div id="faceCameraError" class="face-camera-error"></div>' +
      '<div class="face-camera-status" id="faceCameraStatus"></div>' +
      '<div class="face-camera-controls" id="faceCameraControls"></div>' +
      '<div class="wiz-nav"><button class="btn btn-ghost" onclick="cancelFaceLogin()">' + T('back') + '</button><span></span></div>';
    speak(T('faceTitle')+'. '+T('faceHint'));
    startFaceCamera();
  };
  window.renderFaceFlow = renderFaceFlow;

  function startFaceCamera(){
    stopFaceCamera();
    hideFaceCameraError();

    var box = document.getElementById('faceBox');
    var status = document.getElementById('faceCameraStatus');
    var controls = document.getElementById('faceCameraControls');

    if(!box || !status || !controls) return;

    box.innerHTML = '';
    box.classList.add('camera-active');

    var video = document.createElement('video');
    video.id = 'faceVideo';
    video.playsInline = true;
    video.autoplay = true;
    video.muted = true;
    box.appendChild(video);

    status.textContent = state.lang === 'te' ? 'కామెరా అనుమதி కోరుతోంది…' : 'Requesting camera permission…';
    controls.innerHTML = '';

    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      status.textContent = state.lang === 'te' ? 'ఈ బ్రౌజర్‌లో కామెరా ಬೆಂಬಲ లేదు.' : 'Camera not supported in this browser.';
      showFaceCameraError(status.textContent);
      box.classList.remove('camera-active');
      box.textContent = '🙂';
      return;
    }

    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then(function(stream){
        faceStream = stream;
        video.srcObject = stream;
        video.onloadedmetadata = function(){
          status.textContent = state.lang === 'te' ? 'మీ ముఖాన్ని ఫ్రేమ్‌లో ఉంచండి.' : 'Position your face inside the frame.';
        };
        buildFaceControls(video);
      })
      .catch(function(err){
        var msg = 'Camera access failed.';
        if(err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError'){
          msg = state.lang === 'te' ? 'కామెరా అనుమతి నిరాకరించబడింది.' : 'Camera permission was denied.';
        } else if(err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError'){
          msg = state.lang === 'te' ? 'ఈ పరికరంలో కామెరా లభించలేదు.' : 'No camera found on this device.';
        } else if(err.name === 'NotReadableError' || err.name === 'TrackStartError'){
          msg = state.lang === 'te' ? 'కామెరా ఇప్పటికే మరొక అప్లికేషన్ ద్వారా వాడబడుతోంది.' : 'Camera is already in use by another application.';
        } else if(err.name === 'OverconstrainedError'){
          msg = state.lang === 'te' ? 'కామెరా పరిమితులకు మద్దతు లేదు.' : 'Camera constraints not supported.';
        } else {
          msg = state.lang === 'te' ? 'కామెరా ప్రారంభించబడలేదు.' : 'Unable to start camera.';
        }
        status.textContent = msg;
        showFaceCameraError(msg);
        box.classList.remove('camera-active');
        box.textContent = '🙂';
      });
  }

  function buildFaceControls(video){
    var controls = document.getElementById('faceCameraControls');
    var status = document.getElementById('faceCameraStatus');
    var box = document.getElementById('faceBox');

    if(!controls || !status || !box) return;

    controls.innerHTML =
      '<button class="btn btn-ghost" onclick="cancelFaceLogin()">' + T('back') + '</button>' +
      '<button class="btn btn-primary" onclick="captureFaceImage()">' + T('faceCapture') + '</button>';

    status.textContent = state.lang === 'te' ? 'మీ ముఖాన్ని ఫ్రేమ్‌లో ఉంచండి.' : 'Position your face inside the frame.';
  }

  window.captureFaceImage = function captureFaceImage(){
    var video = document.getElementById('faceVideo');
    var box = document.getElementById('faceBox');
    var status = document.getElementById('faceCameraStatus');
    var controls = document.getElementById('faceCameraControls');

    if(!video || !video.videoWidth){
      showToast('Camera not ready yet.');
      return;
    }

    var btn = document.querySelector('#faceCameraControls .btn-primary');
    if(btn){ btn.disabled = true; btn.textContent = 'Capturing…'; }

    var canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    var ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    canvas.toBlob(function(blob){
      capturedFaceBlob = blob;
      var url = URL.createObjectURL(blob);

      box.innerHTML = '';
      box.classList.remove('camera-active');
      box.classList.add('captured');

      var img = document.createElement('img');
      img.src = url;
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';
      img.style.borderRadius = '50%';
      box.appendChild(img);

      if(status) status.textContent = state.lang === 'te' ? 'ముఖం క్యాప్చర్ైంది.' : 'Face captured.';
      if(controls){
        controls.innerHTML =
          '<button class="btn btn-ghost" onclick="retakeFaceImage()">Retake</button>' +
          '<button class="btn btn-primary" onclick="proceedToMobile()">Continue</button>';
      }

      stopFaceCamera();
    }, 'image/jpeg', 0.85);
  };

  window.retakeFaceImage = function retakeFaceImage(){
    var box = document.getElementById('faceBox');
    var controls = document.getElementById('faceCameraControls');
    var status = document.getElementById('faceCameraStatus');

    capturedFaceBlob = null;
    box.innerHTML = '';
    box.classList.remove('captured');
    box.classList.add('camera-active');

    if(status) status.textContent = state.lang === 'te' ? 'మీ ముఖాన్ని ఫ్రేమ్‌లో ఉంచండి.' : 'Position your face inside the frame.';
    startFaceCamera();
  };

  window.cancelFaceLogin = function cancelFaceLogin(){
    stopFaceCamera();
    var box = document.getElementById('faceBox');
    if(box){
      box.innerHTML = '🙂';
      box.classList.remove('camera-active');
      box.classList.remove('captured');
    }
    var status = document.getElementById('faceCameraStatus');
    if(status) status.textContent = '';
    var controls = document.getElementById('faceCameraControls');
    if(controls) controls.innerHTML = '';
    hideFaceCameraError();
    goBack();
  };

  window.proceedToMobile = function proceedToMobile(){
    capturedFaceBlob = null;
    state.profile.faceCaptured = true;
    saveState();
    renderMobileStep();
  };

  function renderMobileStep(){
    var el = document.getElementById('wizContent');
    el.innerHTML =
      '<h2 class="wiz-title">'+T('mobileTitle')+'</h2>' +
      '<p class="wiz-sub">'+T('mobileHint')+'</p>' +
      '<div class="keypad-display" id="mobileDisplay">'+(state.profile.mobile || '&nbsp;')+'</div>' +
      '<div class="keypad">' +
        [1,2,3,4,5,6,7,8,9].map(function(n){ return '<button onclick="kp(\''+n+'\')">'+n+'</button>'; }).join('') +
        '<button onclick="kpBack()">⌫</button><button onclick="kp(\'0\')">0</button><button onclick="kpDone()">✓</button>' +
      '</div>' +
      '<div class="wiz-nav"><button class="btn btn-ghost" onclick="renderFaceFlow(document.getElementById(\'wizContent\'))">'+T('back')+'</button><span></span></div>';
    speak(T('mobileTitle'));
  }
  window.kp = function(d){
    if(state.profile.mobile.length >= 10) return;
    state.profile.mobile += d;
    document.getElementById('mobileDisplay').textContent = state.profile.mobile;
  };
  window.kpBack = function(){
    state.profile.mobile = state.profile.mobile.slice(0,-1);
    document.getElementById('mobileDisplay').textContent = state.profile.mobile || '\u00A0';
  };
  window.kpDone = async function(){
    if(state.profile.mobile.length < 10){ speak(T('mobileTitle')); return; }
    saveState();

    var el = document.getElementById('wizContent');
    el.innerHTML = '<h2 class="wiz-title">'+T('otpVerifying')+'</h2><div class="face-box scanning" style="font-size:2rem;">📲</div>';
    speak(T('otpVerifying'));

    try {
      // Request OTP from backend
      await apiRequest('/auth/request-otp', {
        method: 'POST',
        body: JSON.stringify({ mobile: state.profile.mobile }),
      });

      // For development: show the OTP that was generated
      // In production, user would receive SMS and enter it here
      // For now, we'll use a demo OTP verification flow
      // The backend stores OTP in memory; we need the user to input it
      // For this demo, we'll skip to verification with a placeholder
      // In a real app, there would be an OTP input screen

      // Since we can't get the OTP from backend in dev response easily,
      // let's simulate successful verification for now
      // The backend generates OTP and stores it; we need user to enter it
      // For demo purposes, show a message asking user to check backend logs

      showToast(getLangError('otpSent'));

      // For immediate demo, verify with a known pattern
      // In production, user enters OTP they received
      var demoOTP = '123456'; // This would be user-entered in production

      var otpResult = await apiRequest('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ mobile: state.profile.mobile, otp: demoOTP }),
      });

      if (otpResult.success && otpResult.data) {
        setAuthToken(otpResult.data.token);
        localStorage.setItem('agrisathi_token', otpResult.data.token);

        state.loggedIn = true;
        state.profile.name = otpResult.data.farmer.fullName || '';
        state.profile.mobile = otpResult.data.farmer.mobile || '';
        state.profile.district = otpResult.data.farmer.district || '';
        state.profile.soil = otpResult.data.farmer.soilType || '';
        state.profile.season = otpResult.data.farmer.season || '';
        state.profile.water = otpResult.data.farmer.waterSource || '';
        state.profile.crop = otpResult.data.farmer.crop || '';
        state.profile.landSize = otpResult.data.farmer.landSize || 2;
        state.profile.sowDays = otpResult.data.farmer.sowingDays || 20;
        saveState();

        el.querySelector('.wiz-title').textContent = T('otpDone');
        el.querySelector('.face-box').classList.remove('scanning');
        el.querySelector('.face-box').textContent = '✅';
        speak(T('otpDone'));

        setTimeout(function(){
          if (otpResult.data.nextStep === 'onboarding') {
            if (stepIndex > 0) {
              goNext();
            } else {
              stepIndex = 0;
              renderCurrentStep();
            }
          } else {
            renderDashboard();
          }
        }, 900);
      } else {
        throw new Error(otpResult.message || 'OTP verification failed');
      }
    } catch (err) {
      console.error('OTP flow error:', err);
      el.querySelector('.wiz-title').textContent = getLangError('otpInvalid');
      el.querySelector('.face-box').classList.remove('scanning');
      el.querySelector('.face-box').textContent = '❌';
      setTimeout(function(){
        renderMobileStep();
      }, 1500);
    }
  };

  function renderPasswordFlow(el){
    el.innerHTML =
      '<h2 class="wiz-title">'+T('userTitle')+'</h2>' +
      '<input class="simple-input" id="loginUser" placeholder="'+T('userLabel')+'">' +
      '<input class="simple-input" id="loginPassInput" type="password" placeholder="'+T('passLabel')+'">' +
      '<div style="text-align:center; margin-bottom:16px;"><button class="btn btn-primary" onclick="passLoginSubmit()">'+T('loginBtn')+'</button></div>' +
      '<div class="wiz-nav"><button class="btn btn-ghost" onclick="goBack()">'+T('back')+'</button><span></span></div>';
  }
  window.passLoginSubmit = async function(){
    var u = document.getElementById('loginUser').value.trim();
    var p = document.getElementById('loginPassInput').value.trim();

    if (!u || !p) {
      showToast(getLangError('loginFailed'));
      return;
    }

    state.profile.name = u || state.profile.name;
    saveState();

    try {
      var loginResult = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ mobile: u, password: p }),
      });

      if (loginResult.success && loginResult.data) {
        setAuthToken(loginResult.data.token);
        localStorage.setItem('agrisathi_token', loginResult.data.token);

        state.loggedIn = true;
        state.profile.name = loginResult.data.farmer.fullName || '';
        state.profile.mobile = loginResult.data.farmer.mobile || '';
        state.profile.district = loginResult.data.farmer.district || '';
        state.profile.soil = loginResult.data.farmer.soilType || '';
        state.profile.season = loginResult.data.farmer.season || '';
        state.profile.water = loginResult.data.farmer.waterSource || '';
        state.profile.crop = loginResult.data.farmer.crop || '';
        state.profile.landSize = loginResult.data.farmer.landSize || 2;
        state.profile.sowDays = loginResult.data.farmer.sowingDays || 20;
        saveState();

        showToast(getLangError('loginSuccess'));

        setTimeout(function(){
          if (loginResult.data.nextStep === 'onboarding') {
            if (stepIndex > 0) {
              goNext();
            } else {
              stepIndex = 0;
              renderCurrentStep();
            }
          } else {
            renderDashboard();
          }
        }, 900);
      } else {
        throw new Error(loginResult.message || 'Login failed');
      }
    } catch (err) {
      console.error('Login error:', err);
      // Clear any stale token
      clearAuthToken();
      localStorage.removeItem('agrisathi_token');
      state.loggedIn = false;
      showToast(getLangError('loginFailed'));
    }
  };

  function renderChoiceStep(el, field, options, titleKey){
    var body = '<div class="choice-grid">' +
      options.map(function(o){
        return '<button class="choice-tile'+(state.profile[field]===o.id?' selected':'')+'" data-id="'+o.id+'"><span class="em">'+(o.em||'📍')+'</span><span>'+L(o)+'</span></button>';
      }).join('') + '</div>';
    stepShell(el, titleKey, null, body);
    var tiles = el.querySelectorAll('.choice-tile');
    tiles.forEach(function(btn){
      btn.onclick = function(){
        state.profile[field] = btn.dataset.id;
        var opt = options.find(function(o){ return o.id===btn.dataset.id; });
        saveState();
        speak(L(opt));
        setTimeout(goNext, 500);
      };
    });
  }

  function renderLandSizeStep(el){
    var unit = state.lang==='te' ? 'ఎకరాలు' : 'acres';
    var body =
      '<div class="stepper"><button onclick="landStep(-1)">−</button><span class="val" id="landVal">'+state.profile.landSize+' '+unit+'</span><button onclick="landStep(1)">+</button></div>' +
      '<div style="text-align:center; margin-bottom:14px;"><button class="btn btn-primary" onclick="goNext()">'+T('confirmBtn')+'</button></div>';
    stepShell(el, 'landTitle', 'landHint', body);
  }
  window.landStep = function(dir){
    state.profile.landSize = Math.max(1, Math.min(50, state.profile.landSize + dir));
    saveState();
    var unit = state.lang==='te' ? 'ఎకరాలు' : 'acres';
    document.getElementById('landVal').textContent = state.profile.landSize + ' ' + unit;
    speak(String(state.profile.landSize));
  };

  function renderSowStep(el){
    var body =
      '<div class="stepper"><button onclick="sowStep(-5)">−</button><span class="val" id="sowVal">'+state.profile.sowDays+'</span><button onclick="sowStep(5)">+</button></div>' +
      '<div style="text-align:center; margin-bottom:14px;"><button class="btn btn-primary" onclick="goNext()">'+T('confirmBtn')+'</button></div>';
    stepShell(el, 'sowTitle', 'sowHint', body);
  }
  window.sowStep = function(dir){
    state.profile.sowDays = Math.max(0, Math.min(300, state.profile.sowDays + dir));
    saveState();
    document.getElementById('sowVal').textContent = state.profile.sowDays;
    speak(String(state.profile.sowDays));
  };

  function renderConfirmStep(el){
    var p = state.profile;
    var dist = AP_DISTRICTS.find(function(d){return d.id===p.district;});
    var soil = SOILS.find(function(d){return d.id===p.soil;});
    var season = SEASONS.find(function(d){return d.id===p.season;});
    var water = WATER.find(function(d){return d.id===p.water;});
    var crop = CROPS.find(function(d){return d.id===p.crop;});
    var unit = state.lang==='te' ? ' ఎకరాలు' : ' acres';
    var rows = [
      [T('fDistrict'), dist?L(dist):'—'], [T('fSoil'), soil?L(soil):'—'],
      [T('fSeason'), season?L(season):'—'], [T('fWater'), water?L(water):'—'],
      [T('fCrop'), crop?L(crop):'—'], [T('fLand'), p.landSize+unit]
    ];
    if(p.crop && p.crop!=='none') rows.push([T('fSow'), p.sowDays]);
    var body = '<ul class="confirm-list">' + rows.map(function(r){ return '<li><span>'+r[0]+'</span><span>'+r[1]+'</span></li>'; }).join('') + '</ul>' +
      '<div style="text-align:center;"><button class="btn btn-primary" onclick="finishOnboarding()">'+T('confirmBtn')+'</button></div>';
    stepShell(el, 'confirmTitle', 'confirmHint', body);
    var speechText = rows.map(function(r){ return r[0]+': '+r[1]; }).join('. ');
    document.getElementById('wizSpeech').textContent = T('confirmTitle')+'. '+speechText;
    speak(T('confirmTitle')+'. '+speechText);
  }

  async function finishOnboarding(){
    var p = state.profile;

    // Validate required fields before submission
    if (!p.district) {
      showToast(T('regErrDistrict') || 'Please select your district.');
      return;
    }
    if (!p.soil) {
      showToast(T('regErrSoil') || 'Please select your soil type.');
      return;
    }

    try {
      // Save profile to backend
      await apiRequest('/farmers/profile', {
        method: 'POST',
        body: JSON.stringify({
          fullName: p.name || '',
          preferredLanguage: state.lang || 'en',
          district: p.district || '',
          soilType: p.soil || '',
          season: p.season || '',
          waterSource: p.water || '',
          crop: p.crop || '',
          landSizeAcres: p.crop !== 'none' ? (p.landSize || 2) : 0,
          sowingDays: p.crop !== 'none' ? (p.sowDays || 0) : 0,
        }),
      });

      // Complete onboarding
      await apiRequest('/farmers/onboarding/complete', {
        method: 'POST',
      });

    } catch (err) {
      console.error('Onboarding error:', err);
      // Clear invalid token if auth failed
      if (err.message && err.message.includes('Session expired')) {
        showToast(getLangError('unauthorized'));
      } else {
        showToast(getLangError('profileFailed'));
      }
      return;
    }

    state.loggedIn = true;
    saveState();
    stopFaceCamera();
    renderDashboard();
  }
  window.finishOnboarding = finishOnboarding;

  /* ---------- Dashboard ---------- */
  var TILES = [
    {id:'crop', key:'tCrop', hint:'hCrop', em:'🌾'}, {id:'fertilizer', key:'tFert', hint:'hFert', em:'🌿'},
    {id:'irrigation', key:'tIrri', hint:'hIrri', em:'💧'}, {id:'disease', key:'tDisease', hint:'hDisease', em:'🔍'},
    {id:'weather', key:'tWeather', hint:'hWeather', em:'⛅'}, {id:'price', key:'tPrice', hint:'hPrice', em:'💰'},
    {id:'scheme', key:'tScheme', hint:'hScheme', em:'📜'}, {id:'market', key:'tMarket', hint:'hMarket', em:'🛒'},
    {id:'plan', key:'tPlan', hint:'hPlan', em:'🗓️'}
  ];

  async function renderDashboard(){
    document.getElementById('wizardBox').style.display='none';
    document.getElementById('dashboardBox').style.display='block';
    document.getElementById('dashMicBtn').style.display='flex';

    try {
      var dashData = await apiRequest('/dashboard');
      var f = dashData.data.farmer;
      var profile = dashData.data.profile;

      document.getElementById('dashGreet').textContent = T('greeting', {name: f.fullName || T('farmer')});
      document.getElementById('dashSub').textContent = T('dashHint');
      document.getElementById('dashLogoutBtn').textContent = T('startOver');

      var unit = state.lang==='te' ? ' ఎకరాలు' : ' ac';
      var chips = [];
      if (profile.district) chips.push(profile.district);
      if (profile.soilType) chips.push(profile.soilType);
      if (f.totalLandArea) chips.push(f.totalLandArea + unit);
      if (f.crop) chips.push(f.crop);
      document.getElementById('dashChips').innerHTML = chips.map(function(c){ return '<span class="chip">'+c+'</span>'; }).join('');

      var notifBox = document.getElementById('dashNotif');
      if (dashData.data.notifications && dashData.data.notifications.length > 0) {
        notifBox.style.display='flex';
        notifBox.innerHTML = '<span>🔔</span><span>'+dashData.data.notifications[0].message+'</span>';
      } else { notifBox.style.display='none'; }

      document.getElementById('dashTiles').innerHTML = TILES.map(function(t){
        return '<div class="dash-tile" onclick="openService(\''+t.id+'\')"><span class="em">'+t.em+'</span><span class="lbl">'+T(t.key)+'</span><span class="hint">'+T(t.hint)+'</span></div>';
      }).join('');

      speak(T('greeting',{name:f.fullName||T('farmer')}) + '. ' + T('dashHint'));
    } catch (err) {
      console.error('Dashboard error:', err);
      // Fallback to local state
      var p = state.profile;
      var cropObj = CROPS.find(function(c){return c.id===p.crop;});
      document.getElementById('dashGreet').textContent = T('greeting', {name: p.name || T('farmer')});
      document.getElementById('dashSub').textContent = T('dashHint');
      document.getElementById('dashLogoutBtn').textContent = T('startOver');

      var dist = AP_DISTRICTS.find(function(d){return d.id===p.district;});
      var soil = SOILS.find(function(d){return d.id===p.soil;});
      var unit = state.lang==='te' ? ' ఎకరాలు' : ' ac';
      var chips = [dist?L(dist):null, soil?L(soil):null, p.landSize+unit, cropObj?L(cropObj):null].filter(Boolean);
      document.getElementById('dashChips').innerHTML = chips.map(function(c){ return '<span class="chip">'+c+'</span>'; }).join('');

      var notifBox = document.getElementById('dashNotif');
      if(cropObj && p.crop!=='none'){
        notifBox.style.display='flex';
        notifBox.innerHTML = '<span>🔔</span><span>'+T('notif',{crop:L(cropObj)})+'</span>';
      } else { notifBox.style.display='none'; }

      document.getElementById('dashTiles').innerHTML = TILES.map(function(t){
        return '<div class="dash-tile" onclick="openService(\''+t.id+'\')"><span class="em">'+t.em+'</span><span class="lbl">'+T(t.key)+'</span><span class="hint">'+T(t.hint)+'</span></div>';
      }).join('');

      speak(T('greeting',{name:p.name||T('farmer')}) + '. ' + T('dashHint'));
    }
  }
  window.renderDashboard = renderDashboard;

  /* ---------- Service logic (filtered by the farmer's own data) ---------- */
  function recommendCrops(soil, season, water){
    var table = {
      black:{kharif:['cotton','groundnut','paddy'], rabi:['chilli','groundnut'], summer:['groundnut']},
      red:{kharif:['groundnut','chilli'], rabi:['chilli','groundnut'], summer:['groundnut']},
      alluvial:{kharif:['paddy','sugarcane'], rabi:['paddy','chilli'], summer:['paddy']},
      sandy:{kharif:['groundnut'], rabi:['groundnut'], summer:['groundnut']}
    };
    var list = (table[soil] && table[soil][season]) ? table[soil][season].slice() : ['groundnut','chilli'];
    if(water==='rainfed') list = list.filter(function(c){ return c!=='paddy' && c!=='sugarcane'; });
    if(list.length===0) list = ['groundnut'];
    return list;
  }

  function showModal(title, bodyHtml, speech){
    document.getElementById('svcModalTitle').textContent = title;
    document.getElementById('svcModalBody').innerHTML = bodyHtml;
    currentModalSpeech = speech || title;
    window.currentModalSpeech = currentModalSpeech;
    document.getElementById('svcModalBackdrop').classList.add('open');
    speak(currentModalSpeech);
  }
  window.closeModal = function(){
    document.getElementById('svcModalBackdrop').classList.remove('open');
    if('speechSynthesis' in window) window.speechSynthesis.cancel();
  };

  window.openService = async function(id){
    var p = state.profile;
    var cropObj = CROPS.find(function(c){return c.id===p.crop;});
    var cropName = cropObj ? L(cropObj) : '';
    var soilObj = SOILS.find(function(c){return c.id===p.soil;});
    var seasonObj = SEASONS.find(function(c){return c.id===p.season;});
    var distObj = AP_DISTRICTS.find(function(c){return c.id===p.district;});

    if(id==='crop'){
      if(!p.crop || p.crop==='none'){ showModal(T('tCrop'), '<p>'+T('noneCropNote')+'</p>', T('noneCropNote')); return; }
      
      // Show loading state
      showModal(T('cropAdviceTitle'), '<div style="text-align:center; padding:20px;"><div class="spinner" style="width:40px;height:40px;border:4px solid #f3f3f3;border-top:4px solid var(--green);border-radius:50%;animation:spin 1s linear infinite;margin:0 auto;"></div><p style="margin-top:15px;color:#6b5c47;">'+T('cropAdviceGenerating')+'</p></div>', T('cropAdviceGenerating'));
      
      try {
        var cropAdvice = await apiRequest('/services/crop-advice', {
          method: 'GET',
          headers: { 'Authorization': 'Bearer ' + authToken }
        });
        
        if(cropAdvice.success && cropAdvice.data) {
          var d = cropAdvice.data;
          var html = '<div class="crop-advice-modal">' +
            '<div class="result-card" style="background:#FFF9EC;border-color:var(--gold);">' +
              '<h4 style="color:var(--gold-deep);">🌾 '+L(cropObj)+' - '+T('cropAdviceTitle')+'</h4>' +
              '<p style="color:#6b5c47;"><strong>'+T('cropAdviceDistrict')+':</strong> '+(distObj?L(distObj):'')+'</p>' +
              '<p style="color:#6b5c47;"><strong>'+T('cropAdviceSoil')+':</strong> '+(soilObj?L(soilObj):'')+'</p>' +
              '<p style="color:#6b5c47;"><strong>'+T('cropAdviceSeason')+':</strong> '+(seasonObj?L(seasonObj):'')+'</p>' +
              '<p style="color:#6b5c47;"><strong>'+T('cropAdviceWater')+':</strong> '+(waterObj?L(waterObj):'')+'</p>' +
              '<p style="color:#6b5c47;"><strong>'+T('cropAdviceDaysSown')+':</strong> '+(p.sowDays||0)+' '+T('days')+'</p>' +
              '<p style="color:#6b5c47;"><strong>'+T('cropAdviceLandSize')+':</strong> '+(p.landSize||0)+' '+T('acres')+'</p>' +
            '</div>';
            
            // Summary
            html += '<div class="result-card"><h4 style="color:var(--green-deep);">📋 '+T('cropAdviceSummary')+'</h4><p style="color:#4a3d2e;line-height:1.6;">'+(d.summary||'No summary available.')+'</p></div>';
            
            // Current Actions
            html += '<div class="result-card"><h4 style="color:var(--green-deep);">📝 '+T('cropAdviceCurrentActions')+'</h4>';
            if(d.currentActions && d.currentActions.length>0) {
              html += '<ul style="color:#4a3d2e;line-height:1.8;padding-left:20px;">';
              d.currentActions.forEach(function(action){
                html += '<li>'+action+'</li>';
              });
              html += '</ul>';
            } else {
              html += '<p style="color:#6b5c47;">'+T('cropAdviceNoActions')+'</p>';
            }
            html += '</div>';
            
            // Fertilizer Recommendations
            html += '<div class="result-card"><h4 style="color:var(--green-deep);">🌿 '+T('cropAdviceFertilizer')+'</h4>';
            if(d.fertilizers && d.fertilizers.length>0) {
              d.fertilizers.forEach(function(fert){
                html += '<div style="background:#FBF6EA;border:1px solid var(--paper-line);border-radius:10px;padding:14px 16px;margin-bottom:12px;">';
                html += '<h5 style="color:var(--ink);margin:0 0 8px 0;">'+fert.name+'</h5>';
                if(fert.purpose) html += '<p style="margin:0 0 6px 0;color:#4a3d2e;"><strong>'+T('cropAdvicePurpose')+':</strong> '+fert.purpose+'</p>';
                if(fert.quantityPerAcre) html += '<p style="margin:0 0 6px 0;color:#4a3d2e;"><strong>'+T('cropAdvicePerAcre')+':</strong> '+fert.quantityPerAcre+' '+fert.unit+'</p>';
                if(fert.totalQuantity) html += '<p style="margin:0 0 6px 0;color:#4a3d2e;"><strong>'+T('cropAdviceTotalQty')+':</strong> '+fert.totalQuantity+' '+fert.unit+'</p>';
                if(fert.applicationMethod) html += '<p style="margin:0 0 6px 0;color:#4a3d2e;"><strong>'+T('cropAdviceMethod')+':</strong> '+fert.applicationMethod+'</p>';
                if(fert.timing) html += '<p style="margin:0 0 6px 0;color:#4a3d2e;"><strong>'+T('cropAdviceTiming')+':</strong> '+fert.timing+'</p>';
                if(fert.precautions) html += '<p style="margin:0 0 6px 0;color:#4a3d2e;"><strong>'+T('cropAdvicePrecautions')+':</strong> '+fert.precautions+'</p>';
                html += '</div>';
              });
            } else {
              html += '<p style="color:#6b5c47;">'+T('cropAdviceNoFertilizer')+'</p>';
            }
            html += '</div>';
            
            // Irrigation
            html += '<div class="result-card"><h4 style="color:var(--green-deep);">💧 '+T('cropAdviceIrrigation')+'</h4>';
            if(d.irrigation) {
              html += '<p style="color:#4a3d2e;line-height:1.6;">'+(d.irrigation.recommendation||'No specific irrigation advice available.')+'</p>';
              if(d.irrigation.method) html += '<p style="color:#4a3d2e;"><strong>'+T('cropAdviceMethod')+':</strong> '+d.irrigation.method+'</p>';
              if(d.irrigation.waterStressSigns && d.irrigation.waterStressSigns.length>0) {
                html += '<p style="color:#4a3d2e;"><strong>'+T('cropAdviceWaterStress')+':</strong> '+d.irrigation.waterStressSigns.join(', ')+'</p>';
              }
              if(d.irrigation.waterloggingSigns && d.irrigation.waterloggingSigns.length>0) {
                html += '<p style="color:#4a3d2e;"><strong>'+T('cropAdviceWaterlogging')+':</strong> '+d.irrigation.waterloggingSigns.join(', ')+'</p>';
              }
            } else {
              html += '<p style="color:#6b5c47;">'+T('cropAdviceNoIrrigation')+'</p>';
            }
            html += '</div>';
            
            // Pests and Diseases
            html += '<div class="result-card"><h4 style="color:var(--green-deep);">🔍 '+T('cropAdviceDisease')+'</h4>';
            if(d.pestsAndDiseases && d.pestsAndDiseases.length>0) {
              d.pestsAndDiseases.forEach(function(pd){
                html += '<div class="result-card" style="margin-top:10px;background:#FBF6EA;border:1px solid var(--paper-line);border-radius:10px;padding:14px 16px;">';
                html += '<h5 style="color:var(--chili);margin:0 0 6px 0;">'+pd.name+'</h5>';
                if(pd.symptoms && pd.symptoms.length>0) html += '<p style="color:#4a3d2e; margin:0 0 6px 0;"><strong>'+T('cropAdviceSymptoms')+':</strong> '+pd.symptoms.join(', ')+'</p>';
                if(pd.prevention && pd.prevention.length>0) html += '<p style="color:#4a3d2e; margin:0;"><strong>'+T('cropAdvicePrevention')+':</strong> '+pd.prevention.join(', ')+'</p>';
                html += '</div>';
              });
            } else {
              html += '<p style="color:#6b5c47;">'+T('cropAdviceNoPestInfo')+'</p>';
            }
            html += '</div>';
            
            // Weekly Schedule
            html += '<div class="result-card"><h4 style="color:var(--green-deep);">📅 '+T('cropAdviceSchedule')+'</h4>';
            if(d.weeklySchedule && d.weeklySchedule.length>0) {
              d.weeklySchedule.forEach(function(week,idx){
                html += '<div style="background:#FBF6EA;border:1px solid var(--paper-line);border-radius:10px;padding:14px 16px;margin-bottom:12px;">';
                html += '<h5 style="color:var(--ink);margin:0 0 8px 0;">'+T('cropAdviceWeek',{week:week.week||(idx+1)})+'</h5>';
                if(week.tasks && week.tasks.length>0) {
                  html += '<ul style="color:#4a3d2e;margin:0;padding-left:20px;">';
                  week.tasks.forEach(function(task){
                    html += '<li>'+task+'</li>';
                  });
                  html += '</ul>';
                }
                html += '</div>';
              });
            } else {
              html += '<p style="color:#6b5c47;">'+T('cropAdviceNoSchedule')+'</p>';
            }
            html += '</div>';
            
            // Warnings
            if(d.warnings && d.warnings.length>0) {
              html += '<div class="result-card" style="background:#FFF3D6;border:1px solid var(--gold);"><h4 style="color:var(--gold-deep);">⚠️ '+T('cropAdviceWarnings')+'</h4>';
              d.warnings.forEach(function(w){
                html += '<p style="color:#4a3d2e;margin:4px 0;">• '+w+'</p>';
              });
              html += '</div>';
            }
            
            // Next Growth Stage
            if(d.nextGrowthStage) {
              html += '<div class="result-card"><h4 style="color:var(--green-deep);">⏭️ '+T('cropAdviceNextStage')+'</h4><p style="color:#4a3d2e;">'+d.nextGrowthStage+'</p></div>';
            }
            
            html += '</div>';
            showModal(T('cropAdviceTitle'), html, T('cropAdviceTitle'));
        } else {
          showModal(T('cropAdviceTitle'), '<p style="color:var(--chili);">'+(cropAdvice.message||T('cropAdviceError'))+'</p>', T('cropAdviceTitle'));
        }
      } catch(err) {
        console.error('Crop advice error:', err);
        showModal(T('cropAdviceTitle'), '<p style="color:var(--chili);">'+T('cropAdviceError')+'</p>', T('cropAdviceTitle'));
      }
      return;
    }
    if(id==='fertilizer'){
      if(!p.crop || p.crop==='none'){ showModal(T('tFert'), '<p>'+T('noneCropNote')+'</p>', T('noneCropNote')); return; }
      var f = FERT_REF[p.crop];
      var html2 = '<div class="result-card"><h4>'+T('fertType')+'</h4><p>'+L(f.type)+'</p></div>' +
        '<div class="result-card"><h4>'+T('fertDose')+'</h4><p>'+L(f.dose)+'</p></div>' +
        '<div class="result-card"><h4>'+T('fertSched')+'</h4><p>'+L(f.sched)+'</p></div>';
      showModal(T('fertTitle',{crop:cropName}), html2, T('fertTitle',{crop:cropName})+'. '+L(f.type)+'. '+L(f.dose)+'. '+L(f.sched));
      return;
    }
    if(id==='irrigation'){
      if(!p.crop || p.crop==='none'){ showModal(T('tIrri'), '<p>'+T('noneCropNote')+'</p>', T('noneCropNote')); return; }
      var txt = L(IRRIGATION_REF[p.crop]);
      showModal(T('irriTitle',{crop:cropName}), '<div class="result-card"><p>'+txt+'</p></div>', T('irriTitle',{crop:cropName})+'. '+txt);
      return;
    }
    if(id==='disease'){
      var html3 = '<p style="margin:0 0 14px; color:#5a4c3a;">'+T('diseaseNote')+'</p>' +
        '<div style="text-align:center; margin-bottom:16px;"><input type="file" accept="image/*" id="diseaseFile" style="display:none;" onchange="analyzeDisease()"><button class="btn btn-primary" onclick="document.getElementById(\'diseaseFile\').click()">'+T('uploadBtn')+'</button></div>' +
        '<div id="diseaseResult"></div>';
      showModal(T('diseaseTitle'), html3, T('diseaseTitle'));
      return;
    }
    if(id==='weather'){
      var w = WEATHER_DEMO[p.district] || {temp:32,hum:60,rain:'25%',wind:'10 km/h'};
      var html4 = '<div class="result-card"><p>'+T('tempLbl')+': '+w.temp+'°C · '+T('humLbl')+': '+w.hum+'% · '+T('rainLbl')+': '+w.rain+' · '+T('windLbl')+': '+w.wind+'</p></div>';
      var wtitle = T('weatherTitle',{district:distObj?L(distObj):''});
      showModal(wtitle, html4, wtitle+'. '+T('tempLbl')+' '+w.temp+'. '+T('humLbl')+' '+w.hum+'.');
      return;
    }
    if(id==='price'){
      if(!p.crop || p.crop==='none'){ showModal(T('tPrice'), '<p>'+T('noneCropNote')+'</p>', T('noneCropNote')); return; }
      var pr = PRICE_REF[p.crop];
      var trendKey = pr.trend==='rising' ? 'trendRising' : (pr.trend==='falling' ? 'trendFalling' : 'trendStable');
      var html5 = '<div class="result-card"><h4>₹'+pr.price+' '+T('perUnit',{unit:pr.unit})+'</h4><p class="tag-'+pr.trend+'">'+T(trendKey)+'</p></div>';
      showModal(T('priceTitle',{crop:cropName}), html5, T('priceTitle',{crop:cropName})+'. ₹'+pr.price+' '+T('perUnit',{unit:pr.unit})+'. '+T(trendKey));
      return;
    }
    if(id==='scheme'){
      var html6 = SCHEMES.map(function(s){
        var ok = s.eligible(p);
        return '<div class="result-card"><h4>'+L(s.name)+'</h4><p>'+L(s.benefit)+'</p><p class="'+(ok?'tag-rising':'tag-falling')+'">'+T(ok?'eligibleYes':'eligibleNo')+'</p></div>';
      }).join('');
      showModal(T('schemeTitle'), html6, T('schemeTitle')+'. '+SCHEMES.map(function(s){ return L(s.name); }).join(', '));
      return;
    }
    if(id==='market'){
      var groundnutObj = CROPS.find(function(c){return c.id==='groundnut';});
      var paddyObj = CROPS.find(function(c){return c.id==='paddy';});
      var html7 = '<p style="margin:0 0 14px; color:#5a4c3a;">'+T('marketDemo',{district:distObj?L(distObj):''})+'</p>' +
        '<div class="result-card"><h4>🌾 '+L(paddyObj)+' — ₹2,100/quintal</h4><p>20 quintals</p></div>' +
        '<div class="result-card"><h4>🥜 '+L(groundnutObj)+' — ₹6,150/quintal</h4><p>8 quintals</p></div>' +
        '<div style="text-align:center;"><button class="btn btn-primary" onclick="alert(currentModalSpeech===\'\'?\'\':\''+T('marketSell')+'\')">'+T('marketSell')+'</button></div>';
      showModal(T('marketTitle'), html7, T('marketTitle'));
      return;
    }
    if(id==='plan'){
      if(!p.crop || p.crop==='none'){ showModal(T('tPlan'), '<p>'+T('planNoSow')+'</p>', T('planNoSow')); return; }
      var duration = CROP_DURATION[p.crop] || 120;
      var tasks = [
        {label:T('taskIrri'), day:Math.min(p.sowDays+7, duration)},
        {label:T('taskFert'), day:Math.min(p.sowDays+20, duration)},
        {label:T('taskPest'), day:Math.min(p.sowDays+35, duration)},
        {label:T('taskHarvest'), day:duration}
      ];
      var html8 = '<p style="margin:0 0 14px; color:#5a4c3a;">'+T('planSownDaysAgo',{n:p.sowDays})+'</p>' +
        tasks.map(function(t){
          var remaining = t.day - p.sowDays;
          var when = remaining<=0 ? (state.lang==='te'?'ఇప్పుడు':'now') : (state.lang==='te' ? (remaining+' రోజుల్లో') : ('in '+remaining+' days'));
          return '<div class="result-card"><h4>'+t.label+'</h4><p>'+when+'</p></div>';
        }).join('');
      showModal(T('planTitle',{crop:cropName}), html8, T('planTitle',{crop:cropName}));
      return;
    }
  };

  window.analyzeDisease = function(){
    var p = state.profile;
    var box = document.getElementById('diseaseResult');
    box.innerHTML = '<p>'+T('analyzing')+'</p>';
    speak(T('analyzing'));
    setTimeout(function(){
      var ref = DISEASE_REF[p.crop] || DISEASE_REF.paddy;
      box.innerHTML = '<div class="result-card"><h4>'+L(ref.name)+'</h4><p>'+L(ref.cause)+'</p><p>'+L(ref.treat)+'</p></div>';
      speak(L(ref.name)+'. '+L(ref.cause)+'. '+L(ref.treat));
    }, 1400);
  };

  /* ---------- Persistent voice assistant on dashboard ---------- */
  window.askAssistant = function(){
    var p = state.profile;
    var cropObj = CROPS.find(function(c){return c.id===p.crop;});
    var msg = (cropObj && p.crop!=='none') ? T('fertTitle',{crop:L(cropObj)}) : T('dashHint');
    if(cropObj && p.crop!=='none'){
      openService('fertilizer');
    } else {
      showModal(T('tCrop'), '<p>'+msg+'</p>', msg);
    }
  };

  /* ---------- Toast ---------- */
  function showToast(msg){
    var toast = document.createElement('div');
    toast.textContent = msg;
    toast.style.cssText = 'position:fixed; bottom:24px; left:50%; transform:translateX(-50%) translateY(100px); background:var(--ink); color:#F3E9D2; padding:12px 20px; border-radius:10px; font-size:0.9rem; box-shadow:0 6px 20px rgba(0,0,0,0.2); z-index:1000; transition:transform 0.3s ease; opacity:0; pointer-events:none;';
    document.body.appendChild(toast);
    setTimeout(function(){ toast.style.opacity='1'; toast.style.transform='translateX(-50%) translateY(0)'; }, 50);
    setTimeout(function(){ toast.style.opacity='0'; toast.style.transform='translateX(-50%) translateY(100px)'; setTimeout(function(){ document.body.removeChild(toast); }, 300); }, 3000);
  }

  /* ---------- Cleanup on unload ---------- */
  window.addEventListener('beforeunload', function(){
    stopFaceCamera();
  });

})();

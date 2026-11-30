/* Built-in app help. Lookup happens entirely in the browser. */
window.MediLocalHelp = (() => {
  const entries = [
    [/verif|authentic|genuine|नकली|असली|सत्यापन|asli|nakli/i,
      '“Requires verification” is a sample status. The scanner cannot establish whether a medicine is genuine. A pharmacist can help check a questionable package.',
      '“Requires verification” sample status है। फोटो से दवा का असली होना तय नहीं होता। पैकेट की जाँच के लिए फार्मासिस्ट से पूछें।'],
    [/real|demo.only|which features|what can|असली फीचर|feature|क्या कर/i,
      'You can preview a package photo, view a sample analysis, browse history and export a report. Scan results use sample data. Text extraction (OCR) and real account login are planned features.',
      'आप पैकेट की फोटो देख सकते हैं, sample analysis देख सकते हैं और history से report बना सकते हैं। Scan में sample data आता है। OCR और असली account login अभी प्रस्तावित हैं।'],
    [/photo|image|camera|scan|upload|फोटो|स्कैन|कैमरा/i,
      'Open New scan. Choose a JPG or PNG (up to 10 MB) for the front of the package. The back is optional. Keep the label in focus and avoid glare. Run the sample analysis to see a sample result.',
      'New scan खोलें। सामने की साफ JPG या PNG फोटो चुनें (अधिकतम 10 MB)। पीछे की फोटो वैकल्पिक है। लेबल पर चमक से बचें। Sample analysis चलाने पर sample result दिखेगा।'],
    [/batch|lot\b|mfg|exp\b|expiry|mrp|label|बैच|एक्सपायरी|लेबल|कीमत/i,
      'Batch or lot identifies a production group. MFG is the manufacturing date, EXP is the expiry date, and MRP is the maximum retail price. Read the values printed on your package.',
      'Batch या lot उत्पादन समूह का नंबर है। MFG बनने की तारीख, EXP समाप्ति की तारीख और MRP अधिकतम खुदरा मूल्य है। अपने पैकेट पर छपे मान देखें।'],
    [/report|csv|इतिहास|हिस्ट्री|history|रिपोर्ट|export/i,
      'Open History to find a sample record by name, date or status. Open Reports to see summaries and use the CSV export control to download the records.',
      'History में नाम, तारीख या status से sample record खोजें। Reports में सारांश देखें और CSV export से records डाउनलोड करें।'],
    [/login|sign.?in|account|guest|लॉगिन|अकाउंट/i,
      'Choose Continue as guest on the welcome page to explore the app. Account verification is not connected yet; use sample details on the login and signup screens.',
      'Welcome page पर Continue as guest चुनें। Login और signup screens account flow दिखाती हैं। Server पर account नहीं बनता।'],
    [/privacy|private|stored|store|गोपनीय|डेटा कहाँ|data kaha/i,
      'Local help answers on this device. Photo previews stay in the browser. The running backend stores sample scan details in its database. Reloading this page clears the conversation.',
      'Local help इसी browser में जवाब देता है। फोटो preview browser में रहता है। Backend अपनी database में sample scan के विवरण रखता है। Page reload करने से बातचीत साफ होती है।']
  ];
  function reply(input) {
    const text = input.normalize('NFKC').trim();
    const hindi = /[\u0900-\u097f]|\b(kya|kaise|kese|hai|hota|batao|karu|kare|chahiye|kaun|matlab|kaha)\b/i.test(text);
    // Personal treatment questions are outside the guide's scope, even when they mention a label.
    if (/dosage|\bdose\b|prescri|symptom|how (many|much).*take|दवा लूँ|खुराक|कितनी (दवा|गोली)|kitni (dawa|goli)/i.test(text)) {
      return hindi ? 'दवा की खुराक या इलाज के लिए अपने डॉक्टर या फार्मासिस्ट से पूछें। यहाँ app और पैकेट के शब्दों की जानकारी मिलती है।' :
        'For a personal dose or treatment question, ask a pharmacist or clinician. I can explain how to use the app and what the terms on a package mean.';
    }
    const entry = entries.find(([pattern]) => pattern.test(text));
    if (entry) return entry[hindi ? 2 : 1];
    return hindi ? 'मैं app के तैयार जवाब दे सकता हूँ। पूछें “फोटो कैसे स्कैन करूँ?”, “MRP का मतलब क्या है?” या “रिपोर्ट कैसे खोलूँ?”' :
      'I can help with scan photos, sample results, reports and packaging terms. Try “What does MRP mean?” or “How do I take a scan photo?”';
  }
  return { reply };
})();

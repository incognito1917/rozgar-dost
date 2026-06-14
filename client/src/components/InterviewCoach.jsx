import React, { useState, useEffect } from 'react';

const coachDatabase = {
  electrician: [
    {
      id: "q1",
      en: "Introduce yourself. Tell me about your electrical work experience.",
      hi: "अपना परिचय दें। अपने बिजली काम के अनुभव के बारे में बताएं।",
      keywords: ["name", "year", "work", "electrician", "experience", "नाम", "साल", "काम", "इलेक्ट्रीशियन", "अनुभव", "नमस्ते"],
      advice_en: "Good start! Mention the types of buildings you worked on (houses, offices) and what wiring tasks you did.",
      advice_hi: "अच्छा प्रयास! उन इमारतों के बारे में बताएं जिन पर आपने काम किया (जैसे घर, दुकान) और आपने क्या वायरिंग की।"
    },
    {
      id: "q2",
      en: "What safety equipment do you use when working with live electric wires?",
      hi: "बिजली के चालू तारों के साथ काम करते समय आप किन सुरक्षा उपकरणों का उपयोग करते हैं?",
      keywords: ["gloves", "tester", "shoes", "rubber", "main switch", "switch off", "दस्ताने", "टेस्टर", "जूते", "रबर", "मेन स्विच", "बंद"],
      advice_en: "You should mention turning off the main switch, testing with a screwdriver tester, and wearing rubber gloves.",
      advice_hi: "आपको मेन स्विच बंद करने, टेस्टर से जांच करने और रबर के दस्ताने और जूते पहनने के बारे में बताना चाहिए।"
    }
  ],
  tailor: [
    {
      id: "q1",
      en: "What types of clothes can you stitch? Describe your tailoring experience.",
      hi: "आप किस तरह के कपड़े सिल सकते हैं? अपने दर्जी काम के अनुभव के बारे में बताएं।",
      keywords: ["shirt", "pant", "suit", "blouse", "stitch", "experience", "शर्ट", "पैंट", "सूट", "ब्लाउज", "सिलाई", "अनुभव", "नमस्ते"],
      advice_en: "Excellent! Describe if you can do alterations, measurements, and speak about tailoring tools.",
      advice_hi: "बहुत बढ़िया! बताएं कि क्या आप पैंट-शर्ट के अलावा सूट या ब्लाउज सिल सकते हैं, और नाप लेने में कितने कुशल हैं।"
    },
    {
      id: "q2",
      en: "How do you handle a situation where a client says their dress is stitched too loose?",
      hi: "यदि कोई ग्राहक कहता है कि उनका सिलवाया हुआ कपड़ा बहुत ढीला है, तो आप उस स्थिति को कैसे संभालेंगे?",
      keywords: ["alter", "loose", "fix", "measurement", "polite", "सुधार", "सिलाई", "ठीक", "नाप", "विनम्रता", "ग्राहक"],
      advice_en: "Always reply politely. Mention that you will retake their measurements and alter/fix the stitch immediately.",
      advice_hi: "हमेशा विनम्रता से बात करें। कहें कि आप फिर से नाप लेंगे और तुरंत सिलाई सुधारकर (alter) फिट कर देंगे।"
    }
  ],
  painter: [
    {
      id: "q1",
      en: "Introduce yourself. What types of wall paint do you have experience with?",
      hi: "अपना परिचय दें। आपको किस तरह के वॉल पेंट का अनुभव है?",
      keywords: ["paint", "putty", "wall", "brush", "roller", "primer", "पेंट", "पुट्टी", "दीवार", "ब्रश", "रोलर", "प्राइमर", "अनुभव"],
      advice_en: "Great! Tell the employer if you can apply wall putty, primer, and whether you use roller or brush tools.",
      advice_hi: "अच्छा उत्तर! नियोक्ता को बताएं कि क्या आप वॉल पुट्टी, प्राइमर लगा सकते हैं, और रोलर या ब्रश का उपयोग कैसे करते हैं।"
    },
    {
      id: "q2",
      en: "How do you protect the floor and furniture of a client before you start painting?",
      hi: "पुताई शुरू करने से पहले आप ग्राहक के फर्श और फर्नीचर को कैसे सुरक्षित रखते हैं?",
      keywords: ["cover", "sheet", "plastic", "tape", "move", "ढकना", "पन्नी", "प्लास्टिक", "कपड़ा", "सफाई", "हटाना"],
      advice_en: "Explain that you cover all furniture and floor with plastic sheets/newspapers and use masking tape on edges.",
      advice_hi: "बताएं कि आप फर्नीचर को हटाएंगे, फर्श को प्लास्टिक शीट या अखबार से ढकेंगे, और किनारों पर मास्किंग टेप लगाएंगे।"
    }
  ],
  general: [
    {
      id: "q1",
      en: "Introduce yourself. Why do you want this job?",
      hi: "अपना परिचय दें। आप यह नौकरी क्यों करना चाहते हैं?",
      keywords: ["name", "work", "hardworking", "learn", "money", "नाम", "काम", "मेहनत", "सीखना", "पैसे", "नमस्ते"],
      advice_en: "Introduce your name, where you live, and mention that you are hardworking and eager to learn.",
      advice_hi: "अपना नाम बताएं, आप कहाँ रहते हैं बताएं, और कहें कि आप बहुत मेहनती हैं और नया काम सीखने के लिए तैयार हैं।"
    },
    {
      id: "q2",
      en: "If you cannot reach work on time due to an emergency, what will you do?",
      hi: "यदि किसी आपातकालीन स्थिति के कारण आप समय पर काम पर नहीं पहुंच सकते हैं, तो आप क्या करेंगे?",
      keywords: ["call", "inform", "message", "sorry", "phone", "फोन", "सूचित", "मैसेज", "माफी", "ठेकेदार"],
      advice_en: "Always call or message the employer immediately to explain the situation, apologize, and coordinate timings.",
      advice_hi: "हमेशा ठेकेदार को तुरंत फोन करें, स्थिति समझाएं, असुविधा के लिए माफी मांगें और सही समय बताएं।"
    }
  ]
};

const InterviewCoach = ({ language, workerSkills, onSaveFeedback, onClose }) => {
  const skill = workerSkills.find(s => coachDatabase[s]) || 'general';
  const questions = coachDatabase[skill];

  const [currentIdx, setCurrentIdx] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [answerText, setAnswerText] = useState('');
  const [micFeedback, setMicFeedback] = useState('');

  // Score stats
  const [questionScores, setQuestionScores] = useState([]);
  const [completed, setCompleted] = useState(false);

  const t = (en, hi) => (language === 'hi' ? hi : en);
  const currentQ = questions[currentIdx];

  const speakText = (text) => {
    window.speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance();
    msg.text = text;
    msg.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.includes(language === 'hi' ? 'hi' : 'en'));
    if (voice) msg.voice = voice;
    window.speechSynthesis.speak(msg);
  };

  const askQuestion = () => {
    const qText = t(currentQ.en, currentQ.hi);
    const instruction = language === 'hi'
      ? `${qText}। उत्तर देने के लिए माईक का बटन दबाएं और बोलना शुरू करें।`
      : `${qText}. To answer, tap the microphone and start speaking.`;
    speakText(instruction);
  };

  useEffect(() => {
    askQuestion();
    setAnswerText('');
    setMicFeedback('');
    return () => window.speechSynthesis.cancel();
  }, [currentIdx]);

  const handleSpeechInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please type your answer instead.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setMicFeedback(t("Recording answer...", "उत्तर रिकॉर्ड हो रहा है..."));
    };

    recognition.onresult = (event) => {
      const speechToText = event.results[0][0].transcript;
      setAnswerText(speechToText);
      setMicFeedback(t("Captured!", "सफलतापूर्वक रिकॉर्ड किया गया!"));
      speakText(t("Answer recorded! Click Submit to get feedback.", "आपका उत्तर रिकॉर्ड हो गया है! फीडबैक पाने के लिए सबमिट दबाएं।"));
    };

    recognition.onerror = (e) => {
      console.error(e);
      setMicFeedback(t("Mic error. Try again.", "माइक एरर। फिर प्रयास करें।"));
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSubmitAnswer = () => {
    if (!answerText.trim()) {
      speakText(t("Please record or type your answer first.", "कृपया पहले अपना उत्तर रिकॉर्ड करें या लिखें।"));
      return;
    }

    // Evaluate Answer Score
    const textLower = answerText.toLowerCase();
    
    // 1. Content Keyword score (Max 50)
    let keywordMatches = 0;
    currentQ.keywords.forEach(kw => {
      if (textLower.includes(kw.toLowerCase())) keywordMatches++;
    });
    const contentScore = Math.min(50, keywordMatches * 15);

    // 2. Fluency length score (Max 30)
    const wordCount = answerText.trim().split(/\s+/).length;
    const fluencyScore = Math.min(30, wordCount * 3);

    // 3. Communication score (Max 20)
    // Extra marks for greeting and polite terms
    const politeWords = ["hello", "namaste", "sir", "please", "thank", "सर", "नमस्ते", "जी", "प्रणाम"];
    let politeMatches = 0;
    politeWords.forEach(pw => {
      if (textLower.includes(pw)) politeMatches++;
    });
    const commScore = politeMatches > 0 ? 20 : 10;

    const totalQScore = contentScore + fluencyScore + commScore;

    const currentFeedback = {
      questionId: currentQ.id,
      questionText: t(currentQ.en, currentQ.hi),
      workerResponse: answerText,
      score: totalQScore,
      advice: t(currentQ.advice_en, currentQ.advice_hi)
    };

    setQuestionScores([...questionScores, currentFeedback]);

    // Read advice
    speakText(t(currentQ.advice_en, currentQ.advice_hi));

    alert(`${t("Answer Submitted! Question Score", "उत्तर सबमिट हुआ! स्कोर")}: ${totalQScore}/100\n\n💬 ${t("Feedback", "सुझाव")}: ${t(currentQ.advice_en, currentQ.advice_hi)}`);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      setCompleted(true);
    }
  };

  const getOverallStats = () => {
    if (questionScores.length === 0) return { score: 0, stars: 0 };
    const total = questionScores.reduce((acc, curr) => acc + curr.score, 0);
    const avgScore = Math.round(total / questionScores.length);
    const stars = Math.round((avgScore / 100) * 5);
    return { score: avgScore, stars };
  };

  const handleFinish = () => {
    const stats = getOverallStats();
    onSaveFeedback(stats);
  };

  if (completed) {
    const stats = getOverallStats();
    return (
      <div className={`screen ${language === 'hi' ? 'hindi-mode' : ''}`}>
        <h2 style={{ textAlign: 'center', fontSize: '1.5rem', marginBottom: '1.5rem' }}>
          🎓 {t("Interview Scorecard", "इंटरव्यू स्कोरकार्ड")}
        </h2>

        <div className="glass-card text-center" style={{ padding: '2rem 1rem', borderLeft: '4px solid var(--color-success)' }}>
          <span style={{ fontSize: '3rem' }}>🏆</span>
          <h3 style={{ fontSize: '1.4rem', marginTop: '0.75rem' }}>{t("Interview Complete!", "मॉक इंटरव्यू पूरा हुआ!")}</h3>
          
          <div style={{ margin: '1.5rem 0' }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--color-success)' }}>{stats.score}%</span>
            <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
              {t("Communication & Safety Rating", "कम्युनिकेशन और सेफ्टी रेटिंग")}
            </span>
          </div>

          <div style={{ fontSize: '1.8rem', color: 'var(--color-accent)', marginBottom: '1rem' }}>
            {"⭐".repeat(stats.stars) + "☆".repeat(5 - stats.stars)}
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: '1.5' }}>
            {stats.score >= 80 
              ? t("Excellent! You communicate clearly and understand industry safety norms.", "उत्कृष्ट! आप स्पष्ट रूप से संवाद करते हैं और उद्योग सुरक्षा नियमों को समझते हैं।")
              : stats.score >= 60
              ? t("Good attempt! Try to give longer answers and cover all safety keywords.", "अच्छा प्रयास! लंबे उत्तर देने का प्रयास करें और सुरक्षा शब्दों का उपयोग करें।")
              : t("Keep practicing! Use the coach suggestions to build confidence and mention safety tools.", "अभ्यास जारी रखें! आत्मविश्वास बढ़ाने और सुरक्षा उपकरणों का उल्लेख करने के लिए सुझावों का पालन करें।")}
          </p>
        </div>

        <button onClick={handleFinish} className="btn btn-success" style={{ marginTop: 'auto', marginBottom: '1.5rem' }}>
          💾 {t("Save Performance & Exit Dashboard ➡️", "प्रदर्शन सहेजें और बाहर निकलें ➡️")}
        </button>
      </div>
    );
  }

  return (
    <div className={`screen ${language === 'hi' ? 'hindi-mode' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <button onClick={onClose} className="speaker-btn">◀</button>
        <h2 style={{ fontSize: '1.25rem' }}>🤖 {t("AI Interview Coach", "इंटरव्यू कोच")} ({currentIdx + 1}/2)</h2>
        <button onClick={askQuestion} className="speaker-btn">🔊</button>
      </div>

      <div className="progress-bar-container">
        <div 
          className="progress-bar-fill" 
          style={{ width: `${((currentIdx + 1) / 2) * 100}%` }}
        ></div>
      </div>

      <div className="glass-card text-center" style={{ padding: '2rem 1.25rem' }}>
        <h3 style={{ fontSize: '1.2rem', lineHeight: '1.6', color: 'var(--color-text-main)', marginBottom: '1.5rem' }}>
          {t(currentQ.en, currentQ.hi)}
        </h3>

        <textarea 
          className="form-input"
          value={answerText}
          onChange={(e) => setAnswerText(e.target.value)}
          placeholder={t("Type your answer or use microphone to speak...", "अपना उत्तर लिखें या बोलने के लिए माइक का उपयोग करें...")}
          style={{ height: '100px', resize: 'none', fontSize: '0.95rem' }}
        />
      </div>

      {/* Mic Input */}
      <div className="mic-btn-container">
        <button 
          onClick={handleSpeechInput} 
          className={`mic-btn ${isListening ? 'listening' : ''}`}
          title="Mic Answer"
        >
          🎙️
        </button>
        <div className={`mic-status ${isListening ? 'listening' : ''}`}>
          {micFeedback || t("Tap mic to record your answer", "उत्तर रिकॉर्ड करने के लिए माइक दबाएं")}
        </div>
      </div>

      <button 
        onClick={handleSubmitAnswer} 
        className="btn btn-primary" 
        style={{ marginTop: 'auto', marginBottom: '1.5rem' }}
      >
        ✔️ {t("Submit Answer", "उत्तर जमा करें")}
      </button>
    </div>
  );
};

export default InterviewCoach;

import React, { useState, useEffect } from 'react';

const quizDatabase = {
  electrician: [
    {
      q_en: "What is the main safety switch in a house called?",
      q_hi: "घर में मुख्य सुरक्षा स्विच को क्या कहा जाता है?",
      options: [
        { en: "Water Valve", hi: "पानी का वाल्व", code: 1, voice: ["one", "1", "एक", "पहला", "वाल्व"] },
        { en: "MCB / Main Switch", hi: "एमसीबी / मेन स्विच", code: 2, voice: ["two", "2", "दो", "दूसरा", "एमसीबी", "स्विच"] }
      ],
      answer: 2
    },
    {
      q_en: "Which tool is used to check if a wire is live (has electricity)?",
      q_hi: "तार में करंट है या नहीं, यह जाँचने के लिए किस टूल का उपयोग किया जाता है?",
      options: [
        { en: "Screwdriver Tester", hi: "पेचकश टेस्टर", code: 1, voice: ["one", "1", "एक", "पहला", "टेस्टर", "पेचकश"] },
        { en: "Pliers", hi: "प्लास (Pliers)", code: 2, voice: ["two", "2", "दो", "दूसरा", "प्लास"] }
      ],
      answer: 1
    },
    {
      q_en: "Is it safe to touch electrical wires with wet hands?",
      q_hi: "क्या गीले हाथों से बिजली के तारों को छूना सुरक्षित है?",
      options: [
        { en: "Yes, safe", hi: "हाँ, सुरक्षित है", code: 1, voice: ["one", "1", "एक", "पहला", "हाँ"] },
        { en: "No, very dangerous", hi: "नहीं, बहुत खतरनाक है", code: 2, voice: ["two", "2", "दो", "दूसरा", "नहीं", "खतरनाक"] }
      ],
      answer: 2
    }
  ],
  tailor: [
    {
      q_en: "What tool is used to cut fabric?",
      q_hi: "कपड़ा काटने के लिए किस उपकरण का उपयोग किया जाता है?",
      options: [
        { en: "Fabric Shears/Scissors", hi: "कैंची (Scissors)", code: 1, voice: ["one", "1", "एक", "पहला", "कैंची"] },
        { en: "Paper Blade", hi: "कागज काटने वाला ब्लेड", code: 2, voice: ["two", "2", "दो", "दूसरा", "ब्लेड"] }
      ],
      answer: 1
    },
    {
      q_en: "What is the standard measurement unit on a tailor tape?",
      q_hi: "दर्जी की मापने वाली टेप पर मानक इकाई क्या होती है?",
      options: [
        { en: "Inches and Centimeters", hi: "इंच और सेंटीमीटर", code: 1, voice: ["one", "1", "एक", "पहला", "इंच", "सेंटीमीटर"] },
        { en: "Liters and Grams", hi: "लीटर और ग्राम", code: 2, voice: ["two", "2", "दो", "दूसरा", "लीटर", "ग्राम"] }
      ],
      answer: 1
    },
    {
      q_en: "Which stitch prevents thread from unraveling at the end?",
      q_hi: "कौन सा टांका सिलाई के अंत में धागे को खुलने से रोकता है?",
      options: [
        { en: "Backstitch (Lock stitch)", hi: "बैकस्टिच (पक्की सिलाई)", code: 1, voice: ["one", "1", "एक", "पहला", "बैकस्टिच", "पक्की"] },
        { en: "Chain stitch", hi: "चैन स्टिच", code: 2, voice: ["two", "2", "दो", "दूसरा", "चैन"] }
      ],
      answer: 1
    }
  ],
  painter: [
    {
      q_en: "What is applied to walls before painting to make them smooth?",
      q_hi: "दीवारों को चिकना बनाने के लिए पेंट करने से पहले क्या लगाया जाता है?",
      options: [
        { en: "Wall Putty", hi: "वॉल पुट्टी", code: 1, voice: ["one", "1", "एक", "पहला", "पुट्टी"] },
        { en: "Cement Mix", hi: "सीमेंट का घोल", code: 2, voice: ["two", "2", "दो", "दूसरा", "सीमेंट"] }
      ],
      answer: 1
    },
    {
      q_en: "Which tool is best used to paint broad flat walls?",
      q_hi: "चौड़ी सपाट दीवारों को पेंट करने के लिए किस उपकरण का सबसे अच्छा उपयोग किया जाता है?",
      options: [
        { en: "Roller Brush", hi: "रोलर ब्रश (Roller)", code: 1, voice: ["one", "1", "एक", "पहला", "रोलर"] },
        { en: "Wire Brush", hi: "लोहे का ब्रश", code: 2, voice: ["two", "2", "दो", "दूसरा", "लोहे"] }
      ],
      answer: 1
    },
    {
      q_en: "Does wet paint dry faster in cold, humid weather?",
      q_hi: "क्या गीला पेंट ठंडे और उमस भरे मौसम में तेजी से सूखता है?",
      options: [
        { en: "Yes", hi: "हाँ", code: 1, voice: ["one", "1", "एक", "पहला", "हाँ"] },
        { en: "No, it dries slower", hi: "नहीं, यह धीरे सूखता है", code: 2, voice: ["two", "2", "दो", "दूसरा", "नहीं", "धीरे"] }
      ],
      answer: 2
    }
  ],
  general: [
    {
      q_en: "What is the most important thing to focus on at any work site?",
      q_hi: "काम की जगह पर ध्यान केंद्रित करने के लिए सबसे महत्वपूर्ण बात क्या है?",
      options: [
        { en: "Safety of yourself and others", hi: "अपनी और दूसरों की सुरक्षा", code: 1, voice: ["one", "1", "एक", "पहला", "सुरक्षा"] },
        { en: "Working as fast as possible", hi: "जितनी जल्दी हो सके काम करना", code: 2, voice: ["two", "2", "दो", "दूसरा", "जल्दी"] }
      ],
      answer: 1
    },
    {
      q_en: "If you cannot reach work on time, what is the right action?",
      q_hi: "यदि आप समय पर काम पर नहीं पहुंच सकते हैं, तो सही कार्रवाई क्या है?",
      options: [
        { en: "Call and inform employer immediately", hi: "ठेकेदार को तुरंत फोन करके सूचित करें", code: 1, voice: ["one", "1", "एक", "पहला", "फोन", "सूचित"] },
        { en: "Do not call and stay at home", hi: "बिना बताए घर पर रहें", code: 2, voice: ["two", "2", "दो", "दूसरा", "घर"] }
      ],
      answer: 1
    },
    {
      q_en: "How should you speak to customers and clients?",
      q_hi: "आपको ग्राहकों और नियोक्ताओं से कैसे बात करनी चाहिए?",
      options: [
        { en: "Politely and respectfully", hi: "विनम्रता और सम्मान के साथ", code: 1, voice: ["one", "1", "एक", "पहला", "विनम्रता", "सम्मान"] },
        { en: "Loudly and strictly", hi: "तेज़ आवाज़ और सख्ती से", code: 2, voice: ["two", "2", "दो", "दूसरा", "तेज़"] }
      ],
      answer: 1
    }
  ]
};

const VoiceQuiz = ({ language, workerSkills, onQuizResult }) => {
  // Select questions based on worker skill, default to general
  const skill = workerSkills.find(s => quizDatabase[s]) || 'general';
  const questions = quizDatabase[skill];

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [micFeedback, setMicFeedback] = useState('');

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

  // Read question and options out loud
  const speakQuestion = () => {
    const questionText = t(currentQ.q_en, currentQ.q_hi);
    const opt1Text = t(currentQ.options[0].en, currentQ.options[0].hi);
    const opt2Text = t(currentQ.options[1].en, currentQ.options[1].hi);

    const voiceScript = language === 'hi'
      ? `${questionText}. विकल्प एक: ${opt1Text}। विकल्प दो: ${opt2Text}। उत्तर देने के लिए माईक दबाकर बोलें एक या दो।`
      : `${questionText}. Option 1: ${opt1Text}. Option 2: ${opt2Text}. Tap mic and say one or two to answer.`;

    speakText(voiceScript);
  };

  // Trigger TTS on question load
  useEffect(() => {
    speakQuestion();
    setSelectedOption(null);
    setMicFeedback('');
    return () => window.speechSynthesis.cancel();
  }, [currentIdx]);

  const handleSpeechInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please tap options instead.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 2;

    recognition.onstart = () => {
      setIsListening(true);
      setMicFeedback(t("Listening...", "सुन रहा हूँ..."));
    };

    recognition.onresult = (event) => {
      let speech = event.results[0][0].transcript.toLowerCase();
      console.log("Speech recognized:", speech);
      setMicFeedback(`${t("You said", "आपने बोला")}: "${speech}"`);

      // Match voice keywords
      let matchedCode = null;
      for (const opt of currentQ.options) {
        const matchFound = opt.voice.some(vWord => speech.includes(vWord));
        if (matchFound) {
          matchedCode = opt.code;
          break;
        }
      }

      if (matchedCode) {
        setSelectedOption(matchedCode);
        speakText(t("Option selected! Tap next.", "विकल्प चुन लिया गया है! आगे बढ़ने के लिए दबाएं।"));
      } else {
        speakText(t("I didn't understand. Please say 'one' or 'two'.", "मुझे समझ नहीं आया। कृपया 'एक' या 'दो' बोलें।"));
      }
    };

    recognition.onerror = (e) => {
      console.error(e);
      setMicFeedback(t("Error listening. Try again.", "सुनने में त्रुटि। फिर प्रयास करें।"));
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleNext = () => {
    if (selectedOption === null) {
      speakText(t("Please select an option first.", "कृपया पहले एक विकल्प चुनें।"));
      return;
    }

    const newAnswers = [...answers, selectedOption];
    setAnswers(newAnswers);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      // Calculate Quiz Result
      let correctCount = 0;
      questions.forEach((q, idx) => {
        if (q.answer === newAnswers[idx]) correctCount++;
      });

      const passed = correctCount >= 2; // Pass if 2/3 correct
      onQuizResult(passed);
    }
  };

  return (
    <div className={`screen ${language === 'hi' ? 'hindi-mode' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem' }}>
          {t("Skill Assessment Quiz", "कौशल परीक्षण")} ({currentIdx + 1}/3)
        </h2>
        <button onClick={speakQuestion} className="speaker-btn">🔊</button>
      </div>

      <div className="progress-bar-container">
        <div 
          className="progress-bar-fill" 
          style={{ width: `${((currentIdx + 1) / 3) * 100}%` }}
        ></div>
      </div>

      <div className="glass-card text-center" style={{ padding: '2rem 1.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', lineHeight: '1.6', marginBottom: '2rem' }}>
          {t(currentQ.q_en, currentQ.q_hi)}
        </h3>

        <div style={{ margin: '1.5rem 0' }}>
          {currentQ.options.map((opt) => (
            <button
              key={opt.code}
              type="button"
              className={`quiz-opt-btn ${selectedOption === opt.code ? 'selected' : ''}`}
              onClick={() => {
                setSelectedOption(opt.code);
                speakText(t(`Selected Option ${opt.code}`, `विकल्प ${opt.code} चुना गया`));
              }}
            >
              <span className="quiz-badge-circle">{opt.code}</span>
              <span style={{ fontSize: '1.05rem' }}>{t(opt.en, opt.hi)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Voice-First Mic Control */}
      <div className="mic-btn-container">
        <button 
          onClick={handleSpeechInput} 
          className={`mic-btn ${isListening ? 'listening' : ''}`}
          title="Mic Answer"
        >
          🎙️
        </button>
        <div className={`mic-status ${isListening ? 'listening' : ''}`}>
          {micFeedback || t("Tap mic to speak your answer", "उत्तर बोलने के लिए माईक दबाएं")}
        </div>
      </div>

      <button 
        onClick={handleNext} 
        className="btn btn-success" 
        style={{ marginTop: 'auto', marginBottom: '1.5rem' }}
      >
        {currentIdx === questions.length - 1 
          ? t("Finish and View Jobs ➡️", "समाप्त करें और काम देखें ➡️")
          : t("Next Question ➡️", "अगला सवाल ➡️")}
      </button>
    </div>
  );
};

export default VoiceQuiz;

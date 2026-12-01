
import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

const hrQuestions = [
  "Tell me about yourself.",
  "Why should we hire you?",
  "What are your strengths?",
  "What are your weaknesses?",
  "Describe a challenge you faced and how you solved it.",
  "How do you handle pressure?",
  "Where do you see yourself in five years?",
  "Why do you want to join our company?"
];

// Backend URL
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const HRInterview = () => {
  const navigate = useNavigate();

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [allAnswers, setAllAnswers] = useState([]);
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const recognitionRef = useRef(null);

  // Start browser speech recognition
  const startRecording = () => {
    setErrorMessage("");
    setTranscript("");

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMessage(
        "Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge."
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();

      recognition.lang = "en-IN";
      recognition.continuous = true;
      recognition.interimResults = true;

      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setRecording(true);
      };

      recognition.onresult = (event) => {
        let finalTranscript = "";

        for (let i = 0; i < event.results.length; i++) {
          finalTranscript +=
            event.results[i][0].transcript + " ";
        }

        setTranscript(finalTranscript.trim());
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);

        if (event.error === "not-allowed") {
          setErrorMessage(
            "Microphone permission denied. Please allow microphone access."
          );
        } else if (event.error === "no-speech") {
          setErrorMessage(
            "No speech detected. Please try speaking again."
          );
        } else {
          setErrorMessage(
            "Speech recognition failed. Please try again."
          );
        }

        setRecording(false);
      };

      recognition.onend = () => {
        setRecording(false);
      };

      recognition.start();

    } catch (error) {
      console.error(error);
      setRecording(false);
      setErrorMessage("Unable to start speech recognition.");
    }
  };

  // Stop speech recognition
  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    setRecording(false);
  };

  // Move to next question or finish interview
  const nextQuestion = async () => {
    if (!transcript.trim()) {
      alert("Please answer the question first.");
      return;
    }

    const updatedAnswers = [
      ...allAnswers,
      {
        question: hrQuestions[currentQuestion],
        answer: transcript.trim(),
      },
    ];

    setAllAnswers(updatedAnswers);

    if (currentQuestion < hrQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setTranscript("");
      setErrorMessage("");
    } else {
      const technicalScore = 85;
      const communicationScore = 88;
      const confidenceScore = 84;

      const feedback =
        "Strengths:\n" +
        "- Good communication skills\n" +
        "- Clear answer structure\n" +
        "- Positive attitude\n\n" +
        "Areas To Improve:\n" +
        "- Add more real examples\n" +
        "- Mention achievements\n" +
        "- Improve confidence while speaking\n\n" +
        "Overall:\n" +
        "Good HR interview performance.";

      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      try {
        const response = await fetch(
          `${API_BASE_URL}/save-result`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: currentUser?.email,
              interviewType: "HR",
              technicalScore,
              communicationScore,
              confidenceScore,
              feedback,
              answers: updatedAnswers,
            }),
          }
        );

        const responseText = await response.text();

        console.log("Save result status:", response.status);
        console.log("Save result response:", responseText);

      if (!response.ok) {
          throw new Error(responseText || "Failed to save interview result");
      }

      } catch (error) {
        console.error("Save result error:", error);

        alert(
          "Could not save your result to the server. Please check your connection and try again."
        );

        return;
      }

      navigate("/results", {
        state: {
          answers: updatedAnswers,
          interviewType: "HR",
          technicalScore,
          communicationScore,
          confidenceScore,
          feedback,
        },
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 p-8">

      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 mb-8">

          <h1 className="text-5xl font-bold text-white">
            AI HR Interview
          </h1>

          <p className="text-gray-300 mt-3">
            Behavioral & Communication Assessment
          </p>

        </div>

        {/* Interview Question */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 mb-8">

          <div className="flex justify-between items-center mb-5">

            <h2 className="text-2xl font-bold text-cyan-400">
              Interview Question
            </h2>

            <span className="text-white">
              Question {currentQuestion + 1}/{hrQuestions.length}
            </span>

          </div>

          <p className="text-white text-xl">
            {hrQuestions[currentQuestion]}
          </p>

        </div>

        {/* Voice Recognition */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 mb-8">

          <h2 className="text-2xl font-bold text-white mb-6">
            Voice Answer
          </h2>

          <div className="flex gap-4">

            {!recording ? (

              <button
                onClick={startRecording}
                className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-xl font-semibold"
              >
                🎤 Start Speaking
              </button>

            ) : (

              <button
                onClick={stopRecording}
                className="bg-red-500 hover:bg-red-600 text-white px-8 py-4 rounded-xl font-semibold"
              >
                ⏹ Stop Speaking
              </button>

            )}

          </div>

          {recording && (
            <p className="text-green-400 mt-5 animate-pulse">
              Listening... Speak clearly into your microphone.
            </p>
          )}

          {errorMessage && (
            <p className="text-red-400 mt-5">
              {errorMessage}
            </p>
          )}

        </div>

        {/* Transcript */}
        {transcript && (

          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8">

            <h2 className="text-2xl font-bold text-white mb-4">
              Your Answer
            </h2>

            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows="8"
              placeholder="Your spoken answer will appear here..."
              className="w-full bg-slate-900/50 border border-white/20 rounded-xl p-4 text-white"
            />

            <button
              onClick={nextQuestion}
              disabled={recording}
              className="mt-6 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 text-white px-8 py-4 rounded-xl font-semibold"
            >
              {currentQuestion === hrQuestions.length - 1
                ? "Finish Interview"
                : "Next Question"}
            </button>

          </div>

        )}

      </div>

    </div>
  );
};

export default HRInterview;

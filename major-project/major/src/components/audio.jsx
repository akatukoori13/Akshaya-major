import React, { useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const [audioFile, setAudioFile] = useState(null);
  const [srcLang, setSrcLang] = useState("en");
  const [destLang, setDestLang] = useState("hi");
  const [translatedText, setTranslatedText] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    // Validate file type (MP3 only)
    if (file && file.type !== "audio/mpeg") {
      toast.error("Only MP3 files are allowed!", { position: "top-right" });
      setAudioFile(null);
      return;
    }

    setAudioFile(file);
  };

  const handleTranslate = async () => {
    if (!audioFile) {
      toast.warning("Please upload an MP3 audio file!", { position: "top-right" });
      return;
    }

    if (srcLang === destLang) {
      toast.error("Source and Destination languages cannot be the same!", { position: "top-right" });
      return;
    }

    const formData = new FormData();
    formData.append("audio", audioFile);
    formData.append("src_lang", srcLang);
    formData.append("dest_lang", destLang);

    try {
      setLoading(true);
      const response = await axios.post("http://127.0.0.1:5000/api3/process-audio", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setTranslatedText(response.data.translated_text);
      setAudioUrl(response.data.cloudinary_audio_url);
      toast.success("Translation Successful!", { position: "top-right" });
    } catch (error) {
      toast.error("Error processing audio!", { position: "top-right" });
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gray-100">
      <ToastContainer />
      <div className="bg-white p-6 shadow-lg rounded-lg w-96 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">🎙 Audio Translator</h2>

        {/* File Upload */}
        <label className="block mb-2 font-medium text-gray-600">Upload MP3:</label>
        <input
          type="file"
          accept=".mp3"
          onChange={handleFileChange}
          className="block w-full text-sm border border-gray-300 rounded p-2 mb-4"
        />

        {/* Language Selection */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-600">From:</label>
            <select
              value={srcLang}
              onChange={(e) => setSrcLang(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-600">To:</label>
            <select
              value={destLang}
              onChange={(e) => setDestLang(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="hi">Hindi</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        {/* Translate Button */}
        <button
          onClick={handleTranslate}
          disabled={loading}
          className="mt-4 w-full bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 transition"
        >
          {loading ? "Processing..." : "Translate"}
        </button>

        {/* Output Section */}
        {translatedText && (
          <div className="mt-4 bg-gray-100 p-3 rounded">
            <h3 className="font-semibold">Translated Text:</h3>
            <p className="text-gray-800">{translatedText}</p>
          </div>
        )}

        {audioUrl && (
          <div className="mt-4">
            <h3 className="font-semibold">Translated Audio:</h3>
            <audio controls className="w-full mt-2">
              <source src={audioUrl} type="audio/mpeg" />
              Your browser does not support the audio element.
            </audio>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

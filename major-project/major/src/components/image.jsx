import React, { useState } from 'react';
import axios from 'axios';
import { FaUpload } from 'react-icons/fa';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


function App() {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null); // To store response data (text or audio)
  const [audioUrl, setAudioUrl] = useState(null); // To store audio file URL for embedding

  const handleFileChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      toast.error('Please select an image!', { position: "top-center" });
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('image', image);

    try {
      const response = await axios.post('http://127.0.0.1:5000/api3/process-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Handle the response (summarized text or audio file URL)
      setResponseData(response.data.summarized_text);
      if (response.data.audio_file_cloudinary) {
        setAudioUrl(response.data.audio_file_cloudinary);  // Use the Cloudinary URL
      }
      console.log(audioUrl)
      toast.success('Image uploaded and processed successfully!', { position: "top-center" });
    } catch (error) {
      toast.error('Error occurred while uploading!', { position: "top-center" });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className=" h-screen w-full flex justify-center items-center bg-gray-100">
      <div className="bg-white  p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-semibold mb-4 text-center">Upload Image</h2>
        {/* Image upload form */}
        <form onSubmit={handleSubmit}>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="mb-4 w-full px-4 py-2 border rounded-md focus:outline-none"
          />

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2 px-4 bg-blue-500 text-white rounded-md ${loading ? 'bg-blue-300' : ''}`}
          >
            {loading ? 'Processing...' : 'Upload Image'}
            <FaUpload className="inline ml-2" />
          </button>
        </form>
        <div className=' flex  flex-col justify-between'>

        <div className=' text-justify'>

       
        {/* Display summarized text */}
        {responseData && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold">Summarized Text:</h3>
            <p className="text-gray-700 mt-2">{responseData}</p>
          </div>
        )}
 </div>
 <div className=' flex justify-center '>
        {/* Display audio directly from the server */}
        {audioUrl && (
  <div className="mt-6">
    <h3 className="text-lg font-semibold">Play Audio:</h3>
    <audio controls className='mt-10'>
      <source src={audioUrl} type="audio/mp3" />
      Your browser does not support the audio element.
    </audio>
  </div>
)}
</div>
</div>
      </div>

      <ToastContainer />
    </div>
  );
}

export default App;
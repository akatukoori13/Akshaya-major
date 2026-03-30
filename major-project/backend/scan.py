import cloudinary
import cloudinary.uploader
from flask import Flask, request, jsonify
from flask_cors import CORS  # Import CORS
from transformers import TrOCRProcessor, VisionEncoderDecoderModel
import whisper_timestamped as whisper
from googletrans import Translator
import numpy as np
import cv2
import easyocr
import google.generativeai as genai
from gtts import gTTS
import io
import datetime
import os
from PIL import Image
from flask import Blueprint


# Initialize blueprint for API 3
scan = Blueprint('scan', __name__)

# Set up Cloudinary configuration (Use your own Cloudinary credentials for testing)
cloudinary.config(
    cloud_name='ddqi8esp8',  # Your cloud name
    api_key='946528261642777',  # Your API key
    api_secret='ha_R6LSL6SsAt9akX6xC8Zovczc'  # Your API secret
)

whispermodel = whisper.load_model("small")


# Directory to save audio files locally
LOCAL_UPLOAD_FOLDER = 'uploads/audio_files'
os.makedirs(LOCAL_UPLOAD_FOLDER, exist_ok=True)  # Create the folder if it doesn't exist

# Set up Google Gemini AI API Key
genai.configure(api_key="AIzaSyD_piia2Ozck-E4sr4racQh6LqK_JbKaI4")  # Replace with your API key


# Initialize TrOCR model and processor
processor = TrOCRProcessor.from_pretrained("microsoft/trocr-large-printed")
model = VisionEncoderDecoderModel.from_pretrained("microsoft/trocr-large-printed")


# Initialize EasyOCR for text detection
reader = easyocr.Reader(["en"])

# Route to handle file upload and process image
@scan.route('/process-image', methods=['POST'])
def process_image():
    # Check if the image is part of the request
    if 'image' not in request.files:
        return jsonify({"error": "No image file in the request"}), 400
    
    file = request.files['image']
    image = Image.open(file.stream)

    # Convert image to OpenCV format for text extraction
    image_cv = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
    gray = cv2.cvtColor(image_cv, cv2.COLOR_BGR2GRAY)

    # Perform text detection with EasyOCR
    results = reader.readtext(gray)

    # Extract the detected text
    predicted_texts = [text for (bbox, text, prob) in results]

    # Combine extracted text
    full_text = "\n".join(predicted_texts)

    # Summarize the text using Gemini AI
    prompt = (
    "You are an expert in summarizing police reports. Your task is to analyze the following text, "
    "which represents an initial police report, and extract key details in a structured and concise manner.\n\n"
    "Organize the extracted information under the following categories:\n\n"
    "1. Incident Details: Type of incident, date, time, and location.\n"
    "2. Complainant Information: Name, age, relationship to the incident, and time of reporting.\n"
    "3. Victim Information: Names and any available details.\n"
    "4. Suspect Information: Names and any available details.\n"
    "5. Police Action: Investigating officer, actions taken, and report dispatch time.\n"
    "6. Additional Notes: Any other relevant details included in the report.\n\n"
    "Guidelines for the output:\n\n"
    "- Present information in a structured format without using bullet points or special characters.\n"
    "- Ensure clarity, conciseness, and grammatical accuracy.\n"
    "- Extract only the most relevant facts without interpretation or speculation.\n"
    "- If any expected information is missing, explicitly state that it is not provided.\n\n"
    "Analyze the following text:\n\n"
    f"{full_text}\n\n"
    "Generate a structured summary based on the above criteria."
)

    # Summarize the text using Gemini AI
    gemini_model = genai.GenerativeModel("gemini-1.5-pro")
    response = gemini_model.generate_content(prompt)
    summarized_text = response.text.strip()
    summarized_texthindi = response.text.strip()

    # Step 2: Translate English text to Hindi
    translator = Translator()
    translated_texthindi = translator.translate(summarized_texthindi, src="en", dest="hi").text

    # Convert summarized text to speech using gTTS
    tts = gTTS(summarized_text, lang="en")

    # Save audio to a BytesIO object (we won't save it to disk immediately)
    audio_io = io.BytesIO()
    tts.write_to_fp(audio_io)
    audio_io.seek(0)  # Move the cursor back to the start of the BytesIO object

    # Save the audio locally before uploading it to Cloudinary
    local_audio_filename = f"{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}_summarized_audio.mp3"
    local_audio_filepath = os.path.join(LOCAL_UPLOAD_FOLDER, local_audio_filename)

    # Save the audio to a file on the local system
    with open(local_audio_filepath, 'wb') as f:
        f.write(audio_io.read())
        print(audio_io)

    try:
    # Step 1: Transcribe audio to English text
        with open(local_audio_filepath, 'rb') as audio_file:
            print("Transcribing audio...")
            result = whispermodel.transcribe(local_audio_filepath, language="en")
            transcribed_text = result["text"]
        
        print(f"Transcribed Text: {transcribed_text}")

        # Step 2: Translate English text to Hindi
        translator = Translator()
        translated_text = translator.translate(transcribed_text, src="en", dest="hi").text

        print(f"Translated Text: {translated_text}")

        # Step 3: Convert translated text to Hindi speech
        hindi_audio_path = "translated_audio.mp3"
        tts = gTTS(translated_text, lang="hi", tld="co.in")
        tts.save(hindi_audio_path)

        print("Uploading Hindi audio file to Cloudinary...")

        # Step 4: Upload Hindi audio to Cloudinary
        upload_result = cloudinary.uploader.upload(hindi_audio_path, resource_type='video')

        print("Cloudinary Upload Success:", upload_result["secure_url"])

        return jsonify({
            "summarized_text": translated_texthindi,
            "summarized_text": translated_texthindi,
            "audio_file_local": local_audio_filepath,  # Path to the saved audio file locally
            "audio_file_cloudinary": upload_result["secure_url"]  # URL of the uploaded audio on Cloudinary
        })
    
    except cloudinary.exceptions.Error as e:
        # Log the error and return the error message
        print("Error uploading audio to Cloudinary:", str(e))
        return jsonify({"error": "Failed to upload audio to Cloudinary"}), 500
@scan.route('/process-audio', methods=['POST'])
def translate_audio():
    """
    Uploads an audio file, transcribes it, translates the text, converts it to speech,
    uploads to Cloudinary, and returns the translated text + Cloudinary URL.
    """
    if "audio" not in request.files:
        return jsonify({"error": "No audio file uploaded"}), 400

    audio_file = request.files["audio"]
    src_lang = request.form.get("src_lang", "en")  # Default: English
    dest_lang = request.form.get("dest_lang", "hi")  # Default: Hindi

    # Save uploaded audio locally
    audio_path = "uploaded_audio.mp3"
    audio_file.save(audio_path)

    # Step 1: Transcribe audio
    result = whispermodel.transcribe(audio_path, language=src_lang)
    transcribed_text = result["text"]

    # Step 2: Translate text
    translator = Translator()
    translated_text = translator.translate(transcribed_text, src=src_lang, dest=dest_lang).text

    # Step 3: Convert translated text to speech
    output_audio_path = "translated_audio.mp3"
    tts = gTTS(translated_text, lang=dest_lang, tld="co.in")
    tts.save(output_audio_path)

    # Step 4: Upload to Cloudinary
    upload_result = cloudinary.uploader.upload(output_audio_path, resource_type="video")

    # Get Cloudinary URL
    cloudinary_url = upload_result.get("secure_url", "")

    return jsonify({
        "translated_text": translated_text,
        "cloudinary_audio_url": cloudinary_url
    })

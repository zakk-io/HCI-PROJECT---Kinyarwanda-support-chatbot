### **Application Overview**

**App Name:** Kinyarwanda Voice Chatbot
**App Description:** A modern chatbot application designed to respond to user messages with spoken Kinyarwanda. It should provide helpful information and engage in natural conversation, while explicitly stating it cannot give medical, financial, or legal advice.

---

### **Design and User Experience (UI/UX)**

* **Overall Theme:** A sleek, modern, and responsive chat interface. The design should utilize a dark theme with vibrant accent colors. The app should be fully functional on both desktop and mobile devices.
* **Visual Components:**
    * A central area for the conversation, displaying messages from both the user and the chatbot.
    * A dedicated input field for the user to type messages.
    * A prominent send button to submit the user's message.
    * A large, centered chatbot icon that visually responds to the chatbot's state.
* **Interactive Elements:**
    * When the chatbot is speaking, the central icon should have a **glowing animation** to indicate that audio is playing.
    * Messages should be visually distinct (e.g., different background colors or alignment) to clearly separate user and chatbot replies.
* **Branding:** The design should incorporate **Tailwind CSS** for styling and **Font Awesome** for the icon library.

---

### **Technical Implementation**

* **Frontend:** The entire application must be built as a single, self-contained HTML file. All styling (using Tailwind CSS classes) and logic (using JavaScript) should be included within this single file.
* **Chatbot Logic:**
    1.  The application will capture the user's text input from the message area.
    2.  The application will send this text directly to the Gemini API.
    "curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent" \
  -H 'Content-Type: application/json' \
  -H 'X-goog-api-key: GEMINI_API_KEY' \
  -X POST \
  -d '{
    "contents": [
      {
        "parts": [
          {
            "text": "Explain how AI works in a few words"
          }
        ]
      }
    ]
  }'"
  
    3.  The Gemini API will generate a text-based response.
    4.  use my Kinyarwanda text to speach flask server to generate the corresponding Kinyarwanda audio for the response. my server accessible in  "http://localhost:5000/kinyarwanda-tts"
     "@app.route("/kinyarwanda-tts", methods=["POST"])
def tts():
    data = request.get_json(silent=True) or {}
    text = (data.get("text") or "").strip()
    if not text:
        return jsonify({"error": "Missing 'text'"}), 400
    # keep things snappy + safe for demo
    if len(text) > 1200:
        return jsonify({"error": "Text too long; please keep it under 1200 characters."}), 413

    audio_bytes = synthesize_to_wav_bytes(text)
    # Return raw WAV bytes; the browser will play them
    return Response(
        audio_bytes,
        mimetype="audio/wav",
        headers={
            "Cache-Control": "no-store",
            "Content-Type": "audio/wav",
        },
    )

if __name__ == "__main__":
    # Run: python app.py  (serves on http://localhost:5000)
    app.run(host="0.0.0.0", port=5000)" 
    

5.  The application will display the text response in the chat log and play the generated audio.
    





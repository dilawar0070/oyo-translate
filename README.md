
# 🌐 Oyo Translate -  Language Translation Tool

Oyo Translate is a modern, responsive, and beginner-friendly AI-powered language translation web application built using Python Flask and Vanilla JavaScript.

The application allows users to translate text between multiple languages instantly using an integrated translation API. It also includes advanced features such as voice input, text-to-speech, translation history, and dark mode.

---

# 📸 Project Preview

![Project Overview](https://via.placeholder.com/800x400?text=Oyo+Translate+Screenshot) 

![Pic 1](image.png)

![Pic 2](image-1.png)

# ✨ Features

## 🌍 Multi-Language Translation

Translate text between multiple languages instantly using the `deep-translator` library.

## 🔍 Auto Language Detection

Automatically detects the source language.

## 🎤 Voice Input

Speak directly into the application using the browser Speech Recognition API.

## 🔊 Text-to-Speech

Listen to translated text using the browser SpeechSynthesis API.

## 🕘 Translation History

Stores recent translations locally using LocalStorage.

## 🌙 Dark Mode

Modern dark/light theme support for better user experience.

## 📱 Responsive Design

Fully responsive UI that works smoothly on desktop, tablet, and mobile devices.

## 🎨 Modern UI

Clean glassmorphism-inspired user interface with smooth animations.

---

# 🛠️ Technologies Used

## Frontend

* HTML5
* CSS3
* JavaScript (Vanilla)

## Backend

* Python
* Flask
* Flask-CORS

## Translation Library

* deep-translator

## Additional Tools

* Font Awesome 6
* Google Fonts (Inter)

---

# 📂 Project Structure

```bash
translation tool/
│
├── __pycache__/
│   └── app.cpython-311.pyc
│
├── Frontend/
│   ├── favicon.svg
│   ├── index.html
│   ├── script.js
│   └── style.css
│
├── venv/
│   ├── Include/
│   ├── Lib/
│   ├── Scripts/
│   └── pyvenv.cfg
│
├── .gitignore
├── app.py
├── image.png
├── image-1.png
├── README.md
└── requirements.txt
```

#

---

# 🔄 How the Application Works

## 1️⃣ Frontend

The user enters text and selects source and target languages from the UI.

## 2️⃣ API Request

JavaScript (`script.js`) sends a POST request to the Flask backend using Fetch API.

## 3️⃣ Backend Processing

Flask (`app.py`) receives the request and uses `deep-translator` to process the translation.

## 4️⃣ Translation Response

The translated text is returned as a JSON response.

## 5️⃣ Display Result

The translated text appears instantly on the screen.

---

# 🧠 Core Features Explained

| Feature           | Description                          |
| ----------------- | ------------------------------------ |
| Translation API   | Converts text into selected language |
| Voice Recognition | Converts speech to text              |
| Text-to-Speech    | Reads translated text aloud          |
| Local Storage     | Saves translation history            |
| Dark Mode         | Theme switching functionality        |

---

# 🧪 Troubleshooting

## ❌ ModuleNotFoundError

Ensure the virtual environment is activated and dependencies are installed:

```bash
pip install -r requirements.txt
```

---

## ❌ Speech Recognition or TTS Not Working

Use a modern browser such as:

* Google Chrome
* Microsoft Edge

---

## ❌ Flask Port Already in Use

Change Flask port inside `app.py`:

```python
app.run(port=5001)
```

---

# 🔮 Future Improvements

Possible future upgrades:

* AI chatbot translation
* Real-time speech translation
* OCR image translation
* User authentication
* Cloud deployment
* Translation analytics dashboard

---

# 📚 Learning Outcomes

This project helps beginners learn:

* Flask backend development
* REST API handling
* JavaScript Fetch API
* Frontend + Backend integration
* Speech APIs
* Responsive UI design
* LocalStorage
* Python package management

---

# 👨‍💻 Author

Developed by Dilawar Abbas

---

# ⭐ Support

If you like this project, consider giving it a star on GitHub ⭐


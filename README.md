# Face Recognition Attendance System

A web app that recognises students from a webcam snapshot and marks their attendance automatically.

Mini project by a team of 4, Department of Artificial Intelligence and Machine Learning, Basaveshwar Engineering College, Bagalkote.

## Features

- Takes a snapshot from the webcam in the browser
- Detects the face with OpenCV and matches it using FaceNet (through DeepFace)
- Records each student once per day, with date and time
- Shows attendance records on the page and exports them as CSV, which opens in Excel
- Reloads the student list without restarting the app

## How it works

1. The browser sends the snapshot to the Flask server.
2. OpenCV's Haar Cascade detector finds the face.
3. FaceNet compares it with each stored student photo using cosine distance.
4. The closest match within the threshold is marked present in `attendance.csv`.

## Tech stack

Python, Flask, OpenCV, DeepFace (FaceNet), HTML, CSS, JavaScript

## Project structure

```
face-recognition-attendance-system/
├── app.py              Flask server and recognition logic
├── requirements.txt    Python packages
├── templates/
│   └── index.html      Web page
├── static/
│   ├── script.js       Webcam and page actions
│   └── style.css       Styling
└── students/           Add student photos here (not uploaded to GitHub)
```

## Setup (Windows)

You need a Python version supported by TensorFlow, which DeepFace uses. This project was tested with Python 3.13.

```powershell
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Add one clear, front-facing photo per student to the `students` folder. The file name becomes the student's name, for example `Student Name.jpg`.

```powershell
python app.py
```

Open http://127.0.0.1:5000 and allow camera access. The first recognition is slower because DeepFace downloads the FaceNet model (about 90 MB).

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Web page |
| POST | `/identify` | Recognise a face and mark attendance (image file or base64) |
| GET | `/attendance` | Latest attendance records |
| GET | `/download` | Download the CSV |
| GET | `/known` | List of known students |
| POST | `/reload_known` | Reload student photos |
| POST | `/clear` | Clear attendance records |

## Privacy

Student photos and attendance records are personal data. They stay on your computer, and `.gitignore` keeps them out of this repository. Ask for permission before adding anyone's photo.

## Limitations

- Prototype for local use: there is no login, so do not put it on the public internet.
- Works best with one face in the picture.
- Recognition depends on lighting, camera angle and photo quality.
- There is no liveness check, so a printed photo could be accepted.

## Future improvements

- Login for teachers
- Reliable recognition of several faces in one picture
- Attendance by class and subject
- Liveness detection

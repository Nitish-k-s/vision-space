@echo off
cd server
start "Node Backend" cmd /k "node index.js"
cd ..
start "React Frontend" cmd /k "npm run dev"
cd ComfyUI
start "ComfyUI AI Engine" cmd /k "C:\Users\specu\AppData\Local\Programs\Python\Python310\python.exe main.py --listen --lowvram --disable-smart-memory"

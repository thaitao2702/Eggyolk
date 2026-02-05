@echo off
echo Cleaning project and rebuilding...

echo Step 1: Cleaning node modules...
rmdir /s /q node_modules 2>nul
rmdir /s /q android\app\build 2>nul
rmdir /s /q android\build 2>nul

echo Step 2: Reinstalling dependencies...
npm install

echo Step 3: Starting emulator (if not already running)...
start /B emulator -avd Pixel_6_Pro_API_35

echo Step 4: Waiting for emulator to start...
timeout /t 30

echo Step 5: Uninstalling any existing versions...
adb shell pm uninstall com.test.Eggyolk 2>nul
adb shell pm uninstall com.test.LeChan 2>nul

echo Step 6: Building and installing development build...
npx expo run:android

echo Done! The app should now be installed and running.
pause

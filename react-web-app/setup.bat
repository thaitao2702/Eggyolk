@echo off
echo Installing dependencies for EggYolk Web App...
cd /d %~dp0
npm install

echo.
echo Setup complete! You can now start the development server with:
echo npm start
echo.
echo Or build for production with:
echo npm run build
echo.
pause

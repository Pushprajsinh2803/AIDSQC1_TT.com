#!/bin/bash
# PU Timetable macOS Standalone Launcher
# Double-click to launch PU Timetable in standalone web app mode

URL="https://pu-timetable.vercel.app"

echo "Launching PU Timetable for Parul University..."

if [ -d "/Applications/Google Chrome.app" ]; then
    open -na "/Applications/Google Chrome.app" --args --app="$URL"
elif [ -d "/Applications/Brave Browser.app" ]; then
    open -na "/Applications/Brave Browser.app" --args --app="$URL"
elif [ -d "/Applications/Microsoft Edge.app" ]; then
    open -na "/Applications/Microsoft Edge.app" --args --app="$URL"
elif [ -d "/Applications/Arc.app" ]; then
    open -na "/Applications/Arc.app" "$URL"
else
    open "$URL"
fi

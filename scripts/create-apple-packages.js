import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const publicDir = path.resolve('public');

// 1. Generate iOS .mobileconfig Web Clip profile
console.log('Generating pu-timetable-ios.mobileconfig...');
const iconPath = path.join(publicDir, 'icon-192.png');
const iconB64 = fs.existsSync(iconPath) 
  ? fs.readFileSync(iconPath).toString('base64')
  : '';

const mobileconfig = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>PayloadContent</key>
    <array>
        <dict>
            <key>FullScreen</key>
            <true/>
            <key>Icon</key>
            <data>
${iconB64}
            </data>
            <key>IsRemovable</key>
            <true/>
            <key>Label</key>
            <string>PU Timetable</string>
            <key>PayloadDescription</key>
            <string>Configures PU Timetable web clip on Home Screen</string>
            <key>PayloadDisplayName</key>
            <string>PU Timetable Web Clip</string>
            <key>PayloadIdentifier</key>
            <string>com.pushprajsinh.putimetable.webclip</string>
            <key>PayloadType</key>
            <string>com.apple.webClip.managed</string>
            <key>PayloadUUID</key>
            <string>B4E63F28-5642-4A73-A3B9-86BCF91D4C61</string>
            <key>PayloadVersion</key>
            <integer>1</integer>
            <key>Precomposed</key>
            <true/>
            <key>URL</key>
            <string>https://pu-timetable.vercel.app</string>
        </dict>
    </array>
    <key>PayloadDescription</key>
    <string>Installs PU Timetable onto your iPhone or iPad Home Screen with direct icon and fullscreen mode</string>
    <key>PayloadDisplayName</key>
    <string>PU Timetable App</string>
    <key>PayloadIdentifier</key>
    <string>com.pushprajsinh.putimetable</string>
    <key>PayloadOrganization</key>
    <string>Parul University (AIDS QC 1)</string>
    <key>PayloadRemovalDisallowed</key>
    <false/>
    <key>PayloadType</key>
    <string>Configuration</string>
    <key>PayloadUUID</key>
    <string>D9F568C3-17EA-4D88-B23B-9CEBA56891E2</string>
    <key>PayloadVersion</key>
    <integer>1</integer>
</dict>
</plist>`;

fs.writeFileSync(path.join(publicDir, 'pu-timetable-ios.mobileconfig'), mobileconfig, 'utf8');
console.log('✓ Created public/pu-timetable-ios.mobileconfig');

// 2. Generate macOS Standalone Launcher (.command)
console.log('Generating PU-Timetable-Mac.command...');
const macCommandContent = `#!/bin/bash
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
`;

fs.writeFileSync(path.join(publicDir, 'PU-Timetable-Mac.command'), macCommandContent.replace(/\r\n/g, '\n'), 'utf8');
console.log('✓ Created public/PU-Timetable-Mac.command');

// 3. Build macOS .app directory structure and zip it
console.log('Generating macOS .app bundle...');
const tempMacDir = path.resolve('temp_mac_build');
const appDir = path.join(tempMacDir, 'PU Timetable.app');
const contentsDir = path.join(appDir, 'Contents');
const macosDir = path.join(contentsDir, 'MacOS');
const resourcesDir = path.join(contentsDir, 'Resources');

fs.rmSync(tempMacDir, { recursive: true, force: true });
fs.mkdirSync(macosDir, { recursive: true });
fs.mkdirSync(resourcesDir, { recursive: true });

// Copy icons if available
if (fs.existsSync(path.join(publicDir, 'pu-timetable.ico'))) {
  fs.copyFileSync(path.join(publicDir, 'pu-timetable.ico'), path.join(resourcesDir, 'AppIcon.ico'));
}
if (fs.existsSync(path.join(publicDir, 'icon-512.png'))) {
  fs.copyFileSync(path.join(publicDir, 'icon-512.png'), path.join(resourcesDir, 'AppIcon.png'));
}

// Info.plist
const infoPlist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDevelopmentRegion</key>
    <string>en</string>
    <key>CFBundleDisplayName</key>
    <string>PU Timetable</string>
    <key>CFBundleExecutable</key>
    <string>PU Timetable</string>
    <key>CFBundleIconFile</key>
    <string>AppIcon</string>
    <key>CFBundleIdentifier</key>
    <string>com.pushprajsinh.putimetable</string>
    <key>CFBundleInfoDictionaryVersion</key>
    <string>6.0</string>
    <key>CFBundleName</key>
    <string>PU Timetable</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleShortVersionString</key>
    <string>1.0</string>
    <key>CFBundleVersion</key>
    <string>1</string>
    <key>LSMinimumSystemVersion</key>
    <string>10.13</string>
    <key>NSHighResolutionCapable</key>
    <true/>
</dict>
</plist>`;

fs.writeFileSync(path.join(contentsDir, 'Info.plist'), infoPlist, 'utf8');

// Executable script inside .app
const executableContent = `#!/bin/bash
URL="https://pu-timetable.vercel.app"

if [ -d "/Applications/Google Chrome.app" ]; then
    open -na "/Applications/Google Chrome.app" --args --app="$URL"
elif [ -d "/Applications/Brave Browser.app" ]; then
    open -na "/Applications/Brave Browser.app" --args --app="$URL"
elif [ -d "/Applications/Microsoft Edge.app" ]; then
    open -na "/Applications/Microsoft Edge.app" --args --app="$URL"
else
    open "$URL"
fi
`;

fs.writeFileSync(path.join(macosDir, 'PU Timetable'), executableContent.replace(/\r\n/g, '\n'), {
  encoding: 'utf8',
  mode: 0o755
});

// Also copy Readme & .command file into tempMacDir
const readmeContent = `# PU Timetable for macOS

## How to use:
1. Drag **PU Timetable.app** into your **Applications** folder (or keep on Desktop).
2. Double-click to launch.
3. It opens PU Timetable directly in a distraction-free standalone window!

### For Safari Users (macOS Sonoma 14+):
You can also open https://pu-timetable.vercel.app in Safari, and click **File > Add to Dock** to create an official Apple native web app directly in your macOS Dock!
`;
fs.writeFileSync(path.join(tempMacDir, 'README.txt'), readmeContent, 'utf8');
fs.copyFileSync(path.join(publicDir, 'PU-Timetable-Mac.command'), path.join(tempMacDir, 'PU-Timetable-Mac.command'));

// Zip using PowerShell Compress-Archive
console.log('Zipping into public/pu-timetable-macos.zip...');
const zipTarget = path.join(publicDir, 'pu-timetable-macos.zip');
if (fs.existsSync(zipTarget)) {
  fs.unlinkSync(zipTarget);
}

try {
  execSync(`powershell -Command "Compress-Archive -Path '${tempMacDir}\\*' -DestinationPath '${zipTarget}' -Force"`, {
    stdio: 'inherit'
  });
  console.log('✓ Successfully created public/pu-timetable-macos.zip');
} catch (e) {
  console.error('Zip creation error:', e);
} finally {
  fs.rmSync(tempMacDir, { recursive: true, force: true });
}

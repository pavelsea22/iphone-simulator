# iphone-simulator

Keep media.js beside index.html and open index.html directly, or run `npm install`, `npm test` and `npm run build` to rebuild the page. Use `npm run build -- --standalone` to create a single offline file named standalone.html. The simulated keyboard uses canvas taps and physical keyboard events without focusing an editable field. Sound starts after a user gesture. Choose a ringtone in Settings → Sounds → Ringtone. Test Call simulates an incoming call. In Clock → Alarm, use the arrows to set a time, select Sound and turn on the alarm. Power snoozes a ringing alarm for nine minutes. Each model remembers its own settings.

Alarms are simulated and require the tab to stay active. Interact with the page after loading to enable audio. The simulated silent switch allows alarms, while the page mute button silences everything.

### Media sources

- [iOS Wallpapers](https://github.com/SniperGER/iOS-Wallpapers) for the Earth, water droplets, ripples, and night sky backgrounds
- [iOS 6 Icons](https://github.com/zagnut531/iOS-6-Icons) for selected classic app icons
- [iOS System Sounds](https://github.com/rob-paprocki/iOS-System-Sounds) and [iOSSystemSounds](https://github.com/extratone/iOSSystemSounds) for recorded interface effects
- [iOS Ringtones](https://github.com/swiftycode256/ios-ringtones) and [iOS 7 Ringtones](https://github.com/newu/ios-7-ringtones-mp3) for Alarm, Radar, Marimba, Opening, Sonar, Xylophone and Note

The simulator combines archived Apple artwork and audio with drawn approximations. Media is embedded in icons.json and media.js for offline use. This project is unaffiliated with Apple.

# iphone-simulator

Keep media.js and wallpapers.js beside index.html and open index.html directly, or run `npm install`, `npm test` and `npm run build` to rebuild the page. Use `npm run build -- --standalone` to create a single offline file named standalone.html. The simulated keyboard uses canvas taps and physical keyboard events without focusing an editable field. Sound starts after a user gesture. Choose a ringtone in Settings → Sounds → Ringtone. Test Call simulates an incoming call. In Clock → Alarm, use the arrows to set a time, select Sound and turn on the alarm. Power snoozes a ringing alarm for nine minutes. Each model remembers its own settings.

Alarms are simulated and require the tab to stay active. Interact with the page after loading to enable audio. The simulated silent switch allows alarms, while the page mute button silences everything.

### Mail

Mail is simulated. Compose, reply or forward from a local account. Tap + in the To field to pick a contact with an email address. Send saves a copy in Sent without sending anything over the network. Drafts save automatically on this device in the browser. Open Mailboxes to find Inbox, Drafts, Sent and Trash. Messages in Trash can be restored or permanently deleted.

### Colors, Weather and Spotlight

Choose a swatch under the model name to change the finish without closing the current app. Each model remembers its own color. Available finishes follow [Apple’s model guide](https://support.apple.com/en-us/108044). Rendered shades approximate the originals.

Weather uses [Open-Meteo](https://open-meteo.com/) for current conditions and five days of forecasts in Fahrenheit. Swipe or tap the arrows to change cities. Forecasts refresh after 15 minutes while visible and require a network connection. The classic Weather icon keeps its printed 73°.

On the 3GS, swipe right from the first Home screen or tap the magnifying glass for Spotlight. Search installed apps, contacts and notes. Calendar draws the current weekday and date.

### Maps

Drag the map to pan and use pinch, double-tap, the wheel or the zoom controls to change scale. Hold a spot to drop a pin or use Search Maps. Set as Start moves the blue dot from its initial Seattle position. Choose another place, tap Directions and use Steps to preview the drive. Tap the arrow for Recenter or Use My Location. The latter asks the browser for a single position fix and makes it the starting point. It requires location permission and a secure browser context. The position stays in memory until replaced or the page reloads.

Maps requires internet access. Visible tiles come from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Submitted searches and the approximate map center go to [Photon](https://photon.komoot.io/). Directions sends the two selected points to [OSRM](https://project-osrm.org/). These public services may limit requests. Routes are previews without GPS tracking or live traffic.

### Newer devices

The iPhone 7, 8 and SE use the Home button. On iPhone X and later Face ID models, tap the sleeping display to wake it, swipe up from the bottom to unlock or return Home, and hold the side button for Siri. Pull down from the upper right for Control Center or from the upper left for notifications. The H key also returns Home.

The selector includes iPhone 11 Pro and Pro Max, iPhone 12 through 16 and their mini, Pro and Pro Max variants where available, both later SE models, iPhone 16e, the iPhone 17 family, iPhone 18 Pro and Pro Max, and iPhone Duo. The standard iPhone 18 is a concept based on the iPhone 17 chassis. The newer models share simulated apps and use original gradient wallpapers. Tap Weather or Calendar widgets to open the app. From iPhone 14 onward, tap Search to find an app. Tap an active Dynamic Island to return to Music.

On iPhone 15 Pro and the 16, 17 and 18 families, the Action button toggles silent mode. On the 16, 17 and 18 families (excluding e models) and Duo, press Camera Control on the lower right edge while unlocked to open Camera, then press again to trigger the shutter.

- **Wallpaper** is under Settings. Choose a photo from your device or the simulator’s Camera Roll, or open a picture in Photos and tap **Use as Wallpaper**. Drag to position and pinch or use + and − to zoom. The original iPhone, 3G and 3GS run their launch software and offer Lock Screen wallpaper only. On iPhone 4 and later, choose Lock Screen, Home Screen or both. The browser saves wallpapers locally for each model. Use **Restore Default** to clear a selection.
- **Camera** starts with a simulated scene. Tap **Use Camera** to request camera access on HTTPS or localhost. **Camera Off**, leaving Camera, locking the phone or hiding the page releases the stream. Camera never requests microphone access. Photos and silent videos (up to one minute in supported browsers) stay in memory for this session. The simulator keeps the latest 20 captures. Lens, focus and flash effects approximate the phone hardware.
- **Calculator** accepts keyboard input. Swipe the display to delete a digit. For scientific keys, tap the display on iPhone OS 2 through iOS 17 or the lower-left mode key on newer versions. Tap the clock on iOS 18 and later to revisit calculations.
- **Stocks** shows delayed US regular-session quotes in USD from [Yahoo Finance](https://finance.yahoo.com/). The [refresh workflow](https://github.com/pavelsea22/iphone-simulator/actions/workflows/quotes.yml) checks every 15 minutes on weekdays during market hours. Scheduling, data provider and caching delays can extend the interval. Prices show their trading date and Eastern time. The watchlist shows the oldest quote time, and individual charts show the selected quote time. If offline, the simulator uses the last saved quotes or the bundled snapshot. Tap a price change to cycle through percentage, previous close and amount. Drag across a chart to inspect prices. Tap ⓘ or Edit to choose from the offline watchlist catalog.

The device shells use [iPhone 7](https://support.apple.com/en-gb/111943), [iPhone 8](https://support.apple.com/en-us/111976), [iPhone X](https://support.apple.com/en-bn/111864) and [iPhone 11](https://support.apple.com/en-mide/111865) specifications. The apps simulate iOS locally. There is no biometric authentication.

### Media sources

- [iOS Wallpapers](https://github.com/SniperGER/iOS-Wallpapers) for the Earth, water droplets, ripples, night sky, and iOS 10, 11 and 13 backgrounds
- Apple’s 57×57 icons cropped from GSMArena’s [iPhone 3G](https://www.gsmarena.com/iphone_3g-review-272p3.php) and [3GS](https://www.gsmarena.com/apple_iphone_3gs-review-369p4.php) screenshots (gsmarena_s001.jpg and gsmarena_002.jpg). Shared designs use the unobstructed tile, including Mail without its unread badge. The original iPhone, 3G and 3GS share the native 57×57 US 73° Weather artwork from the original guide.
- [Original iPhone guide](https://coleccionmoviles.rs1.es/manuals/Apple_iPhone_en.pdf), pages 7–8, with the [shipping home screen](https://en.wikipedia.org/wiki/File:IPhone_OS_1_SS.png) for comparison. YouTube uses the matching 3G television icon.
- [Apple’s iOS 4 guide](https://ringtones.specialtyansweringservice.net/wp-content/uploads/2014/08/manuals/appleiphone-3gs-4-userguide.pdf), pages 14–16, for the classic iPod and other period designs. The [iOS 5 guide](https://cdsassets.apple.com/live/6GJYWVAV/user/ma1622_iphone_ios5_user_guide.pdf) shows the 4S home screen with Music in the dock.
- [iOS 6 Icons](https://github.com/zagnut531/iOS-6-Icons) for selected classic app icons
- [iOS System Sounds](https://github.com/rob-paprocki/iOS-System-Sounds) and [iOSSystemSounds](https://github.com/extratone/iOSSystemSounds) for recorded interface effects
- [iOS Ringtones](https://github.com/swiftycode256/ios-ringtones) and [iOS 7 Ringtones](https://github.com/newu/ios-7-ringtones-mp3) for Alarm, Radar, Marimba, Opening, Sonar, Xylophone and Note

The simulator combines archived Apple artwork and audio with drawn approximations. Media is embedded in icons.json, wallpapers.js and media.js for offline use. This project is unaffiliated with Apple.

### Additional icon credits

- [iPhone in React](https://github.com/ike-gg/iphone-in-react/tree/main/public/images/icons) for Settings, App Store, Apple TV and the later News icon.
- [iOS 11 Icons](https://github.com/nateansel/iOS-11-icons) for period icon illustrations, including the newspaper-style News icon. The TV tile uses the Apple TV wordmark on all models with TV.

MIT License

Copyright (c) 2017 Nathan Ansel

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


On iPhone Duo, choose **Unfold** to keep the active app on the right with app shortcuts on the left. **Fold** returns to the cover display. This is a simulated launcher, not independent multitasking.

## Built-in wallpapers

Settings → Wallpaper → Built-in Wallpapers opens the gallery with the simulated system’s default first. The earliest models share Earth and iOS 4 and 5 share water droplets. Static images represent animated wallpapers. Custom choices stay in IndexedDB. The standalone build embeds the images.

Wallpaper artwork by Apple. Image sources include the following archives and publications.

- [iOS 7](https://applescoop.org/image/wallpapers/iphone/88743075954953813-44696568167253258.jpg)
- [iOS 9](https://www.iclarified.com/images/news/50083/235105/235105.png)
- [iOS 10](https://www.iclarified.com/images/news/55648/265183/265183.png)
- [iOS 11](https://www.iclarified.com/images/news/60886/292390/292390.png)
- [iOS 12](https://www.mactrast.com/wp-content/uploads/2018/06/ios_12_wallpaper_iphone_6-7-8.jpeg)
- [iOS 13](https://cdn.appleosophy.com/2019/06/2019-06-03-14.12.18.jpg)
- [iOS 14](https://wallpapers.ispazio.net/wp-content/uploads/2020/06/1511.WWDC_2020_Warm_Light-414w-896h%403xiphone.png)
- [iOS 15](https://img3.akspic.ru/attachments/crops/6/8/0/6/6/166086/166086-ios_15_official_stock_wallpaper_original_quality_wwdc21_light-1242x2688.jpg)
- [iOS 16](https://img2.wallspic.com/attachments/crops/5/1/6/8/6/168615/168615-ios_16_official_wallpaper_light_v2-1080x1920.jpg)
- [iOS 17](https://wallpapers.com/images/file/ios-17-1290-x-2796-wallpaper-qlh59144oi20o1vu.jpg)
- [iOS 18](https://cdn.ipadizate.com/2024/06/ios-18-rosa-claro.jpeg?width=1200)
- [iOS 26](https://www.ixpap.com/images/2025/06/iOS-26-Wallpaper-6-709x1536.jpg)
- [iOS 27](https://wallpapercg.com/download/ios-27-stock-wallpaper-1320x2868-35624.png)

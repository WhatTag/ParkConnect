# Potlapally Residency Branding Setup

## 🎨 Splash Screen Updated with Potlapally Residency Branding

The splash screen has been updated to display the Potlapally Residency branding with the golden/mustard color scheme and dark blue text.

---

## 📱 Current Implementation

### Features:
- ✅ Golden/mustard background (#D4A853) matching the Potlapally branding
- ✅ Dark blue text (#1E3A5F) for app name and subtitle
- ✅ 3-second splash screen duration
- ✅ Fallback branding if image is not available
- ✅ Smooth transition to Home screen

### File Modified:
- `src/screens/SplashScreen.tsx`

---

## 🖼️ Adding the Potlapally Residency Image

### Option 1: Add the PNG Image (Recommended)

1. **Save the Potlapally Residency image** from your design/screenshot
2. **Rename it to**: `potlapally_logo.png`
3. **Copy it to**: `src/assets/images/potlapally_logo.png`
4. **Rebuild the app**:
   ```bash
   cd android && ./gradlew clean
   cd android && ./gradlew assembleRelease
   adb uninstall com.parkconnectplus
   adb install app/build/outputs/apk/release/app-release.apk
   ```

### Option 2: Use the Fallback Branding (Current)

If you don't add the image, the app will automatically show a text-based fallback that mimics the Potlapally Residency branding:
- Tree icon at the top
- "POTLAPALLY" in large olive-green text
- "Residency" in italic dark blue
- "POTLAPALLY" footer in dark blue background
- All on a cream-colored card with golden border

---

## 🎨 Color Scheme

The splash screen uses the following colors from the Potlapally Residency branding:

| Element | Color | Hex Code |
|---------|-------|----------|
| Background | Golden/Mustard | `#D4A853` |
| Text (Primary) | Dark Blue | `#1E3A5F` |
| Card Background | Cream | `#F5E6C8` |
| Card Border | Light Gold | `#E8D4A0` |
| Brand Title | Olive Green | `#8B9556` |
| Tree Icon | Forest Green | `#2D6A4F` |

---

## 📋 Image Specifications

### Recommended Image Properties:
- **Format**: PNG (with transparent background preferred) or JPG
- **Size**: 1024x1024 pixels (or maintain aspect ratio from original)
- **Aspect Ratio**: Square (1:1) or the original Potlapally logo aspect ratio
- **File Size**: < 500KB for optimal loading
- **Location**: `src/assets/images/potlapally_logo.png`

---

## 🚀 Testing the Splash Screen

1. **Build and install the app**:
   ```bash
   cd android && ./gradlew assembleRelease
   adb install app/build/outputs/apk/release/app-release.apk
   ```

2. **Launch the app**:
   ```bash
   adb shell monkey -p com.parkconnectplus -c android.intent.category.LAUNCHER 1
   ```

3. **Observe**:
   - Splash screen should appear for 3 seconds
   - Shows Potlapally Residency branding (image or fallback)
   - Transitions smoothly to Home screen

---

## 📝 Next Steps

1. **Add the Potlapally Residency image** to `src/assets/images/potlapally_logo.png`
2. **Rebuild the app** to see the actual image
3. **Test on your Android device**

---

## 🔧 Troubleshooting

### Image not showing?
- Verify the image is at: `src/assets/images/potlapally_logo.png`
- Check the file name is exactly `potlapally_logo.png` (lowercase)
- Run `cd android && ./gradlew clean` before rebuilding
- Make sure the image format is PNG or JPG

### Colors don't match?
- The colors are set to match the Potlapally Residency branding
- You can adjust colors in `src/screens/SplashScreen.tsx` if needed

---

**The splash screen is ready to use! Add the image and rebuild to see the full Potlapally Residency branding.** 🎉


# Image Assets

## Required Image: Potlapally Residency Logo

### File Name
`potlapally_logo.png`

### Location
Place the image in this directory: `src/assets/images/`

### Image Details
- **Source**: Potlapally Residency branding image
- **Recommended Size**: 1024x1024 pixels (or maintain aspect ratio)
- **Format**: PNG with transparent background (preferred) or JPG
- **Usage**: Splash screen landing page

### How to Add the Image

1. Save the "Potlapally Residency" image from your design
2. Rename it to `potlapally_logo.png`
3. Copy it to `src/assets/images/potlapally_logo.png`
4. Rebuild the app:
   ```bash
   cd android && ./gradlew clean
   cd .. && cd android && ./gradlew assembleRelease
   ```

### Alternative: Use Base64 Encoded Image
If you prefer to embed the image directly in the code, you can convert the image to base64 and use it inline.

### Current Implementation
The SplashScreen (`src/screens/SplashScreen.tsx`) is configured to use this image with:
```typescript
<Image
  source={require('../assets/potlapally_logo.png')}
  style={styles.logo}
  resizeMode="contain"
/>
```

### Color Scheme
The splash screen uses colors matching the Potlapally Residency branding:
- Background: `#D4A853` (Golden/Mustard)
- Text: `#1E3A5F` (Dark Blue)


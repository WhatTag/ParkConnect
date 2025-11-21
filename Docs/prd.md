Vehicle Number,Owner Name,Phone,Apartment,Type,Category,Notes,Created At,Updated At
KA01AB1234,John Doe,9876543210,A-101,4W,Owner,Blue sedan,2025-01-15,2025-01-15
```

---

### **Feature 8: Mode Switching (Role Management)**

**User Story:**  
*"As an admin, I want to control access levels so that residents and security staff only see features relevant to them."*

**Acceptance Criteria:**
- [ ] Three modes: Resident, Security, Admin
- [ ] Mode displayed prominently on home screen
- [ ] Admin mode requires PIN (4-digit)
- [ ] PIN stored securely (hashed) in local DB
- [ ] Admin can change PIN from settings
- [ ] Features hidden/shown based on current mode
- [ ] Mode persists across app restarts

**Feature Visibility Matrix:**

| Feature | Resident | Security | Admin |
|---------|----------|----------|-------|
| Scan Vehicle | ✅ | ✅ | ✅ |
| Add Vehicle | ✅ (own only) | ✅ | ✅ |
| View Directory | ✅ | ✅ | ✅ |
| Call Owner | ✅ | ✅ | ✅ |
| Add Visitor | ❌ | ✅ | ✅ |
| Delete Visitor | ❌ | ✅ | ✅ |
| Export Data | ❌ | ❌ | ✅ |
| Change Settings | ❌ | ❌ | ✅ |

---

## 📱 Screen Specifications & Navigation Flow

### **1. Splash Screen**
```
┌─────────────────────────────┐
│                             │
│      🅿️ ParkConnect+        │
│                             │
│   "Scan. Identify. Connect."│
│                             │
│         Loading...          │
│                             │
└─────────────────────────────┘
Duration: 2 seconds → Auto-navigate to Home
```

---

### **2. Home Screen**
```
┌─────────────────────────────┐
│  🅿️ ParkConnect+             │
│  Current Mode: Security 🔒  │
├─────────────────────────────┤
│                             │
│  ┌───────────────────────┐ │
│  │   📸 Scan Vehicle      │ │
│  └───────────────────────┘ │
│                             │
│  ┌───────────────────────┐ │
│  │   🔍 Search Vehicles   │ │
│  └───────────────────────┘ │
│                             │
│  ┌───────────────────────┐ │
│  │   👥 Visitor Mode      │ │
│  └───────────────────────┘ │
│                             │
│  ┌───────────────────────┐ │
│  │   ⚙️ Admin/Settings    │ │
│  └───────────────────────┘ │
│                             │
└─────────────────────────────┘

Buttons:
- Large, tap-friendly (min 60px height)
- Icons + text labels
- Disabled if not available in current mode
```

---

### **3. Scan Vehicle Screen**
```
┌─────────────────────────────┐
│  ← Back     Scan Vehicle    │
├─────────────────────────────┤
│                             │
│  ┌─────────────────────┐   │
│  │                     │   │
│  │   [CAMERA VIEW]     │   │
│  │                     │   │
│  │   ┌─────────────┐   │   │
│  │   │ Scan Area   │   │   │
│  │   └─────────────┘   │   │
│  │                     │   │
│  └─────────────────────┘   │
│                             │
│  Detected: KA01AB1234       │
│  ┌──────────┐ ┌──────────┐ │
│  │ Confirm  │ │ Rescan   │ │
│  └──────────┘ └──────────┘ │
│                             │
└─────────────────────────────┘

Behavior:
- Live camera feed with overlay
- OCR runs automatically
- Vibration feedback on detection
- Confirm → Search DB → Navigate
```

---

### **4. Vehicle Details Screen (Record Found)**
```
┌─────────────────────────────┐
│  ← Back    Vehicle Details  │
├─────────────────────────────┤
│                             │
│  🚗 KA01AB1234              │
│  [Owner Badge]              │
│                             │
│  👤 John Doe                │
│  📞 9876543210              │
│  🏢 Apartment A-101         │
│  🚙 Vehicle Type: 4W        │
│                             │
│  📝 Notes:                  │
│  Blue sedan, frequently     │
│  parks in basement          │
│                             │
│  ┌─────────────────────┐   │
│  │   📞 Call Owner     │   │
│  └─────────────────────┘   │
│                             │
│  ┌──────────┐ ┌──────────┐ │
│  │   Edit   │ │  Delete  │ │
│  └──────────┘ └──────────┘ │
│                             │
└─────────────────────────────┘

Conditional:
- If Visitor: Show "Mark Exited" button
- Delete requires confirmation dialog
```

---

### **5. Record Not Found Screen**
```
┌─────────────────────────────┐
│  ← Back     No Record       │
├─────────────────────────────┤
│                             │
│         🚫                  │
│                             │
│   No vehicle record found   │
│   for: KA01AB1234           │
│                             │
│                             │
│  ┌─────────────────────┐   │
│  │ ➕ Add New Vehicle  │   │
│  └─────────────────────┘   │
│                             │
│  ┌─────────────────────┐   │
│  │   Scan Again        │   │
│  └─────────────────────┘   │
│                             │
└─────────────────────────────┘
```

---

### **6. Add/Edit Vehicle Screen**
```
┌─────────────────────────────┐
│  ✕ Cancel   Add Vehicle  ✓  │
├─────────────────────────────┤
│  Vehicle Number*             │
│  ┌─────────────────────────┐│
│  │ KA01AB1234              ││
│  └─────────────────────────┘│
│                             │
│  Owner Name*                │
│  ┌─────────────────────────┐│
│  │ John Doe                ││
│  └─────────────────────────┘│
│                             │
│  Phone Number*              │
│  ┌─────────────────────────┐│
│  │ 9876543210              ││
│  └─────────────────────────┘│
│                             │
│  Apartment Number*          │
│  ┌─────────────────────────┐│
│  │ A-101                   ││
│  └─────────────────────────┘│
│                             │
│  Vehicle Type*              │
│  ( ) 2W    (•) 4W          │
│                             │
│  Category*                  │
│  ( ) Owner  (•) Visitor    │
│                             │
│  Notes (Optional)           │
│  ┌─────────────────────────┐│
│  │                         ││
│  └─────────────────────────┘│
│                             │
│  ┌─────────────────────┐   │
│  │    💾 Save          │   │
│  └─────────────────────┘   │
└─────────────────────────────┘

Validation:
- All * fields required
- Phone: 10 digits
- Vehicle number: alphanumeric
- Save button disabled until valid
```

---

### **7. Vehicle Directory Screen**
```
┌─────────────────────────────┐
│  ← Back    Vehicle Directory│
├─────────────────────────────┤
│  ┌─────────────────────────┐│
│  │ 🔍 Search...            ││
│  └─────────────────────────┘│
│                             │
│  [All] [Owners] [Visitors]  │
│  [All] [2W] [4W]            │
│                             │
│  ┌─────────────────────────┐│
│  │ 🚗 KA01AB1234  [Owner]  ││
│  │ John Doe | A-101        ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ 🏍️ KA02CD5678  [Visitor]││
│  │ Jane Smith | Guest      ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ 🚗 KA03EF9012  [Owner]  ││
│  │ Mike Johnson | B-205    ││
│  └─────────────────────────┘│
│                             │
│  Showing 3 of 247 vehicles  │
└─────────────────────────────┘

Features:
- Real-time search
- Pull-to-refresh
- Tap item → Details screen
- Badge colors: Owner=Blue, Visitor=Orange
```

---

### **8. Visitor List Screen**
```
┌─────────────────────────────┐
│  ← Back     Visitor Mode    │
├─────────────────────────────┤
│  Active Visitors: 5          │
│                             │
│  ┌─────────────────────────┐│
│  │ 🚗 KA02CD5678           ││
│  │ Jane Smith              ││
│  │ Entry: 2:30 PM          ││
│  │ [Mark Exited] [Delete]  ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ 🏍️ KA04GH3456           ││
│  │ Bob Wilson              ││
│  │ Entry: 3:15 PM          ││
│  │ [Mark Exited] [Delete]  ││
│  └─────────────────────────┘│
│                             │
│  ┌─────────────────────┐   │
│  │ ➕ Add New Visitor  │   │
│  └─────────────────────┘   │
└─────────────────────────────┘

Interactions:
- Swipe left on item → Delete
- Mark Exited → Updates VISIT_LOG
- Delete → Confirmation dialog
```

---

### **9. Admin/Settings Screen**
```
┌─────────────────────────────┐
│  ← Back      Settings       │
├─────────────────────────────┤
│  🔒 Admin Mode               │
│  [Enter PIN to access]       │
│                             │
│  ──────────────────────────│
│  📊 DATA MANAGEMENT         │
│                             │
│  ┌─────────────────────────┐│
│  │ 📤 Export All Data      ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ 📤 Export Owners Only   ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ 📤 Export Visitors Only ││
│  └─────────────────────────┘│
│                             │
│  Last Export: 2 hours ago   │
│                             │
│  ──────────────────────────│
│  ⚙️ SETTINGS                 │
│                             │
│  ┌─────────────────────────┐│
│  │ 🔑 Change Admin PIN     ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ 🗑️ Clear All Data       ││
│  └─────────────────────────┘│
│                             │
│  App Version: 1.0.0         │
└─────────────────────────────┘
```

---

## 🔄 Navigation Flow Diagram
```
Splash Screen
     ↓
Home Screen ←─────────────────┐
     ├─→ Scan Vehicle         │
     │       ↓                 │
     │   Camera/OCR           │
     │       ↓                 │
     │   ┌─→ Vehicle Details ─┤
     │   │   (if found)        │
     │   │                     │
     │   └─→ Record Not Found  │
     │           ↓             │
     │       Add Vehicle ──────┤
     │                         │
     ├─→ Search Vehicles       │
     │       ↓                 │
     │   Vehicle Directory     │
     │       ↓                 │
     │   Vehicle Details ──────┤
     │                         │
     ├─→ Visitor Mode          │
     │       ↓                 │
     │   Visitor List          │
     │       ↓                 │
     │   Vehicle Details ──────┤
     │                         │
     └─→ Admin/Settings ───────┘
```

---

## 🎨 Design Guidelines

### **Color Palette**
```
Primary:    #2196F3 (Blue)
Secondary:  #4CAF50 (Green)
Accent:     #FF9800 (Orange - for Visitors)
Background: #FFFFFF (White)
Surface:    #F5F5F5 (Light Gray)
Text:       #212121 (Dark Gray)
Error:      #F44336 (Red)
```

### **Typography**
```
Headings:   Roboto Bold, 24px
Subheadings: Roboto Medium, 18px
Body:       Roboto Regular, 16px
Caption:    Roboto Regular, 14px
```

### **Icons**
- Use Material Design Icons
- Minimum touch target: 48x48 dp
- Clear, recognizable, consistent style

### **Spacing**
```
Padding (screen):  16dp
Card margins:      12dp
Button padding:    16dp vertical, 32dp horizontal
Icon spacing:      8dp from text
```

---

## ⚡ Performance Requirements

| Metric | Target | Critical |
|--------|--------|----------|
| App Launch Time | < 2s | < 3s |
| OCR Recognition | < 3s | < 5s |
| Database Query | < 500ms | < 1s |
| List Rendering (1000 items) | < 2s | < 3s |
| CSV Export (1000 records) | < 3s | < 5s |
| Screen Transitions | < 300ms | < 500ms |
| Memory Usage | < 150MB | < 200MB |

---

## 🔒 Security & Privacy

### **Data Security**
- All data stored locally in encrypted SQLite database
- Admin PIN hashed using bcrypt or similar
- No data transmitted over network
- No external API calls
- No analytics tracking

### **Permissions Required**
```
- Camera (REQUIRED): For vehicle scanning
- Storage (REQUIRED): For CSV/Excel exports
- Phone (OPTIONAL): For call owner feature
```

### **Data Backup**
- Users responsible for exporting data regularly
- No automatic cloud backup
- CSV export serves as backup mechanism
- Recommend weekly exports to community admin

---

## 🧪 Testing Requirements

### **Unit Tests**
- [ ] Database CRUD operations
- [ ] OCR text extraction logic
- [ ] Search and filter algorithms
- [ ] CSV generation
- [ ] Validation functions

### **Integration Tests**
- [ ] Camera → OCR → Database flow
- [ ] Add vehicle → Save → Retrieve flow
- [ ] Export → File creation → Share flow

### **Manual Testing Checklist**
- [ ] Test on various Android devices (min API 24)
- [ ] Test OCR with different plate styles
- [ ] Test with 0, 100, 1000, 5000 records
- [ ] Test all mode permissions
- [ ] Test offline functionality (airplane mode)
- [ ] Test file export and sharing
- [ ] Test edge cases (special characters, long text)

---

## 📦 Development Phases

### **Phase 1: MVP Core (2-3 weeks)**
**Goal:** Basic offline app with scanning and storage

**Deliverables:**
- [ ] Project setup (React Native + TypeScript)
- [ ] SQLite database implementation
- [ ] Basic navigation structure
- [ ] Splash + Home screen
- [ ] Camera integration
- [ ] OCR text recognition
- [ ] Add/View vehicle screens
- [ ] Basic vehicle directory

**Augment AI Prompts for Phase 1:**
```
1. "Create a React Native TypeScript project structure for ParkConnect+ with SQLite database setup"
2. "Implement camera screen with react-native-vision-camera and ML Kit text recognition"
3. "Create SQLite schema for VEHICLES table with CRUD operations"
4. "Build vehicle directory screen with search functionality"
```

---

### **Phase 2: Visitor Management (1-2 weeks)**
**Goal:** Add visitor tracking and management

**Deliverables:**
- [ ] Visitor category implementation
- [ ] Visitor list screen
- [ ] VISIT_LOG table implementation
- [ ] Mark entry/exit functionality
- [ ] Delete visitor feature

**Augment AI Prompts for Phase 2:**
```
1. "Implement visitor management screen with entry/exit tracking"
2. "Create swipe-to-delete functionality for visitor list"
3. "Add VISIT_LOG table with entry/exit timestamps"
```

---

### **Phase 3: Advanced Features (1-2 weeks)**
**Goal:** Export, modes, polish

**Deliverables:**
- [ ] CSV/Excel export functionality
- [ ] Share functionality
- [ ] Mode switching (Resident/Security/Admin)
- [ ] Admin PIN protection
- [ ] Settings screen
- [ ] Call owner integration

**Augment AI Prompts for Phase 3:**
```
1. "Implement CSV export with react-native-fs and sharing functionality"
2. "Create admin mode with PIN protection using AsyncStorage"
3. "Add phone call integration using Linking API"
```

---

### **Phase 4: Polish & Testing (1 week)**
**Goal:** UI polish, bug fixes, testing

**Deliverables:**
- [ ] UI/UX refinements
- [ ] Error handling
- [ ] Loading states
- [ ] Empty states
- [ ] Comprehensive testing
- [ ] Performance optimization

**Augment AI Prompts for Phase 4:**
```
1. "Add loading states and error handling for all async operations"
2. "Implement empty states for all list screens"
3. "Optimize SQLite queries for large datasets"
```

---

## 📝 Augment Code AI Development Tips

### **Effective Prompting Strategies**

1. **Feature Implementation:**
```
"In ParkConnect+ React Native app, implement [feature] that:
- Uses TypeScript
- Follows React Navigation patterns
- Integrates with SQLite database
- Handles errors gracefully
- Includes loading states"
```

2. **Component Creation:**
```
"Create a [ComponentName] component for ParkConnect+ that:
- Uses React Native Paper styling
- Accepts props: [list props]
- Handles [specific interactions]
- Is fully typed with TypeScript"
```

3. **Database Operations:**
```
"Implement SQLite CRUD operations for [table] with:
- Type-safe queries
- Error handling
- Transaction support
- Proper indexing"
```

4. **Debugging:**
```
"Debug this [issue] in ParkConnect+. The problem is [description].
Current code: [paste code]
Expected behavior: [describe]"

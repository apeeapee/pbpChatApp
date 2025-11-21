<div align="center">

# 💬 ChatApp Simple

### ✨ Modern Real-time Chat Application ✨

<img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white" />
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
<img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" />
<img src="https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" />

**A beautiful, modern, and interactive chat application built with Expo & Firebase** 🚀

[Features](#-features) • [Screenshots](#-screenshots) • [Installation](#-installation) • [Usage](#-usage) • [Tech Stack](#-tech-stack)

---

</div>

## ✨ Features

🎨 **Beautiful UI/UX**
- Stunning gradient backgrounds
- Smooth animations & transitions
- Modern glassmorphism effects
- Responsive design

💬 **Real-time Chat**
- Instant message delivery
- Live message updates
- User avatars with gradients
- Message bubbles with shadows

🔐 **Secure & Fast**
- Firebase Firestore integration
- Real-time synchronization
- End-to-end data protection
- Lightning-fast performance

📱 **Cross-Platform**
- Works on iOS
- Works on Android
- Consistent experience across devices

## 📸 Screenshots

<div align="center">

### Login Screen
*Beautiful gradient welcome screen with smooth animations*

### Chat Room
*Modern chat interface with real-time messaging*

</div>

## 🚀 Installation

### Prerequisites

Make sure you have the following installed:
- Node.js (v14 or higher)
- npm or yarn
- Expo CLI
- Expo Go app (for mobile testing)

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/ChatAppSimple.git
   cd ChatAppSimple
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**
   
   Create a `firebase.ts` file in the root directory:
   ```typescript
   import { initializeApp } from "firebase/app";
   import { getFirestore } from "firebase/firestore";

   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_AUTH_DOMAIN",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_STORAGE_BUCKET",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID"
   };

   const app = initializeApp(firebaseConfig);
   export const db = getFirestore(app);
   ```

4. **Start the development server**
   ```bash
   npx expo start
   ```

5. **Run on your device**
   - Scan the QR code with Expo Go (Android)
   - Scan the QR code with Camera app (iOS)

## 🎯 Usage

1. **Open the app** on your device
2. **Enter your name** on the welcome screen
3. **Start chatting** with others in real-time!
4. **Enjoy** the beautiful animations and smooth experience 🎉

## 🛠️ Tech Stack

| Technology | Description |
|------------|-------------|
| **Expo** | Framework for building native apps |
| **React Native** | Cross-platform mobile development |
| **TypeScript** | Type-safe JavaScript |
| **Firebase Firestore** | Real-time database |
| **Expo Linear Gradient** | Beautiful gradient effects |
| **Expo Router** | File-based routing |
| **Ionicons** | Modern icon library |

## 📁 Project Structure

```
ChatAppSimple/
├── app/
│   ├── index.tsx          # Login screen
│   ├── chat.tsx           # Chat screen
│   └── _layout.tsx        # Root layout
├── firebase.ts            # Firebase configuration
├── package.json
└── README.md
```

## 🎨 Color Palette

```css
Primary Gradient: #667eea → #764ba2 → #f093fb
Background: #f8f9fa
Message Bubble (Mine): #667eea
Message Bubble (Others): #ffffff
Text Primary: #333333
Text Secondary: #666666
```

## 🚧 Roadmap

- [ ] Add user authentication
- [ ] Image sharing
- [ ] Voice messages
- [ ] Group chats
- [ ] Message reactions
- [ ] Dark mode
- [ ] Push notifications
- [ ] Read receipts

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

**Your Name**

- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourprofile)

## 🙏 Acknowledgments

- Thanks to Expo team for the amazing framework
- Firebase for the real-time database
- All contributors who helped improve this project

---

<div align="center">

### ⭐ Star this repo if you like it! ⭐

Made with ❤️ by [Your Name]

</div>

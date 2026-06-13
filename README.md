# 🎵 Tomodachi Rhythm

Tomodachi Rhythm is a responsive, high-fidelity, Nintendo DS-style retro music player application built using **React**, **Vite**, and **Tailwind CSS**. It simulates a vintage Tomodachi Life DS console experience, featuring hardware-accelerated animations, multiple custom playlists, client-side database storage, and customizable themes!

---

## ✨ Features

- **🎮 Dual-Screen Console UI**: High-fidelity virtual Nintendo DS layout featuring tactile action buttons (X, Y, A, B), D-pad controls, power LED indicators, and physical-style volume sliders.
- **🎧 Persistent Audio Controls**: Bottom touch-screen features a persistent player bar containing play/pause, next/previous tracks, volume settings, and song progression sliders that remain accessible across all menu tabs.
- **📂 Multiple Playlist Folders**: Create, name, and delete 10+ custom playlists. Switches between playlists instantly and remembers your selections.
- **💾 Browser-Local Database**: Uses **IndexedDB** to store audio file binary blobs and **LocalStorage** to persist user accounts and active sessions. No server database is required—everything remains private on your device!
- **🦊 Interactive Host Characters**: Cycles between 4 hosts (Mii, Tomodachi Girl, Animal Crossing Villager, Rover Cat) with dynamic speech bubble comments and interactive tickle/tap facial reactions.
- **🎨 Cozy Themes & Skins**: Change skins instantly using console buttons (X, Y, A, B) or the touch menu. Includes Dreamy Pink, Neon Ocean, Sunbeam Gold, and Mystic Lavender themes.
- **⚡ Hardware-Accelerated Performance**: Built with a direct HTML5 `<canvas>` visualizer and direct DOM element updates to run smoothly without React rendering bottlenecks.

---

## 🚀 Local Installation

1. **Clone the Repository**:
   ```bash
   git clone <your-repository-url>
   cd tomodachi-rhythm-react
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173/`.

4. **Compile production build**:
   ```bash
   npm run build
   ```

---

## ⚡ Deployment on Vercel

Since this application is serverless and runs entirely client-side inside the visitor's browser sandbox, it is incredibly easy and free to host on **Vercel**:

1. **Push your code to GitHub** (see GitHub Preparation steps below).
2. **Import to Vercel**:
   - Go to [Vercel](https://vercel.com/) and sign in.
   - Click **Add New** -> **Project**.
   - Import your GitHub repository.
3. **Configure Settings**:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**. Your Tomodachi Rhythm player will be live in seconds!

---

## 🛠️ GitHub Preparation

Run these terminal commands to initialize git and stage your codebase:

```bash
# Initialize local repository
git init

# Stage all files
git add .

# Create the initial commit
git commit -m "Initial commit: Tomodachi Rhythm DS Music Player"
```

Once you create a new repository on [GitHub](https://github.com/), run the following commands to push your project:

```bash
# Add the remote repository URL
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git

# Set default branch to main
git branch -M main

# Push code to GitHub
git push -u origin main
```

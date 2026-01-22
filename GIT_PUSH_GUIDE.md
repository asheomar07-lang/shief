# 🚀 How to Push to GitHub

Since Git is not installed on this system, here are your options:

## Option 1: Install Git and Push (Recommended)

### Step 1: Install Git
1. Download Git from: https://git-scm.com/download/win
2. Run the installer (use default settings)
3. Restart your terminal/PowerShell

### Step 2: Configure Git (First Time Only)
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Step 3: Push to GitHub
```bash
cd C:\Users\Admin\.gemini\antigravity\scratch\sheriff-of-nottingham

# Initialize repository
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Sheriff of Nottingham multiplayer game"

# Add remote
git remote add origin https://github.com/asheomar07-lang/shief.git

# Push to GitHub
git branch -M main
git push -u origin main
```

If the repository already has content, use:
```bash
git push -f origin main  # Force push (overwrites existing content)
```

---

## Option 2: GitHub Desktop (Easiest)

1. Download GitHub Desktop: https://desktop.github.com/
2. Install and sign in to GitHub
3. Click "Add" → "Add Existing Repository"
4. Browse to: `C:\Users\Admin\.gemini\antigravity\scratch\sheriff-of-nottingham`
5. Click "Publish repository"
6. Choose repository name: `shief`
7. Click "Publish"

---

## Option 3: Upload via GitHub Web Interface

1. Go to: https://github.com/asheomar07-lang/shief
2. Click "Add file" → "Upload files"
3. Drag and drop all files from `sheriff-of-nottingham` folder
4. Add commit message: "Initial commit: Sheriff of Nottingham game"
5. Click "Commit changes"

**Note**: This method doesn't preserve git history but works without installing anything.

---

## Option 4: Use VS Code (If Installed)

1. Open VS Code
2. Open folder: `C:\Users\Admin\.gemini\antigravity\scratch\sheriff-of-nottingham`
3. Click Source Control icon (left sidebar)
4. Click "Initialize Repository"
5. Stage all changes (+ icon)
6. Enter commit message
7. Click "Publish to GitHub"
8. Select repository: `asheomar07-lang/shief`

---

## Files Ready to Push

All files are ready in:
```
C:\Users\Admin\.gemini\antigravity\scratch\sheriff-of-nottingham\
```

### What's Included:
- ✅ Complete React application
- ✅ Supabase database schema
- ✅ All documentation (README, SETUP, etc.)
- ✅ .gitignore file
- ✅ package.json
- ✅ All source code

---

## After Pushing

Once pushed, your repository will be live at:
**https://github.com/asheomar07-lang/shief**

### Enable GitHub Pages (Optional)
1. Go to repository Settings
2. Click "Pages" in left sidebar
3. Source: Deploy from branch → `main`
4. Folder: `/ (root)`
5. Click "Save"

Your game will be live at:
**https://asheomar07-lang.github.io/shief**

**Note**: You'll still need to configure Supabase credentials in `src/lib/supabase.js`

---

## Troubleshooting

### "Repository not found"
- Make sure the repository exists at https://github.com/asheomar07-lang/shief
- Check you're logged in to the correct GitHub account

### "Permission denied"
- Use HTTPS URL: `https://github.com/asheomar07-lang/shief.git`
- Or set up SSH keys: https://docs.github.com/en/authentication

### "Updates were rejected"
- The remote has content you don't have locally
- Use `git pull origin main --rebase` then `git push`
- Or force push: `git push -f origin main` (overwrites remote)

---

## Quick Command Reference

```bash
# Check git status
git status

# See what's changed
git diff

# View commit history
git log --oneline

# Create new branch
git checkout -b feature-name

# Push new branch
git push -u origin feature-name
```

---

**Choose the option that works best for you!** Option 1 (Install Git) is recommended for ongoing development.

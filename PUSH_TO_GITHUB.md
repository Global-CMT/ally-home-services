# Push this repo to GitHub

## 1. Create the repo on GitHub

- If a browser didn’t open, go to: **https://github.com/new**
- **Repository name:** e.g. `Ally_Prompt` or `ally-home-services`
- Leave **Public** selected (or choose Private)
- Do **not** check “Add a README” (you already have one)
- Click **Create repository**

## 2. Add remote and push (in your project folder)

Replace `YOUR_USERNAME` and `YOUR_REPO` with your GitHub username and repo name:

```powershell
cd "c:\Users\rohan\OneDrive\Desktop\Ally_Prompt"

# Add GitHub as remote (use the URL GitHub shows after creating the repo)
& "C:\Program Files\Git\bin\git.exe" remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# Push (first time)
& "C:\Program Files\Git\bin\git.exe" push -u origin master
```

If your default branch is `main` on GitHub, use:

```powershell
& "C:\Program Files\Git\bin\git.exe" branch -M main
& "C:\Program Files\Git\bin\git.exe" push -u origin main
```

## 3. Set your Git identity (recommended)

So your future commits show your name and email:

```powershell
& "C:\Program Files\Git\bin\git.exe" config --global user.name "Your Name"
& "C:\Program Files\Git\bin\git.exe" config --global user.email "your@email.com"
```

Then fix the initial commit author (optional):

```powershell
cd "c:\Users\rohan\OneDrive\Desktop\Ally_Prompt"
& "C:\Program Files\Git\bin\git.exe" commit --amend --reset-author --no-edit
& "C:\Program Files\Git\bin\git.exe" push -u origin main --force
```

## If Git isn’t in your PATH

Use the full path as above, or **restart Cursor/terminal** so the Git install is picked up; then you can use `git` instead of `& "C:\Program Files\Git\bin\git.exe"`.

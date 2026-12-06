git
# Collaborator Guide

Follow these steps to add and submit code to this repository.

## 1. Get access

Ask the repository owner to invite your GitHub account as a collaborator. Accept the invitation before pushing changes.

## 2. Clone the repository

Install Git, then run:

```bash
git clone https://github.com/krishna7805/vaishnaviwedsakshay.git
cd vaishnaviwedsakshay
```

## 3. Create a branch

Start from the latest `main` branch (if the repository uses a different default branch, substitute its name):

```bash
git checkout main
git pull origin main
git checkout -b feature/describe-your-change
```

Use a descriptive branch name, such as `feature/update-homepage` or `fix/mobile-layout`.

## 4. Make and check your changes

Open the project in your preferred editor and make the required code changes. Follow the existing project structure and style. Run the project's available checks or tests before submitting. If you are unsure which commands to use, check the project files or ask the repository owner.

## 5. Commit your changes

Review what changed, then commit it with a clear message:

```bash
git status
git diff
git add <files-you-changed>
git commit -m "Describe your change"
```

## 6. Push your branch

```bash
git push -u origin feature/describe-your-change
```

## 7. Open a pull request

On GitHub, open the repository and select **Compare & pull request** for your branch. Explain what you changed, mention any checks you ran, and submit the pull request for review. Address review feedback by committing and pushing additional changes to the same branch.

Do not commit directly to `main` unless the repository owner explicitly asks you to.

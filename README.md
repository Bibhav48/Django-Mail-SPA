# Single-Page Mail Client (SPA)

A functional, single-page Mail application where users can send, receive, archive, and reply to emails, built using Django (Backend) and Vanilla JavaScript (Frontend).

## 🚀 Features
- **Send Emails:** Submit the composition form via an API route which updates the backend database.
- **Mailbox Views:** Dynamically render the user's Inbox, Sent, and Archive views using JavaScript without fully reloading the page.
- **Read Emails:** Fetch a specific email from the API and mark it as 'read' so its background color changes in the mailbox view.
- **Archive/Unarchive:** Move emails between the main Inbox and the Archive folder dynamically.
- **Reply:** Clicking reply populates the composition form with the original sender, subject (prefixed with `Re:` if not present), and body text to continue the thread.

## 🛠 Tech Stack
- **Frontend:** HTML, CSS, JavaScript (Fetch API for dynamic rendering)
- **Backend:** Python, Django framework
- **Database:** SQLite3

## ⚙️ How to Run
1. Ensure Python is installed.
2. Install requirements using `pip install -r requirements.txt`.
3. Run migrations with `python manage.py makemigrations mail` and `python manage.py migrate`.
4. Create a superuser or standard user if needed.
5. Launch the server using `python manage.py runserver` and navigate to `http://127.0.0.1:8000/`.

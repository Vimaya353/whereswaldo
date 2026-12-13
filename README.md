# Where's Waldo? (Photo Tagging Game)

A photo tagging game where you search a crowded beach photo for three hidden targets. Click the photo, pick who you think you found, and the server tells you if you're right.

## Live Demo

Available at: https://whereswaldo-0dmv.onrender.com

The free hosting plan puts the app to sleep when nobody visits, so the first load can take 30 to 60 seconds.

## How to Play

1. Look at the names at the top of the page.
2. Click on the photo where you think one of them is hiding.
3. Choose the name from the menu that appears.
4. A green circle appears if you're right. Find all three to finish.
5. Enter your name to join the high scores.

## Features

- Targeting box and dropdown menu on click
- Positions stored as percentages, so it works on any screen size
- Answers checked on the server, so they can't be found in the browser
- Server-side timer, so scores can't be faked
- Anonymous players tracked with a random game ID
- Top 10 high scores table

## Built With

- Node.js and Express
- Prisma and PostgreSQL
- HTML, CSS and JavaScript

## Run It Locally

1. Clone the repo and install packages:

       git clone https://github.com/Vimaya353/whereswaldo
       cd whereswaldo
       npm install

2. Create a `.env` file with your PostgreSQL connection string:

       DATABASE_URL="your-database-url-here"

3. Set up the database and add the characters:

       npx prisma db push
       npm run seed

4. Start the app and open http://localhost:3000:

       npm run dev

## Author

Your Name
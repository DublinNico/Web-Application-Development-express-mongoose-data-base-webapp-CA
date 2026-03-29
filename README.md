# Nicoletti Tony Web App CA

This is a Node.js/Express web application for the Web Application Development module at National College Ireland.

## Features
- MongoDB Atlas integration using Mongoose
- File uploads with Multer
- EJS templating
- Data visualization
- Custom CSS styling

## Setup
1. Clone the repository
2. Run `npm install` to install dependencies
3. Create a `.env` file with your MongoDB password:
   ```
   MONGODB_PASSWORD=your_actual_password_here
   ```
4. Start the app:
   ```
   node app.js
   ```
5. Visit [http://localhost:3000](http://localhost:3000)

## Folder Structure
- `app.js` - Main application file
- `models/` - Mongoose schemas
- `public/` - Static files (CSS, images, uploads)
- `views/` - EJS templates
- `Datasets/` - CSV data files

## Author
Tony Nicoletti

---
*For coursework use only.*

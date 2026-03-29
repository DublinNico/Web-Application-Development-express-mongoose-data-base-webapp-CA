// Technology: Node.js - Runtime Environment
require('dotenv').config();
const express = require("express");
// Technology: Express.js - Web Framework
const app = express();
// Technology: Mongoose - MongoDB Object Data Modeling (ODM)
const mongoose = require("mongoose");
// Technology: Multer - File Upload Middleware
const multer = require('multer');
// Technology: Node.js Path Module - File Path Utilities
const path = require('path');


/// ENTRY
// Technology: Mongoose - Database Model for Blog Entries
const Entry = require("./models/entries");

/// IMAGE UPLOAD
/// set storage
const storage = multer.diskStorage({
    destination: './public/uploads',
    filename: function( request, file, cb){
        cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
    }
});

/// INIT UPLOAD
const upload = multer({
    storage: storage,
    limits:{ fileSize: 1000000},
    fileFilter: function(req, file, cb){
        checkFileType(file, cb);
    }
}).single('dog_image');

/// @ reference: Image Uploading With Multer - https://www.youtube.com/watch?v=9Qzmri1WaaE
/// CHECH FILE TYPE
// Technology: Regular Expressions (RegExp) - Pattern Matching for File Validation
function checkFileType(file, cb){
    // Alloed extensions
    const filetypes = /jpeg|jpg|png|gif/;
    // Check extension
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    // Check mime
    const mimetype = filetypes.test(file.mimetype);

    if(mimetype && extname) {
        return cb(null, true);
    }   else {
            cb('Error: Images Only!');
        }
    }


app.use(express.static(path.join(__dirname, "public")));

app.post("/", upload, (request, response) => {
    // Technology: Express.js Middleware - Multer File Upload Handler
    // Technology: Mongoose - Create and Save Document
    try {
        const entry = new Entry({
            title: request.body.title,
            shortDesc: request.body.shortDesc,
            body: request.body.body,
            image: request.file ? request.file.filename : null
            
        }); 
        entry.save()
            .then((result) => { response.redirect("/") })
            .catch((error) => {
                console.error(error);
                response.status(500).send ("Error creating entry");
            
        });
    } catch (err) {
        console.error(err);
        response.status(500).send("Error creatig entry");
    }
    
});

///  DOG API
// Technology: Fetch API - External API Integration (Dog CEO API)
app.get("/dog-api", (request, response) => {
    response.render("dog-api", { title: "Dog API" });
});

/// CHART
// Technology: Chart.js - Data Visualization Library
app.get("/chart", (request, response) => {
    response.render("chart", { title: "chart" });
});


/// ATLAS MONGODB
// Technology: MongoDB Atlas - Cloud Database Service
// Technology: Mongoose Connection - ODM Connection Management
const dbPassword = process.env.MONGODB_PASSWORD;
const dbURI = `mongodb+srv://tonynico90_db_user:${dbPassword}@cluster0.j9raneg.mongodb.net/?appName=Cluster0`;
/// CONNECT TO DB WITH MONGOOSE
mongoose.connect(dbURI)
.then((result) => app.listen(3000))
.catch((error) => console.log(error));

/// EJS VIEW ENGINE TO BE USED
app.set("view engine", "ejs");

/// PUBLIC FOLDER - ALLOWS CSS TO DISPLAY etc.
app.use(express.static("public"));

/// IMAGE UPLOAD
app.post('/upload', (req, res) => {
    upload(req, res, (err) => {
        if (err) {
            return res.json({
                success: false,
                msg: err
            });
        }
        if (req.file == undefined) {
            return res.json({
                success: false,
                msg: 'Error: No file Selected'
            });
        }
        res.json({
            success: true,
            msg: "File Uploaded!",
            file: `uploads/${req.file.filename}`
        });
    });
});

/// FORMATTED FOR APP.JS, NEW ROUTE
app.use(express.urlencoded({ extended: true}));
app.use(express.json());



/// INDEX
app.get("/", (request, response) => {

Entry.find().sort({ createdAt: -1})
    .then((result) => response.render("index", { title: "Home", entries: result}))
    .catch((error) => console.log(error));
});


/// CREATE Entry
app.get("/create", (request, response) => {
    response.render("create", { title: "Create Entry"});
});



/// ABOUT 
app.get("/about", (request, response) => {
    response.render("about", {title: "About"});
});



/// DELETE ENTRY
// Express.js DELETE Route Handler
// Mongoose findByIdAndDelete() - Database Delete Operation
app.delete("/:id", (request, response) => {
    const id = request.params.id;
    console.log("DELETE request received for ID:", id);
    Entry.findByIdAndDelete(id)
        .then((result) => { 
            console.log("Entry deleted:", result);
            response.json({ redirect: "/"}) 
        })
        .catch((error) => {
            console.log("Delete error:", error);
            response.status(500).json({ redirect: "/" });
        });
});

/// DISPLAY SINGLE ENTRY
// Express.js GET Route Handler with URL Parameters
// Mongoose findById() - Database Query by ID
app.get("/:id", (request, response) => {
    const id = request.params.id;
    
    /// SKIP FAVICON

    if (id === 'favicon.ico' || id.length !== 24) {
        response.status(404).render("404", { title: "404 - Page Not Found" } );
        return;
    }
    
    Entry.findById(id)
        .then(result => {
            if (result) {
                response.render("entry", { entry: result, title: "Single entry details"})
            } else {
                response.status(404).render("404", { title: "404 - Page Not Found" });
            }
        })
        .catch((error) => {
            console.log("Error fetching entry:", error);
            response.status(404).render("404", { title: "404 - Page Not Found" });
        });
});

/// UPDATING ENTRY
// Express.js POST Route Handler - Update via Form Submission
// Mongoose findByIdAndUpdate() - Database Update Operation
app.post("/:id", (request, response) => {
    const id = request.params.id;
    
    const newEntryData = { 
        title: request.body.title, 
        shortDesc: request.body.shortDesc, 
        body: request.body.body 
    };
    
    // Add image to update if provided
    if (request.body.image) {
        newEntryData.image = request.body.image;
    }

    Entry.findByIdAndUpdate(id, newEntryData, { new: true })
        .then((result) => {
            if (result) {
                response.render("entry", { entry: result, title: "Single entry details"})
            } else {
                console.log("Entry not found");
                response.status(404).render("404", { title: "404 - Page Not Found" });
            }
        })
        .catch((error) => {
            console.log("Update error:", error);
            response.status(500).render("404", { title: "404 - Page Not Found" });
        });
});


/// 404 ERROR
app.use((request, response) => {
    response.status(404).render("404", { title: "404 - Page Not Found" });
});




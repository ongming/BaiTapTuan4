require('dotenv').config();

const express = require('express');
const { configViewEngine } = require('./config/viewEngine');
const apiRoutes = require('./routes/api');
const { connection } = require('./config/database');
const { getHomepage } = require('./controllers/homeController');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 8888;

// Config cors
app.use(cors());

// Config req.body cho json
app.use(express.json());

// For form data
app.use(express.urlencoded({ extended: true }));

// Config template engine
configViewEngine(app);

// Config route cho view ejs
const webAPI = express.Router();
webAPI.get("/", getHomepage);
app.use('/', webAPI);

// Khai báo route cho API
app.use('/v1/api/', apiRoutes);

(async () => {
    try {
        // Kết nối database
        await connection();
        
        // Lắng nghe port
        app.listen(port, () => {
            console.log(`Backend Nodejs App listening on port ${port}`)
        })
    } catch (error) {
        console.log(">>> Error connect to DB: ", error)
    }
})()
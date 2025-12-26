const express = require('express');
const cp = require('cookie-parser');
const jwt = require("jsonwebtoken");
const app = express();

const jwtKey = 'ijt[0gjiopgwpojigr0iwr';

app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.use(cp());

app.use((req, res, next) => {
    const userCookie = req.cookies.user;
    if (userCookie) {
        jwt.verify(userCookie, jwtKey, (err, decoded) => {
            if (!err) {
                req.user = {
                    username: decoded.username,
                }
            }
            next();
        });
    } else {
        next();
    }
});

function auth(req, res, next) {
    if (req.user) {
        next();
    } else {
        res.redirect('/login');
    }
}

app.get('/', auth, function(req, res) {
    res.render('main', {user: req.user.username});
})


app.get('/login', function(req, res) {
    res.render('login');
})    

app.post('/login', function(req, res) {
    if (req.body.username && req.body.password == '123') {
        const user = {
            username: req.body.username
        }

        const cookie = jwt.sign(user, jwtKey);

        res.cookie("user", cookie);
        return res.redirect('/');
    }
    res.redirect('/login');
})



app.listen(3000, () => {
    console.log("server started");
})
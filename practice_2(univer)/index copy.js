const express = require('express');
const fs = require("fs");
const app = express();

app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: true }));

app.get('/', function (req, res) {
    const date = new Date();
    const x = [1, 2, 3, "sdfsdf", 123];
    
    const data = {
        date,
        hello: 'Hello World!!!',
        xxx: x
    };
 
    res.render('index', data);
});

app.post('/action', function (req, res) {
    const a = +req.body.a;
    const b = +req.body.b;
    const result = a + b;

    res.render('res', {
        a, b, result
    });
})

app.listen(3000)
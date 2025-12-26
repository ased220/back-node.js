const express = require('express');
const fs = require("fs");
const app = express();

const todoFile = './todo.json';

app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: true }));

app.get('/', function (req, res) {
    fs.readFile(todoFile, function (err, data) {
        const todos = JSON.parse(data);

        res.render('index', {
            todos
        });
    });
});

app.post('/add', function (req, res) {
    const name = req.body.name;

    if (name) {
        fs.readFile(todoFile, function (err, data) {
            const todos = JSON.parse(data);
            todos.push({
                name, done: false
            })
            
            fs.writeFile(todoFile, JSON.stringify(todos), function (err) {
                res.redirect('/');
            });
        });
    } else {
        res.redirect("/");
    }

});


app.post('/update', function (req, res) {
    console.log(req.body);

    fs.readFile(todoFile, function (err, data) {
        const todos = JSON.parse(data);
        
        todos.forEach(element => {
            element.done = false;
        });

        for(let checkName in req.body) {
            const index = parseInt(checkName.replace('item',''), 10);

            todos[index].done = true;
        }

        fs.writeFile(todoFile, JSON.stringify(todos), function (err) {
            res.redirect('/');
        });
    });
});

app.listen(3000)
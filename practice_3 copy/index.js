const express = require('express');
const fs = require('fs')
const app = express();
const cp = require('cookie-parser');
const jwt = require('jsonwebtoken');



app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true}));
app.use(cp())


const recordsFile = './records.json';
const jwtKey = 'sgdtkjnonwjqerpk oqwceop[ekqrwkl';
let errorMessage = '';


app.use((req, res, next) => {
    const userCookie = req.cookies.user;
    if (userCookie){
        jwt.verify(userCookie, jwtKey, (err, decoded) => {
            if(err){
                console.log();
            }else {
                req.user = {
                    username: decoded.username
                }
            }
            next();
        });
        return ;
    }
    next();
});

function auth(req, res, next) {
    if (req.user) {
        return next();
    }
    res.redirect('/login');
} 

app.get('/',auth, function (req, res){
    fs.readFile(recordsFile, (err, data) => {
        const records = JSON.parse(data);
        
        res.render('index', {
            records, errorMessage,
        });
    })
})

app.get('/check', function (req, res){
    fs.readFile(recordsFile, (err, data) => {
        const records = JSON.parse(data);
        
        const sortedEvents = sortEventsByDateTime(records);

        res.render('filter', {
            records,
        });
    })
})

app.post('/update',(req,res)=> {
    const [name, date, time] = [req.body.name, req.body.date, req.body.time];
    
    if (req.body.add === 'Add'){
        
        if (name && date && time){
            fs.readFile(recordsFile, (err, data)=>{
                if (err) {
                    console.error('Ошибка при чтении файла:', err);
                    return res.redirect('/');
                }
                const records = JSON.parse(data);
                if (currentDateAndTime(req.body)){
                    const isValid = canAddEvent(req.body, records)
                    if (isValid){
                        records.push({
                            name, date, time 
                        })
                        fs.writeFile(recordsFile,JSON.stringify(records),function (err){
                            
                            errorMessage = 'Вы успешно записаны'
                            res.redirect('/');
                        });
                    }else {
                        errorMessage = 'Время занято. Время события должно отличаться минимум на 60 минут от других';
                        res.redirect("/");
                    }
                }else{
                    errorMessage = 'Вы успешно записаны'
                    res.redirect("/");
                }
            });
        } else{
            errorMessage = 'Пожалуйста, заполните все поля.';
            res.redirect("/");
        }

    }else{
        fs.readFile(recordsFile, (err, data) => {
            if (err) {
                console.error('Ошибка при чтении файла:', err);
                return res.redirect('/');
            }

            let records = JSON.parse(data);
            records = records.filter(record => {
                return (
                    record.name !== name,
                    record.date !== date,
                    record.time !== time
                ) 
            });
            
            fs.writeFile(recordsFile,JSON.stringify(records),function (err){
                            
                errorMessage = 'Вы успешно удалили запись'
                res.redirect('/');
            });
        });
    }})
    
    function sortEventsByDateTime(events) {
        const currentDateTime = new Date();
        
        return events.sort((a, b) => {
            const eventDateTimeA = new Date(`${a.date}T${a.time}`);
            const eventDateTimeB = new Date(`${b.date}T${b.time}`);
            
            return eventDateTimeA - eventDateTimeB; 
        }).filter(event => new Date(`${event.date}T${event.time}`) >= currentDateTime); 
    }
    function currentDateAndTime(newEvent) {
        const [year, month, day] = newEvent.date.split('-').map(Number);
        const [hours, minutes] = newEvent.time.split(':').map(Number);
        const eventDateTime = new Date(year, month - 1, day, hours, minutes); 
        const currentDateTime = new Date();
        if (eventDateTime < currentDateTime) {
            return(false)
        } else {
            return(true)
        }
    }
    
    function DateToYMD(date) {
        const [year, month, day] = date.split('-').map(Number);
        return {year, month, day};
    }
    

function canAddEvent(newEvent, existingEvents) {
    for (const event of existingEvents) {
        if (isDateValid(newEvent, event)){
            if (!isTimeDifferenceValid(newEvent, event)) {
                return false; 
            }
        }
    }
    return true; 
}

function isDateValid(event1, event2) {
    const date1 = DateToYMD(event1.date);
    const date2 = DateToYMD(event2.date);
    if (date1.year == date2.year && date1.month == date2.month && date1.day == date2.day){
        return true;
    }else{ 
        false
    }
}

function timeToMinutes(time) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}

function isTimeDifferenceValid(event1, event2) {
    const time1 = timeToMinutes(event1.time);
    const time2 = timeToMinutes(event2.time);
    return time1 !== time2 && Math.abs(time1 - time2) >= 60;
}

app.listen(3001);


// [{ "name": "Bob", "date": "2025-03-20", "time": "05:00" },
//     { "name": "Maga", "date": "2025-03-22", "time": "06:29" },
//     { "name": "Maga", "date": "2025-03-28", "time": "01:50" }]
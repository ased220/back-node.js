const express = require('express');

const app = express();
const cp = require('cookie-parser');
const jwt = require('jsonwebtoken');
const { Sequelize, DataTypes } = require('sequelize');


app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true}));
app.use(cp());


const sequelize = new Sequelize('postgres', 'postgres', '1234', {
    host: 'postgres_container',
    port: '5432',
    dialect: 'postgres'
});

const User = sequelize.define(
    'user'
    ,
    {
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        isAdmin: {
            type: DataTypes.BOOLEAN,
            // allowNull: false
        }
    },
    {timestamps: false,}
);
const Records = sequelize.define(
    'record',
    {
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        date: {
            type: DataTypes.DATEONLY, 
            allowNull: false
        },
        time: {
            type: DataTypes.TIME,     
            allowNull: false
        },
        userId: { 
            type: DataTypes.INTEGER,
            allowNull: false
        }
    },
    {
        timestamps: false
    }
)

User.hasMany(Records);
Records.belongsTo(User);



const jwtKey = 'sgdtkjnonwjqerpk oqwceop[ekqrwkl';
let errorMessage = '';


app.use((req, res, next) => {
    const userCookie = req.cookies.username;
    if (userCookie) {
        jwt.verify(userCookie, jwtKey, async (err, decoded) => {
            if (err) {
                console.log('Ошибка проверки токена:', err);
                return next(); 
            } else {
                const user = await User.findOne({ where: { name: decoded.username } });
                if (user) {
                    req.user = user;
                }
            }
            next(); 
        });
        return;
    }
    next();
});

function auth(req, res, next) {
    if (req.user) {
        return next();
    }
    res.redirect('/login');
} 
app.get('/', auth, async (req, res) => {
    try {
        const userWithRecords = await User.findOne({
            where: { name: req.user.name }, 
            include: [Records]
        });

        if (!userWithRecords) {
            return res.status(404).send('Пользователь не найден');
        }

        res.render('index', {
            records: userWithRecords.records || [],
            errorMessage,
            user: {
                username: userWithRecords.name, 
                isAdmin: userWithRecords.isAdmin
            }
        });
    } catch (error) {
        console.error('Ошибка при загрузке данных:', error);
        res.status(500).send('Ошибка сервера');
    }
});

app.get('/login', (req, res) => {
    res.render('login');    
});
app.post('/login', async (req, res) => {
    try {
        const user = await User.findOne({
            where: {
                name: req.body.username,
                password: req.body.password
            }
        });

        if (user) {
            const token = jwt.sign(
                { 
                    username: user.name,
                    isAdmin: user.isAdmin
                }, 
                jwtKey,
                { expiresIn: '1h' }
            );
            
            res.cookie('username', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 3600000,
                sameSite: 'strict',
            });
            
            return res.redirect("/");
        }
        
        res.redirect('/login');
    } catch (error) {
        console.error('Ошибка при входе:', error);
        res.status(500).redirect('/login');
    }
});

 app.get('/register', (req, res) => {
        res.render('register')
    })

app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    const isAdmin = false;

    if (username && password) {
        try {
            const newUser = await User.create({
                name: username,
                password: password,
                isAdmin: isAdmin
            });

            const token = jwt.sign(
                { username: username },
                jwtKey,
                { expiresIn: '1h' }
            );

            res.cookie('username', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 3600000
            });

            res.redirect('/');
        } catch (error) {
            console.error('Ошибка при регистрации:', error);
            res.redirect('/register');
        }
    } else {
        res.redirect('/register');
    }
});

app.get('/check', async (req, res) => {
    try {
        const records = await Records.findAll();
        // Сортируем записи по дате и времени
        const sortedRecords = records.sort((a, b) => {
            const dateA = new Date(`${a.date}T${a.time}`);
            const dateB = new Date(`${b.date}T${b.time}`);
            return dateA - dateB;
        }).filter(record => {
            // Фильтруем только будущие события
            return new Date(`${record.date}T${record.time}`) >= new Date();
        });

        res.render('filter', {
            records: sortedRecords,
        });
    } catch (error) {
        console.error('Ошибка при получении записей:', error);
        res.status(500).send('Произошла ошибка при загрузке записей');
    }
});

app.post('/update', auth, async (req, res) => {
    const { name, date, time, add } = req.body;
    let errorMessage = '';

    try {
        if (add === 'Add') {
            
            // Проверка на наличие всех необходимых полей
            
            if (!name || !date || !time) {
                errorMessage = 'Пожалуйста, заполните все поля.';
                return res.redirect('/');
            }


            // Проверка доступности времени
            const existingRecords = await Records.findAll({ 
                where: { 
                    date 
                } 
            });
            
            // Создаем объекты Date для нового времени
            const newDateTime = new Date(`${date}T${time}:00`); 
            
            // Проверяем каждую запись
            for (const record of existingRecords) {
                const recordDateTime = new Date(`${record.date}T${record.time}`);
                const diffHours = Math.abs(newDateTime - recordDateTime) / (1000 * 60 * 60);
               
                if (diffHours < 1) {
                    errorMessage = 'Время занято. Время события должно отличаться минимум на 60 минут от других';
                    return res.redirect('/');
                }
            }

            // Создание новой записи
            await Records.create({
                name,
                date,
                time,
                userId: req.user.id,
            });
            
            errorMessage = 'Вы успешно записаны';
            return res.redirect('/');

        } else {
            // Удаление записи 
            console.log(req.user?.id);
            const deletedRecords = await Records.destroy({
                where: {
                    name,
                    date,
                    time,
                    userId: req.user.id,
                }
            });

            if (deletedRecords === 0) {
                errorMessage = 'Запись не найдена или уже удалена';
            } else {
                errorMessage = 'Вы успешно удалили запись';
            }
            return res.redirect('/');
        }
    } catch (error) {
        console.error('Ошибка при обновлении записей:', error);
        errorMessage = 'Произошла ошибка при обработке запроса';
        return res.redirect('/');
    }
});

const port = 3001;
app.listen(port, '0.0.0.0', () => {
  console.log(`Сервер запущен на порту ${port}`);
});
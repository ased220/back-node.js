const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize('postgres', 'postgres', '12345678', {
    host: 'localhost',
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
            allowNull: false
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
        }
    },
    {
        timestamps: false
    }
)

User.hasMany(Records);
Records.belongsTo(User);


(async function(){
    try{
        await sequelize.authenticate();
        await sequelize.sync();
        
        console.log('============================================================');
        const users = await User.findAll({
            include: [Records]  // Включаем связанные записи
        });
    
        console.log("All users with their records:");
        users.forEach(user => {
            console.log(`User: ${user.name} (Admin: ${user.isAdmin})`);
            if (user.records && user.records.length > 0) {
                console.log("Records:");
                user.records.forEach(record => {
                    console.log(`- ${record.name} on ${record.date} at ${record.time}`);
                });
            } else {
                console.log("No records for this user.");
            }
            console.log("----------------------");
        });   
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
})();



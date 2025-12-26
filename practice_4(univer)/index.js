const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize('postgres', 'postgres', 'xxx', {
    host: 'localhost',
    port: 7777,
    dialect: 'postgres'
});


const User = sequelize.define(
    'user',
    {
      // Model attributes are defined here
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {timestamps: false,}
  );

const Book = sequelize.define(
    'book',
    {
        author: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        publisher: {
            type: DataTypes.STRING,
            allowNull: true,
        } 
    }
)

User.hasMany(Book);
Book.belongsTo(User);
  


(async function(){
try {
    await sequelize.authenticate();

    await sequelize.sync();

    console.log('Connection has been established successfully.');
    const user = await User.findOne({include: [Book]});

    console.log(user.books);
  
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
})();
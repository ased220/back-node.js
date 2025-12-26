const express = require('express');
const session = require('express-session');
const passport = require('passport');
const app = express();

app.use('/public', express.static('public'))

var LocalStrategy = require('passport-local');
var GoogleStrategy = require('passport-google-oidc');


app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

app.set('trust proxy', 1)

passport.use(new LocalStrategy(function verify(username, password, cb) {
    if(username && password == '123') {
        cb(null, {username: username});
    } else {
        cb(null, false, { message: 'Incorrect username or password.' });
    }
  }));

  
  passport.use(new GoogleStrategy({
    clientID: '307820205013-b1crdfgc0ll3k4qqimihd5joleabn89c.apps.googleusercontent.com',
    clientSecret: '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',
    callbackURL: 'http://localhost:3001/oauth2/redirect/google'
  },
  function(issuer, profile, done) {
    console.log(profile);
    done(null, {
        username: profile.emails[0].value,
        name: profile.displayName
    });
  }
));


  passport.serializeUser(function(user, cb) {
    process.nextTick(function() {
      cb(null, { username: user.username });
    });
  });
  
  passport.deserializeUser(function(user, cb) {
    process.nextTick(function() {
      return cb(null, user);
    });
  });



app.use(session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
  }))

app.use(passport.authenticate('session'));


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

app.get('/login/federated/google', passport.authenticate('google', {
    scope: [ 'email', 'profile' ]
  }));

app.post('/login', passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/login'
  }));

  app.get('/oauth2/redirect/google',
    passport.authenticate('google', { failureRedirect: '/login', failureMessage: true }),
    function(req, res) {
      res.redirect('/');
    });


app.listen(3001, () => {
    console.log("server started");
})
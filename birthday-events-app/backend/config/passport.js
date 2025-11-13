import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import User from '../models/User.js';

// Serialize user
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize user
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Google Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback',
    scope: ['profile', 'email']
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists
      let user = await User.findOne({ googleId: profile.id });

      if (user) {
        // Update social accounts info
        user.socialAccounts.google = {
          connected: true,
          email: profile.emails[0]?.value,
          name: profile.displayName
        };
        await user.save();
        return done(null, user);
      }

      // Check if user exists with same email
      user = await User.findOne({ email: profile.emails[0]?.value });

      if (user) {
        // Link Google account to existing user
        user.googleId = profile.id;
        user.socialAccounts.google = {
          connected: true,
          email: profile.emails[0]?.value,
          name: profile.displayName
        };
        await user.save();
        return done(null, user);
      }

      // Create new user
      user = await User.create({
        googleId: profile.id,
        name: profile.displayName,
        email: profile.emails[0]?.value,
        avatar: profile.photos[0]?.value,
        socialAccounts: {
          google: {
            connected: true,
            email: profile.emails[0]?.value,
            name: profile.displayName
          }
        }
      });

      done(null, user);
    } catch (error) {
      done(error, null);
    }
  }));
}

// Facebook Strategy
if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: process.env.FACEBOOK_CALLBACK_URL || '/api/auth/facebook/callback',
    profileFields: ['id', 'displayName', 'email', 'picture.type(large)', 'birthday', 'friends']
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists
      let user = await User.findOne({ facebookId: profile.id });

      if (user) {
        // Update social accounts info
        user.socialAccounts.facebook = {
          connected: true,
          email: profile.emails?.[0]?.value,
          name: profile.displayName
        };
        await user.save();
        return done(null, user);
      }

      // Check if user exists with same email
      if (profile.emails && profile.emails.length > 0) {
        user = await User.findOne({ email: profile.emails[0].value });

        if (user) {
          // Link Facebook account to existing user
          user.facebookId = profile.id;
          user.socialAccounts.facebook = {
            connected: true,
            email: profile.emails[0].value,
            name: profile.displayName
          };
          await user.save();
          return done(null, user);
        }
      }

      // Create new user
      user = await User.create({
        facebookId: profile.id,
        name: profile.displayName,
        email: profile.emails?.[0]?.value || `${profile.id}@facebook.com`,
        avatar: profile.photos?.[0]?.value,
        socialAccounts: {
          facebook: {
            connected: true,
            email: profile.emails?.[0]?.value,
            name: profile.displayName
          }
        }
      });

      done(null, user);
    } catch (error) {
      done(error, null);
    }
  }));
}

export default passport;

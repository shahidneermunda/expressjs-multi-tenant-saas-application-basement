/**
 * Middleware to require master authentication
 * Redirects to login page if user is not authenticated
 */
module.exports = (req, res, next) => {
  if (!req.session.masterUserId) {
    return res.redirect('/master/login');
  }
  next();
};

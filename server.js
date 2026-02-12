// server.js
const express = require('express');
const inertia = require('inertia-node');
const session = require('express-session');
const identifyTenant = require('./middleware/identifyTenant');
const path = require('path');

// Import routes
const masterRoutes = require('./routes/masterRoutes');
const tenantRoutes = require('./routes/tenantRoutes');

const app = express();

// HTML template function for Inertia
const isDev = process.env.NODE_ENV !== 'production';
const html = (pageString, viewData = {}) => {
  // In development, use Vite dev server
  if (isDev) {
    return `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${viewData.title || 'Express Multi-Tenant'}</title>
    <script type="module">
      import RefreshRuntime from 'http://localhost:5173/@react-refresh'
      RefreshRuntime.injectIntoGlobalHook(window)
      window.$RefreshReg$ = () => {}
      window.$RefreshSig$ = () => (type) => type
      window.__vite_plugin_react_preamble_installed__ = true
    </script>
    <script type="module" src="http://localhost:5173/@vite/client"></script>
    <script type="module" src="http://localhost:5173/js/app.jsx"></script>
  </head>
  <body>
    <div id="app" data-page='${pageString}'></div>
  </body>
</html>
`;
  }
  
  // Production: use built assets
  const fs = require('fs');
  const manifestPath = path.join(__dirname, 'public/build/.vite/manifest.json');
  let manifest = {};
  
  if (fs.existsSync(manifestPath)) {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  }
  
  const appEntry = manifest['resources/js/app.jsx'] || {};
  const css = appEntry.css ? appEntry.css.map(href => `<link rel="stylesheet" href="/build/${href}" />`).join('\n    ') : '';
  const js = appEntry.file ? `<script type="module" src="/build/${appEntry.file}"></script>` : '';
  
  return `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${viewData.title || 'Express Multi-Tenant'}</title>
    ${css}
  </head>
  <body id="app" data-page='${pageString}'>
    ${js}
  </body>
</html>
`;
};

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Method override for PUT/DELETE requests
const methodOverride = require('method-override');
app.use(methodOverride('_method'));

app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-this-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Inertia middleware
const ASSET_VERSION = process.env.ASSET_VERSION || '1';
app.use(inertia(html, ASSET_VERSION));

// Static files (for built assets in production)
if (!isDev) {
  app.use('/build', express.static(path.join(__dirname, 'public/build')));
}

// In development, proxy Vite requests
if (isDev) {
  const { createProxyMiddleware } = require('http-proxy-middleware');
  app.use('/@vite', createProxyMiddleware({
    target: 'http://localhost:5173',
    changeOrigin: true,
  }));
}

// Helper middleware to add res.inertia() convenience method
app.use((req, res, next) => {
  res.inertia = (component, props = {}) => {
    // If props has an errors property, use it; otherwise create empty errors
    if (!props.errors) {
      props.errors = {};
    }
    
    // Automatically include user object for master routes if authenticated
    if (req.session.masterUserId && !props.user) {
      props.user = {
        id: req.session.masterUserId,
        email: req.session.masterUserEmail,
        name: req.session.masterUserName
      };
    }
    
    req.Inertia.render({ component, props });
  };
  next();
});

// Master routes (before tenant identification middleware)
app.use('/master', masterRoutes);

// Tenant routes (require tenant identification)
app.use(identifyTenant);
app.use('/', tenantRoutes);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Master login available at http://localhost:${PORT}/master/login`);
});
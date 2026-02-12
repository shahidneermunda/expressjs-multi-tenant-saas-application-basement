# Troubleshooting Blank Page Issue

## Common Causes and Solutions

### 1. Vite Dev Server Not Running

**Problem**: The page is blank because the React app can't load from Vite.

**Solution**: Make sure both servers are running:
```bash
npm run dev
```

This should start:
- Express server on port 3000
- Vite dev server on port 5173

If you see errors, check:
- Port 3000 is not already in use
- Port 5173 is not already in use
- Both processes are actually running

### 2. Browser Console Errors

**Check the browser console** (F12) for errors:

- **CORS errors**: Vite server might not be allowing requests
- **Module not found**: Check that `resources/js/app.jsx` exists
- **Component not found**: Check that `MasterLogin` is properly exported

### 3. Network Tab Issues

**Check the Network tab** in browser dev tools:

- `http://localhost:5173/@vite/client` should load (200 status)
- `http://localhost:5173/resources/js/app.jsx` should load (200 status)
- If you see 404 or connection refused, Vite is not running

### 4. Verify Setup

1. **Check if Vite is running**:
   ```bash
   # In a separate terminal
   curl http://localhost:5173/resources/js/app.jsx
   ```
   Should return the JavaScript code, not an error.

2. **Check if Express is serving the page**:
   ```bash
   curl http://localhost:3000/master/login
   ```
   Should return HTML with the data-page attribute.

3. **Check browser console**:
   - Open DevTools (F12)
   - Look for errors in Console tab
   - Check Network tab for failed requests

### 5. Manual Testing

1. Start Vite separately:
   ```bash
   npm run dev:client
   ```

2. In another terminal, start Express:
   ```bash
   npm run dev:server
   ```

3. Open browser to `http://localhost:3000/master/login`

4. Check:
   - Browser console (F12)
   - Network tab for failed requests
   - Elements tab to see if `<div id="app">` exists with `data-page` attribute

### 6. Common Fixes

**If Vite won't start:**
- Delete `node_modules` and `package-lock.json`
- Run `npm install`
- Try again

**If ports are in use:**
- Change port in `vite.config.js` (server.port)
- Change port in `server.js` (PORT)
- Update HTML template to use new port

**If still blank:**
- Check that `resources/js/Pages/MasterLogin.jsx` exists
- Verify the component is exported as default
- Check browser console for specific error messages

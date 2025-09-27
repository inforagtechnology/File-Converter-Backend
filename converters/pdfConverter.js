import  express  from 'express';
import path from 'path';

// --- Your existing server setup ---
const app = express();
const PORT = process.env.PORT || 5000;

// --- Import the new PDF router ---
const pdfRouter = require('./routes/pdfRouter'); // Adjust the path if needed

// --- Your other middleware (if any) ---
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve your front-end files (e.g., from a 'public' folder)
app.use(express.static(path.join(__dirname, 'public')));


// --- Use the PDF router ---
// All routes defined in pdfRouter.js will now be under the /pdf path.
// For example, the conversion route will be accessible at POST /pdf/convert.
app.use('/pdf', pdfRouter);


// --- Your other routes (if any) ---
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


// --- Start your server ---
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});
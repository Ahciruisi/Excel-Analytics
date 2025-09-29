/** For parsing file and saving data */
import Data from '../models/Data.js';
import asyncHandler from '../utils/asyncHandler.js';
import xlsx from 'xlsx'; // npm install xlsx
import multer from 'multer'; // npm install multer

// Multer setup: Store file in memory for immediate processing, then delete
const storage = multer.memoryStorage();
export const upload = multer({ storage: storage }).single('excelFile');


// @desc    Uploads an Excel file, parses it, and saves structured data
// @route   POST /api/v1/data/upload
// @access  Private (requires 'protect' middleware)
export const uploadData = asyncHandler(async (req, res) => {
    if (!req.file) {
        res.status(400);
        throw new Error('No file uploaded.');
    }

    const file = req.file;
    const fileName = file.originalname;

    try {
        const workbook = xlsx.read(file.buffer, { type: 'buffer' });

        // Use the first sheet only (TODO: can add sheet selection post MVP)
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Convert to structured JSON array
        const jsonOptions = { raw: false, defval: null }; // Treat values as strings initially 

        // First array is the header
        const aoaData = xlsx.utils.sheet_to_json(worksheet, { header: 1, ...jsonOptions });

        if (aoaData.length < 2) {
            res.status(400);
            throw new Error('Excel file must contain at least one row of data plus headers.');
        }

        const columnHeaders = aoaData[0]; // First row is the header
        const dataRows = aoaData.slice(1); // Remaining rows are data

        const structuredData = dataRows.map(row => {
            let rowObject = {};
            columnHeaders.forEach((header, index) => {
                // Use header name as the key
                rowObject[header] = row[index] !== undefined ? row[index] : null;
            });
            return rowObject;
        });

        // Save to DB
        const dataDocument = await Data.create({
            user: req.user._id, // User attached by the 'protect' middleware
            fileName,
            structuredData,
            columnHeaders,
        });

        // Send back the headers and a preview of the data (first 10 rows)
        res.status(201).json({
            success: true,
            message: 'File uploaded and parsed successfully.',
            dataId: dataDocument._id,
            fileName: dataDocument.fileName,
            columnHeaders: dataDocument.columnHeaders,
            // Send back a preview for the frontend Data Preview Table 
            dataPreview: structuredData.slice(0, 10),
        });

    } catch (error) {
        console.error(error);
        res.status(500);
        throw new Error('Error processing file: ' + error.message);
    }
});


// @desc    Gets structured data of one file from backend
// @route   GET /api/v1/data/:id
// @access  Private (requires 'protect' middleware)
export const getDataById = asyncHandler(async (req, res) => {
    const dataId = req.params.id;

    // Find data by ID and ensure it belongs to the logged-in user
    const data = await Data.findOne({ _id: dataId, user: req.user.id });

    if (!data) {
        res.status(404);
        throw new Error('Data not found or access denied.');
    }

    // Return the necessary parts for the frontend to render the chart
    res.status(200).json({
        _id: data._id,
        fileName: data.fileName,
        columnHeaders: data.columnHeaders,
        structuredData: data.structuredData, // Large array of all parsed rows
    });
});

// @desc    Gets structured data for all historical uploads from backend
// @route   GET /api/v1/data/history
// @access  Private (requires 'protect' middleware)
export const getUserDataHistory = asyncHandler(async (req, res) => {
    const history = await Data.find({ user: req.user.id })
        .select('fileName createdAt _id') // Only fetch fields needed for the table
        .sort({ createdAt: -1 });

    res.status(200).json(history);
});
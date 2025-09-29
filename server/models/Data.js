/** Schema to store structured data from sheet */
import mongoose from 'mongoose';

const DataSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    fileName: {
        type: String,
        required: true,
        trim: true,
    },
    uploadDate: {
        type: Date,
        default: Date.now,
    },
    // The structured data parsed from the Excel file
    // Stored as a simple array of objects (JSON)
    structuredData: {
        type: Array, 
        required: true,
    },
    // Store column headers for dynamic axis selection
    columnHeaders: {
        type: [String],
        required: true,
    },
}, { timestamps: true });

// For faster lookups by user (for the Dashboard)
DataSchema.index({ user: 1, uploadDate: -1 });

const Data = mongoose.model('Data', DataSchema);
export default Data;
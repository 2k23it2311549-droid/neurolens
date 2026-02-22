const Report = require('../models/Report');

exports.saveReport = async (req, res) => {
    try {
        const { faceEmotion, voiceEmotion, journalSummary, markdown } = req.body;

        if (!markdown) {
            return res.status(400).json({ success: false, message: 'Report markdown is required' });
        }

        const newReport = await Report.create({
            userId: req.user.id,
            faceEmotion,
            voiceEmotion,
            journalSummary,
            markdown
        });

        res.status(201).json({
            success: true,
            data: newReport
        });
    } catch (error) {
        console.error("Save Report Error:", error);
        res.status(500).json({ success: false, message: 'Server Error saving report' });
    }
};

exports.getReports = async (req, res) => {
    try {
        // Fetch reports belonging to the authenticated user, newest first
        const reports = await Report.find({ userId: req.user.id }).sort({ createdAt: -1 });

        res.json({
            success: true,
            count: reports.length,
            data: reports
        });
    } catch (error) {
        console.error("Get Reports Error:", error);
        res.status(500).json({ success: false, message: 'Server Error retrieving reports' });
    }
};

const PDFDocument = require('pdfkit');

exports.downloadPdf = async (req, res) => {
    try {
        const report = await Report.findOne({ _id: req.params.id, userId: req.user.id });

        if (!report) {
            return res.status(404).json({ success: false, message: 'Report not found' });
        }

        const doc = new PDFDocument({ margin: 50 });

        // Setup response headers for PDF download
        res.setHeader('Content-disposition', `attachment; filename=NeuroLens_Report_${report._id}.pdf`);
        res.setHeader('Content-type', 'application/pdf');

        // Pipe the PDF directly to the Express response
        doc.pipe(res);

        // Styling and Content
        doc.fontSize(24).fillColor('#4a5568').text('NeuroLens Clinical Report', { align: 'center' });
        doc.moveDown(0.5);
        doc.fontSize(10).fillColor('#718096').text(`Generated Date: ${new Date(report.createdAt).toLocaleString()}`, { align: 'center' });
        doc.moveDown(2);

        doc.fontSize(14).fillColor('#2d3748').text('Multimodal Core Metrics', { underline: true });
        doc.moveDown(0.5);

        doc.fontSize(12).fillColor('#4a5568');
        doc.text(`Facial Expression: ${report.faceEmotion || 'N/A'}`);
        doc.text(`Vocal Tone: ${report.voiceEmotion || 'N/A'}`);
        doc.moveDown(2);

        doc.fontSize(14).fillColor('#2d3748').text('AI Clinical Analysis', { underline: true });
        doc.moveDown(1);

        // Strip out some basic markdown from the Gemini text for cleaner PDF rendering
        let cleanMarkdown = report.markdown.replace(/\*\*/g, '').replace(/\*/g, '').replace(/#/g, '');

        doc.fontSize(11).fillColor('#2d3748').text(cleanMarkdown, {
            align: 'justify',
            lineGap: 4
        });

        doc.moveDown(3);
        doc.fontSize(10).fillColor('#a0aec0').text('NeuroLens is an AI mental wellness tool, not a certified medical diagnostic device.', { align: 'center' });

        doc.end();

    } catch (error) {
        console.error("PDF Generation Error:", error);
        // If headers haven't been sent yet, send a 500 JSON response
        if (!res.headersSent) {
            res.status(500).json({ success: false, message: 'Server Error generating PDF' });
        }
    }
};

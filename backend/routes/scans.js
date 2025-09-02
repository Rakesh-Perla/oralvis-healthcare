const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const cloudinary = require('../config/cloudinary');
const fs = require('fs');
const Scan = require('../models/Scan');
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const PDFDocument = require('pdfkit');

router.post('/upload', auth, role(['technician']), upload.single('image'), (req, res) => {
  const { patientName, patientId, scanType, region } = req.body;
  cloudinary.uploader.upload(req.file.path, { folder: 'oralvis' })
    .then(result => {
      fs.unlinkSync(req.file.path);
      Scan.create(patientName, patientId, scanType, region, result.secure_url, req.user.id, (err) => {
        if (err) return res.status(500).json({ message: 'DB error' });
        res.json({ message: 'Scan uploaded successfully', imageUrl: result.secure_url });
      });
    })
    .catch(() => res.status(500).json({ message: 'Upload failed' }));
});

router.get('/', auth, role(['dentist']), (req, res) => {
  Scan.getAll((err, scans) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    res.json(scans);
  });
});

router.get('/:id', auth, role(['dentist']), (req, res) => {
  Scan.getById(req.params.id, (err, scan) => {
    if (err || !scan) return res.status(404).json({ message: 'Not found' });
    res.json(scan);
  });
});

router.get('/:id/pdf', auth, role(['dentist']), (req, res) => {
  Scan.getById(req.params.id, (err, scan) => {
    if (err || !scan) return res.status(404).json({ message: 'Not found' });

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    doc.pipe(res);
    doc.fontSize(18).text('OralVis Scan Report', { align: 'center' });
    doc.moveDown();
    doc.text(`Patient Name: ${scan.patientName}`);
    doc.text(`Patient ID: ${scan.patientId}`);
    doc.text(`Scan Type: ${scan.scanType}`);
    doc.text(`Region: ${scan.region}`);
    doc.image(scan.imageUrl, { fit: [400, 400] });
    doc.end();
  });
});

module.exports = router;

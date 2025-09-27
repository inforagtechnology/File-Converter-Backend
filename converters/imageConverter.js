import express from "express";
import multer from "multer";
import fs from "fs";
import { PDFDocument } from "pdf-lib";
import { fromPath } from "pdf2pic";

const router = express.Router();
const upload = multer({ dest: "uploads/" }); // temp upload folder

/* ----------------- Image → PDF ----------------- */
router.post("/image-to-pdf", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const imgBytes = fs.readFileSync(req.file.path);
    const pdfDoc = await PDFDocument.create();

    let img;
    if (req.file.mimetype === "image/png") {
      img = await pdfDoc.embedPng(imgBytes);
    } else {
      img = await pdfDoc.embedJpg(imgBytes);
    }

    const page = pdfDoc.addPage([img.width, img.height]);
    page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });

    const pdfBytes = await pdfDoc.save();
    const pdfPath = `converted/${Date.now()}.pdf`;

    fs.writeFileSync(pdfPath, pdfBytes);
    res.download(pdfPath); // send PDF to user
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Conversion failed" });
  }
});

/* ----------------- PDF → PNG (first page only) ----------------- */
router.post("/pdf-to-png", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const outputDir = "converted";
    const options = {
      density: 100,
      saveFilename: Date.now().toString(),
      savePath: outputDir,
      format: "png",
      width: 800,
      height: 1000,
    };

    const convert = fromPath(req.file.path, options);
    const result = await convert(1, true); // only first page

    res.download(result.path); // send PNG to user
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Conversion failed" });
  }
});

export default router;

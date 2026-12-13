const multer = require("multer");
const path = require("node:path");

const allowedTypes = new Map([
    [".pdf", "application/pdf"],
    [".doc", "application/msword"],
    [
        ".docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ]
]);

const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname || "").toLowerCase();
    const expectedMimeType = allowedTypes.get(extension);

    if (!expectedMimeType || file.mimetype !== expectedMimeType) {
        const error = new Error(
            "Only valid PDF, DOC and DOCX resume files are allowed"
        );
        error.code = "INVALID_RESUME_TYPE";
        return cb(error, false);
    }

    return cb(null, true);
};

const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
});

module.exports = upload;

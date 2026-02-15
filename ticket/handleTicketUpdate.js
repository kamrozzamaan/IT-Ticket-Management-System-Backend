const multer = require("multer");
const emptyUpload = require("multer")().none();
const imageUpload = multer();

const handleTicketUpdate = (req, res, next) => {
    if (req.skipImageUpload) {
      emptyUpload(req, res, (err) => {
        if (err) {
          return next(err);
        }

        next();
      });
    } 
    else {
      imageUpload.single("image")(req, res, (err) => {
        next();
      });
    }
}

module.exports = handleTicketUpdate;
  
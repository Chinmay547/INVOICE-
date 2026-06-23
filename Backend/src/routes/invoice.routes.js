const express = require("express");
const router = express.Router();
const {createInvoice,getInvoices,downloadInvoicePDF,updateInvoices,deleteInvoices} = require("../controllers/invoice.controllers");

router.post("/", createInvoice);

router.get("/", getInvoices);

router.patch("/:id", updateInvoices);

router.delete("/:id", deleteInvoices);

router.get("/pdf/:id", downloadInvoicePDF);

module.exports = router;
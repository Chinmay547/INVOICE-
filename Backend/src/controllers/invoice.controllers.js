const Invoice = require('../models/Invoice.models');
const PDFDocument = require("pdfkit");

const createInvoice = async (req, res) => {
  try {
    const invoice = new Invoice(req.body);
    await invoice.save();

    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find();
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const downloadInvoicePDF = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader(
      "Content-Disposition",
      `attachment; filename=invoice-${invoice._id}.pdf`
    );

    res.setHeader("Content-Type", "application/pdf");

    doc.pipe(res);

    doc.fontSize(24).text("Invoice", {
      align: "center",
    });
    
    doc.moveDown()

    doc.text(`Date: ${invoice.invoiceDate}`,{align: "right"});

    doc.moveDown();

    doc.fontSize(14).text(`Customer Name: ${invoice.customerName}`);

    doc.moveDown();

    doc.fontSize(18).text("Items:");

    invoice.items.forEach((item, index) => {
      doc
        .fontSize(12)
        .text(
          `${index + 1}. ${item.itemName} | Qty: ${item.quantity} | Price: Rs.${item.price}`
        );
    });

    doc.moveDown();

    doc
      .fontSize(18)
      .text(`Total Amount: Rs.${invoice.totalAmount}`, {
        align: "right",
      });

    doc.end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const updateInvoices = async (req, res) => {
  try {
    const updatedInvoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedInvoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }
    res.json(updatedInvoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteInvoices = async (req, res) => {
  try {
    const deletedInvoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!deletedInvoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }
    res.json({ message: "Invoice deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createInvoice, getInvoices, downloadInvoicePDF, updateInvoices, deleteInvoices };
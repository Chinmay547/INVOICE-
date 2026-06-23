import { useState } from "react";
import { motion } from "framer-motion";
import Swal from "sweetalert2";
import API, { updateInvoice, deleteInvoice } from "./services/api.services";
import {
  Trash2,
  Plus,
  FileText,
  Download,
  RefreshCcw,
  Save,
  Pencil,
} from "lucide-react";

const InvoiceForm = () => {
  const [customerName, setCustomerName] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [invoiceId, setInvoiceId] = useState("");

  const [items, setItems] = useState([
    { itemName: "", quantity: 1, price: 0 },
  ]);

  const showAlert = (title, icon = "success") => {
    Swal.fire({
      title,
      icon,
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const addItem = () => {
    setItems([...items, { itemName: "", quantity: 1, price: 0 }]);
  };

  const handleItemChange = (i, field, value) => {
    const updated = [...items];
    updated[i][field] = value;
    setItems(updated);
  };

  const calculateTotal = () =>
    items.reduce((a, b) => a + b.quantity * b.price, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/invoices", {
        customerName,
        invoiceDate,
        items,
        totalAmount: calculateTotal(),
      });

      setInvoiceId(res.data._id);
      showAlert("Invoice Created 🚀");
    } catch {
      showAlert("Error Creating Invoice", "error");
    }
  };

  const handleUpdate = async () => {
    await updateInvoice(invoiceId, {
      customerName,
      invoiceDate,
      items,
      totalAmount: calculateTotal(),
    });

    showAlert("Invoice Updated ✨");
  };

  const handleDelete = async () => {
    const confirm = await Swal.fire({
      title: "Delete Invoice?",
      icon: "warning",
      showCancelButton: true,
    });

    if (!confirm.isConfirmed) return;

    await deleteInvoice(invoiceId);

    setInvoiceId("");
    setCustomerName("");
    setInvoiceDate("");
    setItems([{ itemName: "", quantity: 1, price: 0 }]);

    showAlert("Deleted 🗑️");
  };

  const handleReset = () => {
    setInvoiceId("");
    setCustomerName("");
    setInvoiceDate("");
    setItems([{ itemName: "", quantity: 1, price: 0 }]);
  };

  const handleDownload = () => {
    if (!invoiceId) return showAlert("Generate invoice first", "warning");

    window.open(
      `http://localhost:5000/api/invoices/pdf/${invoiceId}`,
      "_blank"
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black flex items-center justify-center p-6">

      {/* MAIN CARD */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden"
      >

        {/* HEADER */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-2">
            <FileText />
            <h1 className="text-xl font-bold"> Invoice Genrator</h1>
          </div>

          {invoiceId && (
            <span className="text-xs bg-white/20 px-3 py-1 rounded-full">
              ID: {invoiceId.slice(0, 6)}...
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">

          {/* CUSTOMER INFO */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="grid md:grid-cols-2 gap-4"
          >
            <input
              className="input"
              placeholder="Customer Name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />

            <input
              type="date"
              className="input"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
            />
          </motion.div>

          {/* ITEMS */}
          <div className="space-y-3">
            {items.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="grid grid-cols-12 gap-2"
              >

                <input
                  className="col-span-5 input"
                  placeholder="Item Name"
                  value={item.itemName}
                  onChange={(e) =>
                    handleItemChange(i, "itemName", e.target.value)
                  }
                />

                <input
                  className="col-span-2 input"
                  type="number"
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(e) =>
                    handleItemChange(i, "quantity", Number(e.target.value))
                  }
                />

                <input
                  className="col-span-3 input"
                  type="number"
                  placeholder="Price"
                  value={item.price}
                  onChange={(e) =>
                    handleItemChange(i, "price", Number(e.target.value))
                  }
                />

                <button
                  type="button"
                  onClick={() =>
                    setItems(items.filter((_, idx) => idx !== i))
                  }
                  className="col-span-2 bg-red-500 text-white rounded-lg flex items-center justify-center hover:bg-red-600"
                >
                  <Trash2 size={18} />
                </button>

              </motion.div>
            ))}
          </div>

          {/* TOTAL */}
          <div className="flex justify-between items-center border-t pt-4">
            <h2 className="text-2xl font-bold text-gray-800">
              Total: ₹{calculateTotal()}
            </h2>

            <button
              type="button"
              onClick={addItem}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
            >
              <Plus size={18} /> Add Item
            </button>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-wrap gap-3">

            <button className="btn-green flex items-center gap-2">
              <Save size={18} /> Generate
            </button>

            {invoiceId && (
              <>
                <button
                  type="button"
                  onClick={handleUpdate}
                  className="btn-yellow flex items-center gap-2"
                >
                  <Pencil size={18} /> Update
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  className="btn-red flex items-center gap-2"
                >
                  <Trash2 size={18} /> Delete
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="btn-purple flex items-center gap-2"
                >
                  <Download size={18} /> PDF
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="btn-gray ml-auto flex items-center gap-2"
            >
              <RefreshCcw size={18} /> Reset
            </button>

          </div>
        </form>
      </motion.div>

      {/* STYLES */}
      <style>{`
        .input {
          width: 100%;
          padding: 10px;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          outline: none;
        }

        .btn-green { background:#16a34a; color:white; padding:10px 14px; border-radius:10px; }
        .btn-yellow { background:#f59e0b; color:white; padding:10px 14px; border-radius:10px; }
        .btn-red { background:#dc2626; color:white; padding:10px 14px; border-radius:10px; }
        .btn-purple { background:#6366f1; color:white; padding:10px 14px; border-radius:10px; }
        .btn-gray { background:#6b7280; color:white; padding:10px 14px; border-radius:10px; }
      `}</style>

    </div>
  );
};

export default InvoiceForm;
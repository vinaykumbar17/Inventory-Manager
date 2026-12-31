import jsPDF from "jspdf";
export default function ReceiptActions({
  bill,
  shopSettings = {},
  disabled = false,
}) {
  const {
    id,
    customerName,
    items: billItems,
    totalAmount: total,
    createdAt,
  } = bill;
  const selectedCustomer = [customerName, bill.customerPhone]
    .filter(Boolean)
    .join(" - ");
  const date =
    (createdAt?.toDate?.() ?? createdAt)?.toLocaleString() || "Unknown";
  const printBill = () => {
    if (billItems.length === 0) {
      alert("No items to print");

      return;
    }

    let billContent = `
${shopSettings.shopName || "Inventory Manager"}

Owner:
${shopSettings.ownerName || ""}

Phone:
${shopSettings.phone || ""}

Address:
${shopSettings.address || ""}

================================
BILL RECEIPT ${id || "(draft)"}
================================

Customer:
${selectedCustomer}

Date:
${date}

================================
`;

    billItems.forEach((item) => {
      billContent += `
Product: ${item.name}
Quantity: ${item.billQuantity}
Price: Rs. ${item.price}
Total: Rs. ${item.itemTotal}

`;
    });

    billContent += `
================================
Total Amount: Rs. ${total}

Thank You! Visit Again
`;

    const printWindow = window.open("", "", "width=400,height=600");

    if (!printWindow) return alert("Allow pop-ups to print your receipt.");
    const receipt = printWindow.document.createElement("pre");
    receipt.textContent = billContent;
    printWindow.document.body.append(receipt);

    printWindow.print();
  };

  const downloadPDF = () => {
    if (billItems.length === 0) {
      alert("No items in bill");

      return;
    }

    const pdf = new jsPDF();

    let y = 20;

    pdf.setFont("helvetica", "bold");

    pdf.setFontSize(20);

    pdf.text(shopSettings?.shopName || "Inventory Manager", 20, y);

    y += 15;

    pdf.setFontSize(12);

    pdf.setFont("helvetica", "normal");

    pdf.text(id ? "Bill ID: " + id : "Draft", 20, y);
    y += 10;
    pdf.text(`Customer: ${selectedCustomer}`, 20, y);

    y += 10;

    pdf.text(`Date: ${date}`, 20, y);

    y += 20;

    pdf.setFont("helvetica", "bold");

    pdf.text("Product", 20, y);

    pdf.text("Qty", 90, y);

    pdf.text("Price", 120, y);

    pdf.text("Total", 160, y);

    y += 10;

    pdf.line(20, y, 190, y);

    y += 10;

    pdf.setFont("helvetica", "normal");

    billItems.forEach((item) => {
      const lines = pdf.splitTextToSize(String(item.name), 65);
      if (y + lines.length * 6 > 275) {
        pdf.addPage();
        y = 20;
      }
      pdf.text(lines, 20, y);

      pdf.text(String(item.billQuantity), 90, y);

      pdf.text(`Rs. ${item.price}`, 120, y);

      pdf.text(`Rs. ${item.itemTotal}`, 160, y);

      y += Math.max(10, lines.length * 6);
    });
    if (y > 245) {
      pdf.addPage();
      y = 20;
    }

    y += 10;

    pdf.line(20, y, 190, y);

    y += 15;

    pdf.setFont("helvetica", "bold");

    pdf.text(`Total Amount: Rs. ${total}`, 20, y);

    y += 20;

    pdf.text("Thank You! Visit Again", 20, y);

    pdf.save(`Invoice_${id || Date.now()}.pdf`);
  };

  return (
    <div className="receipt-actions">
      <button disabled={disabled || !billItems.length} onClick={printBill}>
        Print Bill
      </button>
      <button disabled={disabled || !billItems.length} onClick={downloadPDF}>
        Download PDF
      </button>
    </div>
  );
}

let products = JSON.parse(localStorage.getItem('karobar_products')) || [
    { id: 1, name: 'A4 Paper Pack', cost: 380, price: 450, stock: 30 },
    { id: 2, name: 'Gel Pen (Blue)', cost: 10, price: 15, stock: 150 }
];

let parties = JSON.parse(localStorage.getItem('karobar_parties')) || [
    { id: 1, name: 'Ram Prasad', phone: '9800000000', type: 'CUSTOMER', balance: 1500 }
];

let sales = JSON.parse(localStorage.getItem('karobar_sales')) || [];
let paymentInList = JSON.parse(localStorage.getItem('karobar_payment_in')) || [];
let quotationsList = JSON.parse(localStorage.getItem('karobar_quotations')) || [];
let salesReturnsList = JSON.parse(localStorage.getItem('karobar_returns')) || [];

let currentCart = [];

window.addEventListener('DOMContentLoaded', () => {
    renderAll();
});

function switchTab(tabName) {
    document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.menu a').forEach(a => a.classList.remove('active'));

    document.getElementById('view-' + tabName).classList.add('active');
    let targetTab = document.getElementById('tab-' + tabName);
    if(targetTab) targetTab.classList.add('active');

    document.getElementById('pageTitle').innerText = tabName.replace('-', ' ').toUpperCase();
    renderAll();
}

function renderAll() {
    renderDropdowns();
    renderSalesInvoices();
    renderPaymentInTable();
    renderQuotationsTable();
    renderSalesReturnTable();
    renderPartyTable();
    renderDashboard();
}

function renderDropdowns() {
    const itemSel = document.getElementById('posItemSelect');
    const custSel = document.getElementById('posCustomerSelect');
    const payInCustSel = document.getElementById('payInCustomer');
    const retCustSel = document.getElementById('returnCustomer');
    const retProdSel = document.getElementById('returnProduct');

    if (itemSel) {
        itemSel.innerHTML = '<option value="">-- Select Product --</option>';
        products.forEach(p => {
            itemSel.innerHTML += `<option value="${p.id}">${p.name} - रु ${p.price} (Stock: ${p.stock})</option>`;
        });
    }

    if (retProdSel) {
        retProdSel.innerHTML = '<option value="">-- Select Item to Return --</option>';
        products.forEach(p => {
            retProdSel.innerHTML += `<option value="${p.id}">${p.name}</option>`;
        });
    }

    if (custSel) {
        custSel.innerHTML = '<option value="CASH">Walk-in Cash Customer</option>';
        parties.forEach(c => {
            custSel.innerHTML += `<option value="${c.id}">${c.name} (Udhaar: रु ${c.balance})</option>`;
        });
    }

    if (payInCustSel) {
        payInCustSel.innerHTML = '<option value="">-- Select Customer --</option>';
        parties.forEach(c => {
            payInCustSel.innerHTML += `<option value="${c.id}">${c.name} (Bal: रु ${c.balance})</option>`;
        });
    }

    if (retCustSel) {
        retCustSel.innerHTML = '<option value="CASH">Walk-in Cash Customer</option>';
        parties.forEach(c => {
            retCustSel.innerHTML += `<option value="${c.id}">${c.name}</option>`;
        });
    }
}

/* 1. SALES INVOICES & POS */
function addToBill() {
    const id = document.getElementById('posItemSelect').value;
    const qty = parseInt(document.getElementById('posQty').value) || 1;
    const item = products.find(p => p.id == id);

    if (!item) return alert('Select a product!');
    if (item.stock < qty) return alert('Out of stock!');

    currentCart.push({ id: item.id, name: item.name, price: item.price, qty, total: item.price * qty });
    renderCart();
}

function renderCart() {
    const tbody = document.getElementById('posTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    let total = 0;

    currentCart.forEach((item, index) => {
        total += item.total;
        tbody.innerHTML += `<tr><td>${item.name}</td><td>रु ${item.price}</td><td>${item.qty}</td><td>रु ${item.total}</td><td><button onclick="currentCart.splice(${index},1);renderCart();" style="color:red;border:none;background:none;cursor:pointer;">✖</button></td></tr>`;
    });

    document.getElementById('posGrandTotal').innerText = `रु ${total.toFixed(2)}`;
}

function checkoutBill() {
    if (currentCart.length === 0) return alert('Cart is empty!');

    let grandTotal = currentCart.reduce((sum, i) => sum + i.total, 0);
    const custId = document.getElementById('posCustomerSelect').value;
    const payMode = document.getElementById('posPaymentMode').value;

    currentCart.forEach(cartItem => {
        let p = products.find(prod => prod.id === cartItem.id);
        if (p) p.stock -= cartItem.qty;
    });

    let custName = "Cash Customer";
    if (custId !== 'CASH') {
        let party = parties.find(p => p.id == custId);
        if (party) {
            custName = party.name;
            if (payMode === 'CREDIT') party.balance += grandTotal;
        }
    }

    let invoiceNo = 'INV-' + Math.floor(1000 + Math.random() * 9000);
    sales.push({ invNo: invoiceNo, total: grandTotal, custName, payMode, date: new Date().toLocaleDateString() });

    localStorage.setItem('karobar_products', JSON.stringify(products));
    localStorage.setItem('karobar_parties', JSON.stringify(parties));
    localStorage.setItem('karobar_sales', JSON.stringify(sales));

    window.print();
    currentCart = [];
    renderCart();
    renderAll();
}

function renderSalesInvoices() {
    const tbody = document.getElementById('salesInvoicesTable');
    if (!tbody) return;
    tbody.innerHTML = '';
    sales.forEach(s => {
        tbody.innerHTML += `<tr><td><b>${s.invNo}</b></td><td>${s.date}</td><td>${s.custName}</td><td><span class="badge nep-flag">${s.payMode}</span></td><td style="font-weight:bold;">रु ${s.total.toFixed(2)}</td><td><button class="btn btn-secondary" onclick="window.print()"><i class="fa-solid fa-print"></i> Print</button></td></tr>`;
    });
}

/* 2. PAYMENT IN (UDHAAR COLLECTION) */
function processPaymentIn() {
    const custId = document.getElementById('payInCustomer').value;
    const amount = parseFloat(document.getElementById('payInAmount').value) || 0;
    const note = document.getElementById('payInNote').value.trim() || 'Payment Received';

    const party = parties.find(p => p.id == custId);
    if (!party) return alert('Select Customer!');
    if (amount <= 0) return alert('Enter valid amount!');

    party.balance = Math.max(0, party.balance - amount);
    paymentInList.push({ date: new Date().toLocaleDateString(), custName: party.name, amount, note });

    localStorage.setItem('karobar_parties', JSON.stringify(parties));
    localStorage.setItem('karobar_payment_in', JSON.stringify(paymentInList));

    document.getElementById('payInAmount').value = '';
    document.getElementById('payInNote').value = '';

    renderAll();
    alert('Payment In recorded successfully!');
}

function renderPaymentInTable() {
    const tbody = document.getElementById('paymentInTable');
    if (!tbody) return;
    tbody.innerHTML = '';
    paymentInList.forEach(p => {
        tbody.innerHTML += `<tr><td>${p.date}</td><td><b>${p.custName}</b></td><td style="color:#16a34a; font-weight:bold;">रु ${p.amount.toFixed(2)}</td><td>${p.note}</td></tr>`;
    });
}

/* 3. QUOTATIONS / ESTIMATES */
function saveQuotation() {
    const custName = document.getElementById('quoteCustomer').value.trim();
    const itemDetails = document.getElementById('quoteItem').value.trim();
    const amount = parseFloat(document.getElementById('quoteAmount').value) || 0;

    if (!custName || amount <= 0) return alert('Enter Quotation details!');

    quotationsList.push({ id: Date.now(), date: new Date().toLocaleDateString(), custName, itemDetails, amount });
    localStorage.setItem('karobar_quotations', JSON.stringify(quotationsList));

    document.getElementById('quoteCustomer').value = '';
    document.getElementById('quoteItem').value = '';
    document.getElementById('quoteAmount').value = '';

    renderQuotationsTable();
}

function renderQuotationsTable() {
    const tbody = document.getElementById('quotationTable');
    if (!tbody) return;
    tbody.innerHTML = '';
    quotationsList.forEach(q => {
        tbody.innerHTML += `<tr><td>${q.date}</td><td><b>${q.custName}</b></td><td>${q.itemDetails}</td><td style="font-weight:bold;">रु ${q.amount.toFixed(2)}</td><td><button class="btn btn-secondary" onclick="window.print()">Print Estimate</button></td></tr>`;
    });
}

/* 4. SALES RETURN */
function processSalesReturn() {
    const custId = document.getElementById('returnCustomer').value;
    const prodId = document.getElementById('returnProduct').value;
    const qty = parseInt(document.getElementById('returnQty').value) || 1;

    const prod = products.find(p => p.id == prodId);
    if (!prod) return alert('Select item to return!');

    prod.stock += qty; // Automatic Restock
    let refundAmount = prod.price * qty;

    let custName = "Cash Customer";
    if (custId !== 'CASH') {
        let party = parties.find(p => p.id == custId);
        if (party) {
            custName = party.name;
            party.balance = Math.max(0, party.balance - refundAmount); // Reduce Khata
        }
    }

    salesReturnsList.push({ date: new Date().toLocaleDateString(), custName, prodName: prod.name, qty, refundAmount });

    localStorage.setItem('karobar_products', JSON.stringify(products));
    localStorage.setItem('karobar_parties', JSON.stringify(parties));
    localStorage.setItem('karobar_returns', JSON.stringify(salesReturnsList));

    renderAll();
    alert('Sales Return accepted & stock updated!');
}

function renderSalesReturnTable() {
    const tbody = document.getElementById('salesReturnTable');
    if (!tbody) return;
    tbody.innerHTML = '';
    salesReturnsList.forEach(r => {
        tbody.innerHTML += `<tr><td>${r.date}</td><td><b>${r.custName}</b></td><td>${r.prodName}</td><td>${r.qty}</td><td style="color:#dc2626; font-weight:bold;">रु ${r.refundAmount.toFixed(2)}</td></tr>`;
    });
}

function renderPartyTable() {
    const tbody = document.getElementById('partyTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    parties.forEach(p => {
        tbody.innerHTML += `<tr><td><b>${p.name}</b></td><td>${p.phone}</td><td style="color:#c2410c; font-weight:bold;">रु ${p.balance.toFixed(2)}</td></tr>`;
    });
}

function renderDashboard() {
    let salesTotal = sales.reduce((sum, s) => sum + s.total, 0);
    let receivable = parties.reduce((sum, c) => sum + c.balance, 0);

    document.getElementById('dashSales').innerText = `रु ${salesTotal.toFixed(2)}`;
    document.getElementById('dashReceivable').innerText = `रु ${receivable.toFixed(2)}`;
}
/**
 * Google Apps Script for DTU Merch — 2-Sheet Live Workbook (Consultations + Orders)
 * Sheet URL: https://docs.google.com/spreadsheets/d/1QVuh69GuBCRsu_iYYmHqTrTqj1GhqavBiRUu6sWNk4M/edit
 *
 * Setup / Update (Zero-Backend Direct Integration):
 * 1. Open the Google Sheet -> Extensions -> Apps Script.
 * 2. Replace Code.gs with this script and Save.
 * 3. Deploy -> Manage deployments -> Edit (pencil) -> Version: New version -> Deploy
 *    (First time: Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone).
 * 4. Copy the Web App URL (https://script.google.com/macros/s/.../exec) into:
 *    NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL in .env.local (and Vercel env vars).
 */

function getOrCreateTab(ss, tabName, headers) {
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#F3ECE0");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var data = JSON.parse(e.postData.contents || "{}");
    var sheetType = String(data.sheetType || "order").toLowerCase();

    if (sheetType === "consultation") {
      // Sheet 1: Consultations (Popup callback leads + running total count)
      var consultHeaders = [
        "S.N.",
        "Name",
        "Phone Number",
        "Source",
        "Timestamp (IST)",
        "Total Consultations"
      ];
      var cSheet = getOrCreateTab(ss, "Consultations", consultHeaders);
      var cNextRow = Math.max(cSheet.getLastRow(), 1) + 1;
      var sn = cNextRow - 1;

      cSheet.getRange(cNextRow, 1, 1, 5).setValues([[
        sn,
        data.name || "Website Visitor",
        "'" + String(data.phone || ""),
        data.source || "10s Product Details Popup",
        data.timestampIst || ""
      ]]);

      // Keep running count visible on Row 2, Col F (COUNTA of phone numbers)
      cSheet.getRange(2, 6).setFormula("=COUNTA(C2:C)");

      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, tab: "Consultations", row: cNextRow, totalCount: sn }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Sheet 2: Orders (Directly from Cart / Buy Hoodie)
    var orderHeaders = [
      "S.N.",
      "Order ID",
      "Customer Name",
      "Phone Number",
      "Hoodie & Size Details",
      "Total Quantity",
      "Backside Custom Text?",
      "Custom Print Text",
      "Coupon / Discounts Applied",
      "Final Total (INR)",
      "Timestamp (IST)",
      "Status"
    ];
    var oSheet = getOrCreateTab(ss, "Orders", orderHeaders);
    var oNextRow = Math.max(oSheet.getLastRow(), 1) + 1;
    var oSn = oNextRow - 1;

    oSheet.getRange(oNextRow, 1, 1, 12).setValues([[
      oSn,
      data.orderId || data.reservationId || "",
      data.customerName || "",
      "'" + String(data.phone || data.whatsappNumber || ""),
      data.itemsSummary || data.orderSummary || "",
      Number(data.totalQty || 1),
      data.hasCustomText ? "Yes" : "No",
      data.hasCustomText ? String(data.customText || "") : "-",
      data.discountSummary || data.couponCode || "None",
      Number(data.totalAmount || 0),
      data.timestampIst || "",
      "Pending Call"
    ]]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, tab: "Orders", row: oNextRow }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

# Showcase ID Plates
Customer configurator at https://roshanravan.omg.lol/plaques/. Public frontend contains customer-facing prices only. Illustrative material renders, not vendor product photography.

## Direct email and private order log (Google Apps Script)
1. Sign into the intended business Google account. Create a new standalone Apps Script project in script.google.com. Paste OrderBackend.gs into Code.gs.
2. Run setupOrderWorkbook as the owner and authorize the necessary Google Sheets and MailApp permissions (send order notifications only to rayan.gems.inc@gmail.com). It creates a private Orders workbook; do not share the workbook with customers. Run refreshOrderItems as needed to generate normalized production line items.
3. Deploy the project as a web app, execute as the owner, access Anyone (only after reviewing the public anonymous intake and its basic rate limits). Copy the /exec URL into config.js.
4. Test using a clearly identified sample request and verify the new row, receipt reference, receipt email including CSV attachment, and Sent notification status. Confirm data retention and privacy handling before distributing the link.
5. Until the endpoint is configured, checkout opens an email draft and CSV download works; it does not automatically record orders. The collector never stores customer contact info on GitHub Pages.

Catalog is consolidated from Shared Gem Brain 1.2.0, the earlier order workbook, and additional descriptors. Original L'epoque D'or paper order form not independently available; reconcile it before claiming full competitor coverage. Birch pricing pending.

## Sheet-based minimum
Each selected finish requires 198 plates (mixed engraving names allowed). Bill each started 12 x 24 inch sheet in full, at $660 plastic or $640 adhesive-backed leatherette; birch is quote-only. Custom engraving remains subject to proof/quote. Sheet count and subtotal are recomputed by the server. The 198-place layout is the existing order workbook's planning capacity and needs supplier file/production confirmation.

// ===== Google Apps Script: salva os cadastros da landing page na planilha =====
// Cole este código em: Planilha Google > Extensões > Apps Script (veja LEIA-ME.txt).

const NOME_DA_ABA = "Leads";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let aba = ss.getSheetByName(NOME_DA_ABA);
    if (!aba) {
      aba = ss.insertSheet(NOME_DA_ABA);
      aba.appendRow(["Data", "Nome", "WhatsApp", "E-mail", "Origem", "Link WhatsApp"]);
      aba.setFrozenRows(1);
    }

    const d = JSON.parse(e.postData.contents);
    const limpar = (v) => String(v || "").slice(0, 200).replace(/^[=+\-@]/, "'$&"); // evita fórmulas
    const numero = String(d.whatsapp || "").replace(/\D/g, "");

    aba.appendRow([
      new Date(),
      limpar(d.nome),
      limpar(d.whatsapp),
      limpar(d.email),
      limpar(d.origem),
      numero ? "https://wa.me/55" + numero : ""
    ]);

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, erro: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

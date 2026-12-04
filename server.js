const express = require("express");
const ftp = require("basic-ftp");
const { Readable } = require("stream");

const app = express();
app.use(express.json({ limit: "25mb" }));

app.post("/upload-xml", async (req, res) => {
  const { xmlContent, fileName = "oferty.xml", ftpConfig } = req.body || {};

  if (!xmlContent || !ftpConfig?.host || !ftpConfig?.user || !ftpConfig?.password) {
    return res.status(400).json({ ok: false, error: "Brak xmlContent lub danych FTP" });
  }

  const client = new ftp.Client();
  try {
    await client.access({
      host: ftpConfig.host,
      port: Number(ftpConfig.port) || 21,
      user: ftpConfig.user,
      password: ftpConfig.password,
      secure: false
    });

    const stream = Readable.from([Buffer.from(xmlContent, "utf8")]);
    await client.uploadFrom(stream, fileName);

    res.json({ ok: true, message: `Wysłano plik ${fileName} na FTP` });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message || "Błąd wysyłki FTP" });
  } finally {
    client.close();
  }
});

app.get("/", (req, res) => res.send("Kurier FTP działa"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Listening on", PORT));

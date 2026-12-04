const express = require("express");
const ftp = require("basic-ftp");
const { Readable } = require("stream");

const app = express();
app.use(express.json({ limit: "25mb" }));

app.post("/upload-xml", async (req, res) => {
  const body = req.body || {};
  const ftpSource = body.ftpConfig || body.ftp || body;

  const xmlContent =
    body.xmlContent ||
    body.xml ||
    body.xml_content ||
    body.content ||
    "";

  const fileName = body.fileName || body.file_name || "oferty.xml";

  const host = ftpSource.host || ftpSource.ftp_host || "ftp.nieruchomosci-online.pl";
  const port = Number(ftpSource.port || ftpSource.ftp_port || 21);
  const user = ftpSource.user || ftpSource.ftp_user || "";
  const password = ftpSource.password || ftpSource.ftp_password || "";

  if (!xmlContent || !host || !user || !password) {
    return res.status(400).json({
      ok: false,
      error: "Brak xmlContent lub danych FTP",
      receivedKeys: Object.keys(body),
      hasXml: Boolean(xmlContent),
      hasHost: Boolean(host),
      hasUser: Boolean(user),
      hasPassword: Boolean(password)
    });
  }

  const client = new ftp.Client();
  try {
    await client.access({
      host,
      port,
      user,
      password,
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

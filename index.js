const http = require("http");
const mysql = require("mysql2");

const PORT = 3000;

function connectWithRetry() {
    const connection = mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    connection.connect(err => {
        if (err) {
            console.log("MySQL not ready, retrying in 3s...");
            setTimeout(connectWithRetry, 3000);
        } else {
            console.log("MySQL connected ✅");
        }
    });
}

connectWithRetry();

const server = http.createServer((req, res) => {
    res.writeHead(200, {
        "Content-Type": "text/plain; charset=utf-8"
    });
    res.end("Node + MySQL via Docker Compose 🐳🔥");
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

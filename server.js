const express = require("express");
const client = require("prom-client");

const app = express();
const PORT = 3000;

client.collectDefaultMetrics();

const requestCounter = new client.Counter({
    name: "http_requests_total",
    help: "Total HTTP requests"
});

app.use((req, res, next) => {
    requestCounter.inc();
    next();
});

let votes = { cats: 0, dogs: 0 };

app.get("/", (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Cats vs Dogs</title>
            <style>
                body {
                    font-family: Arial;
                    background: #f1f5f9;
                    text-align: center;
                    padding: 60px;
                }
                .card {
                    display: inline-block;
                    background: white;
                    padding: 35px;
                    margin: 15px;
                    border-radius: 15px;
                    width: 220px;
                    box-shadow: 0 4px 15px #ddd;
                }
                button {
                    padding: 12px 30px;
                    background: #2563eb;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                }
            </style>
        </head>
        <body>
            <h1>Cats vs Dogs</h1>
            <p>Vote for your favourite animal</p>

            <div class="card">
                <h1>🐱</h1>
                <h2>Cats</h2>
                <p>Votes: ${votes.cats}</p>
                <form method="POST" action="/vote/cats">
                    <button>Vote for Cats</button>
                </form>
            </div>

            <div class="card">
                <h1>🐶</h1>
                <h2>Dogs</h2>
                <p>Votes: ${votes.dogs}</p>
                <form method="POST" action="/vote/dogs">
                    <button>Vote for Dogs</button>
                </form>
            </div>

            <p>Application Version: 3.0</p>
            <p>Automatically deployed using GitHub Actions CI/CD!</p>
            <p>Karun Nagaraj | 2547229</p>
        </body>
        </html>
    `);
});

app.post("/vote/:animal", (req, res) => {
    const animal = req.params.animal;

    if (animal === "cats" || animal === "dogs") {
        votes[animal]++;
    }

    res.redirect("/");
});

app.get("/health", (req, res) => {
    res.status(200).send("Healthy");
});

app.get("/metrics", async (req, res) => {
    res.set("Content-Type", client.register.contentType);
    res.send(await client.register.metrics());
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Application running on port ${PORT}`);
});
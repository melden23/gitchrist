import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 8000;

// Create __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to articles.json
const filePath = path.join(__dirname, "..", "data", "articles.json");

// Middleware
app.use(express.json());

// CORS Middleware
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    next();
});

// Read Articles
const readArticles = () => {
    try {
        const data = fs.readFileSync(filePath, "utf-8");
        return JSON.parse(data);
    } catch (error) {
        console.error("Error reading articles:", error);
        return [];
    }
};

// Write Articles
const writeArticles = (articles) => {
    fs.writeFileSync(filePath, JSON.stringify(articles, null, 2));
};


// ================= GET =================

app.get("/articles", (req, res) => {

    const articles = readArticles();

    res.status(200).json(articles);

});


// ================= POST =================

app.post("/articles", (req, res) => {

    const newArticle = req.body;

    const articles = readArticles();

    newArticle.id =
        articles.length > 0
            ? articles[articles.length - 1].id + 1
            : 1;

    articles.push(newArticle);

    writeArticles(articles);

    res.status(201).json({
        message: "Article Added Successfully",
        article: newArticle
    });

});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
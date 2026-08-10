import { useEffect, useState } from "react";
import axios from "axios";
import ArticleForm from "../components/ArticleForm";

const API_URL = "http://localhost:8000/articles";

function App() {
  const [articles, setArticles] = useState([]);

  // Fetch all articles
  const fetchArticles = async () => {
    try {
      const response = await axios.get(API_URL);
      setArticles(response.data);
    } catch (error) {
      console.error("Error fetching articles:", error);
    }
  };

  // Add a new article
  const addArticle = async (article) => {
    try {
      await axios.post(API_URL, article);

      // Refresh the articles list
      await fetchArticles();
    } catch (error) {
      console.error("Error adding article:", error);
    }
  };

  useEffect(() => {
    const loadArticles = async () => {
      await fetchArticles();
    };

    loadArticles();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Header */}
      <div className="bg-blue-700 text-white py-5 shadow-lg">
        <h1 className="text-4xl font-bold text-center">
          Article Management System
        </h1>
      </div>

      {/* Article Form */}
      <ArticleForm addArticle={addArticle} />

      {/* Article List */}
      <div className="max-w-6xl mx-auto mt-10 px-6">
        <h2 className="text-2xl font-bold text-gray-700 mb-6">
          All Articles
        </h2>

        {articles.length === 0 ? (
          <p className="text-center text-gray-500">
            No Articles Available
          </p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <div
                key={article.id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition duration-300"
              >
                <h3 className="text-xl font-bold text-blue-700 mb-2">
                  {article.name}
                </h3>

                <p className="text-gray-600">
                  {article.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

export default App;